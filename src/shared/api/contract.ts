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

export interface CitizensApi {
  getCitizens(params?: CitizensQueryParams): Promise<PaginatedResponse<Citizen>>;
  getFilteredCitizens(params?: CitizensQueryParams): Promise<Citizen[]>;
  getCitizenById(id: string): Promise<Citizen | undefined>;
  getCitizenFamily(citizenId: string): Promise<FamilyMember[]>;
  getCitizenDocuments(citizenId: string): Promise<CitizenDocument[]>;
  getCitizenEducation(citizenId: string): Promise<EducationRecord[]>;
  getCitizenEmployment(citizenId: string): Promise<EmploymentRecord[]>;
  getCitizenApplications(citizenId: string): Promise<CitizenApplication[]>;
  getCitizenMedical(citizenId: string): Promise<MedicalRecord | undefined>;
  getCitizenBenefits(citizenId: string): Promise<BenefitsRecord | undefined>;
  getCitizenHistory(citizenId: string): Promise<HistoryEntry[]>;
  getDashboardData(): Promise<DashboardData>;
  getDashboardStats(): Promise<DashboardStats>;
  getAgeDistribution(): Promise<{ range: string; count: number }[]>;
  getCitizensByRegion(): Promise<{ region: string; count: number }[]>;
  getGenderDistribution(): Promise<{ gender: string; count: number }[]>;
  getMonthlyRegistrations(): Promise<{ month: string; count: number }[]>;
  getApplicationsByStatus(): Promise<{ status: string; count: number }[]>;
  getRecentCitizens(limit?: number): Promise<Citizen[]>;
  getHighPriorityApplications(): Promise<(CitizenApplication & { citizenName: string })[]>;
  getAllRegions(): Promise<string[]>;
  updateCitizen(id: string, updatedFields: Partial<Citizen>): Promise<void>;
  addDocument(citizenId: string, doc: Omit<CitizenDocument, 'id' | 'citizenId'>): Promise<void>;
  createApplication(
    citizenId: string,
    app: { category: string; priority: 'low' | 'medium' | 'high'; description: string },
  ): Promise<void>;
  addCitizen(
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
  ): Promise<Citizen>;
  updateDocument(citizenId: string, docId: string, doc: Partial<CitizenDocument>): Promise<void>;
  deleteDocument(citizenId: string, docId: string): Promise<void>;
}
