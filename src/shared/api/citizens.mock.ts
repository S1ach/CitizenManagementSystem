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
import type {
  MedicalRecord,
  BenefitsRecord,
  HistoryEntry,
  DashboardStats,
  DashboardData,
} from '@/shared/types';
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

const citizenAgeCache = new Map<string, number>();

export function getCitizenAge(c: Citizen): number {
  let age = citizenAgeCache.get(c.id);
  if (age === undefined) {
    age = calculateAge(c.birthDate);
    citizenAgeCache.set(c.id, age);
  }
  return age;
}

function filterCitizensList(citizens: Citizen[], params?: CitizensQueryParams): Citizen[] {
  if (!params) return citizens;

  const search = params.search?.toLowerCase();
  const gender = params.gender;
  const status = params.status;
  const region = params.region;
  const citizenship = params.citizenship;
  const maritalStatus = params.maritalStatus;
  const socialStatus = params.socialStatus;
  const ageFrom = params.ageFrom;
  const ageTo = params.ageTo;

  return citizens.filter((c) => {
    // 1. Search
    if (search) {
      const matchSearch =
        c.fullName.toLowerCase().includes(search) ||
        c.phone.includes(search) ||
        c.inn.includes(search) ||
        c.snils.includes(search) ||
        c.passportNumber.includes(search) ||
        c.email.toLowerCase().includes(search);
      if (!matchSearch) return false;
    }

    // 2. Gender
    if (gender && c.gender !== gender) return false;

    // 3. Status
    if (status && c.status !== status) return false;

    // 4. Region
    if (region && c.region !== region) return false;

    // 5. Citizenship
    if (citizenship && c.citizenship !== citizenship) return false;

    if (maritalStatus) {
      const matchMarital =
        maritalStatus === 'Холост / Не замужем'
          ? ['Холост', 'Незамужняя', 'Холост / Не замужем'].includes(c.maritalStatus)
          : maritalStatus === 'Женат / Замужем'
            ? ['Женат', 'Замужем', 'Женат / Замужем'].includes(c.maritalStatus)
            : maritalStatus === 'Разведен / Разведена'
              ? ['Разведен', 'Разведена', 'Разведен / Разведена'].includes(c.maritalStatus)
              : maritalStatus === 'Вдовец / Вдова'
                ? ['Вдовец', 'Вдова', 'Вдовец / Вдова'].includes(c.maritalStatus)
                : c.maritalStatus === maritalStatus;
      if (!matchMarital) return false;
    }

    // 7. Social Status
    if (socialStatus && c.socialStatus !== socialStatus) return false;

    // 8. Age range
    if (ageFrom !== undefined || ageTo !== undefined) {
      const age = getCitizenAge(c);
      if (ageFrom !== undefined && age < ageFrom) return false;
      if (ageTo !== undefined && age > ageTo) return false;
    }

    return true;
  });
}

export async function getCitizens(
  params?: CitizensQueryParams,
): Promise<PaginatedResponse<Citizen>> {
  await delay(400);

  let citizens = getCitizensData();

  // Однопроходная фильтрация
  citizens = filterCitizensList(citizens, params);

  // Сортировка
  if (params?.sortBy) {
    const sortKey = params.sortBy;
    const order = params.sortOrder === 'desc' ? -1 : 1;
    citizens = [...citizens];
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
  let citizens = getCitizensData();

  citizens = filterCitizensList(citizens, params);

  // Сортировка
  if (params?.sortBy) {
    const sortKey = params.sortBy;
    const order = params.sortOrder === 'desc' ? -1 : 1;
    citizens = [...citizens];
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

export async function getDashboardData(): Promise<DashboardData> {
  await delay(350);

  const citizens = getCitizensData();
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  let activeCitizens = 0;
  let restrictedCitizens = 0;
  let maleCitizens = 0;
  let femaleCitizens = 0;
  let totalAge = 0;
  let newThisMonth = 0;

  // Age ranges setup
  const ageDistributionCounts = {
    '18-25': 0,
    '26-35': 0,
    '36-45': 0,
    '46-55': 0,
    '56-65': 0,
    '65+': 0,
  };

  // Region setup
  const regionCounts = new Map<string, number>();

  // Monthly setup
  const monthlyCounts = Array(12).fill(0);

  for (const c of citizens) {
    // 1. Stats and genders
    if (c.status === 'active') activeCitizens++;
    else if (c.status === 'restricted') restrictedCitizens++;

    if (c.gender === 'male') maleCitizens++;
    else if (c.gender === 'female') femaleCitizens++;

    const age = getCitizenAge(c);
    totalAge += age;

    // Age ranges grouping
    if (age >= 18 && age <= 25) ageDistributionCounts['18-25']++;
    else if (age >= 26 && age <= 35) ageDistributionCounts['26-35']++;
    else if (age >= 36 && age <= 45) ageDistributionCounts['36-45']++;
    else if (age >= 46 && age <= 55) ageDistributionCounts['46-55']++;
    else if (age >= 56 && age <= 65) ageDistributionCounts['56-65']++;
    else if (age >= 66) ageDistributionCounts['65+']++;

    // Created date
    const d = new Date(c.createdAt);
    if (d.getFullYear() === thisYear) {
      monthlyCounts[d.getMonth()]++;
      if (d.getMonth() === thisMonth) {
        newThisMonth++;
      }
    }

    // Region count
    regionCounts.set(c.region, (regionCounts.get(c.region) || 0) + 1);
  }

  const averageAge = citizens.length > 0 ? Math.round(totalAge / citizens.length) : 0;

  // Applications setup
  let totalApps = 0;
  let pendingApps = 0;
  const statusCounts = { Новые: 0, 'В процессе': 0, Выполнены: 0, Отклонены: 0 };

  const applicationsMap = getApplicationsData();
  for (const apps of applicationsMap.values()) {
    totalApps += apps.length;
    for (const app of apps) {
      if (app.status === 'new') {
        statusCounts['Новые']++;
        pendingApps++;
      } else if (app.status === 'in_progress') {
        statusCounts['В процессе']++;
        pendingApps++;
      } else if (app.status === 'completed') {
        statusCounts['Выполнены']++;
      } else if (app.status === 'rejected') {
        statusCounts['Отклонены']++;
      }
    }
  }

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
  const monthlyRegistrations = months.map((month, i) => ({
    month,
    count: monthlyCounts[i],
  }));

  const byRegion = Array.from(regionCounts.entries())
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const ageDistribution = Object.entries(ageDistributionCounts).map(([range, count]) => ({
    range,
    count,
  }));

  const genderDistribution = [
    { gender: 'Мужчины', count: maleCitizens },
    { gender: 'Женщины', count: femaleCitizens },
  ];

  const applicationsByStatus = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  return {
    stats: {
      totalCitizens: citizens.length,
      activeCitizens,
      restrictedCitizens,
      maleCitizens,
      femaleCitizens,
      averageAge,
      newRegistrationsThisMonth: newThisMonth,
      totalApplications: totalApps,
      pendingApplications: pendingApps,
    },
    ageDistribution,
    byRegion,
    genderDistribution,
    monthlyRegistrations,
    applicationsByStatus,
  };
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

  const ages = citizens.map((c) => getCitizenAge(c));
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
    newRegistrationsThisMonth: newThisMonth,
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
      const age = getCitizenAge(c);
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
    count: citizens.filter((c) => {
      const d = new Date(c.createdAt);
      return d.getMonth() === i && d.getFullYear() === currentYear;
    }).length,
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
