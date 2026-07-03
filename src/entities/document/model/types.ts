export interface CitizenDocument {
  id: string;
  citizenId: string;

  type: string;
  series: string;
  number: string;
  issuedBy: string;
  issueDate: string;
  expirationDate: string;
  status: string;
}
