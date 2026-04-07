// ============================================================
// Common utility types
// ============================================================
export type ReportStatus = "draft" | "in_review" | "finalized";

// ============================================================
// Bi-Weekly Resource Management Report
// ============================================================
export interface TeamHours {
  used: number;
  remaining: number;
}

export interface WeeklyStatus {
  id?: string;
  week: string; // e.g. "W11-W12"
  start: string; // ISO date string
  end: string;
  adobe: {
    offshore: TeamHours;
    onshore: TeamHours;
  };
  cheilHQ: TeamHours;
  japan: TeamHours;
  note?: string;
}

export interface WeeklyDetail {
  id?: string;
  week: string;
  start: string;
  end: string;
  adobeOffshore: string;
  adobeOnshore: string;
  additionalProject?: string;
  cheilHQ?: string;
  japan?: string;
}

export interface ContractBudget {
  adobeOffshore: number;
  adobeOnshore: number;
  cheilHQ: number;
  japan: number;
}

export interface BiWeeklyReport {
  id?: string;
  year: number;
  title: string;
  contractBudget: ContractBudget;
  status: ReportStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// Campaign Brief
// ============================================================
export interface VersionEntry {
  version: string;
  date: string;
  author: string;
  description: string;
}

export interface ContactEntry {
  name: string;
  role: string;
  company: string;
}

export interface ReviewerEntry {
  name: string;
  role: string;
}

export interface UrlQueryParam {
  key: string;
  value: string;
}

export interface CampaignAnalytics {
  label: string;
  internalName: string;
  targetDomains: string[];
  queryParams: UrlQueryParam[];
}

export interface CampaignOverview {
  campaignName: string;
  internalName: string;
  primaryKey: string;
  description: string;
  webApps: string[];
  channels: string[];
  analytics?: CampaignAnalytics;
}

export interface SegmentEntry {
  order: number;
  baseSegment: string;
  segmentCondition: string;
  deliveryLabel: string;
  analyticsSegment: string;
  priority: number;
}

export interface SubjectLine {
  segment: string;
  subject: string;
  preheader: string;
}

export interface ContentAssignment {
  segment: string;
  contentFile: string;
  notes?: string;
}

export interface DeliveryMonitoring {
  segmentName: string;
  monitoringTime: string;
  projectedVolume?: number;
  messagesToSend?: number;
  monitoringVolume?: number;
  successRate?: number;
  monitoringStatus: string;
}

export type DeliveryChannel = "Email" | "Push" | "SMP";

export interface DeliveryStage {
  id: string;
  name: string;
  channel: DeliveryChannel;
  validationDate: string;
  deliveryDate: string;
  segments: SegmentEntry[];
  subjectLines: SubjectLine[];
  contentAssignment: ContentAssignment[];
  monitoring: DeliveryMonitoring[];
}

export interface CampaignBrief {
  id?: string;
  versionHistory: VersionEntry[];
  contacts: ContactEntry[];
  reviewers: ReviewerEntry[];
  overview: CampaignOverview;
  deliveries: DeliveryStage[];
  status: ReportStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// Performance Report
// ============================================================
export type PerformanceReportType = "owned" | "paid";

export interface OwnedCampaignRow {
  id?: string;
  campaignName: string;
  creative?: string;
  copyUsed?: string;
  cid?: string;
  isTotal: boolean;
  isSubTotal: boolean;
  isSectionHeader: boolean;
  campaignLaunched?: string;
  asOf?: string;
  target?: number;
  delivery?: number;
  open?: number;
  openRate?: number; // 0~1 decimal
  click?: number;
  clickRate?: number;
  uniqueClick?: number;
  uniqueClickRate?: number;
  optOutClick?: number;
  optOutUser?: number;
  hardBounce?: number;
  softBounce?: number;
  spam?: number;
  spamRate?: number;
  // Adobe Analytics
  visits?: number;
  uniqueVisitors?: number;
  cv?: number;
  cvr?: number;
}

export interface PaidCampaignRow {
  id?: string;
  campaign: string;
  cid?: string;
  imps?: number;
  clicks?: number;
  ctr?: number;
  cost?: number;
  visits?: number;
  uniqueVisitors?: number;
  conversions?: number;
  cvr?: number;
  isSectionHeader: boolean;
  isTotal: boolean;
}

export interface PerformanceReport {
  id?: string;
  type: PerformanceReportType;
  year: number;
  asOfDate: string;
  title: string;
  status: ReportStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// AI / LLM
// ============================================================
export type ReportGenerationType =
  | "bi-weekly"
  | "campaign-brief"
  | "performance";

export interface AIGenerateRequest {
  type: ReportGenerationType;
  metadata: string; // raw CSV/YAML/JSON or free text
  existingData?: unknown;
}

export interface AIGenerateResponse {
  success: boolean;
  data?: unknown;
  error?: string;
}

// ============================================================
// Auth
// ============================================================
export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
}
