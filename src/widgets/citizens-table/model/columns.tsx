import type { Citizen } from '@/entities/citizen/model/types';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/shared/ui/badge';
import { formatDate } from '@/shared/lib/utils';
import { Checkbox } from '@/shared/ui/checkbox';
import { ArrowUpDown } from 'lucide-react';
import { Button } from '@/shared/ui/button';

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900',
  archived: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
  restricted: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
  deceased: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900',
};

const statusLabels: Record<string, string> = {
  active: 'Активен',
  archived: 'Архивирован',
  restricted: 'Ограничен',
  deceased: 'Скончался',
};

const genderLabels: Record<string, string> = {
  male: 'Мужской',
  female: 'Женский',
};

function SortableHeader({
  column,
  title,
}: {
  column: { toggleSorting: (desc?: boolean) => void; getIsSorted: () => false | 'asc' | 'desc' };
  title: string;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-3 h-8 text-xs font-semibold uppercase tracking-wider"
      onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
    >
      {title}
      <ArrowUpDown className="ml-1 h-3 w-3" />
    </Button>
  );
}

export const citizensColumns: ColumnDef<Citizen>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Выбрать все"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Выбрать строку"
        onClick={(e) => e.stopPropagation()}
      />
    ),
    enableSorting: false,
    size: 40,
  },
  {
    accessorKey: 'fullName',
    header: ({ column }) => <SortableHeader column={column} title="ФИО" />,
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.getValue('fullName')}</span>
    ),
    size: 220,
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <SortableHeader column={column} title="Статус" />,
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      return (
        <Badge variant="outline" className={statusColors[status]}>
          {statusLabels[status] || status}
        </Badge>
      );
    },
    size: 100,
  },
  {
    accessorKey: 'birthDate',
    header: ({ column }) => <SortableHeader column={column} title="Дата рождения" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{formatDate(row.getValue('birthDate'))}</span>
    ),
    size: 120,
  },
  {
    accessorKey: 'gender',
    header: ({ column }) => <SortableHeader column={column} title="Пол" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {genderLabels[row.getValue('gender') as string] || row.getValue('gender')}
      </span>
    ),
    size: 90,
  },
  {
    accessorKey: 'region',
    header: ({ column }) => <SortableHeader column={column} title="Регион" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground truncate max-w-[150px] block">
        {row.getValue('region')}
      </span>
    ),
    size: 160,
  },
  {
    accessorKey: 'city',
    header: ({ column }) => <SortableHeader column={column} title="Город" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.getValue('city')}</span>
    ),
    size: 130,
  },
  {
    id: 'passport',
    header: 'Паспорт',
    cell: ({ row }) => (
      <span className="text-muted-foreground font-mono text-xs">
        {row.original.passportSeries} {row.original.passportNumber}
      </span>
    ),
    size: 130,
  },
  {
    accessorKey: 'phone',
    header: 'Телефон',
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs">{row.getValue('phone')}</span>
    ),
    size: 140,
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => <SortableHeader column={column} title="Создан" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground text-xs">
        {formatDate(row.getValue('createdAt'))}
      </span>
    ),
    size: 110,
  },
];
