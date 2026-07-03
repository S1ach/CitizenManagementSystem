/**
 * Генератор мок-данных для разработки.
 *
 * Использует @faker-js/faker для заполнения реестра тестовыми данными.
 * В продакшн-сборке этот файл должен быть заменён реальным API-слоем (REST/GraphQL).
 * faker подключён как devDependency и не должен попадать в финальный бандл
 * при наличии серверной части — для этого моки выносятся в отдельный entrypoint или MSW.
 */
import { fakerRU as faker } from '@faker-js/faker';
import type { Citizen, CitizenStatus, Gender } from '@/entities/citizen/model/types';
import type { FamilyMember } from '@/entities/family-member/model/types';
import type { CitizenDocument } from '@/entities/document/model/types';
import type { EducationRecord } from '@/entities/education/model/types';
import type { EmploymentRecord } from '@/entities/employment/model/types';
import type {
  CitizenApplication,
  ApplicationPriority,
  ApplicationStatus,
} from '@/entities/application/model/types';
import type {
  MedicalRecord,
  BenefitsRecord,
  HistoryEntry,
  HistoryEventType,
} from '@/shared/types';

faker.seed(42);

const CITIZEN_COUNT = 120;

const REGIONS = [
  'Московская область',
  'Санкт-Петербург',
  'Новосибирская область',
  'Свердловская область',
  'Республика Татарстан',
  'Краснодарский край',
];

const CITIES: Record<string, string[]> = {
  'Московская область': ['Москва', 'Балашиха', 'Подольск'],
  'Санкт-Петербург': ['Санкт-Петербург', 'Пушкин'],
  'Новосибирская область': ['Новосибирск', 'Бердск'],
  'Свердловская область': ['Екатеринбург', 'Нижний Тагил'],
  'Республика Татарстан': ['Казань', 'Набережные Челны'],
  'Краснодарский край': ['Краснодар', 'Сочи'],
};

const MILITARY_STATUSES = [
  'Годен к военной службе',
  'Ограниченно годен',
  'В запасе',
  'Не военнообязанный',
];

const SOCIAL_STATUSES = ['Работающий', 'Безработный', 'Пенсионер', 'Студент', 'Самозанятый'];

const EMPLOYMENT_STATUSES = [
  'Полная занятость',
  'Частичная занятость',
  'Самозанятость',
  'Временно не работает',
  'Пенсионер',
];

const DOCUMENT_TYPES = [
  'Внутренний паспорт',
  'Загранпаспорт',
  'Водительское удостоверение',
  'Военный билет',
  'Страховой полис',
];

const RELATIONSHIP_TYPES = [
  'Супруг(а)',
  'Сын',
  'Дочь',
  'Отец',
  'Мать',
  'Брат',
  'Сестра',
];

const DEGREES = [
  'Среднее образование',
  'Среднее профессиональное',
  'Бакалавриат',
  'Магистратура',
  'Высшее юридическое',
];

const SPECIALIZATIONS = [
  'Информационные технологии',
  'Экономика и финансы',
  'Юриспруденция',
  'Медицина',
  'Менеджмент',
];

const DEPARTMENTS = [
  'Отдел разработки',
  'Маркетинг',
  'Отдел продаж',
  'Управление персоналом',
  'Финансовый отдел',
];

const APPLICATION_CATEGORIES = [
  'Паспортный стол',
  'Социальные льготы',
  'Жилищные вопросы',
  'Медицинские услуги',
  'Пенсионное обеспечение',
];

const BLOOD_TYPES = ['А+ (II)', 'А- (II)', 'B+ (III)', 'O+ (I)'];

const ALLERGIES = [
  'Пыльца',
  'Пенициллин',
  'Арахис',
  'Нет',
];

const CHRONIC_DISEASES = [
  'Гипертония',
  'Сахарный диабет 2 типа',
  'Нет',
];

const VACCINATION_STATUSES = [
  'Полностью вакцинирован',
  'Частично вакцинирован',
  'Не вакцинирован',
  'Проведена ревакцинация',
];

const DISABILITY_OPTIONS = [
  'Нет',
  'Нет',
  'Нет',
  'Нет',
  'Нет',
  'I группа',
  'II группа',
  'III группа',
];

