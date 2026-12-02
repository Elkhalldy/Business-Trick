import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  HelpCircle,
  Layers,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_BUDGET_CASE,
  DEFAULT_SPACE_CASE,
  DEFAULT_SWOT_CASE,
  DEFAULT_TOWS_CASE,
  GLOBAL_FRAMEWORKS_CATALOG,
} from '../data/knowledgeBase';
import { aiOrchestrator } from '../services/aiOrchestrator';
import {
  ActionItem90Day,
  AnalysisDepthMode,
  BudgetInputs,
  ExportPayload,
  SpaceInputs,
  SwotItem,
  SwotState,
  TowsStrategy,
} from '../types/aiAgents';
import { ExportActionBar } from './ExportActionBar';
import { ObjectionBox } from './ObjectionBox';

type ToolSubTab = 'swot_space' | 'budget_suite' | 'free_launcher';

interface ValidationFeedbackItem {
  quadrant: string;
  originalText: string;
  isFactBased: boolean;
  misclassifiedWarning?: string;
  feedback: string;
  improvedMetricVersion: string;
  paretoWeight: number;
}

interface FrameworkWorkspaceResult {
  frameworkName: string;
  whatIsRequired: string;
  executiveSummary: string;
  matrixBlocks: Array<{ blockTitle: string; items: string[]; actionTakeaway: string }>;
  towsOrCrossStrategies: TowsStrategy[];
  actionPlan90Days: ActionItem90Day[];
  kpis: Array<{ department: string; metric: string; currentOrBaseline: string; target: string; cadence: string }>;
  externalResources: Array<{ type: string; title: string; authorOrChannel: string; why: string }>;
}

