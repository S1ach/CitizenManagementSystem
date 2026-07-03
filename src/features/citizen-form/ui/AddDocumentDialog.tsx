import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { addDocument, updateDocument } from '@/shared/api/citizens';
import type { CitizenDocument } from '@/entities/document/model/types';

const documentFormSchema = z.object({
  type: z.string().min(1, 'Тип документа обязателен'),
  series: z.string().min(1, 'Серия обязательна'),
  number: z.string().min(1, 'Номер обязателен'),
  issuedBy: z.string().min(3, 'Кем выдан обязательно'),
  issueDate: z.string().min(1, 'Дата выдачи обязательна'),
  expirationDate: z.string().min(1, 'Срок действия обязателен'),
});

type DocumentFormValues = z.infer<typeof documentFormSchema>;

interface AddDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  citizenId: string;
  document?: CitizenDocument;
}

const DOCUMENT_TYPES = [
  'Внутренний паспорт',
  'Загранпаспорт',
  'Свидетельство о рождении',
  'Водительское удостоверение',
  'Военный билет',
  'Пенсионное удостоверение',
  'Студенческий билет',
  'Свидетельство ИНН',
  'Страховой полис',
];

export function AddDocumentDialog({
  open,
  onOpenChange,
  citizenId,
  document,
}: AddDocumentDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DocumentFormValues>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      type: '',
      series: '',
      number: '',
      issuedBy: '',
      issueDate: '',
      expirationDate: '',
    },
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    if (document && open) {
      reset({
        type: document.type,
        series: document.series,
        number: document.number,
        issuedBy: document.issuedBy,
        issueDate: document.issueDate,
        expirationDate: document.expirationDate,
      });
    } else if (!open) {
      reset({
        type: '',
        series: '',
        number: '',
        issuedBy: '',
        issueDate: '',
        expirationDate: '',
      });
    }
  }, [document, open, reset]);

  const onSubmit = async (data: DocumentFormValues) => {
    try {
      if (document) {
        await updateDocument(citizenId, document.id, data);
        queryClient.invalidateQueries({ queryKey: ['citizen-documents', citizenId] });
        queryClient.invalidateQueries({ queryKey: ['citizen-history', citizenId] });
        toast.success('Документ успешно обновлен');
      } else {
        await addDocument(citizenId, {
          ...data,
          status: 'Active',
        });
        queryClient.invalidateQueries({ queryKey: ['citizen-documents', citizenId] });
        queryClient.invalidateQueries({ queryKey: ['citizen-history', citizenId] });
        toast.success('Документ успешно добавлен');
      }
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(document ? 'Ошибка при обновлении документа' : 'Ошибка при добавлении документа');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{document ? 'Редактировать документ' : 'Добавить документ'}</DialogTitle>
          <DialogDescription>
            {document
              ? 'Внесите изменения в данные документа.'
              : 'Зарегистрировать новый документ для данного гражданина.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Тип документа</Label>
            <Select value={watch('type')} onValueChange={(v) => setValue('type', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите тип документа" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.type && <p className="text-xs text-destructive">{errors.type.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-series">Серия</Label>
              <Input id="doc-series" placeholder="0000" {...register('series')} />
              {errors.series && <p className="text-xs text-destructive">{errors.series.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-number">Номер</Label>
              <Input id="doc-number" placeholder="000000" {...register('number')} />
              {errors.number && <p className="text-xs text-destructive">{errors.number.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="doc-issuedBy">Кем выдан</Label>
            <Input id="doc-issuedBy" placeholder="Орган выдачи" {...register('issuedBy')} />
            {errors.issuedBy && (
              <p className="text-xs text-destructive">{errors.issuedBy.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-issueDate">Дата выдачи</Label>
              <Input id="doc-issueDate" type="date" {...register('issueDate')} />
              {errors.issueDate && (
                <p className="text-xs text-destructive">{errors.issueDate.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-expirationDate">Срок действия</Label>
              <Input id="doc-expirationDate" type="date" {...register('expirationDate')} />
              {errors.expirationDate && (
                <p className="text-xs text-destructive">{errors.expirationDate.message}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? document
                  ? 'Сохранение...'
                  : 'Добавление...'
                : document
                  ? 'Сохранить изменения'
                  : 'Добавить документ'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
