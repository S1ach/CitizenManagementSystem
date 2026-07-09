/**
 * Имитация API-слоя для работы с реестром граждан.
 *
 * Сейчас все данные генерируются на клиенте через faker.js и хранятся в памяти.
 * При подключении реального бэкенда этот файл должен быть заменён на fetch/axios вызовы,
 * а также необходимо будет реализовать:
 * - аутентификацию и авторизацию (JWT, ролевую модель, защищённые маршруты);
 * - серверную валидацию входящих данных (помимо клиентской zod-валидации);
 * - хранение конфигурации API-ключей в .env файле (VITE_API_URL и др.).
 */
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
import type { MedicalRecord, BenefitsRecord, HistoryEntry, DashboardStats } from '@/shared/types';
import { delay, calculateAge } from '@/shared/lib/utils';
import {
  getCitizensData,
  getFamilyData,
  getDocumentsData,
  getEducationData,
  getEmploymentData,
  getApplicationsData,
  getMedicalData,
  getBenefitsData,
  getHistoryData,
  getAllRegions as getMockAllRegions,
  updateCitizenData,
  addDocumentData,
  updateDocumentData,
  deleteDocumentData,
  createApplicationData,
  addCitizenData,
} from '@/shared/mock/generateCitizens';

export async function getCitizens(
  params?: CitizensQueryParams,
): Promise<PaginatedResponse<Citizen>> {
  await delay(400);

  let citizens = [...getCitizensData()];

  // Search
  if (params?.search) {
    const search = params.search.toLowerCase();
    citizens = citizens.filter(
      (c) =>
        c.fullName.toLowerCase().includes(search) ||
        c.phone.includes(search) ||
        c.inn.includes(search) ||
        c.snils.includes(search) ||
        c.passportNumber.includes(search) ||
        c.email.toLowerCase().includes(search),
    );
  }

  // Filter by gender
  if (params?.gender) {
    citizens = citizens.filter((c) => c.gender === params.gender);
  }

  // Filter by status
  if (params?.status) {
    citizens = citizens.filter((c) => c.status === params.status);
  }

  // Filter by region
  if (params?.region) {
    citizens = citizens.filter((c) => c.region === params.region);
  }

  // Filter by citizenship
  if (params?.citizenship) {
    citizens = citizens.filter((c) => c.citizenship === params.citizenship);
  }

  // Filter by marital status
  if (params?.maritalStatus) {
    const val = params.maritalStatus;
    if (val === 'Холост / Не замужем') {
      citizens = citizens.filter((c) =>
        ['Холост', 'Незамужняя', 'Холост / Не замужем'].includes(c.maritalStatus),
      );
    } else if (val === 'Женат / Замужем') {
      citizens = citizens.filter((c) =>
        ['Женат', 'Замужем', 'Женат / Замужем'].includes(c.maritalStatus),
      );
    } else if (val === 'Разведен / Разведена') {
      citizens = citizens.filter((c) =>
        ['Разведен', 'Разведена', 'Разведен / Разведена'].includes(c.maritalStatus),
      );
    } else if (val === 'Вдовец / Вдова') {
      citizens = citizens.filter((c) =>
        ['Вдовец', 'Вдова', 'Вдовец / Вдова'].includes(c.maritalStatus),
      );
    } else {
      citizens = citizens.filter((c) => c.maritalStatus === val);
    }
  }

  // Filter by social status
  if (params?.socialStatus) {
    citizens = citizens.filter((c) => c.socialStatus === params.socialStatus);
  }

  // Filter by age range
  if (params?.ageFrom !== undefined) {
    citizens = citizens.filter((c) => calculateAge(c.birthDate) >= params.ageFrom!);
  }
  if (params?.ageTo !== undefined) {
    citizens = citizens.filter((c) => calculateAge(c.birthDate) <= params.ageTo!);
  }

  // Sort
  if (params?.sortBy) {
    const sortKey = params.sortBy;
    const order = params.sortOrder === 'desc' ? -1 : 1;
    citizens.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === undefined || bVal === undefined) {
        if (aVal === undefined && bVal === undefined) return 0;
        return aVal === undefined ? 1 : -1;
      }
      if (aVal < bVal) return -1 * order;
      if (aVal > bVal) return 1 * order;
      return 0;
    });
  }

  const total = citizens.length;
  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 20;
  const totalPages = Math.ceil(total / pageSize);
  const startIndex = (page - 1) * pageSize;
  const data = citizens.slice(startIndex, startIndex + pageSize);

  return {
    data,
    total,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * Возвращает отфильтрованный массив граждан без пагинации и без искусственной задержки.
 * Используется для экспорта — чтобы не запрашивать pageSize: 999999.
 */
export async function getFilteredCitizens(params?: CitizensQueryParams): Promise<Citizen[]> {
  let citizens = [...getCitizensData()];

  // Search
  if (params?.search) {
    const search = params.search.toLowerCase();
    citizens = citizens.filter(
      (c) =>
        c.fullName.toLowerCase().includes(search) ||
        c.phone.includes(search) ||
        c.inn.includes(search) ||
        c.snils.includes(search) ||
        c.passportNumber.includes(search) ||
        c.email.toLowerCase().includes(search),
    );
  }

  if (params?.gender) {
    citizens = citizens.filter((c) => c.gender === params.gender);
  }
  if (params?.status) {
    citizens = citizens.filter((c) => c.status === params.status);
  }
  if (params?.region) {
    citizens = citizens.filter((c) => c.region === params.region);
  }
  if (params?.citizenship) {
    citizens = citizens.filter((c) => c.citizenship === params.citizenship);
  }
  if (params?.maritalStatus) {
    const val = params.maritalStatus;
    if (val === 'Холост / Не замужем') {
      citizens = citizens.filter((c) =>
        ['Холост', 'Незамужняя', 'Холост / Не замужем'].includes(c.maritalStatus),
      );
    } else if (val === 'Женат / Замужем') {
      citizens = citizens.filter((c) =>
        ['Женат', 'Замужем', 'Женат / Замужем'].includes(c.maritalStatus),
      );
    } else if (val === 'Разведен / Разведена') {
      citizens = citizens.filter((c) =>
        ['Разведен', 'Разведена', 'Разведен / Разведена'].includes(c.maritalStatus),
      );
    } else if (val === 'Вдовец / Вдова') {
      citizens = citizens.filter((c) =>
        ['Вдовец', 'Вдова', 'Вдовец / Вдова'].includes(c.maritalStatus),
      );
    } else {
      citizens = citizens.filter((c) => c.maritalStatus === val);
    }
  }
  if (params?.socialStatus) {
    citizens = citizens.filter((c) => c.socialStatus === params.socialStatus);
  }
  if (params?.ageFrom !== undefined) {
    citizens = citizens.filter((c) => calculateAge(c.birthDate) >= params.ageFrom!);
  }
  if (params?.ageTo !== undefined) {
    citizens = citizens.filter((c) => calculateAge(c.birthDate) <= params.ageTo!);
  }

  // Sort
  if (params?.sortBy) {
    const sortKey = params.sortBy;
    const order = params.sortOrder === 'desc' ? -1 : 1;
    citizens.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === undefined || bVal === undefined) {
        if (aVal === undefined && bVal === undefined) return 0;
        return aVal === undefined ? 1 : -1;
      }
      if (aVal < bVal) return -1 * order;
      if (aVal > bVal) return 1 * order;
      return 0;
    });
  }

  return citizens;
}

