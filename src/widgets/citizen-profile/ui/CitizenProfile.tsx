import { useState } from 'react';
import { Card, CardContent } from '@/shared/ui/card';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';
import { Edit, Printer, Download, FilePlus, Phone, Mail, MapPin, Calendar, Send } from 'lucide-react';
import { calculateAge, getInitials } from '@/shared/lib/utils';
import type { Citizen } from '@/entities/citizen/model/types';
import { EditCitizenDialog } from '@/features/citizen-form/ui/EditCitizenDialog';
import { CreateApplicationDialog } from '@/features/citizen-form/ui/CreateApplicationDialog';
import { cn } from '@/shared/lib/utils';

interface CitizenProfileProps {
  citizen: Citizen;
}

const statusColors: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900',
  archived: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700',
  restricted: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900',
  deceased: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900',
};

const statusLabels: Record<string, string> = {
  active: 'Активен',
  archived: 'Архивирован',
  restricted: 'Ограничен',
  deceased: 'Скончался',
};

export function CitizenProfile({ citizen }: CitizenProfileProps) {
  const age = calculateAge(citizen.birthDate);
  const [editOpen, setEditOpen] = useState(false);
  const [applicationOpen, setApplicationOpen] = useState(false);

  return (
    <>
      <Card className="border-border/60 shadow-md">
        <CardContent className="p-6">
          <div className="flex flex-col">
            {/* Header info / Avatar */}
            <div className="flex flex-col items-center text-center pb-5 border-b border-border/50">
              <Avatar className="h-24 w-24 mb-3 shrink-0 ring-2 ring-primary/10">
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                  {getInitials(citizen.fullName)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-lg font-bold text-foreground leading-tight px-1 mb-1">
                {citizen.fullName}
              </h2>
              <Badge variant="outline" className={cn('mt-1 px-2.5 py-0.5 text-xs font-semibold', statusColors[citizen.status])}>
                {statusLabels[citizen.status] || citizen.status}
              </Badge>
            </div>

            {/* Parameter lists */}
            <div className="py-5 space-y-4 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0" />Возраст</span>
                <span className="text-foreground font-medium">{age} лет</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />Город</span>
                <span className="text-foreground font-medium truncate max-w-[150px]">{citizen.city}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" />Телефон</span>
                <span className="text-foreground font-mono font-medium">{citizen.phone}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" />Email</span>
                <span className="text-foreground font-medium truncate max-w-[150px]" title={citizen.email}>{citizen.email}</span>
              </div>
              {citizen.telegram && (
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="flex items-center gap-2"><Send className="h-4 w-4 shrink-0 text-sky-500" />Telegram</span>
                  <span className="text-sky-600 font-semibold font-mono">{citizen.telegram}</span>
                </div>
              )}

              <Separator className="my-2" />

              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>ИНН</span>
                <span className="font-mono text-foreground font-semibold">{citizen.inn}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>СНИЛС</span>
                <span className="font-mono text-foreground font-semibold">{citizen.snils}</span>
              </div>
            </div>

            {/* Quick Actions Stack */}
            <div className="flex flex-col gap-2 pt-5 border-t border-border/50 w-full">
              <Button
                size="sm"
                className="w-full gap-1.5 justify-center shadow-sm"
                onClick={() => setApplicationOpen(true)}
              >
                <FilePlus className="h-4 w-4" />
                Создать заявление
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1.5 justify-center"
                onClick={() => setEditOpen(true)}
              >
                <Edit className="h-4 w-4" />
                Редактировать
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1.5 justify-center text-muted-foreground"
                disabled
              >
                <Printer className="h-4 w-4" />
                Печать
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1.5 justify-center text-muted-foreground"
                disabled
              >
                <Download className="h-4 w-4" />
                Экспорт данных
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <EditCitizenDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        citizen={citizen}
      />
      <CreateApplicationDialog
        open={applicationOpen}
        onOpenChange={setApplicationOpen}
        citizenId={citizen.id}
        citizenName={citizen.fullName}
      />
    </>
  );
}
