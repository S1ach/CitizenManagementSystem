export type Gender = 'male' | 'female';

export type CitizenStatus = 'active' | 'archived' | 'deceased' | 'restricted';

export interface Citizen {
  id: string;

  fullName: string;
  gender: Gender;
  birthDate: string;
  birthPlace: string;

  citizenship: string;
  nationality: string;
  maritalStatus: string;

  phone: string;
  email: string;

  region: string;
  city: string;
  registrationAddress: string;
  residenceAddress: string;

  inn: string;
  snils: string;

  passportSeries: string;
  passportNumber: string;
  passportIssuedBy: string;
  passportIssueDate: string;
  passportExpirationDate: string;

  militaryStatus: string;
  socialStatus: string;
  employmentStatus: string;
  comments: string;

  status: CitizenStatus;
  createdAt: string;
  updatedAt: string;

  avatarUrl?: string;
  telegram?: string;
}

export interface CitizensQueryParams {
  search?: string;
  gender?: Gender | '';
  status?: CitizenStatus | '';
  region?: string;
  citizenship?: string;
  maritalStatus?: string;
  socialStatus?: string;
  ageFrom?: number;
  ageTo?: number;
  sortBy?: keyof Citizen;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