function generateInn(): string {
  return faker.string.numeric(12);
}

function generateSnils(): string {
  const nums = faker.string.numeric(9);
  return `${nums.slice(0, 3)}-${nums.slice(3, 6)}-${nums.slice(6, 9)} ${faker.string.numeric(2)}`;
}

function generatePassportSeries(): string {
  return `${faker.string.numeric(2)} ${faker.string.numeric(2)}`;
}

function generatePassportNumber(): string {
  return faker.string.numeric(6);
}

function generateCitizen(): Citizen {
  const gender: Gender = faker.helpers.arrayElement(['male', 'female']);
  const sex = gender === 'male' ? 'male' : 'female';
  const firstName = faker.person.firstName(sex);
  const lastName = faker.person.lastName(sex);
  const middleName = faker.person.middleName(sex);
  const fullName = `${lastName} ${firstName} ${middleName}`;

  const region = faker.helpers.arrayElement(REGIONS);
  const city = faker.helpers.arrayElement(CITIES[region]);

  const birthDate = faker.date
    .birthdate({ min: 18, max: 85, mode: 'age' })
    .toISOString()
    .split('T')[0];

  const passportIssueDate = faker.date
    .between({
      from: new Date('2005-01-01'),
      to: new Date('2025-12-31'),
    })
    .toISOString()
    .split('T')[0];

  const passportExpirationDate = faker.date
    .between({
      from: new Date('2028-01-01'),
      to: new Date('2040-12-31'),
    })
    .toISOString()
    .split('T')[0];

  const createdAt = faker.date
    .between({
      from: new Date('2020-01-01'),
      to: new Date('2026-06-30'),
    })
    .toISOString();

  const updatedAt = faker.date
    .between({
      from: new Date(createdAt),
      to: new Date('2026-07-01'),
    })
    .toISOString();

  const status: CitizenStatus = faker.helpers.weightedArrayElement([
    { value: 'active', weight: 80 },
    { value: 'archived', weight: 12 },
    { value: 'restricted', weight: 8 },
  ]);

  return {
    id: faker.string.uuid(),
    fullName,
    gender,
    birthDate,
    birthPlace: faker.helpers.arrayElement(CITIES[faker.helpers.arrayElement(REGIONS)]),
    citizenship: faker.helpers.weightedArrayElement([
      { value: 'Российская Федерация', weight: 90 },
      { value: 'Республика Беларусь', weight: 3 },
      { value: 'Казахстан', weight: 3 },
      { value: 'Украина', weight: 2 },
      { value: 'Узбекистан', weight: 2 },
    ]),
    nationality: faker.helpers.arrayElement(
      gender === 'male'
        ? ['Русский', 'Татарин', 'Украинец', 'Башкир', 'Чуваш', 'Чеченец', 'Армянин', 'Мордвин']
        : ['Русская', 'Татарка', 'Украинка', 'Башкирка', 'Чувашка', 'Чеченка', 'Армянка', 'Мордовка']
    ),
    maritalStatus: faker.helpers.arrayElement(
      gender === 'male'
        ? ['Холост', 'Женат', 'Разведен', 'Вдовец', 'Гражданский брак']
        : ['Незамужняя', 'Замужем', 'Разведена', 'Вдова', 'Гражданский брак']
    ),
    phone: faker.phone.number({ style: 'international' }),
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    telegram: `@${faker.internet.username({ firstName, lastName }).toLowerCase().replace(/[^a-z0-9_]/g, '_')}`,
    region,
    city,
    registrationAddress: `${faker.location.streetAddress()}, г. ${city}, ${region}`,
    residenceAddress: faker.helpers.maybe(
      () => `${faker.location.streetAddress()}, г. ${city}, ${region}`,
      { probability: 0.7 },
    ) || `${faker.location.streetAddress()}, г. ${city}, ${region}`,
    inn: generateInn(),
    snils: generateSnils(),
    passportSeries: generatePassportSeries(),
    passportNumber: generatePassportNumber(),
    passportIssuedBy: `ТП УФМС России по региону ${region}, гор. ${city}`,
    passportIssueDate,
    passportExpirationDate,
    militaryStatus: gender === 'male' ? faker.helpers.arrayElement(MILITARY_STATUSES) : 'Не военнообязанная',
    socialStatus: faker.helpers.arrayElement(SOCIAL_STATUSES),
    employmentStatus: faker.helpers.arrayElement(EMPLOYMENT_STATUSES),
    comments: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.3 }) || '',
    status,
    createdAt,
    updatedAt,
  };
}

