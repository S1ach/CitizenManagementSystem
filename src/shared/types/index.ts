export interface MedicalRecord {
  id: string;
  citizenId: string;

  bloodType: string;
  disability: string;
  disabilityGroup?: string;
  allergies: string[];
  chronicDiseases: string[];
  insuranceNumber: string;
  insuranceCompany: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  vaccinationStatus: string;
  lastCheckupDate: string;
}

export interface BenefitsRecord {
  id: string;
  citizenId: string;

  pensionStatus: string;
  pensionAmount?: number;
  housingBenefits: string;
  disabilityPayments: string;
  disabilityPaymentAmount?: number;
  familyBenefits: string;
  veteranStatus: string;
  socialSupportCategory: string;
  subsidies: string[];
}

export type HistoryEventType =
  | 'profile_created'
  | 'profile_updated'
  | 'passport_updated'
  | 'address_changed'
  | 'family_member_added'
  | 'family_member_removed'
  | 'document_added'
  | 'document_updated'
  | 'benefit_assigned'
  | 'benefit_revoked'
  | 'application_submitted'
  | 'application_resolved'
  | 'status_changed'
  | 'employment_changed'
  | 'education_added';

export interface HistoryEntry {
  id: string;
  citizenId: string;

  type: HistoryEventType;
  title: string;
  description: string;
  performedBy: string;
  createdAt: string;
  metadata?: Record<string, string>;
}

export interface DashboardStats {
  totalCitizens: number;
  activeCitizens: number;
  maleCitizens: number;
  femaleCitizens: number;
  averageAge: number;
  newRegistrationsThisMonth: number;
  totalApplications: number;
  pendingApplications: number;
  restrictedCitizens: number;
}

export interface DashboardData {
  stats: DashboardStats;
  ageDistribution: { range: string; count: number }[];
  byRegion: { region: string; count: number }[];
  genderDistribution: { gender: string; count: number }[];
  monthlyRegistrations: { month: string; count: number }[];
  applicationsByStatus: { status: string; count: number }[];
}
