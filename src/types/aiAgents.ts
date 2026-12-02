export type AppLanguage = 'ar' | 'en';
export type ReplyTone = 'egyptian' | 'msa' | 'english';
export type ThemeMode = 'light' | 'dark';

export type ContextProfileId =
  | 'personal'
  | 'micro_retail'
  | 'startup'
  | 'sme_corporate'
  | 'turnaround';

export type SalesModel = 'B2B' | 'B2C' | 'B2G' | 'B2R' | 'Hybrid';
export type AnalysisDepthMode = 'pareto' | 'open';

export type ModuleId =
  | 'consultant'
  | 'project_builder'
  | 'restructuring'
  | 'tools'
  | 'academy'
  | 'glossary'
  | 'ai_workforce'
  | 'pricing'
  | 'admin';

export interface UploadedClientFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  base64?: string;
  textPreview?: string;
}

export interface BusinessContext {
  profile: ContextProfileId;
  country: string;
  sector: string;
  salesModel: SalesModel;
  entitySize: string;
  objective: string;
  competitorUrls: string;
  files: UploadedClientFile[];
  useLiveSearch: boolean;
  replyTone: ReplyTone;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface FrameworkRecommendation {
  name: string;
  category: string;
  why: string;
  sequenceOrder: number;
  hasAcademyGuide: boolean;
  academyGuideId?: string;
}

export interface ActionItem90Day {
  phase: 'الشهر الأول (1-30)' | 'الشهر الثاني (31-60)' | 'الشهر الثالث (61-90)' | string;
  initiative: string;
  owner: string;
  kpi: string;
  target: string;
  cadence: string;
}

export interface ConsultationSection {
  heading: string;
  summary: string;
  bullets: string[];
  metrics?: Array<{ label: string; value: string }>;
}

export interface ExternalResource {
  type: 'book' | 'article' | 'video';
  title: string;
  authorOrChannel: string;
  why: string;
}

export interface ConsultationResult {
  id: string;
  timestamp: string;
  title: string;
  executiveVerdict: string;
  diagnosticQuestions: string[];
  recommendedFrameworks: FrameworkRecommendation[];
  sections: ConsultationSection[];
  actionPlan90Days: ActionItem90Day[];
  kpis: Array<{
    department: string;
    metric: string;
    currentOrBaseline: string;
    target: string;
    cadence: string;
  }>;
  financialHighlights?: Array<{
    item: string;
    formulaDescription: string;
    estimatedValue: number;
    unit: string;
  }>;
  externalResources: ExternalResource[];
  sources?: GroundingSource[];
  rawContext?: Partial<BusinessContext>;
}

// ==========================================
// AI WORKFORCE BLUEPRINT & AUTOMATION TYPES
// Ready for Production FastAPI / Agent Wiring
// ==========================================

export interface AgentCapability {
  id: string;
  name: string;
  toolOrIntegration: string;
  description: string;
  requiresHumanApproval: boolean;
}

export interface AutomationWebhook {
  eventTrigger: string;
  sourceSystem: string;
  targetEndpointPlaceholder: string;
  payloadFields: string[];
  frequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
}

export interface AgentBlueprint {
  id: string;
  agentName: string;
  department: 'Marketing' | 'Sales' | 'Customer Service' | 'Operations' | 'Finance' | 'HR' | string;
  roleTitle: string;
  mission: string;
  responsibilities: string[];
  inputs: string[];
  outputs: string[];
  kpis: Array<{ metric: string; target: string }>;
  capabilities: AgentCapability[];
  triggers: AutomationWebhook[];
  estimatedMonthlyHoursSaved: number;
}

export interface AIWorkforcePlan {
  id: string;
  projectTitle: string;
  executiveSummary: string;
  totalEstimatedHoursSavedPerMonth: number;
  readinessChecklist: string[];
  agents: AgentBlueprint[];
}

// ==========================================
// SWOT / TOWS / SPACE & BUDGET TYPES
// ==========================================

export interface SwotItem {
  id: string;
  text: string;
  evidenceMetric?: string;
  impactWeight?: number; // 1-5 for Pareto filtering
  validationNote?: string;
  isFactBased?: boolean;
}

export interface SwotState {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface TowsStrategy {
  code: string;
  quadrant: 'SO' | 'WO' | 'ST' | 'WT';
  title: string;
  inputsLinked: string;
  action: string;
  kpi: string;
}

export interface SpaceInputs {
  fs: number; // +1 to +6
  is: number; // +1 to +6
  ca: number; // -1 to -6
  es: number; // -1 to -6
}

export interface BudgetInputs {
  currency: string;
  capital: number;
  targetRoiPct: number;
  expectedOpex: number;
  grossMarginPct: number;
  marketProjectsCount: number;
  avgProjectValue: number;
  targetMarketSharePct: number;
  realityFilterPct: number; // 70 - 80%
  salesReps: number;
  visitsPerWeek: number;
  conversionRatePct: number;
  avgOrderValue: number;
  marketingBudget: number;
  newCustomersAcquired: number;
  avgCustomerLifetimeProfit: number;
  cogsPct: number;
  warehouseAndFleetCost: number;
  maintenanceAndUtilities: number;
  operationalDepreciation: number;
  logisticsOrdersCount: number;
  costPerShipment: number;
  adminSalaries: number;
  adminInsuranceAndHiring: number;
  officeRentAndUtilities: number;
  itAndErpCost: number;
  capexInvestment: number;
  assetUsefulLifeYears: number;
  supplierPayablesDays: number;
  customerReceivablesDays: number;
  fixedCostsForBreakEven: number;
  unitPriceForBreakEven: number;
  unitVariableCostForBreakEven: number;
}

// ==========================================
// ACADEMY, GLOSSARY, ADMIN & BILLING TYPES
// ==========================================

export interface AcademyChapter {
  id: string;
  number: string;
  title: string;
  keyPrinciple: string;
  summaryPoints: string[];
  practicalExample: string;
  voiceScriptEgyptian: string;
}

export interface AcademyGuide {
  id: string;
  title: string;
  subtitle: string;
  linkedTools: string[];
  slideCountLabel: string;
  durationMinutes: number;
  overview: string;
  goldenRules: string[];
  chapters: AcademyChapter[];
  customAudioUrl?: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  arabicTitle: string;
  category: 'Strategy' | 'Finance' | 'Sales' | 'Marketing' | 'Operations' | 'HR & JD';
  simpleExplanation: string;
  fieldExample: string;
  formula?: string;
}

export interface ObjectionLog {
  id: string;
  timestamp: string;
  module: string;
  originalSummary: string;
  userObjection: string;
  aiRevisedResponse: string;
  status: 'new' | 'reviewed' | 'integrated_into_dna';
}

export interface PartnerConfig {
  companyName: string;
  tagline: string;
  contactEmail: string;
  whatsappOrPhone: string;
  specialties: string[];
}

export interface TaxInvoiceConfig {
  legalEntityName: string;
  commercialRegister: string;
  taxCardNumber: string;
  vatRatePct: number;
  address: string;
  currency: string;
  gatewayProvider: 'Paymob' | 'Kashier' | 'Tap' | 'Paddle';
}

export interface BookingRequest {
  id: string;
  timestamp: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  preferredSlot: string;
  notes: string;
  attachedContextSummary: string;
}

export interface AutomationLead {
  id: string;
  timestamp: string;
  clientName: string;
  companyName: string;
  contactInfo: string;
  selectedAgentsCount: number;
  blueprintSummary: string;
}

export interface ExportPayload {
  title: string;
  subtitle?: string;
  context?: Partial<BusinessContext>;
  executiveSummary: string;
  sections: ConsultationSection[];
  tables?: Array<{
    sheetName: string;
    headers: string[];
    rows: Array<Array<string | number | { f: string }>>;
  }>;
  actionPlan90Days?: ActionItem90Day[];
  kpis?: Array<{
    department: string;
    metric: string;
    currentOrBaseline: string;
    target: string;
    cadence: string;
  }>;
  swot?: SwotState;
  tows?: TowsStrategy[];
  space?: SpaceInputs;
  budget?: BudgetInputs;
  googleAdsPlan?: Array<{
    campaign: string;
    adGroup: string;
    keywords: string;
    monthlyBudget: number;
    estCpc: number;
    estConversionRatePct: number;
    avgOrderValue: number;
  }>;
}
