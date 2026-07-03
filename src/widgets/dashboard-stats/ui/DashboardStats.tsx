import { memo } from 'react';
import { Users, UserCheck, FileText, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/shared/ui/card';
import { Skeleton } from '@/shared/ui/skeleton';
import type { DashboardStats as DashboardStatsType } from '@/shared/types';

interface DashboardStatsProps {
  stats?: DashboardStatsType;
  isLoading: boolean;
}

export const DashboardStats = memo(function DashboardStats({ stats, isLoading }: DashboardStatsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-border/60">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-6 w-12" />
                </div>
              </div>
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const {
    totalCitizens,
    activeCitizens,
    restrictedCitizens,
    maleCitizens,
    femaleCitizens,
    averageAge,
    newRegistrationsThisMonth,
    totalApplications,
    pendingApplications,
  } = stats;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Citizens */}
      <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-card">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400">
              <Users className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Граждане</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-foreground leading-none">
                  {totalCitizens.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <TrendingUp className="h-3 w-3" />
                  +4.2%
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/40 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {activeCitizens} Активно
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {restrictedCitizens} С ограничениями
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Card 2: Gender */}
      <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-card">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400">
              <UserCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Гендерный состав</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-foreground leading-none">
                  {(maleCitizens + femaleCitizens).toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <TrendingUp className="h-3 w-3" />
                  +1.8%
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/40 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              {maleCitizens} Мужчин
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-pink-500" />
              {femaleCitizens} Женщин
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Card 3: Applications */}
      <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-card">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/20 dark:text-cyan-400">
              <FileText className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Всего заявлений</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-foreground leading-none">
                  {totalApplications.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <TrendingUp className="h-3 w-3" />
                  +12.4%
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/40 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              {pendingApplications} В работе
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              {totalApplications - pendingApplications} Закрыто
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Card 4: Activity & Age */}
      <Card className="hover:shadow-md transition-all duration-200 border-border/60 bg-card">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400">
              <Calendar className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Новых за месяц</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold text-foreground leading-none">
                  {newRegistrationsThisMonth}
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <TrendingUp className="h-3 w-3" />
                  +15.0%
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-violet-500" />
              Ср. возраст
            </span>
            <span className="font-semibold text-foreground">
              {averageAge} лет
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
});
