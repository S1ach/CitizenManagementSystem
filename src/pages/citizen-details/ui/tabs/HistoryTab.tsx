import { useQuery } from '@tanstack/react-query';
import { getCitizenHistory } from '@/shared/api/citizens';
import { Card, CardContent } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatDate } from '@/shared/lib/utils';
import {
  UserPlus,
  FileEdit,
  MapPin,
  Users,
  FileText,
  Gift,
  ClipboardList,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  RefreshCw,
  type LucideIcon,
} from 'lucide-react';
import type { HistoryEventType } from '@/shared/types';

interface HistoryTabProps {
  citizenId: string;
}

const eventIcons: Record<HistoryEventType, LucideIcon> = {
  profile_created: UserPlus,
  profile_updated: RefreshCw,
  passport_updated: FileEdit,
  address_changed: MapPin,
  family_member_added: Users,
  family_member_removed: Users,
  document_added: FileText,
  document_updated: FileEdit,
  benefit_assigned: Gift,
  benefit_revoked: Gift,
  application_submitted: ClipboardList,
  application_resolved: ClipboardList,
  status_changed: ShieldCheck,
  employment_changed: Briefcase,
  education_added: GraduationCap,
};

const eventColors: Record<string, string> = {
  profile_created: 'bg-emerald-100 text-emerald-600',
  profile_updated: 'bg-blue-100 text-blue-600',
  passport_updated: 'bg-violet-100 text-violet-600',
  address_changed: 'bg-amber-100 text-amber-600',
  family_member_added: 'bg-pink-100 text-pink-600',
  family_member_removed: 'bg-red-100 text-red-600',
  document_added: 'bg-cyan-100 text-cyan-600',
  document_updated: 'bg-indigo-100 text-indigo-600',
  benefit_assigned: 'bg-emerald-100 text-emerald-600',
  benefit_revoked: 'bg-red-100 text-red-600',
  application_submitted: 'bg-blue-100 text-blue-600',
  application_resolved: 'bg-emerald-100 text-emerald-600',
  status_changed: 'bg-amber-100 text-amber-600',
  employment_changed: 'bg-slate-100 text-slate-600',
  education_added: 'bg-violet-100 text-violet-600',
};

export function HistoryTab({ citizenId }: HistoryTabProps) {
  const { data: history, isLoading } = useQuery({
    queryKey: ['citizen-history', citizenId],
    queryFn: () => getCitizenHistory(citizenId),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-8 w-8 rounded-full shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-12">Записи истории не найдены</p>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">Хронология действий</h3>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

        <div className="space-y-4">
          {history.map((entry) => {
            const Icon = eventIcons[entry.type] || RefreshCw;
            const colorClass = eventColors[entry.type] || 'bg-gray-100 text-gray-600';

            return (
              <div key={entry.id} className="relative flex gap-4 pl-0">
                {/* Icon */}
                <div
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${colorClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                {/* Content */}
                <Card className="flex-1 border-border/60">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-foreground">{entry.title}</h4>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {entry.description}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0 ml-4">
                        {formatDate(entry.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Выполнил: {entry.performedBy}
                    </p>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
