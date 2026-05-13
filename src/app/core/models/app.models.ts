export type FinanceEntryType = 'income' | 'expense';
export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type TicketStatus = 'new' | 'in-progress' | 'waiting-client' | 'resolved' | 'closed';
export type InquiryStatus = 'new' | 'reviewed' | 'replied' | 'archived';
export type InquiryType = 'product' | 'custom' | 'demo' | 'general';
export type ClientSaasProduct = string;
export type BillingCycle = 'monthly' | 'quarterly' | 'semi-annual' | 'annual' | 'custom';
export type ClientPaymentStatus = 'paid' | 'unpaid';
export type FinanceRecordSource = 'manual' | 'client-management';

export const SCHOOL_MANAGEMENT_PRODUCT_ID = 'school-management-system';

export interface SaasOffering {
  id: string;
  name: string;
  status: string;
  highlight: string;
  description: string;
  route: string | null;
  ctaLabel: string;
  enabled: boolean;
}

export interface TextCard {
  title: string;
  body: string;
}

export interface SchoolPartner {
  name: string;
  logo: string;
}

export interface BrandConfig {
  companyName: string;
  motto: string;
  mission: string;
  vision: string;
  email: string;
  businessHours: string;
  facebookUrl: string;
  instagramUrl: string;
}

export interface LandingConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroNote: string;
  badges: string[];
  contactTitle: string;
  contactText: string;
  contactBestFor: string;
  inquiryTitle: string;
  inquiryText: string;
}

export interface SchoolShowcaseConfig {
  heroTitle: string;
  heroText: string;
  heroNote: string;
  heroBadges: string[];
  featureCards: TextCard[];
  modules: TextCard[];
  schools: SchoolPartner[];
  securityCards: TextCard[];
  standoutTitle: string;
  standoutText: string;
  fitTitle: string;
  fitText: string;
  contactTitle: string;
  contactText: string;
}

export interface PublicSiteSettings {
  brand: BrandConfig;
  landing: LandingConfig;
  schoolShowcase: SchoolShowcaseConfig;
}

export interface FinanceRecord {
  id: string;
  type: FinanceEntryType;
  category: string;
  clientName: string;
  description: string;
  amount: number;
  transactionDate: string;
  referenceNo: string;
  sourceModule?: FinanceRecordSource;
}

export interface ClientAccount {
  id: string;
  clientName: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  saasProductId: ClientSaasProduct;
  systemLink: string;
  campusCount: number;
  campusNames: string[];
  releaseDate: string;
  billingPreference: BillingCycle;
  notes: string;
}

export interface ClientBillingLine {
  id: string;
  clientId: string;
  billingCycle: BillingCycle;
  amount: number;
  dueDate: string;
  releasedOn: string;
  paymentStatus: ClientPaymentStatus;
  invoiceReference: string;
  billedCampuses: string[];
  notes: string;
}

export interface SupportTicket {
  id: string;
  ticketNo: string;
  clientName: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  owner: string;
  contactEmail: string;
  openedAt: string;
}

export interface InquiryRecord {
  id: string;
  sourcePage: 'landing' | 'school-management-system';
  inquiryType: InquiryType;
  name: string;
  email: string;
  organization: string;
  phone: string;
  message: string;
  status: InquiryStatus;
  submittedAt: string;
}

export interface AuthSession {
  email: string;
  displayName: string;
  issuedAt: string;
  expiresAt: string;
  token: string;
}

export interface NavLink {
  label: string;
  fragment: string;
}
