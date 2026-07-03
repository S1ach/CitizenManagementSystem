import { useQuery } from '@tanstack/react-query';
import { getCitizenFamily } from '@/shared/api/citizens';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { Badge } from '@/shared/ui/badge';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatDate, calculateAge } from '@/shared/lib/utils';
import { Inbox } from 'lucide-react';

interface FamilyTabProps {
  citizenId: string;
}

export function FamilyTab({ citizenId }: FamilyTabProps) {
  const { data: family, isLoading } = useQuery({
    queryKey: ['citizen-family', citizenId],
    queryFn: () => getCitizenFamily(citizenId),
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
      <h3 className="text-sm font-semibold text-foreground">Члены семьи ({family?.length || 0})</h3>

      {family && family.length > 0 ? (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="text-xs font-semibold">Родство</TableHead>
                <TableHead className="text-xs font-semibold">ФИО</TableHead>
                <TableHead className="text-xs font-semibold">Дата рождения</TableHead>
                <TableHead className="text-xs font-semibold">Возраст</TableHead>
                <TableHead className="text-xs font-semibold">Телефон</TableHead>
                <TableHead className="text-xs font-semibold">Род занятий</TableHead>
                <TableHead className="text-xs font-semibold">Статус</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {family.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      {member.relationship}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium text-sm">{member.fullName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(member.birthDate)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {calculateAge(member.birthDate)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{member.phone}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {member.occupation}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        member.status === 'Жив(а)' || member.status === 'Living'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : member.status === 'Умер(ла)' || member.status === 'Deceased'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-gray-100 text-gray-600 border-gray-200'
                      }
                    >
                      {member.status}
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
          <p className="text-sm text-muted-foreground">Члены семьи не найдены</p>
        </div>
      )}
    </div>
  );
}
