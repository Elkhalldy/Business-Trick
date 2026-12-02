import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_BUSINESS_TRICK_DNA } from '../config/businessTrickDNA';
import {
  DEFAULT_PARTNER_CONFIG,
  DEFAULT_TAX_INVOICE_CONFIG,
  INITIAL_ACADEMY_GUIDES,
  INITIAL_GLOSSARY_TERMS,
} from '../data/knowledgeBase';
import {
  AcademyGuide,
  AIWorkforcePlan,
  AppLanguage,
  AutomationLead,
  BookingRequest,
  BusinessContext,
  GlossaryTerm,
  ModuleId,
  ObjectionLog,
  PartnerConfig,
  TaxInvoiceConfig,
  ThemeMode,
} from '../types/aiAgents';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  bookingModalOpen: boolean;
  setBookingModalOpen: (v: boolean) => void;

  businessContext: BusinessContext;
  updateBusinessContext: (patch: Partial<BusinessContext>) => void;

  dnaPrompt: string;
  setDnaPrompt: (v: string) => void;
  guides: AcademyGuide[];
  addGuide: (g: AcademyGuide) => void;
  updateGuideAudio: (guideId: string, audioUrl: string) => void;
  glossary: GlossaryTerm[];
  addGlossaryTerm: (t: GlossaryTerm) => void;

  objections: ObjectionLog[];
  logObjection: (log: Omit<ObjectionLog, 'id' | 'timestamp' | 'status'>) => void;
  updateObjectionStatus: (id: string, status: ObjectionLog['status']) => void;

  partnerConfig: PartnerConfig;
  setPartnerConfig: (cfg: PartnerConfig) => void;
  taxInvoiceConfig: TaxInvoiceConfig;
  setTaxInvoiceConfig: (cfg: TaxInvoiceConfig) => void;

  bookings: BookingRequest[];
  addBooking: (req: Omit<BookingRequest, 'id' | 'timestamp'>) => void;
  automationLeads: AutomationLead[];
  addAutomationLead: (lead: Omit<AutomationLead, 'id' | 'timestamp'>) => void;

  activePlanSummary: string;
  setActivePlanSummary: (summary: string) => void;
  latestWorkforcePlan: AIWorkforcePlan | null;
  setLatestWorkforcePlan: (plan: AIWorkforcePlan | null) => void;
  selectedAcademyGuideId: string | null;
  openAcademyGuide: (guideId?: string) => void;

  allAcademyTools: string[];
  hasAcademyGuideForTool: (toolName: string) => AcademyGuide | undefined;
}