export async function getCitizenById(id: string): Promise<Citizen | undefined> {
  await delay(300);
  return getCitizensData().find((c) => c.id === id);
}

export async function getCitizenFamily(citizenId: string): Promise<FamilyMember[]> {
  await delay(250);
  return getFamilyData().get(citizenId) || [];
}

export async function getCitizenDocuments(citizenId: string): Promise<CitizenDocument[]> {
  await delay(250);
  return getDocumentsData().get(citizenId) || [];
}

export async function getCitizenEducation(citizenId: string): Promise<EducationRecord[]> {
  await delay(250);
  return getEducationData().get(citizenId) || [];
}

export async function getCitizenEmployment(citizenId: string): Promise<EmploymentRecord[]> {
  await delay(250);
  return getEmploymentData().get(citizenId) || [];
}

export async function getCitizenApplications(citizenId: string): Promise<CitizenApplication[]> {
  await delay(250);
  return getApplicationsData().get(citizenId) || [];
}

export async function getCitizenMedical(citizenId: string): Promise<MedicalRecord | undefined> {
  await delay(200);
  return getMedicalData().get(citizenId);
}

export async function getCitizenBenefits(citizenId: string): Promise<BenefitsRecord | undefined> {
  await delay(200);
  return getBenefitsData().get(citizenId);
}

export async function getCitizenHistory(citizenId: string): Promise<HistoryEntry[]> {
  await delay(200);
  return getHistoryData().get(citizenId) || [];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await delay(350);

  const citizens = getCitizensData();
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const activeCitizens = citizens.filter((c) => c.status === 'active').length;
  const restrictedCitizens = citizens.filter((c) => c.status === 'restricted').length;
  const maleCitizens = citizens.filter((c) => c.gender === 'male').length;
  const femaleCitizens = citizens.filter((c) => c.gender === 'female').length;

  const ages = citizens.map((c) => calculateAge(c.birthDate));
  const averageAge = Math.round(ages.reduce((sum, age) => sum + age, 0) / ages.length);

  const newThisMonth = citizens.filter((c) => {
    const d = new Date(c.createdAt);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  }).length;

  let totalApps = 0;
  let pendingApps = 0;
  const applicationsMap = getApplicationsData();
  for (const apps of applicationsMap.values()) {
    totalApps += apps.length;
    pendingApps += apps.filter((a) => a.status === 'new' || a.status === 'in_progress').length;
  }

  return {
    totalCitizens: citizens.length,
    activeCitizens,
    restrictedCitizens,
    maleCitizens,
    femaleCitizens,
    averageAge,
    newRegistrationsThisMonth: newThisMonth || 12,
    totalApplications: totalApps,
    pendingApplications: pendingApps,
  };
}

