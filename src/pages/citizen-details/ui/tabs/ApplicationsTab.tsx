import { useQuery } from '@tanstack/react-query';
import { getCitizenApplications } from '@/shared/api/citizens';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { Badge } from '@/shared/ui/badge';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatDate } from '@/shared/lib/utils';
import { Inbox } from 'lucide-react';

interface ApplicationsTabProps {
  citizenId: string;
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-50 text-red-700 border-red-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-blue-50 text-blue-700 border-blue-200',
};

const statusColors: Record<string, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

const statusLabels: Record<string, string> = {
  new: 'Новое',
  in_progress: 'В работе',
  completed: 'Завершено',
  rejected: 'Отклонено',
};

const priorityLabels: Record<string, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

export function ApplicationsTab({ citizenId }: ApplicationsTabProps) {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['citizen-applications', citizenId],
    queryFn: () => getCitizenApplications(citizenId),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">
        Заявления ({applications?.length || 0})
      </h3>

      {applications && applications.length > 0 ? (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="text-xs font-semibold">№ заявки</TableHead>
                <TableHead className="text-xs font-semibold">Дата</TableHead>
                <TableHead className="text-xs font-semibold">Категория</TableHead>
                <TableHead className="text-xs font-semibold">Приоритет</TableHead>
                <TableHead className="text-xs font-semibold">Статус</TableHead>
                <TableHead className="text-xs font-semibold">Исполнитель</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium text-sm font-mono">
                    {app.requestNumber}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(app.createdAt)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{app.category}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={priorityColors[app.priority]}>
                      {priorityLabels[app.priority] || app.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[app.status]}>
                      {statusLabels[app.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {app.assignedEmployee}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 border border-border rounded-lg">
          <Inbox className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">Заявления не найдены</p>
        </div>
      )}
    </div>
  );
}
