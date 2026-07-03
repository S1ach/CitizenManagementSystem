import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/tabs';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Separator } from '@/shared/ui/separator';
import { User, Settings, ShieldAlert, KeyRound, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';

interface AdminProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTab?: string;
}

export function AdminProfileDialog({
  open,
  onOpenChange,
  initialTab = 'profile',
}: AdminProfileDialogProps) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync state with prop when dialog opens
  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Профиль успешно обновлен (демо-режим)');
    onOpenChange(false);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Настройки успешно сохранены (демо-режим)');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 pb-2 border-b border-border">
          <DialogTitle>Настройки аккаунта</DialogTitle>
          <DialogDescription>
            Управление персональными данными администратора и параметрами системы.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex overflow-hidden min-h-[400px]">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            orientation="vertical"
            className="flex-1 flex group-data-[orientation=vertical]/tabs:flex-row"
          >
            {/* Left Tabs List */}
            <div className="w-56 bg-muted/30 border-r border-border p-4 flex flex-col gap-2">
              <TabsList className="flex flex-col w-full bg-transparent gap-1 p-0">
                <TabsTrigger
                  value="profile"
                  className="w-full justify-start px-3 py-2 rounded-md hover:bg-muted text-sm font-medium transition-colors"
                >
                  <User className="h-4 w-4 mr-2" />
                  Профиль
                </TabsTrigger>
                <TabsTrigger
                  value="settings"
                  className="w-full justify-start px-3 py-2 rounded-md hover:bg-muted text-sm font-medium transition-colors"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Система
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Right Contents */}
            <div className="flex-1 p-6 overflow-y-auto">
              {/* Profile Tab Content */}
              <TabsContent value="profile" className="mt-0 space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-2 border-primary/20">
                    <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                      АД
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">Александр Дмитриев</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Главный администратор системы
                    </p>
                  </div>
                </div>

                <Separator />

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="admin-lastname">Фамилия</Label>
                      <Input id="admin-lastname" defaultValue="Дмитриев" required />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="admin-firstname">Имя</Label>
                      <Input id="admin-firstname" defaultValue="Александр" required />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-email">Email адрес</Label>
                    <Input
                      id="admin-email"
                      type="email"
                      defaultValue="a.dmitriev@gov.ru"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-phone">Телефон</Label>
                    <Input id="admin-phone" type="tel" defaultValue="+7 (999) 012-34-56" required />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="admin-dept">Департамент</Label>
                    <Input
                      id="admin-dept"
                      defaultValue="Департамент информационных технологий"
                      readOnly
                      className="bg-muted/50 cursor-not-allowed"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                      Отмена
                    </Button>
                    <Button type="submit">Сохранить изменения</Button>
                  </div>
                </form>
              </TabsContent>

              {/* Settings Tab Content */}
              <TabsContent value="settings" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Системные параметры</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Конфигурация окружения и безопасности реестра
                  </p>
                </div>

                <Separator />

                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
                      <KeyRound className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <Label htmlFor="set-2fa" className="font-semibold cursor-pointer">
                          Двухфакторная аутентификация
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Требовать SMS-код при авторизации в системе
                        </p>
                        <input
                          id="set-2fa"
                          type="checkbox"
                          defaultChecked
                          className="mt-2 h-4 w-4 text-primary accent-primary cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
                      <Bell className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <Label htmlFor="set-notif" className="font-semibold cursor-pointer">
                          Email-уведомления
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Получать отчеты о новых зарегистрированных гражданах
                        </p>
                        <input
                          id="set-notif"
                          type="checkbox"
                          defaultChecked
                          className="mt-2 h-4 w-4 text-primary accent-primary cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20">
                      <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <Label htmlFor="set-audit" className="font-semibold cursor-pointer">
                          Журнал аудита безопасности
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Логировать все действия сотрудников в системе
                        </p>
                        <input
                          id="set-audit"
                          type="checkbox"
                          defaultChecked
                          className="mt-2 h-4 w-4 text-primary accent-primary cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                      Отмена
                    </Button>
                    <Button type="submit">Сохранить параметры</Button>
                  </div>
                </form>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
