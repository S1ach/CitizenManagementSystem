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
import { useQueryClient } from '@tanstack/react-query';
import { addCitizen } from '@/shared/api/citizens';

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

interface AddCitizenDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddCitizenDialog({ open, onOpenChange }: AddCitizenDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CitizenFormValues>({
    resolver: zodResolver(citizenFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      birthDate: '',
      gender: 'male',
      citizenship: 'РФ',
      nationality: 'Русский',
      maritalStatus: 'Холост / Не замужем',
      region: '',
      city: '',
      registrationAddress: '',
      residenceAddress: '',
      inn: '',
      snils: '',
      passportSeries: '',
      passportNumber: '',
      passportIssuedBy: '',
      passportIssueDate: '',
      militaryStatus: 'Не военнообязанный',
      comments: '',
      telegram: '',
    },
  });

  const queryClient = useQueryClient();

  const onSubmit = async (data: CitizenFormValues) => {
    try {
      await addCitizen({
        ...data,
        comments: data.comments || '',
      });
      queryClient.invalidateQueries({ queryKey: ['citizens'] });
      toast.success('Гражданин успешно добавлен');
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error('Ошибка при добавлении гражданина');
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) reset();
        onOpenChange(val);
      }}
    >
      <DialogContent className="sm:max-w-4xl max-h-[85vh] overflow-y-auto p-8">
        <DialogHeader>
          <DialogTitle>Добавление нового гражданина</DialogTitle>
          <DialogDescription>
            Заполните форму для регистрации нового гражданина в системе.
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
                <Input id="fullName" placeholder="Иванов Иван Иванович" {...register('fullName')} />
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
                  defaultValue="male"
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
                {errors.citizenship && (
                  <p className="text-xs text-destructive">{errors.citizenship.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nationality">Национальность</Label>
                <Input id="nationality" {...register('nationality')} />
                {errors.nationality && (
                  <p className="text-xs text-destructive">{errors.nationality.message}</p>
                )}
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
                <Input id="phone" placeholder="+79991112233" {...register('phone')} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@mail.ru"
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="telegram">Telegram</Label>
                <Input id="telegram" placeholder="@username" {...register('telegram')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="region">Регион</Label>
                <Input id="region" placeholder="Московская область" {...register('region')} />
                {errors.region && (
                  <p className="text-xs text-destructive">{errors.region.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="city">Город</Label>
                <Input id="city" placeholder="Москва" {...register('city')} />
                {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="registrationAddress">Адрес регистрации</Label>
                <Input
                  id="registrationAddress"
                  placeholder="г. Москва, ул. Ленина, д. 1, кв. 10"
                  {...register('registrationAddress')}
                />
                {errors.registrationAddress && (
                  <p className="text-xs text-destructive">{errors.registrationAddress.message}</p>
                )}
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="residenceAddress">Адрес проживания</Label>
                <Input
                  id="residenceAddress"
                  placeholder="г. Москва, ул. Ленина, д. 1, кв. 10"
                  {...register('residenceAddress')}
                />
                {errors.residenceAddress && (
                  <p className="text-xs text-destructive">{errors.residenceAddress.message}</p>
                )}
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
                <Input id="inn" placeholder="12 цифр" {...register('inn')} />
                {errors.inn && <p className="text-xs text-destructive">{errors.inn.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="snils">СНИЛС</Label>
                <Input id="snils" placeholder="11 цифр" {...register('snils')} />
                {errors.snils && <p className="text-xs text-destructive">{errors.snils.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportSeries">Серия паспорта</Label>
                <Input id="passportSeries" placeholder="4 цифры" {...register('passportSeries')} />
                {errors.passportSeries && (
                  <p className="text-xs text-destructive">{errors.passportSeries.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportNumber">Номер паспорта</Label>
                <Input id="passportNumber" placeholder="6 цифр" {...register('passportNumber')} />
                {errors.passportNumber && (
                  <p className="text-xs text-destructive">{errors.passportNumber.message}</p>
                )}
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="passportIssuedBy">Паспорт выдан</Label>
                <Input
                  id="passportIssuedBy"
                  placeholder="УМВД по городу..."
                  {...register('passportIssuedBy')}
                />
                {errors.passportIssuedBy && (
                  <p className="text-xs text-destructive">{errors.passportIssuedBy.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="passportIssueDate">Дата выдачи</Label>
                <Input id="passportIssueDate" type="date" {...register('passportIssueDate')} />
                {errors.passportIssueDate && (
                  <p className="text-xs text-destructive">{errors.passportIssueDate.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Семейное положение</Label>
                <Select
                  defaultValue="Холост / Не замужем"
                  onValueChange={(v) => setValue('maritalStatus', v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Холост / Не замужем">Холост / Не замужем</SelectItem>
                    <SelectItem value="Женат / Замужем">Женат / Замужем</SelectItem>
                    <SelectItem value="Разведен / Разведена">Разведен / Разведена</SelectItem>
                    <SelectItem value="Вдовец / Вдова">Вдовец / Вдова</SelectItem>
                    <SelectItem value="Гражданский брак">Гражданский брак</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="space-y-1.5">
            <Label htmlFor="comments">Комментарии</Label>
            <Textarea
              id="comments"
              rows={3}
              placeholder="Дополнительная информация..."
              {...register('comments')}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Добавление...' : 'Добавить'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
