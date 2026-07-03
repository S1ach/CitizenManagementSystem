import { useQuery } from '@tanstack/react-query';
import { getCitizenEducation } from '@/shared/api/citizens';
import { Card, CardContent } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Skeleton } from '@/shared/ui/skeleton';
import { GraduationCap, Inbox } from 'lucide-react';

interface EducationTabProps {
  citizenId: string;
}

const statusColors: Record<string, string> = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'Dropped Out': 'bg-red-50 text-red-700 border-red-200',
};

const statusLabels: Record<string, string> = {
  Completed: 'Завершено',
  'In Progress': 'В процессе',
  'Dropped Out': 'Не окончено',
};

export function EducationTab({ citizenId }: EducationTabProps) {
  const { data: education, isLoading } = useQuery({
    queryKey: ['citizen-education', citizenId],
    queryFn: () => getCitizenEducation(citizenId),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!education || education.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 border border-border rounded-lg">
        <Inbox className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">Записи об образовании не найдены</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">
        Записи об образовании ({education.length})
      </h3>
      <div className="grid gap-3">
        {education.map((record) => (
          <Card key={record.id} className="border-border/60">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
                    <GraduationCap className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground">{record.institution}</h4>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {record.degree} · {record.specialization}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {record.startYear} – {record.graduationYear}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className={statusColors[record.status] || ''}>
                  {statusLabels[record.status] || record.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
