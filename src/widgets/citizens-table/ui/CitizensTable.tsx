import { useNavigate } from 'react-router-dom';
import { useMemo, memo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type SortingState,
  type RowSelectionState,
  type ColumnDef,
  type Row,
} from '@tanstack/react-table';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { Checkbox } from '@/shared/ui/checkbox';
import { Skeleton } from '@/shared/ui/skeleton';
import { Button } from '@/shared/ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Inbox } from 'lucide-react';
import { citizensColumns } from '../model/columns';
import type { Citizen, PaginatedResponse } from '@/entities/citizen/model/types';

interface MemoizedTableRowProps {
  row: Row<Citizen>;
  isSelected: boolean;
  onRowClick: () => void;
}

const MemoizedTableRow = memo(
  function MemoizedTableRow({ row, isSelected, onRowClick }: MemoizedTableRowProps) {
    return (
      <TableRow
        data-state={isSelected && 'selected'}
        className="cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={onRowClick}
      >
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id} className="py-3">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.row.id === nextProps.row.id &&
      prevProps.row.original === nextProps.row.original
    );
  },
);

interface CitizensTableProps {
  data?: PaginatedResponse<Citizen>;
  isLoading: boolean;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  rowSelection: RowSelectionState;
  onRowSelectionChange: (selection: RowSelectionState) => void;
  page: number;
  onPageChange: (page: number) => void;
  selectAllFiltered?: boolean;
  onSelectAllFilteredChange?: (val: boolean) => void;
  excludedRows?: Record<string, boolean>;
  onExcludedRowsChange?: (excluded: Record<string, boolean>) => void;
}

/**
 * Компонент таблицы граждан.
 * Отрисовывает список с поддержкой пагинации, сортировки, чекбоксов и скелетонов загрузки.
 * Использует @tanstack/react-table для управления состоянием таблицы.
 */
export function CitizensTable({
  data,
  isLoading,
  sorting,
  onSortingChange,
  rowSelection,
  onRowSelectionChange,
  page,
  onPageChange,
  selectAllFiltered = false,
  onSelectAllFilteredChange,
  excludedRows = {},
  onExcludedRowsChange,
}: CitizensTableProps) {
  const navigate = useNavigate();

  const columns = useMemo<ColumnDef<Citizen>[]>(() => {
    return [
      {
        id: 'select',
        header: () => (
          <Checkbox
            checked={
              selectAllFiltered
                ? !!data?.data &&
                  data.data.length > 0 &&
                  data.data.every((c) => !excludedRows[c.id])
                : !!data?.data && data.data.length > 0 && data.data.every((c) => rowSelection[c.id])
            }
            onCheckedChange={(value) => {
              const checked = !!value;
              if (checked) {
                if (onSelectAllFilteredChange) {
                  onSelectAllFilteredChange(true);
                }
                onRowSelectionChange({});
                if (onExcludedRowsChange) {
                  onExcludedRowsChange({});
                }
              } else {
                if (onSelectAllFilteredChange) {
                  onSelectAllFilteredChange(false);
                }
                onRowSelectionChange({});
                if (onExcludedRowsChange) {
                  onExcludedRowsChange({});
                }
              }
            }}
            aria-label="Выбрать все"
          />
        ),
        cell: ({ row }) => {
          const isSelected = selectAllFiltered
            ? !excludedRows[row.original.id]
            : !!rowSelection[row.original.id];
          return (
            <Checkbox
              checked={isSelected}
              onCheckedChange={(value) => {
                const checked = !!value;
                if (selectAllFiltered) {
                  if (onExcludedRowsChange) {
                    const newExcluded = { ...excludedRows };
                    if (!checked) {
                      newExcluded[row.original.id] = true;
                    } else {
                      delete newExcluded[row.original.id];
                    }
                    onExcludedRowsChange(newExcluded);
                  }
                } else {
                  const newSelection = { ...rowSelection };
                  if (checked) {
                    newSelection[row.original.id] = true;
                  } else {
                    delete newSelection[row.original.id];
                  }
                  onRowSelectionChange(newSelection);
                }
              }}
              aria-label="Выбрать строку"
              onClick={(e) => e.stopPropagation()}
            />
          );
        },
        enableSorting: false,
        size: 40,
      },
      ...citizensColumns.filter((col) => col.id !== 'select'),
    ];
  }, [
    selectAllFiltered,
    rowSelection,
    data,
    onSelectAllFilteredChange,
    onRowSelectionChange,
    excludedRows,
    onExcludedRowsChange,
  ]);

  const table = useReactTable({
    data: data?.data ?? [],
    columns,
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: (updater) => {
      const newSorting = typeof updater === 'function' ? updater(sorting) : updater;
      onSortingChange(newSorting);
    },
    onRowSelectionChange: (updater) => {
      const newSelection = typeof updater === 'function' ? updater(rowSelection) : updater;
      onRowSelectionChange(newSelection);
    },
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: data?.totalPages ?? 0,
    enableRowSelection: true,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                {citizensColumns.map((_, i) => (
                  <TableHead key={i} className="text-xs font-semibold">
                    <Skeleton className="h-3 w-20" />
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 10 }).map((_, rowIdx) => (
                <TableRow key={rowIdx}>
                  {citizensColumns.map((_, colIdx) => (
                    <TableCell key={colIdx}>
                      <Skeleton className="h-4 w-full max-w-[120px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="rounded-lg border border-border">
        <div className="flex flex-col items-center justify-center py-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted mb-4">
            <Inbox className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-sm font-medium text-foreground">Граждане не найдены</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Попробуйте изменить параметры поиска или фильтры
          </p>
        </div>
      </div>
    );
  }

  const totalPages = data.totalPages;
  const selectedCount = selectAllFiltered
    ? Math.max(0, (data?.total ?? 0) - Object.keys(excludedRows).length)
    : Object.keys(rowSelection).length;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/30 hover:bg-muted/30">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <MemoizedTableRow
                key={row.id}
                row={row}
                isSelected={selectAllFiltered || row.getIsSelected()}
                onRowClick={() => navigate(`/citizens/${row.original.id}`)}
              />
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {selectedCount > 0 && (
            <span className="mr-4 font-medium text-primary">Выбрано строк: {selectedCount}</span>
          )}
          Показано {(page - 1) * data.pageSize + 1}–{Math.min(page * data.pageSize, data.total)} из{' '}
          {data.total} записей
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(1)}
            disabled={page <= 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-1 mx-2">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (page <= 3) {
                pageNum = i + 1;
              } else if (page >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = page - 2 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={pageNum === page ? 'default' : 'outline'}
                  size="icon"
                  className="h-8 w-8 text-xs"
                  onClick={() => onPageChange(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onPageChange(totalPages)}
            disabled={page >= totalPages}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