function generateFamilyMembers(citizenId: string, parentGender: Gender): FamilyMember[] {
  const count = faker.number.int({ min: 1, max: 5 });
  return Array.from({ length: count }, () => {
    const relationship = faker.helpers.arrayElement(RELATIONSHIP_TYPES);
    let sex: 'male' | 'female';

    if (['Дочь', 'Мать', 'Сестра', 'Бабушка'].includes(relationship)) {
      sex = 'female';
    } else if (relationship === 'Супруг(а)') {
      sex = parentGender === 'male' ? 'female' : 'male';
    } else if (['Сын', 'Отец', 'Брат', 'Дедушка'].includes(relationship)) {
      sex = 'male';
    } else {
      sex = faker.helpers.arrayElement(['male', 'female']);
    }

    const firstName = faker.person.firstName(sex);
    const lastName = sex === 'female' ? faker.person.lastName('female') : faker.person.lastName('male');
    const middleName = faker.person.middleName(sex);
    const fullName = `${lastName} ${firstName} ${middleName}`;

    return {
      id: faker.string.uuid(),
      citizenId,
      relationship,
      fullName,
      birthDate: faker.date
        .birthdate({ min: 1, max: 90, mode: 'age' })
        .toISOString()
        .split('T')[0],
      phone: faker.phone.number({ style: 'international' }),
      occupation: faker.person.jobTitle(),
      status: faker.helpers.arrayElement(['Жив(а)', 'Умер(ла)', 'Неизвестно']),
    };
  });
}

function generateDocuments(citizenId: string): CitizenDocument[] {
  const count = faker.number.int({ min: 2, max: 5 });
  const types = faker.helpers.arrayElements(DOCUMENT_TYPES, count);
  return types.map((type) => ({
    id: faker.string.uuid(),
    citizenId,
    type,
    series: faker.string.numeric(4),
    number: faker.string.numeric(6),
    issuedBy: `УФМС России по гор. ${faker.location.city()}`,
    issueDate: faker.date
      .between({ from: '2005-01-01', to: '2025-12-31' })
      .toISOString()
      .split('T')[0],
    expirationDate: faker.date
      .between({ from: '2027-01-01', to: '2040-12-31' })
      .toISOString()
      .split('T')[0],
    status: faker.helpers.weightedArrayElement([
      { value: 'Active', weight: 70 },
      { value: 'Expired', weight: 20 },
      { value: 'Revoked', weight: 10 },
    ]),
  }));
}

function generateEducation(citizenId: string): EducationRecord[] {
  const count = faker.number.int({ min: 1, max: 3 });
  return Array.from({ length: count }, (_, i) => {
    const startYear = faker.number.int({ min: 1990, max: 2020 });
    const duration = faker.number.int({ min: 2, max: 6 });
    return {
      id: faker.string.uuid(),
      citizenId,
      institution: `Государственный университет г. ${faker.location.city()}`,
      degree: DEGREES[Math.min(i + faker.number.int({ min: 0, max: 3 }), DEGREES.length - 1)],
      specialization: faker.helpers.arrayElement(SPECIALIZATIONS),
      startYear,
      graduationYear: startYear + duration,
      status: faker.helpers.weightedArrayElement([
        { value: 'Completed', weight: 75 },
        { value: 'In Progress', weight: 15 },
        { value: 'Dropped Out', weight: 10 },
      ]),
    };
  });
}

function generateEmployment(citizenId: string): EmploymentRecord[] {
  const count = faker.number.int({ min: 1, max: 3 });
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    citizenId,
    company: faker.company.name(),
    position: faker.person.jobTitle(),
    department: faker.helpers.arrayElement(DEPARTMENTS),
    employmentDate: faker.date
      .between({ from: '2010-01-01', to: '2025-12-31' })
      .toISOString()
      .split('T')[0],
    salary: faker.number.int({ min: 25000, max: 250000 }),
    status: faker.helpers.weightedArrayElement([
      { value: 'Current', weight: 50 },
      { value: 'Former', weight: 40 },
      { value: 'Probation', weight: 10 },
    ]),
  }));
}

