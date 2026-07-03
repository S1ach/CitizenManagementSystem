export type ApplicationPriority = 'low' | 'medium' | 'high';
export type ApplicationStatus = 'new' | 'in_progress' | 'completed' | 'rejected';

export interface CitizenApplication {
  id: string;
  citizenId: string;

  requestNumber: string;
  category: string;
  description: string;
  priority: ApplicationPriority;
  status: ApplicationStatus;
  assignedEmployee: string;
  createdAt: string;
  resolvedAt?: string;
}
