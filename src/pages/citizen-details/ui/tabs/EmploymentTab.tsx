import { useQuery } from '@tanstack/react-query';
import { getCitizenEmployment } from '@/shared/api/citizens';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { Badge } from '@/shared/ui/badge';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatDate, formatCurrency } from '@/shared/lib/utils';
import { Inbox } from 'lucide-react';

interface EmploymentTabProps {
  citizenId: string;
}

const statusColors: Record<string, string> = {
  Current: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Former: 'bg-gray-100 text-gray-600 border-gray-200',
  Probation: 'bg-amber-50 text-amber-700 border-amber-200',
};

const statusLabels: Record<string, string> = {
  Current: 'Работает',
  Former: 'Бывший сотрудник',
  Probation: 'Испытательный срок',
};

export function EmploymentTab({ citizenId }: EmploymentTabProps) {
  const { data: employment, isLoading } = useQuery({
    queryKey: ['citizen-employment', citizenId],
    queryFn: () => getCitizenEmployment(citizenId),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">
        История трудоустройства ({employment?.length || 0})
      </h3>

      {employment && employment.length > 0 ? (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="text-xs font-semibold">Компания</TableHead>
                <TableHead className="text-xs font-semibold">Должность</TableHead>
                <TableHead className="text-xs font-semibold">Отдел</TableHead>
                <TableHead className="text-xs font-semibold">Дата начала</TableHead>
                <TableHead className="text-xs font-semibold">Зарплата</TableHead>
                <TableHead className="text-xs font-semibold">Статус</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employment.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium text-sm">{record.company}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{record.position}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {record.department}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(record.employmentDate)}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {formatCurrency(record.salary)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[record.status] || ''}>
                      {statusLabels[record.status] || record.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 border border-border rounded-lg">
          <Inbox className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Записи о трудоустройстве не найдены</p>
        </div>
      )}
    </div>
  );
}