export const ToolsCalculatorsView: React.FC = () => {
  const { language, businessContext, dnaPrompt, hasAcademyGuideForTool, openAcademyGuide } = useApp();
  const isAr = language === 'ar';

  const [subTab, setSubTab] = useState<ToolSubTab>('swot_space');

  // ==========================================
  // 1. SWOT -> TOWS -> SPACE STATE
  // ==========================================
  const [depthMode, setDepthMode] = useState<AnalysisDepthMode>('pareto');
  const [swot, setSwot] = useState<SwotState>(DEFAULT_SWOT_CASE);
  const [tows, setTows] = useState<TowsStrategy[]>(DEFAULT_TOWS_CASE);
  const [space, setSpace] = useState<SpaceInputs>(DEFAULT_SPACE_CASE);
  const [newSwotText, setNewSwotText] = useState<Record<keyof SwotState, string>>({
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
  });
  const [validatingSwot, setValidatingSwot] = useState(false);
  const [validationReport, setValidationReport] = useState<{
    overallAuditNote: string;
    validatedItems: ValidationFeedbackItem[];
  } | null>(null);
  const [guidedQuestions, setGuidedQuestions] = useState<{
    briefing: string;
    groups: Array<{ groupTitle: string; questions: string[] }>;
  } | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // ==========================================
  // 2. CORPORATE BUDGET SUITE STATE
  // ==========================================
  const [budget, setBudget] = useState<BudgetInputs>(DEFAULT_BUDGET_CASE);

  // ==========================================
  // 3. DYNAMIC FREE-TOOL LAUNCHER STATE
  // ==========================================
  const [frameworkSearch, setFrameworkSearch] = useState('');
  const [selectedFramework, setSelectedFramework] = useState("Porter's 5 Forces");
  const [frameworkInputs, setFrameworkInputs] = useState('');
  const [frameworkLoading, setFrameworkLoading] = useState(false);
  const [frameworkResult, setFrameworkResult] = useState<FrameworkWorkspaceResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // ==========================================
  // SWOT & SPACE CALCULATIONS
  // ==========================================
  const spaceX = Number((space.is + space.ca).toFixed(2));
  const spaceY = Number((space.fs + space.es).toFixed(2));

  const spaceQuadrant = useMemo(() => {
    if (spaceX >= 0 && spaceY >= 0) {
      return {
        code: 'SO',
        nameAr: 'الربع الهجومي التوسعي (Aggressive)',
        nameEn: 'Aggressive Quadrant (SO)',
        color: '#059669',
        guidanceAr: 'تفويض رقمي بتوجيه 70% من الموارد لمناورات الهجوم واقتناص الحصة السوقية (SO) مع علاج الاختناقات الحرجة (WO).',
        guidanceEn: 'Deploy 70% of resources into aggressive SO growth plays while clearing high-impact WO bottlenecks.',
      };
    }
    if (spaceX < 0 && spaceY >= 0) {
      return {
        code: 'WO',
        nameAr: 'الربع المحافظ العلاجي (Conservative)',
        nameEn: 'Conservative Quadrant (WO)',
        color: '#D97706',
        guidanceAr: 'السيولة موجودة لكن الميزة التنافسية تحتاج تقوية — ركّز على علاج نقاط الضعف الداخلية أولاً (WO) قبل التوسع.',
        guidanceEn: 'Financial buffer exists, but fix internal weaknesses (WO) and sharpen competitive edge before expanding.',
      };
    }
    if (spaceX >= 0 && spaceY < 0) {
      return {
        code: 'ST',
        nameAr: 'الربع التنافسي الدفاعي (Competitive)',
        nameEn: 'Competitive Quadrant (ST)',
        color: '#2563EB',
        guidanceAr: 'الصناعة جذابة لكن الضغط المالي مرتفع — احمِ هوامشك بالتمايز (ST) واضبط التحصيل والسيولة.',
        guidanceEn: 'Attractive industry under financial pressure — defend margins via differentiation (ST) and tighten cash.',
      };
    }
    return {
      code: 'WT',
      nameAr: 'الربع الدفاعي والإنقاذ (Defensive)',
      nameEn: 'Defensive Quadrant (WT)',
      color: '#DC2626',
      guidanceAr: 'وضع طوارئ: تفعيل مسارات التحوط (WT) فوراً — وقف النزيف، تسييل الرواكد، وتقليص التكاليف الثابتة.',
      guidanceEn: 'Emergency posture: execute WT survival moves immediately — cut bleeding, liquidate dead stock, protect cash.',
    };
  }, [spaceX, spaceY]);

  const addSwotItem = (quad: keyof SwotState) => {
    const txt = newSwotText[quad].trim();
    if (!txt) return;
    if (depthMode === 'pareto' && swot[quad].length >= 5) {
      setErrorMsg(
        isAr
          ? 'في وضع باريتو المركّز (80/20) يُنصح بالحد الأقصى 5 عناصر لكل خانة. بدّل إلى "الوضع الشامل المفتوح" لإضافة عناصر بلا حدود.'
          : 'Pareto 80/20 mode recommends max 5 factors per box. Switch to Open Unlimited mode to add more.'
      );
      return;
    }
    setErrorMsg(null);
    const item: SwotItem = { id: `${quad}_${Date.now()}`, text: txt, impactWeight: 4 };
    setSwot((prev) => ({ ...prev, [quad]: [...prev[quad], item] }));
    setNewSwotText((prev) => ({ ...prev, [quad]: '' }));
  };

  const removeSwotItem = (quad: keyof SwotState, id: string) => {
    setSwot((prev) => ({ ...prev, [quad]: prev[quad].filter((i) => i.id !== id) }));
  };

  const handleValidateAndBuildTows = async () => {
    setValidatingSwot(true);
    setErrorMsg(null);
    try {
      const res = (await aiOrchestrator.validateSwotInputs({
        swot,
        depthMode,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      })) as {
        overallAuditNote?: string;
        validatedItems?: ValidationFeedbackItem[];
        generatedTows?: TowsStrategy[];
      };
      setValidationReport({
        overallAuditNote: res.overallAuditNote || '',
        validatedItems: res.validatedItems || [],
      });
      if (res.generatedTows && res.generatedTows.length > 0) {
        setTows(res.generatedTows);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Validation failed');
    } finally {
      setValidatingSwot(false);
    }
  };

  const handleGenerateQuestions = async (toolLabel: string) => {
    setLoadingQuestions(true);
    setErrorMsg(null);
    try {
      const res = await aiOrchestrator.generateQuestions({
        toolName: toolLabel,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      });
      setGuidedQuestions(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate guided questions');
    } finally {
      setLoadingQuestions(false);
    }
  };

  // ==========================================
  // CORPORATE BUDGET LIVE FORMULAS
  // ==========================================
  const budgetCalc = useMemo(() => {
    const reqNetProfit = budget.capital * (budget.targetRoiPct / 100);
    const reqGrossProfit = reqNetProfit + budget.expectedOpex;
    const reverseSalesTarget = budget.grossMarginPct > 0 ? reqGrossProfit / (budget.grossMarginPct / 100) : 0;

    const totalMarketSize = budget.marketProjectsCount * budget.avgProjectValue;
    const marketSalesTarget = totalMarketSize * (budget.targetMarketSharePct / 100);
    const realisticFilteredTarget = marketSalesTarget * (budget.realityFilterPct / 100);

    const salesCapacity =
      budget.salesReps * budget.visitsPerWeek * 52 * (budget.conversionRatePct / 100) * budget.avgOrderValue;
    const capacityGap = marketSalesTarget - salesCapacity;

    const cac = budget.newCustomersAcquired > 0 ? budget.marketingBudget / budget.newCustomersAcquired : 0;
    const ltvToCac = cac > 0 ? budget.avgCustomerLifetimeProfit / cac : 0;

    const revenue = marketSalesTarget;
    const cogs = revenue * (budget.cogsPct / 100);
    const grossProfit = revenue - cogs;
    const logisticsTotal = budget.logisticsOrdersCount * budget.costPerShipment;
    const totalOpex =
      budget.warehouseAndFleetCost + budget.maintenanceAndUtilities + budget.operationalDepreciation + logisticsTotal;
    const totalAdmin =
      budget.adminSalaries + budget.adminInsuranceAndHiring + budget.officeRentAndUtilities + budget.itAndErpCost;
    const capexDepr = budget.assetUsefulLifeYears > 0 ? budget.capexInvestment / budget.assetUsefulLifeYears : 0;
    const netProfitPnl = grossProfit - totalOpex - totalAdmin - budget.marketingBudget - capexDepr;

    const unitContribution = budget.unitPriceForBreakEven - budget.unitVariableCostForBreakEven;
    const breakEvenUnits = unitContribution > 0 ? Math.ceil(budget.fixedCostsForBreakEven / unitContribution) : 0;
    const breakEvenRevenue = breakEvenUnits * budget.unitPriceForBreakEven;

    const cashGapDays = budget.customerReceivablesDays - budget.supplierPayablesDays;
    const cashTrapAmount = cashGapDays > 0 ? (cogs / 365) * cashGapDays : 0;
    const contingencyReserve4Pct = (totalOpex + totalAdmin) * 0.04;

    return {
      reqNetProfit,
      reqGrossProfit,
      reverseSalesTarget,
      totalMarketSize,
      marketSalesTarget,
      realisticFilteredTarget,
      salesCapacity,
      capacityGap,
      cac,
      ltvToCac,
      revenue,
      cogs,
      grossProfit,
      logisticsTotal,
      totalOpex,
      totalAdmin,
      capexDepr,
      netProfitPnl,
      unitContribution,
      breakEvenUnits,
      breakEvenRevenue,
      cashGapDays,
      cashTrapAmount,
      contingencyReserve4Pct,
    };
  }, [budget]);

  const pnlChartData = [
    { name: isAr ? 'المبيعات' : 'Revenue', value: Math.round(budgetCalc.revenue), fill: '#0B1D38' },
    { name: 'COGS', value: Math.round(budgetCalc.cogs), fill: '#64748B' },
    { name: isAr ? 'مجمل الربح' : 'Gross Profit', value: Math.round(budgetCalc.grossProfit), fill: '#B88A1E' },
    { name: 'OPEX', value: Math.round(budgetCalc.totalOpex), fill: '#F59E0B' },
    { name: isAr ? 'الإداري' : 'Admin', value: Math.round(budgetCalc.totalAdmin), fill: '#94A3B8' },
    {
      name: isAr ? 'صافي الربح' : 'Net Profit',
      value: Math.round(budgetCalc.netProfitPnl),
      fill: budgetCalc.netProfitPnl >= 0 ? '#059669' : '#DC2626',
    },
  ];

  const handleRunFreeFramework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFramework.trim() || !frameworkInputs.trim()) return;
    setFrameworkLoading(true);
    setErrorMsg(null);
    try {
      const res = (await aiOrchestrator.runFramework({
        frameworkName: selectedFramework.trim(),
        userInputs: frameworkInputs.trim(),
        depthMode,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      })) as unknown as FrameworkWorkspaceResult;
      setFrameworkResult(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Framework execution failed');
    } finally {
      setFrameworkLoading(false);
    }
  };

  const swotExportPayload: ExportPayload = {
    title: isAr ? 'تقرير SWOT & TOWS & SPACE Matrix' : 'SWOT, TOWS & SPACE Matrix Report',
    context: businessContext,
    executiveSummary: `${spaceQuadrant.nameAr} — الإحداثيات (X=${spaceX}, Y=${spaceY}). ${spaceQuadrant.guidanceAr}`,
    sections: [
      {
        heading: isAr ? 'حسم الاتجاه الرقمي (SPACE Matrix)' : 'SPACE Matrix Verdict',
        summary: `X (IS + CA) = ${spaceX} | Y (FS + ES) = ${spaceY} → ${spaceQuadrant.nameAr}`,
        bullets: [spaceQuadrant.guidanceAr],
      },
    ],
    swot,
    tows,
    space,
  };

  const budgetExportPayload: ExportPayload = {
    title: isAr ? 'الموازنة التقديرية الشاملة وكاشف فخ السيولة' : 'Corporate Budget & Cash Flow Trap Model',
    context: businessContext,
    executiveSummary: `${isAr ? 'تارجت السوق:' : 'Market Target:'} ${Math.round(budgetCalc.marketSalesTarget).toLocaleString()} ${budget.currency} · ${isAr ? 'صافي الربح (P&L):' : 'P&L Net Profit:'} ${Math.round(budgetCalc.netProfitPnl).toLocaleString()} ${budget.currency} · ${isAr ? 'فجوة السيولة:' : 'Cash Gap:'} ${budgetCalc.cashGapDays} ${isAr ? 'يوم' : 'days'}`,
    sections: [
      {
        heading: isAr ? 'خلاصة الموازنة والأرقام الحاكمة' : 'Budget Executive Summary',
        summary: isAr ? 'تم حساب جميع المعادلات ديناميكياً في شيت الإكسيل المرفق.' : 'All financial formulas are live in the exported Excel sheet.',
        bullets: [
          `Reverse ROI Target: ${Math.round(budgetCalc.reverseSalesTarget).toLocaleString()} ${budget.currency}`,
          `Realistic Target (${budget.realityFilterPct}%): ${Math.round(budgetCalc.realisticFilteredTarget).toLocaleString()} ${budget.currency}`,
          `Sales Capacity: ${Math.round(budgetCalc.salesCapacity).toLocaleString()} ${budget.currency}`,
          `Break-even Revenue: ${Math.round(budgetCalc.breakEvenRevenue).toLocaleString()} ${budget.currency}`,
          `Cash Trap Estimate: ${Math.round(budgetCalc.cashTrapAmount).toLocaleString()} ${budget.currency}`,
        ],
      },
    ],
    budget,
  };

  const swotGuide = hasAcademyGuideForTool('SWOT');
  const budgetGuide = hasAcademyGuideForTool('Budget');
  const freeToolGuide = hasAcademyGuideForTool(selectedFramework);

  const filteredFrameworks = GLOBAL_FRAMEWORKS_CATALOG.filter(
    (fw) =>
      fw.name.toLowerCase().includes(frameworkSearch.toLowerCase()) ||
      fw.descAr.includes(frameworkSearch) ||
      fw.category.toLowerCase().includes(frameworkSearch.toLowerCase())
  );

  const updateBudgetNum = (key: keyof BudgetInputs, val: string) => {
    setBudget((prev) => ({ ...prev, [key]: Number(val) || 0 }));
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'swot_space' as ToolSubTab, ar: 'محرك SWOT → TOWS → SPACE', en: 'SWOT → TOWS → SPACE Engine', icon: Compass },
            { id: 'budget_suite' as ToolSubTab, ar: 'حاسبة الـ Budget وفخ السيولة', en: 'Corporate Budget & Cash Trap', icon: Calculator },
            { id: 'free_launcher' as ToolSubTab, ar: 'مُطلق الأدوات العالمية الحر', en: 'Free-Tool Global Launcher', icon: Wrench },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{isAr ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </div>

        {/* Depth Mode Toggle (Pareto 80/20 vs Open Unlimited) */}
        <div className="flex items-center gap-1.5 px-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isAr ? 'وضع التحليل:' : 'Mode:'}
          </span>
          <button
            onClick={() => setDepthMode('pareto')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              depthMode === 'pareto'
                ? 'bg-[#9E7616] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isAr ? 'المركّز (باريتو 80/20)' : 'Focused (Pareto 80/20)'}
          </button>
          <button
            onClick={() => setDepthMode('open')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              depthMode === 'open'
                ? 'bg-[#0B1D38] text-white dark:bg-slate-600'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isAr ? 'الشامل المفتوح' : 'Open Unlimited'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          {errorMsg}
        </div>
      )}

      {/* ================================================== */}
      {/* TAB 1: SWOT -> TOWS -> SPACE MATRIX INTERACTIVE    */}
      {/* ================================================== */}
      {subTab === 'swot_space' && (
        <div className="space-y-6">
          {/* Briefing & Academy Smart Alert */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                {isAr ? 'ما المطلوب منك؟ (قاعدة السيطرة والأرقام)' : 'What Is Required? (Control & Fact Rule)'}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {isAr
                  ? 'أدخل الحقائق المثبتة بالأرقام فقط (ابتعد عن الكلام الإنشائي). كل ما تملك قرار تغييره داخلياً = S/W، وما يفرضه السوق خارجياً = O/T. استخدم فاحص المصداقية لتوليد مصفوفة TOWS، ثم احسم اتجاهك رقمياً في SPACE Matrix.'
                  : 'Enter fact-based metrics only. Internal factors you control = S/W; external market forces = O/T. Validate facts to generate TOWS, then lock your strategic direction on the SPACE Matrix.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleGenerateQuestions('SWOT & TOWS & SPACE Matrix')}
                disabled={loadingQuestions}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {loadingQuestions ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <HelpCircle className="w-3.5 h-3.5" />}
                <span>{isAr ? 'ساعدني بأسئلة' : 'Guide Me With Questions'}</span>
              </button>
              {swotGuide && (
                <button
                  onClick={() => openAcademyGuide(swotGuide.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-amber-100 dark:bg-amber-900/40 text-[#0B1D38] dark:text-[#E5C76B] hover:bg-amber-200 dark:hover:bg-amber-900/60 whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isAr ? 'شرح الأداة في الأكاديمية' : 'Study in Academy'}</span>
                </button>
              )}
            </div>
          </section>

          {/* Guided Questions Box (if triggered) */}
          {guidedQuestions && (
            <section className="bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'أسئلة كاشفة لاستخراج مدخلاتك الحقيقية:' : 'Guided Diagnostic Questions:'}
                </h4>
                <button
                  onClick={() => setGuidedQuestions(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{guidedQuestions.briefing}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(guidedQuestions.groups || []).map((grp, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1.5">{grp.groupTitle}</div>
                    <ul className="list-disc ps-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                      {grp.questions.map((q, qi) => (
                        <li key={qi}>{q}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4-Quadrant Editable SWOT Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { key: 'strengths' as const, titleAr: 'نقاط القوة (Strengths · داخلي)', titleEn: 'Strengths (Internal)', accent: 'text-emerald-700 dark:text-emerald-400' },
                { key: 'weaknesses' as const, titleAr: 'نقاط الضعف (Weaknesses · داخلي)', titleEn: 'Weaknesses (Internal)', accent: 'text-rose-700 dark:text-rose-400' },
                { key: 'opportunities' as const, titleAr: 'الفرص السوقية (Opportunities · خارجي)', titleEn: 'Opportunities (External)', accent: 'text-blue-700 dark:text-blue-400' },
                { key: 'threats' as const, titleAr: 'التهديدات (Threats · خارجي)', titleEn: 'Threats (External)', accent: 'text-amber-700 dark:text-amber-400' },
              ]
            ).map((q) => (
              <div
                key={q.key}
                className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className={`text-sm font-extrabold ${q.accent}`}>{isAr ? q.titleAr : q.titleEn}</h4>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {swot[q.key].length} {depthMode === 'pareto' ? '/ 5' : ''}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {swot[q.key].map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                      >
                        <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                          <span className="font-bold text-slate-400 me-1.5">{idx + 1}.</span>
                          {item.text}
                          {item.evidenceMetric && (
                            <div className="text-[11px] text-[#9E7616] dark:text-[#E5C76B] mt-0.5">
                              {item.evidenceMetric}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => removeSwotItem(q.key, item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    value={newSwotText[q.key]}
                    onChange={(e) => setNewSwotText((prev) => ({ ...prev, [q.key]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSwotItem(q.key))}
                    placeholder={isAr ? 'أضف عنصراً مدعوماً برقم أو حقيقة...' : 'Add a fact-backed point...'}
                    className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => addSwotItem(q.key)}
                    className="px-3 py-1.5 rounded-lg bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إضافة' : 'Add'}</span>
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* AI Fact Validator + TOWS Auto-Generator CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {isAr
                ? 'فاحص المصداقية (Garbage In, Garbage Out) يراجع مدخلاتك ويكشف الكلام الإنشائي ويولّد مصفوفة TOWS تلقائياً.'
                : 'AI Fact Validator audits your SWOT inputs for vague fluff and generates actionable TOWS strategies.'}
            </div>
            <button
              onClick={handleValidateAndBuildTows}
              disabled={validatingSwot}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {validatingSwot ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>
                {validatingSwot
                  ? isAr ? 'جاري فحص المصداقية وتوليد TOWS...' : 'Auditing & Generating TOWS...'
                  : isAr ? 'فحص المدخلات بالذكاء الاصطناعي وتوليد TOWS' : 'Validate Facts & Generate TOWS'}
              </span>
            </button>
          </div>

          {/* Fact Validation Report */}
          {validationReport && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="text-sm font-bold text-[#0B1D38] dark:text-white">
                {isAr ? 'تقرير فحص مصداقية المدخلات:' : 'Input Fact-Check Audit:'}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">{validationReport.overallAuditNote}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {validationReport.validatedItems.slice(0, 8).map((v, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426] text-xs space-y-1"
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {v.isFactBased ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                      <span className="text-[#0B1D38] dark:text-white">{v.originalText}</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">{v.feedback}</div>
                    {v.improvedMetricVersion && (
                      <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                        {isAr ? 'الصياغة الرقمية المقترحة:' : 'Sharper Metric Version:'} {v.improvedMetricVersion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SPACE Matrix Interactive Calculator & Cartesian Quadrant Chart */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
                  {isAr ? 'حاسبة بوصلة الاتجاه (SPACE Matrix)' : 'SPACE Matrix Directional Compass'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr ? 'المعادلة: X = IS + CA  |  Y = FS + ES' : 'Formula: X = IS + CA  |  Y = FS + ES'}
                </p>
              </div>
              <div className="text-end">
                <div className="text-sm font-extrabold" style={{ color: spaceQuadrant.color }}>
                  {isAr ? spaceQuadrant.nameAr : spaceQuadrant.nameEn}
                </div>
                <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                  X = {spaceX > 0 ? `+${spaceX}` : spaceX} · Y = {spaceY > 0 ? `+${spaceY}` : spaceY}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              {/* Sliders */}
              <div className="space-y-4">
                {[
                  {
                    key: 'fs' as const,
                    label: isAr ? 'القوة المالية (FS · من +1 إلى +6)' : 'Financial Strength (FS: +1 to +6)',
                    min: 1,
                    max: 6,
                    step: 0.5,
                  },
                  {
                    key: 'is' as const,
                    label: isAr ? 'جاذبية الصناعة (IS · من +1 إلى +6)' : 'Industry Strength (IS: +1 to +6)',
                    min: 1,
                    max: 6,
                    step: 0.5,
                  },
                  {
                    key: 'ca' as const,
                    label: isAr ? 'الميزة التنافسية (CA · من -1 الأقوى إلى -6 الأضعف)' : 'Competitive Advantage (CA: -1 Best to -6 Worst)',
                    min: -6,
                    max: -1,
                    step: 0.5,
                  },
                  {
                    key: 'es' as const,
                    label: isAr ? 'استقرار البيئة (ES · من -1 المستقر إلى -6 المضطرب)' : 'Environmental Stability (ES: -1 Stable to -6 Volatile)',
                    min: -6,
                    max: -1,
                    step: 0.5,
                  },
                ].map((sl) => (
                  <div key={sl.key} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-200">{sl.label}</span>
                      <span className="font-mono font-bold text-[#0B1D38] dark:text-[#E5C76B] tabular-nums">
                        {space[sl.key] > 0 ? `+${space[sl.key]}` : space[sl.key]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={sl.min}
                      max={sl.max}
                      step={sl.step}
                      value={space[sl.key]}
                      onChange={(e) => setSpace((prev) => ({ ...prev, [sl.key]: Number(e.target.value) }))}
                      className="w-full accent-[#0B1D38] dark:accent-[#D4AF37]"
                    />
                  </div>
                ))}

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <strong className="text-[#0B1D38] dark:text-white">{isAr ? 'قرار البوصلة:' : 'Compass Decision:'}</strong>{' '}
                  {isAr ? spaceQuadrant.guidanceAr : spaceQuadrant.guidanceEn}
                </div>
              </div>

              {/* Recharts Cartesian Quadrant Chart */}
              <div className="h-72 w-full bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 rounded-xl p-3 relative">
                <div className="absolute top-3 end-4 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  {isAr ? 'هجومي (SO)' : 'Aggressive (SO)'}
                </div>
                <div className="absolute top-3 start-4 text-[10px] font-bold text-amber-700 dark:text-amber-400">
                  {isAr ? 'محافظ (WO)' : 'Conservative (WO)'}
                </div>
                <div className="absolute bottom-3 end-4 text-[10px] font-bold text-blue-700 dark:text-blue-400">
                  {isAr ? 'تنافسي (ST)' : 'Competitive (ST)'}
                </div>
                <div className="absolute bottom-3 start-4 text-[10px] font-bold text-rose-700 dark:text-rose-400">
                  {isAr ? 'دفاعي (WT)' : 'Defensive (WT)'}
                </div>

                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 24, right: 24, bottom: 20, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" />
                    <XAxis type="number" dataKey="x" domain={[-6, 6]} tick={{ fontSize: 11 }} />
                    <YAxis type="number" dataKey="y" domain={[-6, 6]} tick={{ fontSize: 11 }} />
                    <ReferenceLine x={0} stroke="#0B1D38" strokeWidth={2} />
                    <ReferenceLine y={0} stroke="#0B1D38" strokeWidth={2} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      formatter={(val: unknown) => [String(val), 'Score']}
                    />
                    <Scatter
                      data={[{ x: spaceX, y: spaceY, label: spaceQuadrant.code }]}
                      fill={spaceQuadrant.color}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* TOWS Strategies Matrix (Highlighted by SPACE Quadrant) */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0B1D38] dark:text-white">
              {isAr ? 'مصفوفة البدائل التنفيذية (TOWS Matrix)' : 'TOWS Actionable Strategies Matrix'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tows.map((st, idx) => {
                const isPrimary = st.quadrant === spaceQuadrant.code;
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border ${
                      isPrimary
                        ? 'border-[#C59B27] bg-amber-50/40 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#071426]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span className="text-[#9E7616] dark:text-[#E5C76B]">
                        {st.code} · {st.inputsLinked}
                      </span>
                      {isPrimary && (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {isAr ? 'الأولوية الأولى حسب SPACE' : 'SPACE Priority'}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-[#0B1D38] dark:text-white">{st.title}</div>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{st.action}</p>
                    <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      KPI: {st.kpi}
                    </div>
                  </div>
                );
              })}
            </div>

            <ExportActionBar payload={swotExportPayload} />
          </section>
        </div>
      )}

      {/* ================================================== */}
      {/* TAB 2: CORPORATE BUDGET & CASH FLOW TRAP SUITE     */}
      {/* ================================================== */}
      {subTab === 'budget_suite' && (
        <div className="space-y-6">
          {/* Header + Smart Academy Alert */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                {isAr ? 'حاسبة الـ Budget التنفيذية · دراسة حالة أحمد الخالدي جاهزة للتعديل' : 'Executive Budget Suite · Pre-loaded Interactive Model'}
              </div>
              <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
                {isAr
                  ? 'التارجت العكسي + فلتر الواقعية + طاقة المبيعات + CAC/LTV + نقطة التعادل + كاشف فخ السيولة'
                  : 'Reverse ROI Target + Reality Filter + Sales Capacity + CAC/LTV + Break-even + Cash Flow Trap'}
              </h3>
            </div>
            {budgetGuide && (
              <button
                onClick={() => openAcademyGuide(budgetGuide.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-amber-100 dark:bg-amber-900/40 text-[#0B1D38] dark:text-[#E5C76B] whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isAr ? 'افتح دليل الـ Budget في الأكاديمية' : 'Open Budget Guide in Academy'}</span>
              </button>
            )}
          </section>

          {/* Top 4 Executive Output KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'التارجت العكسي (ROI) vs تارجت السوق' : 'Reverse ROI vs Market Target'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#0B1D38] dark:text-white tabular-nums">
                {Math.round(budgetCalc.marketSalesTarget).toLocaleString()} {budget.currency}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                {isAr ? 'العكسي:' : 'Reverse:'} {Math.round(budgetCalc.reverseSalesTarget).toLocaleString()} ·{' '}
                {isAr ? `الواقعي (${budget.realityFilterPct}%):` : `Filtered:`}{' '}
                {Math.round(budgetCalc.realisticFilteredTarget).toLocaleString()}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'صافي الربح التشغيلي (P&L)' : 'Operating Net Profit (P&L)'}
              </div>
              <div
                className={`mt-1 text-xl font-extrabold tabular-nums ${
                  budgetCalc.netProfitPnl >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {Math.round(budgetCalc.netProfitPnl).toLocaleString()} {budget.currency}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                {isAr ? 'احتياطي الطوارئ (4%):' : '4% Contingency:'} {Math.round(budgetCalc.contingencyReserve4Pct).toLocaleString()}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'طاقة المبيعات والفجوة (Gap Closer)' : 'Sales Capacity & Gap'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#0B1D38] dark:text-white tabular-nums">
                {Math.round(budgetCalc.salesCapacity).toLocaleString()} {budget.currency}
              </div>
              <div
                className={`mt-1 text-[11px] font-semibold tabular-nums ${
                  budgetCalc.capacityGap > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {budgetCalc.capacityGap > 0
                  ? `${isAr ? 'فجوة تحتاج كوبري:' : 'Gap to bridge:'} ${Math.round(budgetCalc.capacityGap).toLocaleString()}`
                  : isAr ? 'الفريق يغطي التارجت بالكامل' : 'Team covers target'}
              </div>
            </div>

            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'كاشف فخ السيولة (DSO - DPO)' : 'Cash Flow Trap Detector'}
              </div>
              <div
                className={`mt-1 text-xl font-extrabold tabular-nums ${
                  budgetCalc.cashGapDays > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {budgetCalc.cashGapDays > 0 ? `${budgetCalc.cashGapDays} ${isAr ? 'يوم عجز' : 'Days Gap'}` : isAr ? 'سيولة آمنة' : 'Safe Cash'}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 tabular-nums">
                {isAr ? 'رأس مال عامل مطلوب:' : 'Working Capital Needed:'}{' '}
                {Math.round(budgetCalc.cashTrapAmount).toLocaleString()} {budget.currency}
              </div>
            </div>
          </div>

          {/* Interactive Calculators Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Block A: Reverse ROI & Market Filter */}
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                {isAr ? '1. الحسبة العكسية (ROI) وحجم السوق وفلتر الواقعية' : '1. Reverse ROI Target & Market Filter'}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { k: 'capital' as const, l: isAr ? 'رأس المال المستثمر' : 'Capital' },
                  { k: 'targetRoiPct' as const, l: isAr ? 'العائد المطلوب ROI %' : 'Target ROI %' },
                  { k: 'expectedOpex' as const, l: isAr ? 'المصاريف التشغيلية المقدرة' : 'Expected OPEX' },
                  { k: 'grossMarginPct' as const, l: isAr ? 'هامش مجمل الربح %' : 'Gross Margin %' },
                  { k: 'marketProjectsCount' as const, l: isAr ? 'عدد مشاريع/عملاء السوق' : 'Market Projects' },
                  { k: 'avgProjectValue' as const, l: isAr ? 'متوسط قيمة الصفقة' : 'Avg Project Value' },
                  { k: 'targetMarketSharePct' as const, l: isAr ? 'الحصة السوقية المستهدفة %' : 'Target Share %' },
                  { k: 'realityFilterPct' as const, l: isAr ? 'فلتر الواقعية (70-80%)' : 'Reality Filter %' },
                ].map((f) => (
                  <div key={f.k}>
                    <label className="block text-slate-500 dark:text-slate-400 mb-1">{f.l}</label>
                    <input
                      type="number"
                      value={budget[f.k]}
                      onChange={(e) => updateBudgetNum(f.k, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Block B: Sales Capacity, CAC vs LTV & Break-even */}
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                {isAr ? '2. طاقة المبيعات + CAC/LTV + نقطة التعادل (Break-even)' : '2. Sales Capacity, CAC/LTV & Break-even'}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { k: 'salesReps' as const, l: isAr ? 'عدد مناديب المبيعات' : 'Sales Reps' },
                  { k: 'visitsPerWeek' as const, l: isAr ? 'زيارات/أسبوع لكل مندوب' : 'Visits/Week' },
                  { k: 'conversionRatePct' as const, l: isAr ? 'نسبة التحويل %' : 'Conversion %' },
                  { k: 'avgOrderValue' as const, l: isAr ? 'متوسط قيمة الطلبية' : 'Avg Order Value' },
                  { k: 'marketingBudget' as const, l: isAr ? 'ميزانية التسويق' : 'Marketing Budget' },
                  { k: 'newCustomersAcquired' as const, l: isAr ? 'العملاء الجدد المستهدفين' : 'New Customers' },
                  { k: 'avgCustomerLifetimeProfit' as const, l: isAr ? 'صافي ربح العميل (LTV)' : 'Customer LTV' },
                  { k: 'fixedCostsForBreakEven' as const, l: isAr ? 'التكاليف الثابتة للتعادل' : 'Fixed Costs' },
                ].map((f) => (
                  <div key={f.k}>
                    <label className="block text-slate-500 dark:text-slate-400 mb-1">{f.l}</label>
                    <input
                      type="number"
                      value={budget[f.k]}
                      onChange={(e) => updateBudgetNum(f.k, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] tabular-nums"
                    />
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap justify-between gap-2 text-xs tabular-nums">
                <span>
                  CAC: <strong>{Math.round(budgetCalc.cac).toLocaleString()}</strong> · LTV:CAC:{' '}
                  <strong className={budgetCalc.ltvToCac >= 2.5 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}>
                    {budgetCalc.ltvToCac.toFixed(2)}x
                  </strong>
                </span>
                <span>
                  {isAr ? 'نقطة التعادل:' : 'Break-even:'}{' '}
                  <strong>{budgetCalc.breakEvenUnits.toLocaleString()} {isAr ? 'وحدة' : 'units'}</strong> (
                  {Math.round(budgetCalc.breakEvenRevenue).toLocaleString()} {budget.currency})
                </span>
              </div>
            </div>

            {/* Block C: Full P&L & Cash Trap Parameters */}
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                {isAr ? '3. محاكي قائمة الدخل (COGS / OPEX / CAPEX) وفخ السيولة' : '3. Full P&L & Cash Flow Trap Inputs'}
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { k: 'cogsPct' as const, l: isAr ? 'تكلفة البضاعة COGS %' : 'COGS %' },
                  { k: 'warehouseAndFleetCost' as const, l: isAr ? 'مستودعات وأسطول' : 'Warehouse & Fleet' },
                  { k: 'logisticsOrdersCount' as const, l: isAr ? 'عدد الشحنات السنوية' : 'Annual Shipments' },
                  { k: 'costPerShipment' as const, l: isAr ? 'تكلفة الشحنة الواحدة' : 'Cost / Shipment' },
                  { k: 'adminSalaries' as const, l: isAr ? 'الرواتب الإدارية' : 'Admin Salaries' },
                  { k: 'capexInvestment' as const, l: isAr ? 'النفقات الرأسمالية CAPEX' : 'CAPEX Spend' },
                  { k: 'supplierPayablesDays' as const, l: isAr ? 'مهلة سداد الموردين (DPO يوم)' : 'Supplier DPO (Days)' },
                  { k: 'customerReceivablesDays' as const, l: isAr ? 'فترة تحصيل العملاء (DSO يوم)' : 'Customer DSO (Days)' },
                ].map((f) => (
                  <div key={f.k}>
                    <label className="block text-slate-500 dark:text-slate-400 mb-1">{f.l}</label>
                    <input
                      type="number"
                      value={budget[f.k]}
                      onChange={(e) => updateBudgetNum(f.k, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] tabular-nums"
                    />
                  </div>
                ))}
              </div>
              {budgetCalc.cashGapDays > 0 && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200">
                  <strong>{isAr ? 'أطواق النجاة الثلاثة لفخ السيولة:' : '3 Cash Flow Rescue Levers:'}</strong>{' '}
                  {isAr
                    ? '1) خصم تعجيل سداد للعملاء لتقليص DSO · 2) تفاوض لتمديد مهلة الموردين (DPO) إلى 60 يوم · 3) تسهيل بنكي قصير الأجل للرصيد المتبقي فقط.'
                    : '1) Early-payment discount to cut DSO · 2) Negotiate 60-day supplier DPO · 3) Short-term working capital facility for remainder.'}
                </div>
              )}
            </div>

            {/* Block D: P&L Visual Chart */}
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white mb-3">
                {isAr ? 'خريطة قائمة الدخل (P&L Breakdown)' : 'P&L Financial Breakdown'}
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pnlChartData} margin={{ top: 10, right: 12, left: 12, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(Number(v) / 1000000).toFixed(1)}M`} />
                    <Tooltip formatter={(val: unknown) => `${Number(val).toLocaleString()} ${budget.currency}`} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {pnlChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'اضغط "إكسيل بمعادلات (.xlsx)" بالأسفل لتحميل النموذج المالي الكامل بمعادلات SUM و IF حية.'
                  : 'Click "Excel Formulas (.xlsx)" below to export this entire budget with live Excel formulas.'}
              </div>
            </div>
          </div>

          <ExportActionBar payload={budgetExportPayload} />
        </div>
      )}

      {/* ================================================== */}
      {/* TAB 3: DYNAMIC FREE-TOOL GLOBAL LAUNCHER           */}
      {/* ================================================== */}
      {subTab === 'free_launcher' && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                  {isAr ? 'مكتبة مفتوحة بلا قيود لجميع الأدوات الإدارية العالمية' : 'Unlimited Global Management Frameworks Engine'}
                </div>
                <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
                  {isAr ? 'اختر أداة أو اكتب اسم أي أداة عالمية لتشغيل ورشة عملها فوراً' : 'Pick or Type ANY Global Framework to Launch an Interactive Workspace'}
                </h3>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
                <input
                  type="text"
                  value={frameworkSearch}
                  onChange={(e) => setFrameworkSearch(e.target.value)}
                  placeholder={isAr ? 'ابحث في الأدوات...' : 'Search frameworks...'}
                  className="w-full ps-9 pe-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
                />
              </div>
            </div>

            {/* Catalog Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pe-1">
              {filteredFrameworks.map((fw) => {
                const active = selectedFramework === fw.name;
                return (
                  <button
                    key={fw.name}
                    type="button"
                    onClick={() => setSelectedFramework(fw.name)}
                    className={`text-start p-3 rounded-xl border transition-colors ${
                      active
                        ? 'border-[#0B1D38] dark:border-[#D4AF37] bg-[#0B1D38]/5 dark:bg-[#D4AF37]/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-[#9E7616] dark:text-[#E5C76B]">{fw.category}</div>
                    <div className="text-xs sm:text-sm font-bold text-[#0B1D38] dark:text-white mt-0.5">{fw.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{fw.descAr}</div>
                  </button>
                );
              })}
            </div>

            {/* Smart Academy Banner if tool has Academy Guide */}
            {freeToolGuide && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-[#0B1D38] dark:text-white">
                  {isAr
                    ? `يوجد دليل تفاعلي وصوتي خاص بأداة "${selectedFramework}" داخل أكاديمية Business Trick.`
                    : `An official Business Trick Academy guide is available for "${selectedFramework}".`}
                </div>
                <button
                  onClick={() => openAcademyGuide(freeToolGuide.id)}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] whitespace-nowrap"
                >
                  {isAr ? 'افتح الدليل في الأكاديمية' : 'Open Academy Guide'}
                </button>
              </div>
            )}

            {/* Launch Form */}
            <form onSubmit={handleRunFreeFramework} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {isAr ? 'اسم الأداة (أو اكتب أي أداة عالمية أخرى)' : 'Framework Name (Type any framework)'}
                  </label>
                  <input
                    type="text"
                    value={selectedFramework}
                    onChange={(e) => setSelectedFramework(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {isAr ? 'معطيات حالتك لتطبيق الأداة عليها' : 'Your Situation & Data Inputs'}
                  </label>
                  <textarea
                    rows={2}
                    value={frameworkInputs}
                    onChange={(e) => setFrameworkInputs(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اكتب تفاصيل مشروعك أو إدارتك أو المشكلة التي تريد تطبيق الأداة عليها...'
                        : 'Enter your company, department, or market details to run this framework...'
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleGenerateQuestions(selectedFramework)}
                  disabled={loadingQuestions}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{isAr ? 'ساعدني بأسئلة لهذه الأداة' : 'Guide Me With Questions'}</span>
                </button>
                <button
                  type="submit"
                  disabled={frameworkLoading || !selectedFramework.trim() || !frameworkInputs.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap"
                >
                  {frameworkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
                  <span>
                    {frameworkLoading
                      ? isAr ? 'جاري تشغيل الأداة...' : 'Running Framework...'
                      : isAr ? `تشغيل ورشة ${selectedFramework}` : `Run ${selectedFramework}`}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Framework Result */}
          {frameworkResult && (
            <div className="space-y-5">
              <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                <div>
                  <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">
                    {frameworkResult.whatIsRequired}
                  </div>
                  <h4 className="text-xl font-extrabold text-[#0B1D38] dark:text-white mt-1">
                    {frameworkResult.frameworkName}
                  </h4>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {frameworkResult.executiveSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(frameworkResult.matrixBlocks || []).map((blk, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426] space-y-2"
                    >
                      <div className="text-sm font-bold text-[#0B1D38] dark:text-white">{blk.blockTitle}</div>
                      <ul className="list-disc ps-5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {blk.items.map((it, ii) => (
                          <li key={ii}>{it}</li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-[#9E7616] dark:text-[#E5C76B]">
                        {blk.actionTakeaway}
                      </div>
                    </div>
                  ))}
                </div>

                <ExportActionBar
                  payload={{
                    title: `${frameworkResult.frameworkName} — Business Trick`,
                    context: businessContext,
                    executiveSummary: frameworkResult.executiveSummary,
                    sections: (frameworkResult.matrixBlocks || []).map((b) => ({
                      heading: b.blockTitle,
                      summary: b.actionTakeaway,
                      bullets: b.items,
                    })),
                    actionPlan90Days: frameworkResult.actionPlan90Days,
                    kpis: frameworkResult.kpis,
                    tows: frameworkResult.towsOrCrossStrategies,
                  }}
                />
              </section>

              <ObjectionBox
                moduleName={`Framework: ${frameworkResult.frameworkName}`}
                originalSummary={frameworkResult.executiveSummary}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