const DEFAULT_CONTEXT: BusinessContext = {
  profile: 'sme_corporate',
  country: 'السعودية / مصر',
  sector: 'تجارة وتوزيع مواد البناء والتشطيبات',
  salesModel: 'B2B',
  entitySize: 'شركة قائمة (15 – 250+ موظف)',
  objective: '',
  competitorUrls: '',
  files: [],
  useLiveSearch: true,
  replyTone: 'egyptian',
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(() => loadJson('bt_lang', 'ar'));
  const [theme, setTheme] = useState<ThemeMode>(() => loadJson('bt_theme', 'light'));
  const [activeModule, setActiveModule] = useState<ModuleId>('consultant');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const [businessContext, setBusinessContext] = useState<BusinessContext>(() => ({
    ...DEFAULT_CONTEXT,
    ...loadJson<Partial<BusinessContext>>('bt_context', {}),
    files: [],
  }));

  const [dnaPrompt, setDnaPromptState] = useState<string>(() =>
    loadJson('bt_dna_prompt', DEFAULT_BUSINESS_TRICK_DNA)
  );
  const [guides, setGuides] = useState<AcademyGuide[]>(() =>
    loadJson('bt_academy_guides', INITIAL_ACADEMY_GUIDES)
  );
  const [glossary, setGlossary] = useState<GlossaryTerm[]>(() =>
    loadJson('bt_glossary_terms', INITIAL_GLOSSARY_TERMS)
  );
  const [objections, setObjections] = useState<ObjectionLog[]>(() =>
    loadJson('bt_objection_logs', [])
  );
  const [partnerConfig, setPartnerConfigState] = useState<PartnerConfig>(() =>
    loadJson('bt_partner_cfg', DEFAULT_PARTNER_CONFIG)
  );
  const [taxInvoiceConfig, setTaxInvoiceConfigState] = useState<TaxInvoiceConfig>(() =>
    loadJson('bt_tax_cfg', DEFAULT_TAX_INVOICE_CONFIG)
  );
  const [bookings, setBookings] = useState<BookingRequest[]>(() => loadJson('bt_bookings', []));
  const [automationLeads, setAutomationLeads] = useState<AutomationLead[]>(() =>
    loadJson('bt_auto_leads', [])
  );
  const [activePlanSummary, setActivePlanSummary] = useState<string>('');
  const [latestWorkforcePlan, setLatestWorkforcePlan] = useState<AIWorkforcePlan | null>(null);
  const [selectedAcademyGuideId, setSelectedAcademyGuideId] = useState<string | null>(
    INITIAL_ACADEMY_GUIDES[0].id
  );

  // Sync HTML dir, lang, and dark class
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem('bt_lang', JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('bt_theme', JSON.stringify(theme));
  }, [theme]);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    setBusinessContext((prev) => ({
      ...prev,
      replyTone: lang === 'en' ? 'english' : prev.replyTone === 'english' ? 'egyptian' : prev.replyTone,
    }));
  };

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  const updateBusinessContext = (patch: Partial<BusinessContext>) => {
    setBusinessContext((prev) => {
      const next = { ...prev, ...patch };
      const { files: _ignore, ...persistable } = next;
      localStorage.setItem('bt_context', JSON.stringify(persistable));
      return next;
    });
  };

  const setDnaPrompt = (v: string) => {
    setDnaPromptState(v);
    localStorage.setItem('bt_dna_prompt', JSON.stringify(v));
  };

  const addGuide = (g: AcademyGuide) => {
    setGuides((prev) => {
      const next = [g, ...prev];
      localStorage.setItem('bt_academy_guides', JSON.stringify(next));
      return next;
    });
  };

  const updateGuideAudio = (guideId: string, audioUrl: string) => {
    setGuides((prev) => {
      const next = prev.map((g) => (g.id === guideId ? { ...g, customAudioUrl: audioUrl } : g));
      localStorage.setItem('bt_academy_guides', JSON.stringify(next));
      return next;
    });
  };

  const addGlossaryTerm = (t: GlossaryTerm) => {
    setGlossary((prev) => {
      const next = [t, ...prev];
      localStorage.setItem('bt_glossary_terms', JSON.stringify(next));
      return next;
    });
  };

  const logObjection = (log: Omit<ObjectionLog, 'id' | 'timestamp' | 'status'>) => {
    setObjections((prev) => {
      const next: ObjectionLog[] = [
        {
          ...log,
          id: `obj_${Date.now()}`,
          timestamp: new Date().toISOString(),
          status: 'new',
        },
        ...prev,
      ];
      localStorage.setItem('bt_objection_logs', JSON.stringify(next));
      return next;
    });
  };

  const updateObjectionStatus = (id: string, status: ObjectionLog['status']) => {
    setObjections((prev) => {
      const next = prev.map((o) => (o.id === id ? { ...o, status } : o));
      localStorage.setItem('bt_objection_logs', JSON.stringify(next));
      return next;
    });
  };

  const setPartnerConfig = (cfg: PartnerConfig) => {
    setPartnerConfigState(cfg);
    localStorage.setItem('bt_partner_cfg', JSON.stringify(cfg));
  };

  const setTaxInvoiceConfig = (cfg: TaxInvoiceConfig) => {
    setTaxInvoiceConfigState(cfg);
    localStorage.setItem('bt_tax_cfg', JSON.stringify(cfg));
  };

  const addBooking = (req: Omit<BookingRequest, 'id' | 'timestamp'>) => {
    setBookings((prev) => {
      const next = [{ ...req, id: `bk_${Date.now()}`, timestamp: new Date().toISOString() }, ...prev];
      localStorage.setItem('bt_bookings', JSON.stringify(next));
      return next;
    });
  };

  const addAutomationLead = (lead: Omit<AutomationLead, 'id' | 'timestamp'>) => {
    setAutomationLeads((prev) => {
      const next = [{ ...lead, id: `lead_${Date.now()}`, timestamp: new Date().toISOString() }, ...prev];
      localStorage.setItem('bt_auto_leads', JSON.stringify(next));
      return next;
    });
  };

  const openAcademyGuide = (guideId?: string) => {
    if (guideId) setSelectedAcademyGuideId(guideId);
    setActiveModule('academy');
  };

  const allAcademyTools = Array.from(new Set(guides.flatMap((g) => g.linkedTools)));

  const hasAcademyGuideForTool = (toolName: string): AcademyGuide | undefined => {
    const lower = toolName.toLowerCase();
    return guides.find((g) =>
      g.linkedTools.some(
        (t) => lower.includes(t.toLowerCase()) || t.toLowerCase().includes(lower)
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        toggleTheme,
        activeModule,
        setActiveModule,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        drawerOpen,
        setDrawerOpen,
        bookingModalOpen,
        setBookingModalOpen,
        businessContext,
        updateBusinessContext,
        dnaPrompt,
        setDnaPrompt,
        guides,
        addGuide,
        updateGuideAudio,
        glossary,
        addGlossaryTerm,
        objections,
        logObjection,
        updateObjectionStatus,
        partnerConfig,
        setPartnerConfig,
        taxInvoiceConfig,
        setTaxInvoiceConfig,
        bookings,
        addBooking,
        automationLeads,
        addAutomationLead,
        activePlanSummary,
        setActivePlanSummary,
        latestWorkforcePlan,
        setLatestWorkforcePlan,
        selectedAcademyGuideId,
        openAcademyGuide,
        allAcademyTools,
        hasAcademyGuideForTool,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
