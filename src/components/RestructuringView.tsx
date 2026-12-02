import React, { useState } from 'react';
import {
  AlertOctagon,
  GitBranch,
  Layers,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { ActionItem90Day, ExportPayload } from '../types/aiAgents';
import { ExportActionBar } from './ExportActionBar';
import { ObjectionBox } from './ObjectionBox';

interface RestructuringResult {
  id: string;
  timestamp: string;
  title: string;
  severityLevel: string;
  executiveVerdict: string;
  cashFlowAndPnlAudit: {
    bleedingPoints: string[];
    cashTrapAnalysis: string;
    immediateStopOrders: string[];
  };
  operationalBottlenecks: Array<{
    processArea: string;
    bottleneck: string;
    rootCause: string;
    fix: string;
    expectedImpact: string;
  }>;
  mckinsey7S: Array<{
    element: string;
    currentGap: string;
    restructuringAction: string;
  }>;
  actionPlan90Days: ActionItem90Day[];
  kpis: Array<{
    department: string;
    metric: string;
    currentOrBaseline: string;
    target: string;
    cadence: string;
  }>;
  controlRules: string[];
}

export const RestructuringView: React.FC = () => {
  const { language, businessContext, dnaPrompt, setActivePlanSummary } = useApp();
  const isAr = language === 'ar';

  const [symptoms, setSymptoms] = useState('');
  const [financialsSummary, setFinancialsSummary] = useState('');
  const [orgIssues, setOrgIssues] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RestructuringResult | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = (await aiOrchestrator.restructure({
        symptoms: symptoms.trim(),
        financialsSummary: financialsSummary.trim(),
        orgIssues: orgIssues.trim(),
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      })) as unknown as RestructuringResult;
      setResult(data);
      setActivePlanSummary(`${data.title}\n${data.executiveVerdict}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restructuring analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const exportPayload: ExportPayload | null = result
    ? {
        title: result.title,
        context: businessContext,
        executiveSummary: `${result.severityLevel} — ${result.executiveVerdict}`,
        sections: [
          {
            heading: isAr ? 'تدقيق فخ السيولة وقائمة الدخل' : 'Cash Flow Trap & P&L Audit',
            summary: result.cashFlowAndPnlAudit?.cashTrapAnalysis || '',
            bullets: [
              ...(result.cashFlowAndPnlAudit?.bleedingPoints || []),
              ...(result.cashFlowAndPnlAudit?.immediateStopOrders || []),
            ],
          },
          {
            heading: isAr ? 'اختناقات العمليات (BPMN & Value Chain)' : 'Operational Bottlenecks',
            summary: isAr ? 'إعادة هندسة المسارات المسببة للتعطيل والهدر' : 'Process redesign targets',
            bullets: (result.operationalBottlenecks || []).map(
              (b) => `${b.processArea}: ${b.bottleneck} ← ${b.fix} (${b.expectedImpact})`
            ),
          },
          {
            heading: isAr ? 'إعادة الهيكلة التنظيمية (McKinsey 7S) وضوابط الحوكمة' : 'McKinsey 7S & Governance',
            summary: isAr ? 'مواءمة الهيكل والأنظمة والصلاحيات' : 'Aligning structure, systems, and controls',
            bullets: [
              ...(result.mckinsey7S || []).map((m) => `${m.element}: ${m.currentGap} ← ${m.restructuringAction}`),
              ...(result.controlRules || []),
            ],
          },
        ],
        actionPlan90Days: result.actionPlan90Days || [],
        kpis: result.kpis || [],
      }
    : null;

  return (
    <div className="space-y-6">
      {/* Clinic Intake Card */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400 mb-1.5">
          <ShieldAlert className="w-4 h-4" />
          <span>{isAr ? 'غرفة إعادة الهيكلة والإنقاذ السريع' : 'Turnaround & Restructuring Clinic'}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1D38] dark:text-white">
          {isAr
            ? 'أوقف النزيف المالي والتشغيلي وافحص شركتك بـ Cash Flow Audit + BPMN + McKinsey 7S'
            : 'Stop Financial & Operational Bleeding via Cash Flow Audit, BPMN & McKinsey 7S'}
        </h2>

        <form onSubmit={handleAnalyze} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              {isAr ? 'أعراض الأزمة أو التعثر الحالية *' : 'Current Distress Symptoms *'}
            </label>
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder={
                isAr
                  ? 'مثال: المبيعات متذبذبة، عجز سيولة مستمر قبل المرتبات، تأخر التحصيل لـ 90 يوم، خسائر شهرية غير مبررة، أو تسرب عملاء وموظفين...'
                  : 'e.g. Monthly losses, cash shortage before payroll, 90-day receivables, dead stock, or team bottlenecks...'
              }
              className="w-full p-3.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-rose-700"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isAr ? 'ملخص الأرقام والسيولة والديون (اختياري)' : 'Financials, Cash & Debt Summary (Optional)'}
              </label>
              <textarea
                rows={2}
                value={financialsSummary}
                onChange={(e) => setFinancialsSummary(e.target.value)}
                placeholder={
                  isAr
                    ? 'مثلاً: مبيعات 800 ألف/شهر، مصاريف ثابتة 250 ألف، مديونيات عملاء 1.4 مليون، التزامات موردين 900 ألف...'
                    : 'e.g. Revenue, monthly OPEX, receivables, supplier payables, dead stock value...'
                }
                className="w-full p-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isAr ? 'مشاكل الإدارات والعمليات والصلاحيات (اختياري)' : 'Org Structure & Process Issues (Optional)'}
              </label>
              <textarea
                rows={2}
                value={orgIssues}
                onChange={(e) => setOrgIssues(e.target.value)}
                placeholder={
                  isAr
                    ? 'مثلاً: تضارب بين المبيعات والمستودع، بطء الاعتمادات، لا توجد KPIs واضحة للموظفين...'
                    : 'e.g. Silos between sales & warehouse, slow approvals, unclear accountability...'
                }
                className="w-full p-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !symptoms.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertOctagon className="w-4 h-4" />}
              <span>
                {loading
                  ? isAr ? 'جاري فحص النزيف وخطة الإنقاذ...' : 'Running Turnaround Audit...'
                  : isAr ? 'تشخيص الأزمة وبناء خطة الإنقاذ (30/60/90)' : 'Diagnose & Build Rescue Plan'}
              </span>
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Executive Severity & Verdict */}
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-rose-700 dark:text-rose-400">
                  {result.severityLevel}
                </div>
                <h3 className="text-xl font-extrabold text-[#0B1D38] dark:text-white mt-0.5">{result.title}</h3>
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900 p-4 rounded-xl">
              {result.executiveVerdict}
            </p>
            {exportPayload && <ExportActionBar payload={exportPayload} />}
          </section>

          {/* Cash Flow Trap & Immediate Stop Orders */}
          {result.cashFlowAndPnlAudit && (
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
                <h4 className="text-sm font-bold text-rose-700 dark:text-rose-400">
                  {isAr ? 'نقاط النزيف المالي (P&L Bleeding)' : 'Financial Bleeding Points'}
                </h4>
                <ul className="list-disc ps-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                  {(result.cashFlowAndPnlAudit.bleedingPoints || []).map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
                <h4 className="text-sm font-bold text-[#9E7616] dark:text-[#E5C76B]">
                  {isAr ? 'تشخيص فخ السيولة (DSO vs DPO)' : 'Cash Flow Trap Analysis'}
                </h4>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {result.cashFlowAndPnlAudit.cashTrapAnalysis}
                </p>
              </div>

              <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
                <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'قرارات وقف فورية من غدٍ صباحاً' : 'Immediate Stop Orders (Tomorrow Morning)'}
                </h4>
                <ul className="list-disc ps-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-100 font-medium">
                  {(result.cashFlowAndPnlAudit.immediateStopOrders || []).map((ord, i) => (
                    <li key={i}>{ord}</li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Operational Bottlenecks (BPMN & Value Chain) */}
          {result.operationalBottlenecks?.length > 0 && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <GitBranch className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'فحص اختناقات العمليات (BPMN & Value Chain)' : 'Operational Bottlenecks (BPMN & Value Chain)'}
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                      <th className="py-2.5 px-3 text-start">{isAr ? 'المسار' : 'Process Area'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'عنق الزجاجة' : 'Bottleneck'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'السبب الجذري' : 'Root Cause'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'إعادة الهندسة' : 'Process Fix'}</th>
                      <th className="py-2.5 px-3 text-start">{isAr ? 'الأثر المتوقع' : 'Expected Impact'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.operationalBottlenecks.map((b, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-bold text-[#0B1D38] dark:text-white">{b.processArea}</td>
                        <td className="py-3 px-3 text-rose-700 dark:text-rose-400">{b.bottleneck}</td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{b.rootCause}</td>
                        <td className="py-3 px-3 font-medium text-slate-800 dark:text-slate-100">{b.fix}</td>
                        <td className="py-3 px-3 font-semibold text-emerald-700 dark:text-emerald-400">{b.expectedImpact}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* McKinsey 7S Restructuring Grid */}
          {result.mckinsey7S?.length > 0 && (
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Layers className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'مواءمة الهيكل التنظيمي (McKinsey 7S Framework)' : 'Organizational Alignment (McKinsey 7S)'}
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.mckinsey7S.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071426] space-y-2"
                  >
                    <div className="text-xs font-extrabold uppercase text-[#9E7616] dark:text-[#E5C76B]">
                      {item.element}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <strong>{isAr ? 'الخلل:' : 'Gap:'}</strong> {item.currentGap}
                    </div>
                    <div className="text-xs text-slate-900 dark:text-white font-medium pt-1 border-t border-slate-200 dark:border-slate-800">
                      <strong>{isAr ? 'الإصلاح:' : 'Action:'}</strong> {item.restructuringAction}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 30/60/90 Rescue Roadmap + Governance Control Rules */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-hidden">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-[#9E7616] dark:text-[#E5C76B]" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'خارطة الإنقاذ (30 / 60 / 90 يوم)' : '30 / 60 / 90-Day Rescue Roadmap'}
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                      <th className="py-2 px-3 text-start">{isAr ? 'المرحلة' : 'Phase'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'الإجراء' : 'Initiative'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'المسؤول' : 'Owner'}</th>
                      <th className="py-2 px-3 text-start">{isAr ? 'المستهدف' : 'Target'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(result.actionPlan90Days || []).map((a, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">{a.phase}</td>
                        <td className="py-2.5 px-3">{a.initiative}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{a.owner}</td>
                        <td className="py-2.5 px-3 font-bold tabular-nums">{a.target}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h4 className="text-base font-bold text-[#0B1D38] dark:text-white">
                  {isAr ? 'ضوابط الحوكمة والرقابة' : 'Strict Governance Control Rules'}
                </h4>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 list-disc ps-5">
                {(result.controlRules || []).map((rule, i) => (
                  <li key={i} className="leading-relaxed">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <ObjectionBox
            moduleName="Turnaround & Restructuring"
            originalSummary={`${result.title}\n${result.executiveVerdict}`}
          />
        </div>
      )}
    </div>
  );
};
