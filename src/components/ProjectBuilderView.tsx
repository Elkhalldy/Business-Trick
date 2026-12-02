import React, { useState } from 'react';
import {
  Briefcase,
  Calculator,
  ExternalLink,
  Loader2,
  Megaphone,
  Rocket,
  Search,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { ActionItem90Day, ConsultationSection, ExportPayload, GroundingSource } from '../types/aiAgents';
import { ExportActionBar } from './ExportActionBar';
import { ObjectionBox } from './ObjectionBox';

interface ProjectBuilderResult {
  id: string;
  timestamp: string;
  title: string;
  executiveVerdict: string;
  feasibilityMetrics: {
    initialCapital: number;
    monthlyFixedCosts: number;
    estimatedGrossMarginPct: number;
    monthlyBreakEvenRevenue: number;
    projectedYear1Revenue: number;
    projectedYear1NetProfit: number;
    estimatedRoiPct: number;
    paybackMonths: number;
    currency: string;
  };
  marketResearch: {
    tamSamSom: string;
    targetSegments: string[];
    competitors: Array<{ name: string; strength: string; weakness: string; pricingPosition: string }>;
    marketTrends: string[];
  };
  businessPlanSections: ConsultationSection[];
  marketingStrategy: {
    positioning: string;
    channels: string[];
    estimatedCac: number;
    estimatedLtv: number;
    googleAdsPlan: Array<{
      campaign: string;
      adGroup: string;
      keywords: string;
      monthlyBudget: number;
      estCpc: number;
      estConversionRatePct: number;
      avgOrderValue: number;
    }>;
  };
  salesStrategy: {
    salesModel: string;
    channels: string[];
    forecastingMethod: string;
    teamCapacityPlan: string;
    quarterlyTargets: Array<{ quarter: string; revenueTarget: number; focus: string }>;
  };
  actionPlan90Days: ActionItem90Day[];
  kpis: Array<{
    department: string;
    metric: string;
    currentOrBaseline: string;
    target: string;
    cadence: string;
  }>;
  sources?: GroundingSource[];
}

type TabKey = 'feasibility' | 'market' | 'plan' | 'marketing' | 'sales' | 'execution';

export const ProjectBuilderView: React.FC = () => {
  const { language, businessContext, dnaPrompt, setActivePlanSummary } = useApp();
  const isAr = language === 'ar';

  const [ideaDescription, setIdeaDescription] = useState('');
  const [capital, setCapital] = useState<number>(500000);
  const [currency, setCurrency] = useState('SAR');
  const [targetMonths, setTargetMonths] = useState<number>(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProjectBuilderResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('feasibility');

  const handleBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaDescription.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = (await aiOrchestrator.buildProject({
        ideaDescription: ideaDescription.trim(),
        capital,
        currency,
        targetMonths,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      })) as unknown as ProjectBuilderResult;
      setResult(data);
      setActivePlanSummary(`${data.title}\n${data.executiveVerdict}`);
      setActiveTab('feasibility');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Project builder request failed.');
    } finally {
      setLoading(false);
    }
  };

  const exportPayload: ExportPayload | null = result
    ? {
        title: result.title,
        context: businessContext,
        executiveSummary: result.executiveVerdict,
        sections: [
          ...(result.businessPlanSections || []),
          {
            heading: isAr ? 'ملخص أبحاث السوق والمنافسين' : 'Market Research & Competitors',
            summary: result.marketResearch?.tamSamSom || '',
            bullets: [
              ...(result.marketResearch?.targetSegments || []),
              ...(result.marketResearch?.marketTrends || []),
            ],
          },
          {
            heading: isAr ? 'استراتيجية التسويق والمبيعات' : 'Marketing & Sales Strategy',
            summary: `${result.marketingStrategy?.positioning || ''} | ${result.salesStrategy?.teamCapacityPlan || ''}`,
            bullets: [
              ...(result.marketingStrategy?.channels || []),
              ...(result.salesStrategy?.channels || []),
            ],
          },
        ],
        actionPlan90Days: result.actionPlan90Days || [],
        kpis: result.kpis || [],
        googleAdsPlan: result.marketingStrategy?.googleAdsPlan || [],
      }
    : null;

  const tabs: Array<{ id: TabKey; labelAr: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'feasibility', labelAr: 'الجدوى والأرقام', labelEn: 'Feasibility & ROI', icon: Calculator },
    { id: 'market', labelAr: 'بحث السوق والمنافسين', labelEn: 'Market & Competitors', icon: Search },
    { id: 'plan', labelAr: 'خطة العمل', labelEn: 'Business Plan', icon: Briefcase },
    { id: 'marketing', labelAr: 'التسويق و Google Ads', labelEn: 'Marketing & Google Ads', icon: Megaphone },
    { id: 'sales', labelAr: 'خطة المبيعات والتارجت', labelEn: 'Sales Plan & Targets', icon: TrendingUp },
    { id: 'execution', labelAr: 'خطة 90 يوم و KPIs', labelEn: '90-Day Plan & KPIs', icon: Target },
  ];

  return (
    <div className="space-y-6">
      {/* Builder Input Panel */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1.5">
          <Rocket className="w-4 h-4" />
          <span>{isAr ? 'استوديو المشاريع والخطط الشاملة' : 'Startup, Feasibility & Growth Studio'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1D38] dark:text-white">
          {isAr
            ? 'ابنِ دراسة جدوى + بحث سوق + خطة تسويق و Google Ads + خطة مبيعات في ملف واحد'
            : 'Build Feasibility + Market Research + Marketing/Google Ads + Sales Plan'}
        </h2>

        <form onSubmit={handleBuild} className="mt-4 space-y-4">
          <textarea
            rows={3}
            value={ideaDescription}
            onChange={(e) => setIdeaDescription(e.target.value)}
            placeholder={
              isAr
                ? 'اوصف فكرة مشروعك الجديد أو خطة التوسع (المنتج/الخدمة، الفئة المستهدفة، المنطقة الجغرافية، وأي أرقام مبدئية)...'
                : 'Describe your new venture or expansion idea (product/service, target buyers, geography, initial assumptions)...'
            }
            className="w-full p-3.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isAr ? 'رأس المال المبدئي' : 'Initial Capital'}
              </label>
              <input
                type="number"
                value={capital}
                onChange={(e) => setCapital(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isAr ? 'العملة' : 'Currency'}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
              >
                <option value="SAR">SAR (ريال سعودي)</option>
                <option value="EGP">EGP (جنيه مصري)</option>
                <option value="AED">AED (درهم إماراتي)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isAr ? 'أفق الخطة (بالأشهر)' : 'Planning Horizon (Months)'}
              </label>
              <input
                type="number"
                min={3}
                max={36}
                value={targetMonths}
                onChange={(e) => setTargetMonths(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? `يتم تطبيق فلتر الواقعية (70%–80%) ونموذج البيع المختار (${businessContext.salesModel}) تلقائياً.`
                : `Automatically applies Reality Filter (70%–80%) and your ${businessContext.salesModel} sales model.`}
            </span>
            <button
              type="submit"
              disabled={loading || !ideaDescription.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
              <span>{loading ? (isAr ? 'جاري بناء ملف المشروع الكامل...' : 'Building Project File...') : isAr ? 'بناء ملف المشروع الشامل' : 'Build Full Project File'}</span>
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="space-y-5">
          {/* Summary & Exports */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#0B1D38] dark:text-white">{result.title}</h3>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-[#071426] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                {result.executiveVerdict}
              </p>
            </div>
            {exportPayload && <ExportActionBar payload={exportPayload} />}
          </section>

          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-xl p-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{isAr ? t.labelAr : t.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: Feasibility & Financial KPIs */}
          {activeTab === 'feasibility' && result.feasibilityMetrics && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h4 className="text-base font-bold text-[#0B1D38] dark:text-white mb-4">
                {isAr ? 'مؤشرات الجدوى المالية ونقطة التعادل' : 'Financial Feasibility & Break-Even Metrics'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: isAr ? 'رأس المال المطلوب' : 'Initial Capital',
                    val: `${(result.feasibilityMetrics.initialCapital || 0).toLocaleString()} ${result.feasibilityMetrics.currency || currency}`,
                  },
                  {
                    label: isAr ? 'التكاليف الثابتة الشهرية' : 'Monthly Fixed Costs',
                    val: `${(result.feasibilityMetrics.monthlyFixedCosts || 0).toLocaleString()} ${result.feasibilityMetrics.currency || currency}`,
                  },
                  {
                    label: isAr ? 'هامش مجمل الربح المتوقع' : 'Est. Gross Margin',
                    val: `${result.feasibilityMetrics.estimatedGrossMarginPct || 0}%`,
                  },
                  {
                    label: isAr ? 'نقطة التعادل الشهرية (مبيعات)' : 'Monthly Break-Even Revenue',
                    val: `${(result.feasibilityMetrics.monthlyBreakEvenRevenue || 0).toLocaleString()} ${result.feasibilityMetrics.currency || currency}`,
                  },
                  {
                    label: isAr ? 'مبيعات السنة الأولى المتوقعة' : 'Year 1 Projected Revenue',
                    val: `${(result.feasibilityMetrics.projectedYear1Revenue || 0).toLocaleString()} ${result.feasibilityMetrics.currency || currency}`,
                  },
                  {
                    label: isAr ? 'صافي ربح السنة الأولى' : 'Year 1 Projected Net Profit',
                    val: `${(result.feasibilityMetrics.projectedYear1NetProfit || 0).toLocaleString()} ${result.feasibilityMetrics.currency || currency}`,
                  },
                  {
                    label: isAr ? 'العائد على الاستثمار (ROI)' : 'Estimated ROI',
                    val: `${result.feasibilityMetrics.estimatedRoiPct || 0}%`,
                  },
                  {
                    label: isAr ? 'فترة استرداد رأس المال' : 'Payback Period',
                    val: `${result.feasibilityMetrics.paybackMonths || 0} ${isAr ? 'شهر' : 'months'}`,
                  },
                ].map((card, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{card.label}</div>
                    <div className="mt-1.5 text-lg font-extrabold text-[#0B1D38] dark:text-white tabular-nums">
                      {card.val}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tab 2: Market Research & Competitors */}
          {activeTab === 'market' && result.marketResearch && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div>
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white mb-2">
                  {isAr ? 'حجم السوق والفرصة (TAM / SAM / SOM)' : 'Market Sizing (TAM / SAM / SOM)'}
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {result.marketResearch.tamSamSom}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]">
                  <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-2">
                    {isAr ? 'الشرائح المستهدفة' : 'Target Customer Segments'}
                  </div>
                  <ul className="list-disc ps-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {(result.marketResearch.targetSegments || []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]">
                  <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-2">
                    {isAr ? 'اتجاهات السوق الحاكمة' : 'Key Market Trends'}
                  </div>
                  <ul className="list-disc ps-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {(result.marketResearch.marketTrends || []).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {result.marketResearch.competitors?.length > 0 && (
                <div className="overflow-x-auto">
                  <h5 className="text-sm font-bold text-[#0B1D38] dark:text-white mb-2.5">
                    {isAr ? 'خريطة المنافسين والثغرات السوقية' : 'Competitor Matrix & Market Gaps'}
                  </h5>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 px-3 text-start">{isAr ? 'المنافس / الفئة' : 'Competitor'}</th>
                        <th className="py-2.5 px-3 text-start">{isAr ? 'نقطة قوته' : 'Strength'}</th>
                        <th className="py-2.5 px-3 text-start">{isAr ? 'ثغرته التي نقتنصها' : 'Exploitable Gap'}</th>
                        <th className="py-2.5 px-3 text-start">{isAr ? 'التموضع السعري' : 'Pricing'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.marketResearch.competitors.map((c, i) => (
                        <tr key={i}>
                          <td className="py-3 px-3 font-bold text-[#0B1D38] dark:text-white">{c.name}</td>
                          <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{c.strength}</td>
                          <td className="py-3 px-3 text-emerald-700 dark:text-emerald-400 font-medium">{c.weakness}</td>
                          <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400">{c.pricingPosition}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Tab 3: Business Plan */}
          {activeTab === 'plan' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(result.businessPlanSections || []).map((sec, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5"
                >
                  <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">{sec.heading}</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{sec.summary}</p>
                  <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {(sec.bullets || []).map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {/* Tab 4: Marketing & Google Ads Architecture */}
          {activeTab === 'marketing' && result.marketingStrategy && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]">
                  <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                    {isAr ? 'التموضع التنافسي والـ Hook التسويقي' : 'Positioning & Marketing Hook'}
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                    {result.marketingStrategy.positioning}
                  </p>
                  <div className="mt-3 text-xs text-slate-600 dark:text-slate-300">
                    <strong>{isAr ? 'القنوات:' : 'Channels:'}</strong>{' '}
                    {(result.marketingStrategy.channels || []).join(' · ')}
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426] flex flex-col justify-center gap-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">CAC ({isAr ? 'تكلفة الاستحواذ' : 'Acquisition'})</span>
                    <span className="font-bold text-[#0B1D38] dark:text-white tabular-nums">
                      {(result.marketingStrategy.estimatedCac || 0).toLocaleString()} {currency}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">LTV ({isAr ? 'القيمة الدائمة' : 'Lifetime Profit'})</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {(result.marketingStrategy.estimatedLtv || 0).toLocaleString()} {currency}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold">
                    <span className="text-[#9E7616] dark:text-[#E5C76B]">LTV : CAC</span>
                    <span className="text-[#0B1D38] dark:text-white tabular-nums">
                      {result.marketingStrategy.estimatedCac > 0
                        ? `${(result.marketingStrategy.estimatedLtv / result.marketingStrategy.estimatedCac).toFixed(1)}x`
                        : '—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Google Ads Architecture Table */}
              {result.marketingStrategy.googleAdsPlan?.length > 0 && (
                <div className="overflow-x-auto">
                  <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white mb-2.5">
                    {isAr
                      ? 'هندسة حملات Google Ads وتوقعات العائد (تُصدّر لإكسيل بمعادلات حية)'
                      : 'Google Ads Campaign Architecture & ROAS Forecast (Live Excel Formulas)'}
                  </h4>
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 px-2.5 text-start">{isAr ? 'الحملة' : 'Campaign'}</th>
                        <th className="py-2.5 px-2.5 text-start">{isAr ? 'المجموعة والكلمات' : 'Ad Group & Keywords'}</th>
                        <th className="py-2.5 px-2.5 text-start">{isAr ? 'الميزانية/شهر' : 'Budget/mo'}</th>
                        <th className="py-2.5 px-2.5 text-start">CPC</th>
                        <th className="py-2.5 px-2.5 text-start">{isAr ? 'نقرات متوقعة' : 'Est. Clicks'}</th>
                        <th className="py-2.5 px-2.5 text-start">{isAr ? 'تحويلات' : 'Conversions'}</th>
                        <th className="py-2.5 px-2.5 text-start">ROAS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                      {result.marketingStrategy.googleAdsPlan.map((row, idx) => {
                        const clicks = row.estCpc > 0 ? Math.round(row.monthlyBudget / row.estCpc) : 0;
                        const conv = Number(((clicks * row.estConversionRatePct) / 100).toFixed(1));
                        const rev = conv * row.avgOrderValue;
                        const roas = row.monthlyBudget > 0 ? rev / row.monthlyBudget : 0;
                        return (
                          <tr key={idx}>
                            <td className="py-3 px-2.5 font-bold text-[#0B1D38] dark:text-white">{row.campaign}</td>
                            <td className="py-3 px-2.5">
                              <div className="font-medium text-slate-800 dark:text-slate-200">{row.adGroup}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.keywords}</div>
                            </td>
                            <td className="py-3 px-2.5 font-semibold">{row.monthlyBudget.toLocaleString()}</td>
                            <td className="py-3 px-2.5">{row.estCpc}</td>
                            <td className="py-3 px-2.5">{clicks.toLocaleString()}</td>
                            <td className="py-3 px-2.5 font-semibold">{conv}</td>
                            <td className="py-3 px-2.5 font-bold text-emerald-700 dark:text-emerald-400">
                              {roas.toFixed(1)}x
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Tab 5: Sales Strategy */}
          {activeTab === 'sales' && result.salesStrategy && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]">
                  <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                    {isAr ? `قنوات البيع (${result.salesStrategy.salesModel})` : `Sales Channels (${result.salesStrategy.salesModel})`}
                  </div>
                  <ul className="list-disc ps-5 space-y-1 text-sm text-slate-700 dark:text-slate-200">
                    {(result.salesStrategy.channels || []).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426] space-y-2">
                  <div>
                    <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">
                      {isAr ? 'منهجية التوقع وفلتر الواقعية' : 'Forecasting & Reality Filter'}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1">
                      {result.salesStrategy.forecastingMethod}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="text-xs font-bold text-[#0B1D38] dark:text-white">
                      {isAr ? 'طاقة فريق المبيعات وخط السير' : 'Team Capacity Plan'}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {result.salesStrategy.teamCapacityPlan}
                    </p>
                  </div>
                </div>
              </div>

              {result.salesStrategy.quarterlyTargets?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {result.salesStrategy.quarterlyTargets.map((q, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071426]"
                    >
                      <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">{q.quarter}</div>
                      <div className="mt-1 text-lg font-extrabold text-[#0B1D38] dark:text-white tabular-nums">
                        {(q.revenueTarget || 0).toLocaleString()} {currency}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{q.focus}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Tab 6: 90-Day Plan & KPIs */}
          {activeTab === 'execution' && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="overflow-x-auto">
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white mb-3">
                  {isAr ? 'خطة الإطلاق التنفيذية (90 يوم)' : '90-Day Launch Plan'}
                </h4>
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                      <th className="py-2 px-3 text-start">{isAr ? 'المرحلة' : 'Phase'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'المبادرة' : 'Initiative'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'المسؤول' : 'Owner'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'المؤشر' : 'KPI'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'المستهدف' : 'Target'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(result.actionPlan90Days || []).map((a, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-semibold text-[#9E7616] dark:text-[#E5C76B] whitespace-nowrap">{a.phase}</td>
                        <td className="py-2.5 px-3 text-slate-800 dark:text-slate-100">{a.initiative}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{a.owner}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{a.kpi}</td>
                        <td className="py-2.5 px-3 font-bold tabular-nums text-[#0B1D38] dark:text-white">{a.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {result.kpis?.length > 0 && (
                <div className="overflow-x-auto">
                  <h4 className="text-base font-bold text-[#0B1D38] dark:text-white mb-3">
                    {isAr ? 'مؤشرات الأداء الحاكمة (KPIs)' : 'Governing KPIs'}
                  </h4>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                        <th className="py-2 px-3 text-start">{isAr ? 'الإدارة' : 'Department'}</th>
                        <th className="py-2 px-3 text-start">{isAr ? 'المؤشر' : 'KPI'}</th>
                        <th className="py-2 px-3 text-start">{isAr ? 'المستهدف' : 'Target'}</th>
                        <th className="py-2 px-3 text-start">{isAr ? 'المتابعة' : 'Cadence'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.kpis.map((k, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-semibold">{k.department}</td>
                          <td className="py-2.5 px-3">{k.metric}</td>
                          <td className="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{k.target}</td>
                          <td className="py-2.5 px-3 text-xs text-slate-500">{k.cadence}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {result.sources && result.sources.length > 0 && (
            <section className="p-4 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-bold text-slate-600 dark:text-slate-300">
                {isAr ? 'مصادر بحث السوق الحية:' : 'Live Search Sources:'}
              </span>
              {result.sources.map((s, i) => (
                <a
                  key={i}
                  href={s.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0B1D38] dark:text-[#E5C76B] hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>{s.title}</span>
                </a>
              ))}
            </section>
          )}

          <ObjectionBox
            moduleName="Project Builder"
            originalSummary={`${result.title}\n${result.executiveVerdict}`}
          />
        </div>
      )}
    </div>
  );
};
