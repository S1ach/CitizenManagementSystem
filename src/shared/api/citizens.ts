import { USE_MOCKS } from '@/shared/config/env';
import type { CitizensApi } from './contract';
import type {
  Citizen,
  CitizensQueryParams,
  PaginatedResponse,
} from '@/entities/citizen/model/types';
import type { FamilyMember } from '@/entities/family-member/model/types';
import type { CitizenDocument } from '@/entities/document/model/types';
import type { EducationRecord } from '@/entities/education/model/types';
import type { EmploymentRecord } from '@/entities/employment/model/types';
import type { CitizenApplication } from '@/entities/application/model/types';
import type {
  MedicalRecord,
  BenefitsRecord,
  HistoryEntry,
  DashboardStats,
  DashboardData,
} from '@/shared/types';

// Динамическая ленивая загрузка для исключения faker.js из бандла при VITE_USE_MOCKS=false
const getApi = (() => {
  let apiInstance: CitizensApi | null = null;
  return async (): Promise<CitizensApi> => {
    if (apiInstance) return apiInstance;
    if (USE_MOCKS) {
      // Загружаем мок-реализацию (и вместе с ней faker) только при необходимости
      const mock = await import('./citizens.mock');
      apiInstance = mock as unknown as CitizensApi;
    } else {
      // Загружаем реальную реализацию
      const real = await import('./citizens.real');
      apiInstance = real.realApi;
    }
    return apiInstance;
  };
})();

export async function getCitizens(
  params?: CitizensQueryParams,
): Promise<PaginatedResponse<Citizen>> {
  const api = await getApi();
  return api.getCitizens(params);
}

export async function getFilteredCitizens(params?: CitizensQueryParams): Promise<Citizen[]> {
  const api = await getApi();
  return api.getFilteredCitizens(params);
}

export async function getCitizenById(id: string): Promise<Citizen | undefined> {
  const api = await getApi();
  return api.getCitizenById(id);
}

export async function getCitizenFamily(citizenId: string): Promise<FamilyMember[]> {
  const api = await getApi();
  return api.getCitizenFamily(citizenId);
}

export async function getCitizenDocuments(citizenId: string): Promise<CitizenDocument[]> {
  const api = await getApi();
  return api.getCitizenDocuments(citizenId);
}

export async function getCitizenEducation(citizenId: string): Promise<EducationRecord[]> {
  const api = await getApi();
  return api.getCitizenEducation(citizenId);
}

export async function getCitizenEmployment(citizenId: string): Promise<EmploymentRecord[]> {
  const api = await getApi();
  return api.getCitizenEmployment(citizenId);
}

export async function getCitizenApplications(citizenId: string): Promise<CitizenApplication[]> {
  const api = await getApi();
  return api.getCitizenApplications(citizenId);
}

export async function getCitizenMedical(citizenId: string): Promise<MedicalRecord | undefined> {
  const api = await getApi();
  return api.getCitizenMedical(citizenId);
}

export async function getCitizenBenefits(citizenId: string): Promise<BenefitsRecord | undefined> {
  const api = await getApi();
  return api.getCitizenBenefits(citizenId);
}

export async function getCitizenHistory(citizenId: string): Promise<HistoryEntry[]> {
  const api = await getApi();
  return api.getCitizenHistory(citizenId);
}

export async function getDashboardData(): Promise<DashboardData> {
  const api = await getApi();
  return api.getDashboardData();
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const api = await getApi();
  return api.getDashboardStats();
}

export async function getAgeDistribution(): Promise<{ range: string; count: number }[]> {
  const api = await getApi();
  return api.getAgeDistribution();
}

export async function getCitizensByRegion(): Promise<{ region: string; count: number }[]> {
  const api = await getApi();
  return api.getCitizensByRegion();
}

export async function getGenderDistribution(): Promise<{ gender: string; count: number }[]> {
  const api = await getApi();
  return api.getGenderDistribution();
}

export async function getMonthlyRegistrations(): Promise<{ month: string; count: number }[]> {
  const api = await getApi();
  return api.getMonthlyRegistrations();
}

export async function getApplicationsByStatus(): Promise<{ status: string; count: number }[]> {
  const api = await getApi();
  return api.getApplicationsByStatus();
}

export async function getRecentCitizens(limit?: number): Promise<Citizen[]> {
  const api = await getApi();
  return api.getRecentCitizens(limit);
}

export async function getHighPriorityApplications(): Promise<
  (CitizenApplication & { citizenName: string })[]
> {
  const api = await getApi();
  return api.getHighPriorityApplications();
}

export async function getAllRegions(): Promise<string[]> {
  const api = await getApi();
  return api.getAllRegions();
}

export async function updateCitizen(id: string, updatedFields: Partial<Citizen>): Promise<void> {
  const api = await getApi();
  return api.updateCitizen(id, updatedFields);
}

export async function addDocument(
  citizenId: string,
  doc: Omit<CitizenDocument, 'id' | 'citizenId'>,
): Promise<void> {
  const api = await getApi();
  return api.addDocument(citizenId, doc);
}

export async function createApplication(
  citizenId: string,
  app: { category: string; priority: 'low' | 'medium' | 'high'; description: string },
): Promise<void> {
  const api = await getApi();
  return api.createApplication(citizenId, app);
}

export async function addCitizen(
  citizen: Omit<
    Citizen,
    | 'id'
    | 'status'
    | 'createdAt'
    | 'updatedAt'
    | 'birthPlace'
    | 'passportExpirationDate'
    | 'socialStatus'
    | 'employmentStatus'
  > &
    Partial<Citizen>,
): Promise<Citizen> {
  const api = await getApi();
  return api.addCitizen(citizen);
}

export async function updateDocument(
  citizenId: string,
  docId: string,
  doc: Partial<CitizenDocument>,
): Promise<void> {
  const api = await getApi();
  return api.updateDocument(citizenId, docId, doc);
}

export async function deleteDocument(citizenId: string, docId: string): Promise<void> {
  const api = await getApi();
  return api.deleteDocument(citizenId, docId);
}
