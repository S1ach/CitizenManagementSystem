import type { CitizensApi } from './contract';
import { http } from './http';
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

function buildQueryString(params?: CitizensQueryParams): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  const str = searchParams.toString();
  return str ? `?${str}` : '';
}

/**
 * Реализация API-слоя, взаимодействующая с реальным бэкендом.
 * Все запросы идут через обёртку http.ts с VITE_API_URL.
 */
export const realApi: CitizensApi = {
  async getCitizens(params) {
    const query = buildQueryString(params);
    return http.get<PaginatedResponse<Citizen>>(`/citizens${query}`);
  },

  async getFilteredCitizens(params) {
    const query = buildQueryString(params);
    return http.get<Citizen[]>(`/citizens/all${query}`);
  },

  async getCitizenById(id) {
    return http.get<Citizen>(`/citizens/${id}`);
  },

  async getCitizenFamily(citizenId) {
    return http.get<FamilyMember[]>(`/citizens/${citizenId}/family`);
  },

  async getCitizenDocuments(citizenId) {
    return http.get<CitizenDocument[]>(`/citizens/${citizenId}/documents`);
  },

  async getCitizenEducation(citizenId) {
    return http.get<EducationRecord[]>(`/citizens/${citizenId}/education`);
  },

  async getCitizenEmployment(citizenId) {
    return http.get<EmploymentRecord[]>(`/citizens/${citizenId}/employment`);
  },

  async getCitizenApplications(citizenId) {
    return http.get<CitizenApplication[]>(`/citizens/${citizenId}/applications`);
  },

  async getCitizenMedical(citizenId) {
    return http.get<MedicalRecord>(`/citizens/${citizenId}/medical`);
  },

  async getCitizenBenefits(citizenId) {
    return http.get<BenefitsRecord>(`/citizens/${citizenId}/benefits`);
  },

  async getCitizenHistory(citizenId) {
    return http.get<HistoryEntry[]>(`/citizens/${citizenId}/history`);
  },

  async getDashboardData() {
    return http.get<DashboardData>('/dashboard/data');
  },

  async getDashboardStats() {
    return http.get<DashboardStats>('/dashboard/stats');
  },

  async getAgeDistribution() {
    return http.get<{ range: string; count: number }[]>('/dashboard/age-distribution');
  },

  async getCitizensByRegion() {
    return http.get<{ region: string; count: number }[]>('/dashboard/by-region');
  },

  async getGenderDistribution() {
    return http.get<{ gender: string; count: number }[]>('/dashboard/gender');
  },

  async getMonthlyRegistrations() {
    return http.get<{ month: string; count: number }[]>('/dashboard/monthly');
  },

  async getApplicationsByStatus() {
    return http.get<{ status: string; count: number }[]>('/dashboard/applications-by-status');
  },

  async getRecentCitizens(limit = 5) {
    return http.get<Citizen[]>(`/citizens/recent?limit=${limit}`);
  },

  async getHighPriorityApplications() {
    return http.get<(CitizenApplication & { citizenName: string })[]>(
      '/applications/high-priority',
    );
  },

  async getAllRegions() {
    return http.get<string[]>('/regions');
  },

  async updateCitizen(id, updatedFields) {
    return http.put<void>(`/citizens/${id}`, updatedFields);
  },

  async addDocument(citizenId, doc) {
    return http.post<void>(`/citizens/${citizenId}/documents`, doc);
  },

  async createApplication(citizenId, app) {
    return http.post<void>(`/citizens/${citizenId}/applications`, app);
  },

  async addCitizen(citizen) {
    return http.post<Citizen>('/citizens', citizen);
  },

  async updateDocument(citizenId, docId, doc) {
    return http.put<void>(`/citizens/${citizenId}/documents/${docId}`, doc);
  },

  async deleteDocument(citizenId, docId) {
    return http.delete<void>(`/citizens/${citizenId}/documents/${docId}`);
  },
};
