import { useQuery } from '@tanstack/react-query';
import { DashboardStats } from '@/widgets/dashboard-stats/ui/DashboardStats';
import { DashboardCharts } from '@/widgets/dashboard-charts/ui/DashboardCharts';
import { RecentActivity } from '@/widgets/recent-activity/ui/RecentActivity';
import {
  getDashboardStats,
  getRecentCitizens,
  getHighPriorityApplications,
} from '@/shared/api/citizens';

export function DashboardPage() {
  const statsQuery = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
  });

  const recentQuery = useQuery({
    queryKey: ['recent-citizens'],
    queryFn: () => getRecentCitizens(5),
  });

  const highPriorityQuery = useQuery({
    queryKey: ['high-priority-applications'],
    queryFn: getHighPriorityApplications,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Панель управления</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Обзор записей граждан и активности системы
        </p>
      </div>

      <DashboardStats stats={statsQuery.data} isLoading={statsQuery.isLoading} />

      <DashboardCharts />

      <RecentActivity
        recentCitizens={recentQuery.data}
        highPriorityApplications={highPriorityQuery.data}
        isLoading={recentQuery.isLoading}
      />
    </div>
  );
}
