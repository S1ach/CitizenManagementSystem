import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getCitizenById } from '@/shared/api/citizens';
import { CitizenProfile } from '@/widgets/citizen-profile/ui/CitizenProfile';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { Skeleton } from '@/shared/ui/skeleton';
import { Button } from '@/shared/ui/button';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { GeneralTab } from './tabs/GeneralTab';
import { DocumentsTab } from './tabs/DocumentsTab';
import { FamilyTab } from './tabs/FamilyTab';
import { EducationTab } from './tabs/EducationTab';
import { EmploymentTab } from './tabs/EmploymentTab';
import { MedicalTab } from './tabs/MedicalTab';
import { BenefitsTab } from './tabs/BenefitsTab';
import { ApplicationsTab } from './tabs/ApplicationsTab';
import { HistoryTab } from './tabs/HistoryTab';

export function CitizenDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: citizen,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['citizen', id],
    queryFn: () => getCitizenById(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Back Button Skeleton */}
        <Skeleton className="h-8 w-32" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side Skeleton: Tabs & Content */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <div className="flex gap-2 p-1 bg-muted/30 rounded-lg h-10 w-full">
              {Array.from({ length: 9 }).map((_, i) => (
                <Skeleton key={i} className="h-full flex-1 rounded-md" />
              ))}
            </div>
            <div className="border border-border/50 rounded-xl p-6 bg-card space-y-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-32" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side Skeleton: Profile Card */}
          <div className="lg:col-span-4 xl:col-span-3">
            <div className="border border-border/50 rounded-xl p-6 bg-card flex flex-col items-center text-center space-y-6">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-2 w-full flex flex-col items-center">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="w-full space-y-4 pt-4 border-t border-border/50">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
              <div className="w-full space-y-2 pt-4">
                <Skeleton className="h-9 w-full rounded-lg" />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !citizen) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 mb-4">
          <AlertCircle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Гражданин не найден</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Запись о гражданине, которую вы ищете, не существует или была удалена.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/citizens')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Назад к списку граждан
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        size="sm"
        className="gap-2 text-muted-foreground -ml-2"
        onClick={() => navigate('/citizens')}
      >
        <ArrowLeft className="h-4 w-4" />
        Назад к списку граждан
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Tabs */}
        <div className="lg:col-span-8 xl:col-span-9">
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-9 h-10">
              <TabsTrigger value="general" className="text-xs">
                Общее
              </TabsTrigger>
              <TabsTrigger value="documents" className="text-xs">
                Документы
              </TabsTrigger>
              <TabsTrigger value="family" className="text-xs">
                Семья
              </TabsTrigger>
              <TabsTrigger value="education" className="text-xs">
                Образование
              </TabsTrigger>
              <TabsTrigger value="employment" className="text-xs">
                Трудоустройство
              </TabsTrigger>
              <TabsTrigger value="medical" className="text-xs">
                Медицина
              </TabsTrigger>
              <TabsTrigger value="benefits" className="text-xs">
                Льготы
              </TabsTrigger>
              <TabsTrigger value="applications" className="text-xs">
                Заявления
              </TabsTrigger>
              <TabsTrigger value="history" className="text-xs">
                История
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="mt-4">
              <GeneralTab citizen={citizen} />
            </TabsContent>
            <TabsContent value="documents" className="mt-4">
              <DocumentsTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="family" className="mt-4">
              <FamilyTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="education" className="mt-4">
              <EducationTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="employment" className="mt-4">
              <EmploymentTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="medical" className="mt-4">
              <MedicalTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="benefits" className="mt-4">
              <BenefitsTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="applications" className="mt-4">
              <ApplicationsTab citizenId={citizen.id} />
            </TabsContent>
            <TabsContent value="history" className="mt-4">
              <HistoryTab citizenId={citizen.id} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Side: Profile Header Card */}
        <div className="lg:col-span-4 xl:col-span-3">
          <CitizenProfile citizen={citizen} />
        </div>
      </div>
    </div>
  );
}