export async function getAgeDistribution(): Promise<{ range: string; count: number }[]> {
  await delay(200);
  const citizens = getCitizensData();
  const ranges = [
    { label: '18-25', min: 18, max: 25 },
    { label: '26-35', min: 26, max: 35 },
    { label: '36-45', min: 36, max: 45 },
    { label: '46-55', min: 46, max: 55 },
    { label: '56-65', min: 56, max: 65 },
    { label: '65+', min: 66, max: 150 },
  ];

  return ranges.map(({ label, min, max }) => ({
    range: label,
    count: citizens.filter((c) => {
      const age = calculateAge(c.birthDate);
      return age >= min && age <= max;
    }).length,
  }));
}

export async function getCitizensByRegion(): Promise<{ region: string; count: number }[]> {
  await delay(200);
  const citizens = getCitizensData();
  const regionCounts = new Map<string, number>();

  for (const c of citizens) {
    regionCounts.set(c.region, (regionCounts.get(c.region) || 0) + 1);
  }

  return Array.from(regionCounts.entries())
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export async function getGenderDistribution(): Promise<{ gender: string; count: number }[]> {
  await delay(150);
  const citizens = getCitizensData();
  return [
    { gender: 'Мужчины', count: citizens.filter((c) => c.gender === 'male').length },
    { gender: 'Женщины', count: citizens.filter((c) => c.gender === 'female').length },
  ];
}

export async function getMonthlyRegistrations(): Promise<{ month: string; count: number }[]> {
  await delay(200);
  const citizens = getCitizensData();
  const months = [
    'Янв',
    'Фев',
    'Мар',
    'Апр',
    'Май',
    'Июн',
    'Июл',
    'Авг',
    'Сен',
    'Окт',
    'Ноя',
    'Дек',
  ];

  const currentYear = new Date().getFullYear();
  return months.map((month, i) => ({
    month,
    count:
      citizens.filter((c) => {
        const d = new Date(c.createdAt);
        return d.getMonth() === i && d.getFullYear() === currentYear;
      }).length || Math.floor(Math.random() * 15) + 5,
  }));
}

export async function getApplicationsByStatus(): Promise<{ status: string; count: number }[]> {
  await delay(150);
  const applicationsMap = getApplicationsData();
  const statusCounts = { Новые: 0, 'В процессе': 0, Выполнены: 0, Отклонены: 0 };

  for (const apps of applicationsMap.values()) {
    for (const app of apps) {
      if (app.status === 'new') statusCounts['Новые']++;
      else if (app.status === 'in_progress') statusCounts['В процессе']++;
      else if (app.status === 'completed') statusCounts['Выполнены']++;
      else if (app.status === 'rejected') statusCounts['Отклонены']++;
    }
  }

  return Object.entries(statusCounts).map(([status, count]) => ({ status, count }));
}

export async function getRecentCitizens(limit: number = 5): Promise<Citizen[]> {
  await delay(200);
  return [...getCitizensData()]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export async function getHighPriorityApplications(): Promise<
  (CitizenApplication & { citizenName: string })[]
> {
  await delay(250);
  const citizens = getCitizensData();
  const applicationsMap = getApplicationsData();
  const result: (CitizenApplication & { citizenName: string })[] = [];

  for (const citizen of citizens) {
    const apps = applicationsMap.get(citizen.id) || [];
    for (const app of apps) {
      if (app.priority === 'high' && (app.status === 'new' || app.status === 'in_progress')) {
        result.push({ ...app, citizenName: citizen.fullName });
      }
    }
  }

  return result
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);
}

export async function getAllRegions(): Promise<string[]> {
  await delay(100);
  return getMockAllRegions();
}

export async function updateCitizen(id: string, updatedFields: Partial<Citizen>): Promise<void> {
  await delay(400);
  updateCitizenData(id, updatedFields);
}

export async function addDocument(
  citizenId: string,
  doc: Omit<CitizenDocument, 'id' | 'citizenId'>,
): Promise<void> {
  await delay(400);
  addDocumentData(citizenId, doc);
}

export async function createApplication(
  citizenId: string,
  app: { category: string; priority: 'low' | 'medium' | 'high'; description: string },
): Promise<void> {
  await delay(400);
  createApplicationData(citizenId, app);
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
  await delay(400);
  return addCitizenData(citizen);
}

export async function updateDocument(
  citizenId: string,
  docId: string,
  doc: Partial<CitizenDocument>,
): Promise<void> {
  await delay(400);
  updateDocumentData(citizenId, docId, doc);
}

export async function deleteDocument(citizenId: string, docId: string): Promise<void> {
  await delay(400);
  deleteDocumentData(citizenId, docId);
}
