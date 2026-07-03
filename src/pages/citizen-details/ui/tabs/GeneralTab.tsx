import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Separator } from '@/shared/ui/separator';
import { formatDate } from '@/shared/lib/utils';
import type { Citizen } from '@/entities/citizen/model/types';
import { User, Phone, CreditCard, Info } from 'lucide-react';

interface GeneralTabProps {
  citizen: Citizen;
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

function SectionCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <Separator />
      <CardContent className="pt-4">
        <dl className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">{children}</dl>
      </CardContent>
    </Card>
  );
}

export function GeneralTab({ citizen }: GeneralTabProps) {
  return (
    <div className="space-y-4">
      {/* Personal Information */}
      <SectionCard title="Персональные данные" icon={User}>
        <InfoField label="ФИО" value={citizen.fullName} />
        <InfoField label="Пол" value={citizen.gender === 'male' ? 'Мужской' : 'Женский'} />
        <InfoField label="Дата рождения" value={formatDate(citizen.birthDate)} />
        <InfoField label="Место рождения" value={citizen.birthPlace} />
        <InfoField label="Гражданство" value={citizen.citizenship} />
        <InfoField label="Национальность" value={citizen.nationality} />
        <InfoField label="Семейное положение" value={citizen.maritalStatus} />
      </SectionCard>

      {/* Contacts */}
      <SectionCard title="Контакты" icon={Phone}>
        <InfoField label="Телефон" value={citizen.phone} />
        <InfoField label="Email" value={citizen.email} />
        <InfoField label="Регион" value={citizen.region} />
        <InfoField label="Город" value={citizen.city} />
        <InfoField label="Адрес регистрации" value={citizen.registrationAddress} />
        <InfoField label="Адрес проживания" value={citizen.residenceAddress} />
      </SectionCard>

      {/* Identification */}
      <SectionCard title="Удостоверение личности" icon={CreditCard}>
        <InfoField label="ИНН" value={citizen.inn} />
        <InfoField label="СНИЛС" value={citizen.snils} />
        <InfoField label="Серия паспорта" value={citizen.passportSeries} />
        <InfoField label="Номер паспорта" value={citizen.passportNumber} />
        <InfoField label="Паспорт выдан" value={citizen.passportIssuedBy} />
        <InfoField label="Дата выдачи паспорта" value={formatDate(citizen.passportIssueDate)} />
        <InfoField
          label="Срок действия паспорта"
          value={formatDate(citizen.passportExpirationDate)}
        />
      </SectionCard>

      {/* Additional Information */}
      <SectionCard title="Дополнительная информация" icon={Info}>
        <InfoField label="Воинский учёт" value={citizen.militaryStatus} />
        <InfoField label="Социальный статус" value={citizen.socialStatus} />
        <InfoField label="Статус занятости" value={citizen.employmentStatus} />
        <div className="col-span-full">
          <InfoField label="Комментарии" value={citizen.comments} />
        </div>
      </SectionCard>
    </div>
  );
}
