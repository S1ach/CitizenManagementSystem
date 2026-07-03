import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatDate, getInitials } from '@/shared/lib/utils';
import type { Citizen } from '@/entities/citizen/model/types';
import type { CitizenApplication } from '@/entities/application/model/types';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { Button } from '@/shared/ui/button';

interface RecentActivityProps {
  recentCitizens?: Citizen[];
  highPriorityApplications?: (CitizenApplication & { citizenName: string })[];
  isLoading: boolean;
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900',
  medium: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
  low: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900',
};

const priorityLabels: Record<string, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

const applicationStatusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900',
  in_progress: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
  completed: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900',
  rejected: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900',
};

const applicationStatusLabels: Record<string, string> = {
  new: 'Новое',
  in_progress: 'В процессе',
  completed: 'Выполнено',
  rejected: 'Отклонено',
};

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900',
  archived: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
  restricted: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
};

const statusLabels: Record<string, string> = {
  active: 'Активен',
  archived: 'Архивирован',
  restricted: 'Ограничен',
};

export const RecentActivity = memo(function RecentActivity({
  recentCitizens,
  highPriorityApplications,
  isLoading,
}: RecentActivityProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-40" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Recent Registrations */}
      <Card className="border-border/60">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground">
            Последние регистрации
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground"
            onClick={() => navigate('/citizens')}
          >
            Показать все
            <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentCitizens?.map((citizen) => (
            <div
              key={citizen.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 cursor-pointer transition-colors"
              onClick={() => navigate(`/citizens/${citizen.id}`)}
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                  {getInitials(citizen.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{citizen.fullName}</p>
                <p className="text-xs text-muted-foreground">
                  {citizen.region} · {formatDate(citizen.createdAt)}
                </p>
              </div>
              <Badge
                variant="outline"
                className={statusColors[citizen.status] || 'bg-gray-50 text-gray-600 border-gray-200'}
              >
                {statusLabels[citizen.status] || citizen.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* High Priority Applications */}
      <Card className="border-border/60">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Приоритетные заявления
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {highPriorityApplications && highPriorityApplications.length > 0 ? (
            highPriorityApplications.slice(0, 6).map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between p-2.5 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {app.requestNumber}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {app.citizenName} · {app.category}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <Badge variant="outline" className={priorityColors[app.priority]}>
                    {priorityLabels[app.priority] || app.priority}
                  </Badge>
                  <Badge variant="outline" className={applicationStatusColors[app.status]}>
                    {applicationStatusLabels[app.status] || app.status}
                  </Badge>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Нет приоритетных заявлений
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
});
