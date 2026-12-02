import React from 'react';
import { CalendarCheck, Globe, Menu, MessageSquareText, Moon, Sun } from 'lucide-react';
import { CONTEXT_PROFILES } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { ModuleId } from '../types/aiAgents';

const MODULE_TITLES: Record<ModuleId, { ar: string; en: string }> = {
  consultant: { ar: 'المستشار الذكي', en: 'Smart Decision Engine' },
  project_builder: { ar: 'باني المشاريع والخطط الشاملة', en: 'Startup & Growth Studio' },
  restructuring: { ar: 'غرفة إعادة الهيكلة والإنقاذ', en: 'Turnaround & Restructuring Clinic' },
  tools: { ar: 'صندوق الأدوات والحاسبات الرقمية', en: 'Interactive Tools & Calculators' },
  academy: { ar: 'أكاديمية Business Trick والتعلم التفاعلي', en: 'Business Trick Academy' },
  glossary: { ar: 'مترجم لغة البيزنس والسوق', en: 'Business Market Decoder' },
  ai_workforce: { ar: 'مصمم فريق موظفي الذكاء الاصطناعي', en: 'AI Workforce Blueprint' },
  pricing: { ar: 'الباقات والفواتير والاستشارات', en: 'Pricing, Invoices & Advisory' },
  admin: { ar: 'استوديو المعرفة والـ DNA', en: 'Admin & DNA Studio' },
};

export const TopBar: React.FC = () => {
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    activeModule,
    setMobileMenuOpen,
    setDrawerOpen,
    setBookingModalOpen,
    businessContext,
  } = useApp();

  const isAr = language === 'ar';
  const currentTitle = MODULE_TITLES[activeModule];
  const profileObj = CONTEXT_PROFILES.find((p) => p.id === businessContext.profile);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0B1D38]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-4 no-print">
      {/* Zone 1: Breadcrumb & Active Profile Context */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1D38] dark:text-white truncate">
            <span className="truncate">{isAr ? currentTitle.ar : currentTitle.en}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            <span>{isAr ? profileObj?.labelAr : profileObj?.labelEn}</span>
            <span aria-hidden="true">·</span>
            <span>{businessContext.country}</span>
            <span aria-hidden="true">·</span>
            <span>{businessContext.salesModel}</span>
          </div>
        </div>
      </div>

      {/* Zone 2 & 3: Utility Actions + Primary CTA */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setLanguage(isAr ? 'en' : 'ar')}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          title="Switch Language"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{isAr ? 'EN' : 'عربي'}</span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label={theme === 'light' ? 'Enable dark mode' : 'Enable light mode'}
          title={theme === 'light' ? 'الوضع الليلي' : 'الوضع النهاري'}
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        <button
          onClick={() => setDrawerOpen(true)}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquareText className="w-3.5 h-3.5 text-[#9E7616] dark:text-[#E5C76B]" />
          <span>{isAr ? 'المستشار الجانبي' : 'AI Drawer'}</span>
        </button>

        <button
          onClick={() => setBookingModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] dark:hover:bg-[#E5C76B] transition-colors whitespace-nowrap shrink-0"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>{isAr ? 'احجز استشارة' : 'Book Advisory'}</span>
        </button>
      </div>
    </header>
  );
};
