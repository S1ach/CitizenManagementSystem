import { useState, useCallback, useEffect, useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import type { SortingState, RowSelectionState } from '@tanstack/react-table';
import { getCitizens, getFilteredCitizens, getAllRegions } from '@/shared/api/citizens';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { CitizensTable } from '@/widgets/citizens-table/ui/CitizensTable';
import type {
  Citizen,
  CitizensQueryParams,
  Gender,
  CitizenStatus,
} from '@/entities/citizen/model/types';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';
import { AddCitizenDialog } from '@/features/citizen-form/ui/AddCitizenDialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Card, CardContent } from '@/shared/ui/card';
import { Search, SlidersHorizontal, X, UserPlus, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function CitizensPage() {
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [status, setStatus] = useState<CitizenStatus | ''>('');
  const [region, setRegion] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [socialStatus, setSocialStatus] = useState('');
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectAllFiltered, setSelectAllFiltered] = useState(false);
  const [excludedRows, setExcludedRows] = useState<Record<string, boolean>>({});
  const [addOpen, setAddOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: getAllRegions,
  });

  // Мемоизация параметров запроса, чтобы не пересоздавать объект при каждом рендере
  const queryParams = useMemo<CitizensQueryParams>(
    () => ({
      search: debouncedSearch || undefined,
      gender: gender || undefined,
      status: status || undefined,
      region: region || undefined,
      maritalStatus: maritalStatus || undefined,
      socialStatus: socialStatus || undefined,
      sortBy: sorting[0]?.id as keyof CitizensQueryParams['sortBy'] extends string
        ? CitizensQueryParams['sortBy']
        : undefined,
      sortOrder: sorting[0]?.desc ? 'desc' : 'asc',
      page,
      pageSize: 20,
    }),
    [debouncedSearch, gender, status, region, maritalStatus, socialStatus, sorting, page],
  );

  const { data, isLoading } = useQuery({
    queryKey: ['citizens', queryParams],
    queryFn: () => getCitizens(queryParams),
    placeholderData: keepPreviousData,
  });

  const selectedCount = selectAllFiltered
    ? Math.max(0, (data?.total ?? 0) - Object.keys(excludedRows).length)
    : Object.keys(rowSelection).length;

  // Reset selection when filters, search or sorting change
  useEffect(() => {
    setRowSelection({});
    setSelectAllFiltered(false);
    setExcludedRows({});
  }, [debouncedSearch, gender, status, region, maritalStatus, socialStatus, sorting]);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setGender('');
    setStatus('');
    setRegion('');
    setMaritalStatus('');
    setSocialStatus('');
    setPage(1);
  }, []);

  // TODO: Получать canExportPII из серверной проверки прав пользователя
  const canExportPII = false;

  /**
   * Экспортирует отфильтрованный или выделенный список граждан в файл Excel (.xlsx).
   * Использует библиотеку ExcelJS. Если записи не выбраны, выгружается весь отфильтрованный список.
   * ПДн-колонки (ИНН, СНИЛС, паспорт) скрыты по умолчанию (canExportPII = false).
   */
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      let exportData: Citizen[] = [];

      if (selectAllFiltered) {
        const allFiltered = await getFilteredCitizens(queryParams);
        exportData = allFiltered.filter((c) => !excludedRows[c.id]);
      } else if (selectedCount > 0) {
        if (data?.data) {
          exportData = data.data.filter((c) => rowSelection[c.id]);
        }
      } else {
        exportData = await getFilteredCitizens(queryParams);
      }

      if (exportData.length === 0) {
        toast.error('Нет данных для экспорта');
        return;
      }

      const statusLabels: Record<string, string> = {
        active: 'Активен',
        archived: 'Архивирован',
        restricted: 'Ограничен',
      };

      const genderLabels: Record<string, string> = {
        male: 'Мужской',
        female: 'Женский',
      };

      // Загружаем ExcelJS динамически, чтобы не раздувать основной бандл
      const ExcelJS = await import('exceljs');
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Реестр Граждан');

      // Колонки — ПДн включаются только при наличии прав
      const columns: { header: string; key: string; width: number }[] = [
        { header: 'ФИО', key: 'fullName', width: 30 },
        { header: 'Дата рождения', key: 'birthDate', width: 15 },
        { header: 'Пол', key: 'gender', width: 10 },
        ...(canExportPII
          ? [
              { header: 'ИНН', key: 'inn', width: 15 },
              { header: 'СНИЛС', key: 'snils', width: 15 },
              { header: 'Паспортные данные', key: 'passport', width: 20 },
            ]
          : []),
        { header: 'Телефон', key: 'phone', width: 18 },
        { header: 'Email', key: 'email', width: 25 },
        { header: 'Регион', key: 'region', width: 25 },
        { header: 'Город', key: 'city', width: 20 },
        { header: 'Адрес', key: 'address', width: 35 },
        { header: 'Семейное положение', key: 'marital', width: 20 },
        { header: 'Социальный статус', key: 'social', width: 20 },
        { header: 'Статус', key: 'status', width: 15 },
        { header: 'Дата регистрации', key: 'createdAt', width: 15 },
      ];

      worksheet.columns = columns;

      // Стилизация заголовков
      worksheet.getRow(1).font = { bold: true };

      for (const c of exportData) {
        const row: Record<string, string> = {
          fullName: c.fullName,
          birthDate: c.birthDate ? new Date(c.birthDate).toLocaleDateString('ru-RU') : '',
          gender: genderLabels[c.gender] || c.gender,
          phone: c.phone,
          email: c.email,
          region: c.region,
          city: c.city,
          address: c.registrationAddress || '',
          marital: c.maritalStatus,
          social: c.socialStatus,
          status: statusLabels[c.status] || c.status,
          createdAt: c.createdAt ? new Date(c.createdAt).toLocaleDateString('ru-RU') : '',
        };

        if (canExportPII) {
          row.inn = c.inn;
          row.snils = c.snils;
          row.passport = `${c.passportSeries} ${c.passportNumber}`;
        }

        worksheet.addRow(row);
      }

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `citizens_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);

      toast.success(`Экспортировано записей в Excel: ${exportData.length}`);
    } catch {
      toast.error('Произошла ошибка при экспорте данных');
    } finally {
      setIsExporting(false);
    }
  }, [
    rowSelection,
    data,
    queryParams,
    selectedCount,
    selectAllFiltered,
    excludedRows,
    canExportPII,
  ]);

  const hasActiveFilters = gender || status || region || maritalStatus || socialStatus;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Реестр граждан</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Управление и просмотр записей граждан
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleExport}
            disabled={isExporting || isLoading}
          >
            {isExporting ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {selectedCount > 0 ? `Экспорт (${selectedCount})` : 'Экспорт'}
          </Button>
          <Button size="sm" className="gap-2" onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Добавить гражданина
          </Button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <Card className="border-border/60">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Поиск по имени, телефону, ИНН, паспорту, email..."
                value={search}
                onChange={handleSearchChange}
                className="pl-10 bg-muted/30 border-transparent focus:border-border focus:bg-card"
              />
            </div>
            <Button
              variant={showFilters ? 'secondary' : 'outline'}
              size="sm"
              className="gap-2 shrink-0"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Фильтры
              {hasActiveFilters && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  {[gender, status, region, maritalStatus, socialStatus].filter(Boolean).length}
                </span>
              )}
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="flex flex-wrap lg:flex-nowrap items-end gap-3 mt-4 pt-4 border-t border-border/50 w-full">
              {/* Gender */}
              <div className="space-y-1.5 flex-1 min-w-[110px]">
                <label className="text-xs font-medium text-muted-foreground">Пол</label>
                <Select
                  value={gender}
                  onValueChange={(v) => {
                    setGender(v as Gender | '');
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Все" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Мужской</SelectItem>
                    <SelectItem value="female">Женский</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-1.5 flex-1 min-w-[130px]">
                <label className="text-xs font-medium text-muted-foreground">Статус</label>
                <Select
                  value={status}
                  onValueChange={(v) => {
                    setStatus(v as CitizenStatus | '');
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Все статусы" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Активный</SelectItem>
                    <SelectItem value="archived">Архивный</SelectItem>
                    <SelectItem value="restricted">Ограниченный</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Region */}
              <div className="space-y-1.5 flex-1 min-w-[150px]">
                <label className="text-xs font-medium text-muted-foreground">Регион</label>
                <Select
                  value={region}
                  onValueChange={(v) => {
                    setRegion(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Все регионы" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Marital Status */}
              <div className="space-y-1.5 flex-1 min-w-[160px]">
                <label className="text-xs font-medium text-muted-foreground">
                  Семейное положение
                </label>
                <Select
                  value={maritalStatus}
                  onValueChange={(v) => {
                    setMaritalStatus(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Все варианты" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Холост / Не замужем">Холост / Не замужем</SelectItem>
                    <SelectItem value="Женат / Замужем">Женат / Замужем</SelectItem>
                    <SelectItem value="Разведен / Разведена">Разведен / Разведена</SelectItem>
                    <SelectItem value="Вдовец / Вдова">Вдовец / Вдова</SelectItem>
                    <SelectItem value="Гражданский брак">Гражданский брак</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Social Status */}
              <div className="space-y-1.5 flex-1 min-w-[140px]">
                <label className="text-xs font-medium text-muted-foreground">
                  Социальный статус
                </label>
                <Select
                  value={socialStatus}
                  onValueChange={(v) => {
                    setSocialStatus(v);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Все статусы" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Работающий">Работающий</SelectItem>
                    <SelectItem value="Безработный">Безработный</SelectItem>
                    <SelectItem value="Пенсионер">Пенсионер</SelectItem>
                    <SelectItem value="Студент">Студент</SelectItem>
                    <SelectItem value="Самозанятый">Самозанятый</SelectItem>
                    <SelectItem value="Другое">Другое</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Clear button */}
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 text-muted-foreground shrink-0 mb-0.5"
                  onClick={handleClearFilters}
                >
                  <X className="h-3 w-3" />
                  Сбросить
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results count */}
      {data && !isLoading && (
        <p className="text-sm text-muted-foreground">
          Найдено граждан: <span className="font-medium text-foreground">{data.total}</span>
        </p>
      )}

      {/* Table */}
      <CitizensTable
        data={data}
        isLoading={isLoading}
        sorting={sorting}
        onSortingChange={setSorting}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        page={page}
        onPageChange={setPage}
        selectAllFiltered={selectAllFiltered}
        onSelectAllFilteredChange={setSelectAllFiltered}
        excludedRows={excludedRows}
        onExcludedRowsChange={setExcludedRows}
      />
      <AddCitizenDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}
