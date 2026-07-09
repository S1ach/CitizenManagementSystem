import { useState, useCallback, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { SortingState, RowSelectionState } from '@tanstack/react-table';
import { getCitizens, getAllRegions } from '@/shared/api/citizens';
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

  const regions = getAllRegions();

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

  /**
   * Экспортирует отфильтрованный или выделенный список граждан в файл Excel (.xlsx).
   * Использует библиотеку XLSX. Если записи не выбраны, выгружается весь отфильтрованный список.
   */
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      // TODO: Добавить валидацию полей на бэке перед выгрузкой
      let exportData: Citizen[] = [];

      if (selectAllFiltered) {
        const fullResult = await getCitizens({
          ...queryParams,
          page: 1,
          pageSize: 999999,
        });
        exportData = fullResult.data.filter((c) => !excludedRows[c.id]);
      } else if (selectedCount > 0) {
        if (data?.data) {
          exportData = data.data.filter((_, index) => rowSelection[index]);
        }
      } else {
        const fullResult = await getCitizens({
          ...queryParams,
          page: 1,
          pageSize: 999999,
        });
        exportData = fullResult.data;
      }

      if (exportData.length === 0) {
        toast.error('Нет данных для экспорта');
        return;
      }

      const headers = [
        'ФИО',
        'Дата рождения',
        'Пол',
        'ИНН',
        'СНИЛС',
        'Паспортные данные',
        'Телефон',
        'Email',
        'Регион',
        'Город',
        'Адрес',
        'Семейное положение',
        'Социальный статус',
        'Статус',
        'Дата регистрации',
      ];

      const statusLabels: Record<string, string> = {
        active: 'Активен',
        archived: 'Архивирован',
        restricted: 'Ограничен',
      };

      const genderLabels: Record<string, string> = {
        male: 'Мужской',
        female: 'Женский',
      };

      const rows = exportData.map((c) => [
        c.fullName,
        c.birthDate ? new Date(c.birthDate).toLocaleDateString('ru-RU') : '',
        genderLabels[c.gender] || c.gender,
        c.inn,
        c.snils,
        `${c.passportSeries} ${c.passportNumber}`,
        c.phone,
        c.email,
        c.region,
        c.city,
        c.registrationAddress || '',
        c.maritalStatus,
        c.socialStatus,
        statusLabels[c.status] || c.status,
        c.createdAt ? new Date(c.createdAt).toLocaleDateString('ru-RU') : '',
      ]);

      const worksheetData = [headers, ...rows];

      // Загружаем xlsx динамически, чтобы не раздувать основной бандл
      const XLSX = await import('xlsx');

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      worksheet['!cols'] = [
        { wch: 30 }, // ФИО
        { wch: 15 }, // Дата рождения
        { wch: 10 }, // Пол
        { wch: 15 }, // ИНН
        { wch: 15 }, // СНИЛС
        { wch: 20 }, // Паспортные данные
        { wch: 18 }, // Телефон
        { wch: 25 }, // Email
        { wch: 25 }, // Регион
        { wch: 20 }, // Город
        { wch: 35 }, // Адрес
        { wch: 20 }, // Семейное положение
        { wch: 20 }, // Социальный статус
        { wch: 15 }, // Статус
        { wch: 15 }, // Дата регистрации
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Реестр Граждан');

      XLSX.writeFile(workbook, `citizens_export_${new Date().toISOString().slice(0, 10)}.xlsx`);

      toast.success(`Экспортировано записей в Excel: ${exportData.length}`);
    } catch {
      toast.error('Произошла ошибка при экспорте данных');
    } finally {
      setIsExporting(false);
    }
  }, [
    rowSelection,
    data,
    debouncedSearch,
    gender,
    status,
    region,
    maritalStatus,
    socialStatus,
    sorting,
    selectedCount,
    selectAllFiltered,
    excludedRows,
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
