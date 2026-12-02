import React from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Briefcase,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  Languages,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BUSINESS_TRICK_BRAND } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { ModuleId } from '../types/aiAgents';

interface NavItem {
  id: ModuleId;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'core' | 'learn' | 'system';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'consultant', labelAr: 'المستشار الذكي', labelEn: 'Smart Consultant', icon: Compass, group: 'core' },
  { id: 'project_builder', labelAr: 'باني المشاريع والخطط', labelEn: 'Project & Growth Studio', icon: Briefcase, group: 'core' },
  { id: 'restructuring', labelAr: 'إعادة الهيكلة والإنقاذ', labelEn: 'Turnaround Clinic', icon: Activity, group: 'core' },
  { id: 'tools', labelAr: 'الأدوات والحاسبات', labelEn: 'Tools & Calculators', icon: Calculator, group: 'core' },
  { id: 'ai_workforce', labelAr: 'فريق موظفي AI', labelEn: 'AI Workforce', icon: Bot, group: 'core' },
  { id: 'academy', labelAr: 'أكاديمية Business Trick', labelEn: 'Academy & Voiceover', icon: BookOpen, group: 'learn' },
  { id: 'glossary', labelAr: 'مترجم لغة البيزنس', labelEn: 'Business Decoder', icon: Languages, group: 'learn' },
  { id: 'pricing', labelAr: 'الباقات والاستشارات', labelEn: 'Plans & Advisory', icon: CreditCard, group: 'system' },
  { id: 'admin', labelAr: 'استوديو DNA والإدارة', labelEn: 'Admin & DNA Studio', icon: ShieldCheck, group: 'system' },
];

export const Sidebar: React.FC = () => {
  const {
    language,
    activeModule,
    setActiveModule,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    objections,
  } = useApp();

  const isAr = language === 'ar';
  const newObjectionsCount = objections.filter((o) => o.status === 'new').length;

  const handleSelect = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  const renderGroup = (group: NavItem['group'], titleAr: string, titleEn: string) => {
    const items = NAV_ITEMS.filter((i) => i.group === group);
    return (
      <div className="mb-5">
        {!sidebarCollapsed && (
          <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            {isAr ? titleAr : titleEn}
          </div>
        )}
        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                title={isAr ? item.labelAr : item.labelEn}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-[#0B1D38] dark:hover:text-white'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#E5C76B] dark:text-[#071426]' : ''}`} />
                {!sidebarCollapsed && (
                  <span className="truncate flex-1 text-start">
                    {isAr ? item.labelAr : item.labelEn}
                  </span>
                )}
                {!sidebarCollapsed && item.id === 'admin' && newObjectionsCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-[#B88A1E] dark:text-[#071426] font-semibold">
                    ({newObjectionsCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    );
  };

  const content = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0B1D38] border-e border-slate-200 dark:border-slate-800">
      {/* Brand Lockup with Attached Logo */}
      <div className={`flex items-center justify-between px-4 py-4 border-b border-slate-200 dark:border-slate-800 ${sidebarCollapsed ? 'flex-col gap-2 px-2' : ''}`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#071426] border border-[#C59B27]/40 shrink-0 flex items-center justify-center">
            <img
              src={BUSINESS_TRICK_BRAND.logoPath}
              alt="Business Trick Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="font-display font-bold text-base text-[#0B1D38] dark:text-white truncate leading-tight">
                {BUSINESS_TRICK_BRAND.name}
              </div>
              <div className="text-[11px] text-[#9E7616] dark:text-[#E5C76B] truncate font-medium">
                {BUSINESS_TRICK_BRAND.slogan}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:flex items-center justify-center w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isAr ? (
            sidebarCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
          ) : sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {renderGroup('core', 'مساحة القرار والتنفيذ', 'Decision & Execution')}
        {renderGroup('learn', 'المعرفة والتطبيق', 'Knowledge & Mastery')}
        {renderGroup('system', 'الأعمال والإدارة', 'Billing & DNA Admin')}
      </div>

      {/* Subtle Founder Attribution */}
      {!sidebarCollapsed && (
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="font-medium text-slate-700 dark:text-slate-300">
            {isAr ? 'منهجية أحمد الخالدي' : 'Ahmed Elkhaldy Methodology'}
          </div>
          <div className="mt-0.5 text-slate-400 dark:text-slate-500">
            {isAr ? 'الوضوح يصنع السرعة · الأرقام تنهي الجدال' : 'Clarity drives speed · Numbers end debates'}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 h-screen sticky top-0 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
      >
        {content}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[272px] max-w-[85vw] h-full shadow-2xl">{content}</div>
          <div
            className="flex-1 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}
    </>
  );
};