function generateApplications(citizenId: string): CitizenApplication[] {
  const count = faker.number.int({ min: 0, max: 5 });
  return Array.from({ length: count }, () => {
    const createdAt = faker.date
      .between({ from: '2023-01-01', to: '2026-06-30' })
      .toISOString();
    const status: ApplicationStatus = faker.helpers.weightedArrayElement([
      { value: 'new', weight: 20 },
      { value: 'in_progress', weight: 30 },
      { value: 'completed', weight: 35 },
      { value: 'rejected', weight: 15 },
    ]);
    const category = faker.helpers.arrayElement(APPLICATION_CATEGORIES);
    return {
      id: faker.string.uuid(),
      citizenId,
      requestNumber: `REQ-${faker.string.numeric(8)}`,
      category,
      description: `Зарегистрировано обращение граждан по категории "${category.toLowerCase()}"`,
      priority: faker.helpers.weightedArrayElement([
        { value: 'low' as ApplicationPriority, weight: 30 },
        { value: 'medium' as ApplicationPriority, weight: 50 },
        { value: 'high' as ApplicationPriority, weight: 20 },
      ]),
      status,
      assignedEmployee: `${faker.person.lastName()} ${faker.person.firstName().charAt(0)}.`,
      createdAt,
      resolvedAt:
        status === 'completed' || status === 'rejected'
          ? faker.date.between({ from: createdAt, to: '2026-07-01' }).toISOString()
          : undefined,
    };
  });
}

function generateMedical(citizenId: string): MedicalRecord {
  const disability = faker.helpers.arrayElement(DISABILITY_OPTIONS);
  return {
    id: faker.string.uuid(),
    citizenId,
    bloodType: faker.helpers.arrayElement(BLOOD_TYPES),
    disability,
    disabilityGroup: disability !== 'None' ? disability : undefined,
    allergies: faker.helpers.arrayElements(ALLERGIES, faker.number.int({ min: 0, max: 3 })),
    chronicDiseases: faker.helpers.arrayElements(
      CHRONIC_DISEASES,
      faker.number.int({ min: 0, max: 2 }),
    ),
    insuranceNumber: `INS-${faker.string.numeric(10)}`,
    insuranceCompany: faker.helpers.arrayElement([
      'RESO-Garantiya',
      'Ingosstrakh',
      'AlfaStrakhovanie',
      'Sogaz',
      'VTB Insurance',
    ]),
    emergencyContactName: `${faker.person.lastName()} ${faker.person.firstName()}`,
    emergencyContactPhone: faker.phone.number({ style: 'international' }),
    vaccinationStatus: faker.helpers.arrayElement(VACCINATION_STATUSES),
    lastCheckupDate: faker.date
      .between({ from: '2023-01-01', to: '2026-06-30' })
      .toISOString()
      .split('T')[0],
  };
}

