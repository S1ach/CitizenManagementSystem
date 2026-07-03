import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { toast } from 'sonner';
import type { Citizen } from '@/entities/citizen/model/types';
import { useQueryClient } from '@tanstack/react-query';
import { updateCitizen } from '@/shared/api/citizens';

const citizenFormSchema = z.object({
  fullName: z.string().min(2, 'ФИО должно содержать минимум 2 символа'),
  email: z.string().email('Некорректный адрес электронной почты'),
  phone: z.string().min(10, 'Телефон должен содержать минимум 10 символов'),
  birthDate: z.string().min(1, 'Дата рождения обязательна'),
  gender: z.enum(['male', 'female']),
  citizenship: z.string().min(1, 'Гражданство обязательно'),
  nationality: z.string().min(1, 'Национальность обязательна'),
  maritalStatus: z.string().min(1, 'Семейное положение обязательно'),
  region: z.string().min(1, 'Регион обязателен'),
  city: z.string().min(1, 'Город обязателен'),
  registrationAddress: z.string().min(5, 'Адрес должен содержать минимум 5 символов'),
  residenceAddress: z.string().min(5, 'Адрес должен содержать минимум 5 символов'),
  inn: z.string().length(12, 'ИНН должен содержать 12 цифр'),
  snils: z.string().min(11, 'СНИЛС обязателен'),
  passportSeries: z.string().min(4, 'Серия паспорта обязательна'),
  passportNumber: z.string().length(6, 'Номер паспорта должен содержать 6 цифр'),
  passportIssuedBy: z.string().min(5, 'Кем выдан обязательно'),
  passportIssueDate: z.string().min(1, 'Дата выдачи обязательна'),
  militaryStatus: z.string(),
  comments: z.string().optional(),
  telegram: z.string().optional(),
});

type CitizenFormValues = z.infer<typeof citizenFormSchema>;

interface EditCitizenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  citizen: Citizen;
}

export function EditCitizenDialog({ open, onOpenChange, citizen }: EditCitizenDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CitizenFormValues>({
    resolver: zodResolver(citizenFormSchema),
    defaultValues: {
      fullName: citizen.fullName,
      email: citizen.email,
      phone: citizen.phone,
      birthDate: citizen.birthDate,
      gender: citizen.gender,
      citizenship: citizen.citizenship,
      nationality: citizen.nationality,
      maritalStatus: citizen.maritalStatus,
      region: citizen.region,
      city: citizen.city,
      registrationAddress: citizen.registrationAddress,
      residenceAddress: citizen.residenceAddress,
      inn: citizen.inn,
      snils: citizen.snils,
      passportSeries: citizen.passportSeries,
      passportNumber: citizen.passportNumber,
      passportIssuedBy: citizen.passportIssuedBy,
      passportIssueDate: citizen.passportIssueDate,
      militaryStatus: citizen.militaryStatus,
      comments: citizen.comments,
      telegram: citizen.telegram || '',
    },
  });

  const queryClient = useQueryClient();

  const onSubmit = async (data: CitizenFormValues) => {
    try {
      await updateCitizen(citizen.id, data);
      queryClient.invalidateQueries({ queryKey: ['citizen', citizen.id] });
      queryClient.invalidateQueries({ queryKey: ['citizens'] });
      queryClient.invalidateQueries({ queryKey: ['citizen-history', citizen.id] });
      toast.success('Профиль гражданина успешно обновлён');
      onOpenChange(false);
    } catch (error) {
      toast.error('Ошибка при обновлении профиля');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto p-8">
        <DialogHeader>
          <DialogTitle>Редактирование профиля гражданина</DialogTitle>
          <DialogDescription>
            Обновите информацию о гражданине. Изменения будут сохранены в системе.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">
              Персональные данные
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="fullName">ФИО</Label>
                <Input id="fullName" {...register('fullName')} />
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="birthDate">Дата рождения</Label>
                <Input id="birthDate" type="date" {...register('birthDate')} />
                {errors.birthDate && (
                  <p className="text-xs text-destructive">{errors.birthDate.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Пол</Label>
                <Select
                  defaultValue={citizen.gender}
                  onValueChange={(v) => setValue('gender', v as 'male' | 'female')}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Мужской</SelectItem>
                    <SelectItem value="female">Женский</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="citizenship">Гражданство</Label>
                <Input id="citizenship" {...register('citizenship')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nationality">Национальность</Label>
                <Input id="nationality" {...register('nationality')} />
              </div>
            </div>
          </div>

          {/* Contacts */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">
              Контакты
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" {...register('phone')} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="telegram">Telegram</Label>
                <Input id="telegram" placeholder="@username" {...register('telegram')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="region">Регион</Label>
                <Input id="region" {...register('region')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="city">Город</Label>
                <Input id="city" {...register('city')} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="registrationAddress">Адрес регистрации</Label>
                <Input id="registrationAddress" {...register('registrationAddress')} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="residenceAddress">Адрес проживания</Label>
                <Input id="residenceAddress" {...register('residenceAddress')} />
              </div>
            </div>
          </div>

          {/* Identification */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">
              Удостоверение личности
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="inn">ИНН</Label>
                <Input id="inn" {...register('inn')} />
                {errors.inn && <p className="text-xs text-destructive">{errors.inn.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="snils">СНИЛС</Label>
                <Input id="snils" {...register('snils')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportSeries">Серия паспорта</Label>
                <Input id="passportSeries" {...register('passportSeries')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportNumber">Номер паспорта</Label>
                <Input id="passportNumber" {...register('passportNumber')} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="passportIssuedBy">Паспорт выдан</Label>
                <Input id="passportIssuedBy" {...register('passportIssuedBy')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportIssueDate">Дата выдачи</Label>
                <Input id="passportIssueDate" type="date" {...register('passportIssueDate')} />
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-1.5">
            <Label htmlFor="comments">Комментарии</Label>
            <Textarea id="comments" rows={3} {...register('comments')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Сохранение...' : 'Сохранить изменения'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
