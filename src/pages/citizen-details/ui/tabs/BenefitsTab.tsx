import { useQuery } from '@tanstack/react-query';
import { getCitizenBenefits } from '@/shared/api/citizens';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Separator } from '@/shared/ui/separator';
import { Skeleton } from '@/shared/ui/skeleton';
import { formatCurrency } from '@/shared/lib/utils';
import { Landmark, Home, Accessibility, Users, Award, HeartHandshake } from 'lucide-react';

interface BenefitsTabProps {
  citizenId: string;
}

const statusTranslations: Record<string, string> = {
  None: 'Нет',
  'Not eligible': 'Не положено',
  'Not a veteran': 'Нет статуса ветерана',
};

function BenefitCard({
  title,
  icon: Icon,
  status,
  amount,
  color,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  status: string;
  amount?: number;
  color: string;
}) {
  const isActive =
    status !== 'None' &&
    status !== 'Нет' &&
    status !== 'Не назначено' &&
    status !== 'Нет статуса ветерана' &&
    status !== 'Not eligible' &&
    status !== 'Not a veteran';

  return (
    <Card className={`border-border/60 ${isActive ? '' : 'opacity-60'}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-medium text-foreground">{title}</h4>
            <p className="text-sm text-muted-foreground mt-0.5">
              {statusTranslations[status] || status}
            </p>
            {amount && (
              <p className="text-lg font-semibold text-foreground mt-1">
                {formatCurrency(amount)}
                <span className="text-xs text-muted-foreground font-normal">/мес</span>
              </p>
            )}
          </div>
          <Badge
            variant="outline"
            className={
              isActive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-gray-100 text-gray-500 border-gray-200'
            }
          >
            {isActive ? 'Активна' : 'Неактивна'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export function BenefitsTab({ citizenId }: BenefitsTabProps) {
  const { data: benefits, isLoading } = useQuery({
    queryKey: ['citizen-benefits', citizenId],
    queryFn: () => getCitizenBenefits(citizenId),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!benefits) {
    return (
      <p className="text-sm text-muted-foreground text-center py-12">
        Записи о льготах отсутствуют
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">Социальные льготы и поддержка</h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <BenefitCard
          title="Пенсия"
          icon={Landmark}
          status={benefits.pensionStatus}
          amount={benefits.pensionAmount}
          color="bg-blue-50 text-blue-600"
        />
        <BenefitCard
          title="Жилищные льготы"
          icon={Home}
          status={benefits.housingBenefits}
          color="bg-emerald-50 text-emerald-600"
        />
        <BenefitCard
          title="Выплаты по инвалидности"
          icon={Accessibility}
          status={benefits.disabilityPayments}
          amount={benefits.disabilityPaymentAmount}
          color="bg-violet-50 text-violet-600"
        />
        <BenefitCard
          title="Семейные льготы"
          icon={Users}
          status={benefits.familyBenefits}
          color="bg-pink-50 text-pink-600"
        />
        <BenefitCard
          title="Статус ветерана"
          icon={Award}
          status={benefits.veteranStatus}
          color="bg-amber-50 text-amber-600"
        />
        <BenefitCard
          title="Социальная поддержка"
          icon={HeartHandshake}
          status={benefits.socialSupportCategory}
          color="bg-cyan-50 text-cyan-600"
        />
      </div>

      {/* Subsidies */}
      {benefits.subsidies.length > 0 && !benefits.subsidies.includes('None') && (
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Действующие субсидии</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="pt-3">
            <div className="flex flex-wrap gap-2">
              {benefits.subsidies
                .filter((s) => s !== 'None')
                .map((subsidy) => (
                  <Badge
                    key={subsidy}
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-200"
                  >
                    {subsidy}
                  </Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