function generateBenefits(citizenId: string): BenefitsRecord {
  return {
    id: faker.string.uuid(),
    citizenId,
    pensionStatus: faker.helpers.weightedArrayElement([
      { value: 'Не назначено', weight: 60 },
      { value: 'Выплачивается', weight: 25 },
      { value: 'Заявление на рассмотрении', weight: 10 },
      { value: 'Приостановлено', weight: 5 },
    ]),
    pensionAmount: faker.helpers.maybe(() => faker.number.int({ min: 10000, max: 45000 }), {
      probability: 0.25,
    }) ?? undefined,
    housingBenefits: faker.helpers.weightedArrayElement([
      { value: 'Нет', weight: 60 },
      { value: 'Получатель субсидии', weight: 20 },
      { value: 'На учёте в качестве нуждающегося', weight: 15 },
      { value: 'Социальное жильё', weight: 5 },
    ]),
    disabilityPayments: faker.helpers.weightedArrayElement([
      { value: 'Нет', weight: 70 },
      { value: 'Выплачивается', weight: 20 },
      { value: 'На рассмотрении', weight: 10 },
    ]),
    disabilityPaymentAmount: faker.helpers.maybe(
      () => faker.number.int({ min: 5000, max: 30000 }),
      { probability: 0.2 },
    ) ?? undefined,
    familyBenefits: faker.helpers.weightedArrayElement([
      { value: 'Нет', weight: 50 },
      { value: 'Материнский капитал', weight: 20 },
      { value: 'Детские пособия', weight: 20 },
      { value: 'Поддержка многодетных семей', weight: 10 },
    ]),
    veteranStatus: faker.helpers.weightedArrayElement([
      { value: 'Нет статуса ветерана', weight: 85 },
      { value: 'Ветеран труда', weight: 8 },
      { value: 'Ветеран боевых действий', weight: 5 },
      { value: 'Ветеран ВОВ', weight: 2 },
    ]),
    socialSupportCategory: faker.helpers.weightedArrayElement([
      { value: 'None', weight: 50 },
      { value: 'Малоимущие граждане', weight: 20 },
      { value: 'Пенсионеры', weight: 15 },
      { value: 'Инвалиды', weight: 10 },
      { value: 'Сироты', weight: 5 },
    ]),
    subsidies: faker.helpers.arrayElements(
      ['Субсидия на ЖКУ', 'Льготный проезд', 'Льготные лекарства', 'Продуктовые субсидии', 'Нет'],
      faker.number.int({ min: 0, max: 2 }),
    ),
  };
}

