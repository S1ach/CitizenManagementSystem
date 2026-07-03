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
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { createApplication } from '@/shared/api/citizens';

const applicationFormSchema = z.object({
  category: z.string().min(1, 'Категория обязательна'),
  priority: z.enum(['low', 'medium', 'high']),
  description: z.string().min(10, 'Описание должно содержать минимум 10 символов'),
});

type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

interface CreateApplicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  citizenId: string;
  citizenName: string;
}

const APPLICATION_CATEGORIES = [
  'Паспортные услуги',
  'Социальные льготы',
  'Жильё',
  'Налоговый запрос',
  'Медицинские услуги',
  'Образовательный грант',
  'Справка о трудоустройстве',
  'Регистрация по адресу',
  'Семейный статус',
  'Заявление на пенсию',
  'Установление инвалидности',
  'Льготы ветеранам',
];

export function CreateApplicationDialog({
  open,
  onOpenChange,
  citizenId,
  citizenName,
}: CreateApplicationDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      category: '',
      priority: 'medium',
      description: '',
    },
  });

  const queryClient = useQueryClient();

  const onSubmit = async (data: ApplicationFormValues) => {
    try {
      await createApplication(citizenId, data);
      queryClient.invalidateQueries({ queryKey: ['citizen-applications', citizenId] });
      queryClient.invalidateQueries({ queryKey: ['citizen-history', citizenId] });
      queryClient.invalidateQueries({ queryKey: ['high-priority-applications'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });

      // Compute expected request number locally just for the toast (mimics server behavior)
      const requestNumber = `REQ-${Date.now().toString().slice(-8)}`;
      toast.success(`Заявление ${requestNumber} успешно создано`);
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error('Ошибка при создании заявления');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Создание заявления</DialogTitle>
          <DialogDescription>Создать новое заявление для {citizenName}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Категория</Label>
            <Select onValueChange={(v) => setValue('category', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите категорию" />
              </SelectTrigger>
              <SelectContent>
                {APPLICATION_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Приоритет</Label>
            <Select
              defaultValue="medium"
              onValueChange={(v) => setValue('priority', v as 'low' | 'medium' | 'high')}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Низкий</SelectItem>
                <SelectItem value="medium">Средний</SelectItem>
                <SelectItem value="high">Высокий</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="app-description">Описание</Label>
            <Textarea
              id="app-description"
              rows={4}
              placeholder="Опишите детали заявления..."
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Создание...' : 'Создать заявление'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
