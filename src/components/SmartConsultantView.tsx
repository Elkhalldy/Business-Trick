import React, { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  Loader2,
  Send,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { ConsultationResult, ExportPayload } from '../types/aiAgents';
import { ExportActionBar } from './ExportActionBar';
import { ObjectionBox } from './ObjectionBox';

const QUICK_SCENARIOS = [
  {
    ar: 'شركتنا بتحقق مبيعات 19 مليون لكن الكاش بيخلص في البنك كل ربع سنة والموردين بيضغطوا علينا — نعمل إيه؟',
    en: 'Our company hits 19M in sales yet runs out of cash every quarter while suppliers pressure us. What should we do?',
    tagAr: 'فخ السيولة والموازنة',
    tagEn: 'Cash Flow & Budget',
  },
  {
    ar: 'عندي 500 ألف وعايز أبدأ مشروع توزيع B2B أو تجارة تجزئة — إزاي أختبر الجدوى ونقطة التعادل وخطة أول 90 يوم؟',
    en: 'I have 500K capital to launch a B2B/retail venture. How do I validate feasibility, break-even, and a 90-day plan?',
    tagAr: 'مشروع جديد وجدوى',
    tagEn: 'Startup Feasibility',
  },
  {
    ar: 'السوق فيه حرق أسعار من منافسين جدد واعتماد عروض الأسعار عندنا بياخد 4 أيام وعندنا 18% بضاعة راكدة.',
    en: 'New competitors are burning prices, our quote approvals take 4 days, and 18% of inventory is dead stock.',
    tagAr: 'تشخيص SWOT و TOWS و SPACE',
    tagEn: 'SWOT / TOWS / SPACE',
  },
  {
    ar: 'أنا موظف/مدير معرض وعايز أطور مساري المهني وأضاعف دخلي خلال 6 شهور بخطة عملية واضحة.',
    en: 'I want a practical 6-month career and income growth plan for myself as a showroom/team manager.',
    tagAr: 'تطوير شخصي ومهني',
    tagEn: 'Personal & Career',
  },
];

export const SmartConsultantView: React.FC = () => {
  const {
    language,
    businessContext,
    dnaPrompt,
    allAcademyTools,
    hasAcademyGuideForTool,
    openAcademyGuide,
    setActivePlanSummary,
  } = useApp();

  const isAr = language === 'ar';
  const [problem, setProblem] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConsultationResult | null>(null);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([]);

  const runConsult = async (promptText: string, isFollowUp = false) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await aiOrchestrator.consult({
        problem: trimmed,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
        academyTools: allAcademyTools,
        history: isFollowUp ? history : [],
      });
      setResult(res);
      setActivePlanSummary(`${res.title}\n${res.executiveVerdict}`);
      setHistory((prev) => [
        ...(isFollowUp ? prev : []),
        { role: 'user', text: trimmed },
        { role: 'assistant', text: `${res.title}: ${res.executiveVerdict}` },
      ]);
      if (isFollowUp) setFollowUp('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Consultation request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleMainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runConsult(problem, false);
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runConsult(followUp, true);
  };

  const exportPayload: ExportPayload | null = result
    ? {
        title: result.title || (isAr ? 'استشارة Business Trick التنفيذية' : 'Business Trick Executive Consultation'),
        context: businessContext,
        executiveSummary: result.executiveVerdict || '',
        sections: result.sections || [],
        actionPlan90Days: result.actionPlan90Days || [],
        kpis: result.kpis || [],
      }
    : null;

  // Match recommended frameworks strictly against live Academy guides
  const matchedAcademyGuides = result
    ? Array.from(
        new Map(
          (result.recommendedFrameworks || [])
            .map((fw) => hasAcademyGuideForTool(fw.name))
            .filter((g): g is NonNullable<typeof g> => Boolean(g))
            .map((g) => [g.id, g])
        ).values()
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Hero Hook Card */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="max-w-3xl">
          <div className="text-xs font-bold tracking-wider uppercase text-[#9E7616] dark:text-[#E5C76B] mb-2">
            {isAr
              ? 'غرفة القيادة والاستشارات الذكية · منهجية أحمد الخالدي'
              : 'AI Smart Consultant & Decision Engine · Ahmed Elkhaldy Methodology'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1D38] dark:text-white leading-tight">
            {isAr
              ? 'عندك مشكلة في شغلك أو فكرة مشروع؟ اكتبها في 3 سطور واحصل على تشخيص وخطة عمل فورية'
              : 'Facing a business challenge or new idea? Describe it in 3 lines for an instant diagnostic & action plan'}
          </h2>
          <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {isAr
              ? 'المحرك يقرأ سياق بلدك وقطاعك ونموذج البيع، ويختار تلقائياً أنسب الأدوات الإدارية العالمية (مفتوحة بدون قيود)، ثم يخرج لك بخطة 90 يوم ومؤشرات أداء وملفات تنفيذ جاهزة.'
              : 'Adapts automatically to your country, sector, and sales model, selects the right global frameworks dynamically, and delivers a 90-day plan, KPIs, and execution files.'}
          </p>
        </div>

        <form onSubmit={handleMainSubmit} className="mt-5 space-y-3">
          <textarea
            rows={4}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder={
              isAr
                ? 'اكتب مشكلتك أو هدفك هنا بوضوح (مثال: مبيعاتنا واقفة، عندي فكرة مطعم برأس مال 300 ألف، عايز أعمل موازنة 2026، أو عندي أزمة سيولة وتأخير تحصيل)...'
                : 'Describe your challenge, numbers, or objective clearly...'
            }
            className="w-full p-4 text-sm sm:text-base rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37] transition-colors"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? `النطاق النشط: ${businessContext.country} · ${businessContext.sector} · ${businessContext.salesModel}`
                : `Active scope: ${businessContext.country} · ${businessContext.sector} · ${businessContext.salesModel}`}
            </div>

            <button
              type="submit"
              disabled={loading || !problem.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] dark:hover:bg-[#E5C76B] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? (isAr ? 'جاري التشخيص وهندسة الحل...' : 'Diagnosing...') : isAr ? 'ابدأ التشخيص وخطة العمل' : 'Diagnose & Build Plan'}</span>
            </button>
          </div>
        </form>

        {/* Quick Practical Starters */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
            {isAr ? 'أو جرّب حالة عملية مباشرة من الميدان:' : 'Or try a real-world scenario:'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {QUICK_SCENARIOS.map((sc, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  const txt = isAr ? sc.ar : sc.en;
                  setProblem(txt);
                }}
                className="text-start p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#C59B27] dark:hover:border-[#D4AF37] bg-slate-50/70 dark:bg-[#071426]/60 transition-colors group"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">
                    {isAr ? sc.tagAr : sc.tagEn}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B1D38] dark:group-hover:text-white transition-colors" />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {isAr ? sc.ar : sc.en}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Consultation Results Workspace */}
      {result && (
        <div className="space-y-6">
          {/* Executive Verdict */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                  {isAr ? 'الخلاصة التنفيذية والقرار الحاسم' : 'Executive Verdict'}
                </div>
                <h3 className="text-xl font-extrabold text-[#0B1D38] dark:text-white">{result.title}</h3>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {new Date(result.timestamp).toLocaleString(isAr ? 'ar-EG' : 'en-US')}
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed bg-slate-50 dark:bg-[#071426] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              {result.executiveVerdict}
            </p>

            {/* Financial Highlights Row */}
            {result.financialHighlights && result.financialHighlights.length > 0 && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {result.financialHighlights.map((fh, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071426]"
                  >
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{fh.item}</div>
                    <div className="mt-1 text-lg font-extrabold text-[#0B1D38] dark:text-white tabular-nums">
                      {typeof fh.estimatedValue === 'number' ? fh.estimatedValue.toLocaleString() : fh.estimatedValue}{' '}
                      <span className="text-xs font-semibold text-[#9E7616] dark:text-[#E5C76B]">{fh.unit}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                      {fh.formulaDescription}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Export Action Bar */}
            {exportPayload && (
              <div className="mt-5">
                <ExportActionBar payload={exportPayload} />
              </div>
            )}
          </section>

          {/* Smart Academy Alert Banner — ONLY rendered when a matching guide exists in Academy */}
          {matchedAcademyGuides.length > 0 && (
            <section className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/25 border border-amber-300 dark:border-amber-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold text-[#0B1D38] dark:text-white">
                    {isAr
                      ? 'تنبيه ذكي من أكاديمية Business Trick: يوجد شرح تفاعلي وصوتي عملي لهذه الأدوات!'
                      : 'Smart Academy Alert: An interactive Business Trick guide is available for these tools!'}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                    {matchedAcademyGuides.map((g) => g.title).join(' · ')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {matchedAcademyGuides.map((guide) => (
                  <button
                    key={guide.id}
                    onClick={() => openAcademyGuide(guide.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{isAr ? `افتح دليل: ${guide.linkedTools[0]}` : `Open Guide: ${guide.linkedTools[0]}`}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Recommended Frameworks Sequence */}
          {result.recommendedFrameworks && result.recommendedFrameworks.length > 0 && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Compass className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr
                    ? 'الأدوات الإدارية المرشحة لحالتك (حسب تسلسل التنفيذ)'
                    : 'Recommended Management Frameworks (Execution Sequence)'}
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[...result.recommendedFrameworks]
                  .sort((a, b) => (a.sequenceOrder || 0) - (b.sequenceOrder || 0))
                  .map((fw, idx) => {
                    const matchedGuide = hasAcademyGuideForTool(fw.name);
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]/70 flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                            {isAr ? `الخطوة ${fw.sequenceOrder || idx + 1}` : `Step ${fw.sequenceOrder || idx + 1}`} ·{' '}
                            {fw.category}
                          </div>
                          <div className="text-sm font-bold text-[#0B1D38] dark:text-white">{fw.name}</div>
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{fw.why}</p>
                        </div>
                        {matchedGuide && (
                          <button
                            onClick={() => openAcademyGuide(matchedGuide.id)}
                            className="mt-2 self-start text-xs font-semibold text-[#0B1D38] dark:text-[#E5C76B] underline underline-offset-4"
                          >
                            {isAr ? 'متوفر شرحها في الأكاديمية ←' : 'Study in Academy →'}
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </section>
          )}

          {/* Deep Analytical Sections */}
          {result.sections && result.sections.length > 0 && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {result.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">{sec.heading}</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{sec.summary}</p>
                  {sec.bullets?.length > 0 && (
                    <ul className="space-y-1.5 list-disc ps-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {sec.bullets.map((b, i) => (
                        <li key={i} className="leading-relaxed">
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  {sec.metrics && sec.metrics.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-4">
                      {sec.metrics.map((m, mi) => (
                        <div key={mi}>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</div>
                          <div className="text-sm font-bold text-[#0B1D38] dark:text-[#E5C76B] tabular-nums">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* 90-Day Master Action Plan Table */}
          {result.actionPlan90Days && result.actionPlan90Days.length > 0 && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'خطة العمل التنفيذية (90-Day Action Plan)' : '90-Day Executive Action Plan'}
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المرحلة' : 'Phase'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المبادرة التنفيذية' : 'Initiative'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المسؤول' : 'Owner'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'مؤشر القياس' : 'KPI'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المستهدف' : 'Target'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المتابعة' : 'Cadence'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.actionPlan90Days.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-3 font-semibold text-[#9E7616] dark:text-[#E5C76B] whitespace-nowrap">
                          {item.phase}
                        </td>
                        <td className="py-3 px-3 text-slate-800 dark:text-slate-100 font-medium">{item.initiative}</td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{item.owner}</td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{item.kpi}</td>
                        <td className="py-3 px-3 font-bold text-[#0B1D38] dark:text-white tabular-nums">{item.target}</td>
                        <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400">{item.cadence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* KPIs Table */}
          {result.kpis && result.kpis.length > 0 && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'لوحة مؤشرات الأداء التشغيلية (KPIs)' : 'Operational KPIs Dashboard'}
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'الإدارة' : 'Department'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المؤشر' : 'Metric'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'الوضع الحالي' : 'Baseline'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'المستهدف' : 'Target'}</th>
                      <th className="py-2.5 px-3 text-start font-semibold">{isAr ? 'الدورية' : 'Cadence'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.kpis.map((k, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-semibold text-[#0B1D38] dark:text-white">{k.department}</td>
                        <td className="py-3 px-3 text-slate-700 dark:text-slate-200">{k.metric}</td>
                        <td className="py-3 px-3 text-slate-500 dark:text-slate-400 tabular-nums">{k.currentOrBaseline}</td>
                        <td className="py-3 px-3 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{k.target}</td>
                        <td className="py-3 px-3 text-xs text-slate-500 dark:text-slate-400">{k.cadence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Diagnostic Questions & Interactive Follow-Up */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
              <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                {isAr
                  ? 'أسئلة استيضاحية من المستشار لتدقيق الخطة بأرقامك'
                  : 'Diagnostic Questions to Sharpen Your Plan'}
              </h4>
            </div>
            {result.diagnosticQuestions?.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {result.diagnosticQuestions.map((q, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <span className="font-bold text-[#9E7616] dark:text-[#E5C76B] me-1.5">{idx + 1}.</span>
                    {q}
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleFollowUpSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <input
                type="text"
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
                placeholder={
                  isAr
                    ? 'جاوب على الأسئلة هنا أو أضف تفاصيل وأرقام إضافية عشان المستشار يحدّثلك الخطة فوراً...'
                    : 'Answer the questions or add more numbers to refine this plan...'
                }
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
              />
              <button
                type="submit"
                disabled={loading || !followUp.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isAr ? 'تحديث الخطة بالإجابات' : 'Refine Plan'}</span>
              </button>
            </form>
          </section>

          {/* External Recommended Resources (Books, Articles, Videos) */}
          {result.externalResources && result.externalResources.length > 0 && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white mb-3">
                {isAr
                  ? 'مصادر تعلم خارجية مرشحة للتعمق في الأدوات (كتب · مقالات · فيديوهات)'
                  : 'Recommended External Learning Resources (Books · Articles · Videos)'}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {result.externalResources.map((res, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426]/60"
                  >
                    <div className="text-[11px] font-bold uppercase text-[#9E7616] dark:text-[#E5C76B]">
                      {res.type} · {res.authorOrChannel}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#0B1D38] dark:text-white">{res.title}</div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{res.why}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Grounding Sources (Google Search) */}
          {result.sources && result.sources.length > 0 && (
            <section className="p-4 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                {isAr ? 'مصادر بحث السوق الحية (Google Search Grounding):' : 'Live Market Research Sources:'}
              </div>
              <div className="flex flex-wrap gap-3">
                {result.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#0B1D38] dark:text-[#E5C76B] hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{src.title}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Objection & Self-Learning Debate Box */}
          <ObjectionBox
            moduleName="Smart Consultant"
            originalSummary={`${result.title}\n${result.executiveVerdict}`}
          />
        </div>
      )}
    </div>
  );
};