function generateHistory(citizenId: string, createdAt: string): HistoryEntry[] {
  const events: { type: HistoryEventType; title: string; description: string }[] = [
    {
      type: 'profile_created',
      title: 'Профиль создан',
      description: 'Профиль гражданина успешно создан в системе',
    },
    {
      type: 'passport_updated',
      title: 'Паспорт обновлен',
      description: 'Информация о паспорте обновлена в карточке',
    },
    {
      type: 'address_changed',
      title: 'Адрес изменен',
      description: 'Адрес регистрации гражданина был изменен',
    },
    {
      type: 'family_member_added',
      title: 'Член семьи добавлен',
      description: 'Добавлена новая запись о члене семьи',
    },
    {
      type: 'document_added',
      title: 'Документ добавлен',
      description: 'Зарегистрирован новый документ гражданина',
    },
    {
      type: 'benefit_assigned',
      title: 'Льгота назначена',
      description: 'Социальная льгота успешно привязана к профилю',
    },
    {
      type: 'application_submitted',
      title: 'Заявление отправлено',
      description: 'Зарегистрировано новое заявление',
    },
    {
      type: 'employment_changed',
      title: 'Трудоустройство изменено',
      description: 'Обновлена информация о месте работы',
    },
    {
      type: 'education_added',
      title: 'Образование добавлено',
      description: 'Добавлена новая запись об обучении',
    },
    {
      type: 'status_changed',
      title: 'Статус изменен',
      description: 'Статус учетной записи гражданина обновлен',
    },
    {
      type: 'profile_updated',
      title: 'Профиль обновлен',
      description: 'Персональные данные профиля изменены',
    },
  ];

  const count = faker.number.int({ min: 3, max: 10 });
  const selectedEvents = faker.helpers.arrayElements(events, count);

  return selectedEvents
    .map((event) => ({
      id: faker.string.uuid(),
      citizenId,
      ...event,
      performedBy: `${faker.person.lastName()} ${faker.person.firstName().charAt(0)}.`,
      createdAt: faker.date
        .between({ from: createdAt, to: '2026-07-01' })
        .toISOString(),
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// Generate all data once
let citizensData: Citizen[] | null = null;
let familyData: Map<string, FamilyMember[]> | null = null;
let documentsData: Map<string, CitizenDocument[]> | null = null;
let educationData: Map<string, EducationRecord[]> | null = null;
let employmentData: Map<string, EmploymentRecord[]> | null = null;
let applicationsData: Map<string, CitizenApplication[]> | null = null;
let medicalData: Map<string, MedicalRecord> | null = null;
let benefitsData: Map<string, BenefitsRecord> | null = null;
let historyData: Map<string, HistoryEntry[]> | null = null;

function initializeData() {
  if (citizensData) return;

  faker.seed(42);

  citizensData = Array.from({ length: CITIZEN_COUNT }, () => generateCitizen());
  familyData = new Map();
  documentsData = new Map();
  educationData = new Map();
  employmentData = new Map();
  applicationsData = new Map();
  medicalData = new Map();
  benefitsData = new Map();
  historyData = new Map();

  for (const citizen of citizensData) {
    familyData.set(citizen.id, generateFamilyMembers(citizen.id, citizen.gender));
    documentsData.set(citizen.id, generateDocuments(citizen.id));
    educationData.set(citizen.id, generateEducation(citizen.id));
    employmentData.set(citizen.id, generateEmployment(citizen.id));
    applicationsData.set(citizen.id, generateApplications(citizen.id));
    medicalData.set(citizen.id, generateMedical(citizen.id));
    benefitsData.set(citizen.id, generateBenefits(citizen.id));
    historyData.set(citizen.id, generateHistory(citizen.id, citizen.createdAt));
  }
}

export function getCitizensData() {
  initializeData();
  return citizensData!;
}

export function getFamilyData() {
  initializeData();
  return familyData!;
}

export function getDocumentsData() {
  initializeData();
  return documentsData!;
}

export function getEducationData() {
  initializeData();
  return educationData!;
}

export function getEmploymentData() {
  initializeData();
  return employmentData!;
}

export function getApplicationsData() {
  initializeData();
  return applicationsData!;
}

export function getMedicalData() {
  initializeData();
  return medicalData!;
}

export function getBenefitsData() {
  initializeData();
  return benefitsData!;
}

export function getHistoryData() {
  initializeData();
  return historyData!;
}

export function getAllRegions(): string[] {
  initializeData();
  const uniqueRegions = new Set(citizensData!.map((c) => c.region));
  return Array.from(uniqueRegions).sort();
}

export function updateCitizenData(id: string, updatedFields: Partial<Citizen>): void {
  initializeData();
  if (citizensData) {
    const index = citizensData.findIndex((c) => c.id === id);
    if (index !== -1) {
      citizensData[index] = {
        ...citizensData[index],
        ...updatedFields,
        updatedAt: new Date().toISOString(),
      };
      
      // Add entry to history
      const history = historyData?.get(id) || [];
      history.unshift({
        id: faker.string.uuid(),
        citizenId: id,
        type: 'profile_updated',
        title: 'Профиль обновлен',
        description: 'Персональные данные профиля изменены вручную',
        performedBy: 'Администратор А.Д.',
        createdAt: new Date().toISOString(),
      });
      historyData?.set(id, history);
    }
  }
}

export function addDocumentData(citizenId: string, doc: Omit<CitizenDocument, 'id' | 'citizenId'>): void {
  initializeData();
  const documents = documentsData?.get(citizenId) || [];
  const newDoc: CitizenDocument = {
    ...doc,
    id: faker.string.uuid(),
    citizenId,
  };
  documents.unshift(newDoc);
  documentsData?.set(citizenId, documents);

  // Add entry to history
  const history = historyData?.get(citizenId) || [];
  history.unshift({
    id: faker.string.uuid(),
    citizenId,
    type: 'document_added',
    title: 'Документ добавлен',
    description: `Добавлен новый документ: ${doc.type} (${doc.series} ${doc.number})`,
    performedBy: 'Администратор А.Д.',
    createdAt: new Date().toISOString(),
  });
  historyData?.set(citizenId, history);
}

export function updateDocumentData(citizenId: string, docId: string, updatedFields: Partial<CitizenDocument>): void {
  initializeData();
  const documents = documentsData?.get(citizenId) || [];
  const index = documents.findIndex((d) => d.id === docId);
  if (index !== -1) {
    documents[index] = {
      ...documents[index],
      ...updatedFields,
    };
    documentsData?.set(citizenId, documents);

    // Add entry to history
    const history = historyData?.get(citizenId) || [];
    history.unshift({
      id: faker.string.uuid(),
      citizenId,
      type: 'document_updated',
      title: 'Документ обновлен',
      description: `Обновлен документ: ${documents[index].type} (${documents[index].series} ${documents[index].number})`,
      performedBy: 'Администратор А.Д.',
      createdAt: new Date().toISOString(),
    });
    historyData?.set(citizenId, history);
  }
}

export function deleteDocumentData(citizenId: string, docId: string): void {
  initializeData();
  const documents = documentsData?.get(citizenId) || [];
  const index = documents.findIndex((d) => d.id === docId);
  if (index !== -1) {
    const deletedDoc = documents[index];
    documents.splice(index, 1);
    documentsData?.set(citizenId, documents);

    // Add entry to history
    const history = historyData?.get(citizenId) || [];
    history.unshift({
      id: faker.string.uuid(),
      citizenId,
      type: 'document_updated',
      title: 'Документ удален',
      description: `Удален документ: ${deletedDoc.type} (${deletedDoc.series} ${deletedDoc.number})`,
      performedBy: 'Администратор А.Д.',
      createdAt: new Date().toISOString(),
    });
    historyData?.set(citizenId, history);
  }
}

export function createApplicationData(
  citizenId: string,
  app: { category: string; priority: 'low' | 'medium' | 'high'; description: string }
): void {
  initializeData();
  const applications = applicationsData?.get(citizenId) || [];
  const newApp: CitizenApplication = {
    id: faker.string.uuid(),
    citizenId,
    requestNumber: `REQ-${Date.now().toString().slice(-8)}`,
    category: app.category,
    description: app.description,
    priority: app.priority,
    status: 'new',
    assignedEmployee: 'Администратор А.Д.',
    createdAt: new Date().toISOString(),
  };
  applications.unshift(newApp);
  applicationsData?.set(citizenId, applications);

  // Add entry to history
  const history = historyData?.get(citizenId) || [];
  history.unshift({
    id: faker.string.uuid(),
    citizenId,
    type: 'application_submitted',
    title: 'Заявление отправлено',
    description: `Зарегистрировано обращение № ${newApp.requestNumber}`,
    performedBy: 'Администратор А.Д.',
    createdAt: new Date().toISOString(),
  });
  historyData?.set(citizenId, history);
}

export function addCitizenData(
  citizen: Omit<Citizen, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'birthPlace' | 'passportExpirationDate' | 'socialStatus' | 'employmentStatus'> & Partial<Citizen>
): Citizen {
  initializeData();
  const id = faker.string.uuid();
  const newCitizen: Citizen = {
    birthPlace: citizen.city || '',
    passportExpirationDate: '',
    socialStatus: 'Работающий',
    employmentStatus: 'Трудоустроен',
    ...citizen,
    comments: citizen.comments || '',
    id,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as Citizen;

  citizensData?.unshift(newCitizen); // Place new citizen at top of list

  familyData?.set(id, []);
  documentsData?.set(id, []);
  educationData?.set(id, []);
  employmentData?.set(id, []);
  applicationsData?.set(id, []);

  medicalData?.set(id, {
    id: faker.string.uuid(),
    citizenId: id,
    bloodType: 'I (O) Rh+',
    disability: 'Нет',
    allergies: [],
    chronicDiseases: [],
    insuranceNumber: faker.string.numeric(16),
    insuranceCompany: 'РОСНО-МС',
    emergencyContactName: '',
    emergencyContactPhone: '',
    vaccinationStatus: 'Пройдена',
    lastCheckupDate: new Date().toISOString().split('T')[0],
  });

  benefitsData?.set(id, {
    id: faker.string.uuid(),
    citizenId: id,
    pensionStatus: 'Нет',
    housingBenefits: 'Нет',
    disabilityPayments: 'Нет',
    familyBenefits: 'Нет',
    veteranStatus: 'Нет',
    socialSupportCategory: 'Нет',
    subsidies: [],
  });

  historyData?.set(id, [
    {
      id: faker.string.uuid(),
      citizenId: id,
      type: 'profile_created',
      title: 'Гражданин зарегистрирован',
      description: 'Карточка гражданина создана в системе',
      performedBy: 'Администратор А.Д.',
      createdAt: new Date().toISOString(),
    },
  ]);

  return newCitizen;
}
