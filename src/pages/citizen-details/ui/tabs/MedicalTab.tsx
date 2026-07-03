import { useQuery } from '@tanstack/react-query';
import { getCitizenMedical } from '@/shared/api/citizens';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Separator } from '@/shared/ui/separator';
import { Skeleton } from '@/shared/ui/skeleton';
import {
  Heart,
  Stethoscope,
  AlertTriangle,
  Shield,
  Phone,
  Syringe,
} from 'lucide-react';

interface MedicalTabProps {
  citizenId: string;
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </dt>
      <dd className="text-sm text-foreground">{value || '—'}</dd>
    </div>
  );
}

export function MedicalTab({ citizenId }: MedicalTabProps) {
  const { data: medical, isLoading } = useQuery({
    queryKey: ['citizen-medical', citizenId],
    queryFn: () => getCitizenMedical(citizenId),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!medical) {
    return (
      <p className="text-sm text-muted-foreground text-center py-12">
        Медицинские записи отсутствуют
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* General Health */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Heart className="h-4 w-4 text-red-500" />
            Общее состояние здоровья
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4 space-y-4">
          <InfoField label="Группа крови" value={medical.bloodType} />
          <InfoField label="Инвалидность" value={medical.disability} />
          {medical.disabilityGroup && (
            <InfoField label="Группа инвалидности" value={medical.disabilityGroup} />
          )}
          <InfoField label="Последний осмотр" value={medical.lastCheckupDate} />
        </CardContent>
      </Card>

      {/* Allergies & Chronic Diseases */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Аллергии и хронические заболевания
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Аллергии
            </p>
            <div className="flex flex-wrap gap-1.5">
              {medical.allergies.length > 0 ? (
                medical.allergies.map((allergy) => (
                  <Badge key={allergy} variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                    {allergy}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">Нет</span>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Хронические заболевания
            </p>
            <div className="flex flex-wrap gap-1.5">
              {medical.chronicDiseases.length > 0 ? (
                medical.chronicDiseases.map((disease) => (
                  <Badge key={disease} variant="outline" className="bg-red-50 text-red-700 border-red-200">
                    {disease}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">Нет</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Insurance */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-500" />
            Страхование
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4 space-y-4">
          <InfoField label="Номер страховки" value={medical.insuranceNumber} />
          <InfoField label="Страховая компания" value={medical.insuranceCompany} />
        </CardContent>
      </Card>

      {/* Emergency Contact & Vaccination */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-emerald-500" />
            Экстренные контакты и вакцинация
          </CardTitle>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4 space-y-4">
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{medical.emergencyContactName}</p>
              <p className="text-xs text-muted-foreground">{medical.emergencyContactPhone}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Syringe className="h-3.5 w-3.5 text-muted-foreground" />
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Статус вакцинации
              </p>
              <Badge
                variant="outline"
                className={
                  medical.vaccinationStatus.includes('Fully') ||
                  medical.vaccinationStatus.includes('Полностью') ||
                  medical.vaccinationStatus.includes('ревакцинация')
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }
              >
                {medical.vaccinationStatus}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
