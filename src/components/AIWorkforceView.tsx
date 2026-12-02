import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  Loader2,
  Send,
  Sparkles,
  Webhook,
} from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { ExportActionBar } from './ExportActionBar';

export const AIWorkforceView: React.FC = () => {
  const {
    language,
    businessContext,
    dnaPrompt,
    activePlanSummary,
    latestWorkforcePlan,
    setLatestWorkforcePlan,
    partnerConfig,
    addAutomationLead,
  } = useApp();
  const isAr = language === 'ar';

  const [planInput, setPlanInput] = useState(activePlanSummary || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Partner Lead Form
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  useEffect(() => {
    if (activePlanSummary && !planInput) {
      setPlanInput(activePlanSummary);
    }
  }, [activePlanSummary, planInput]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planInput.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const plan = await aiOrchestrator.generateWorkforceBlueprint({
        planSummary: planInput.trim(),
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      });
      setLatestWorkforcePlan(plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to design AI Workforce blueprint.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadJsonBlueprint = () => {
    if (!latestWorkforcePlan) return;
    const blob = new Blob([JSON.stringify(latestWorkforcePlan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BusinessTrick_AI_Workforce_Blueprint_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSubmitPartnerLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !contactInfo.trim()) return;
    addAutomationLead({
      clientName: clientName.trim(),
      companyName: companyName.trim() || businessContext.sector,
      contactInfo: contactInfo.trim(),
      selectedAgentsCount: latestWorkforcePlan?.agents.length || 0,
      blueprintSummary: latestWorkforcePlan
        ? `${latestWorkforcePlan.projectTitle} (${latestWorkforcePlan.agents.map((a) => a.agentName).join(', ')})`
        : planInput.slice(0, 240),
    });
    setLeadSubmitted(true);
    setClientName('');
    setCompanyName('');
    setContactInfo('');
  };

  return (
    <div className="space-y-6">
      {/* Architect Input Section */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
            <Bot className="w-4 h-4" />
            <span>{isAr ? 'مصمم فريق موظفي الذكاء الاصطناعي (AI Workforce Blueprint)' : 'AI Workforce Blueprint Architect'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1D38] dark:text-white">
            {isAr
              ? 'حوّل خطتك وإداراتك إلى فريق AI Agents جاهز للتنفيذ والأتمتة'
              : 'Transform Your Business Plan into an Execution-Ready AI Agent Workforce'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {isAr
              ? 'نولّد لك مخططاً هندسياً وإدارياً متكاملاً يحدد وكيل كل إدارة (التسويق، المبيعات، خدمة العملاء، العمليات، المالية)، مسؤولياته، مدخلاته، مخرجاته، مؤشرات قياسه، ونقاط ربط الـ Webhooks.'
              : 'Generates structured AgentBlueprints covering Marketing, Sales, Support, Operations & Finance with KPIs, capabilities, and webhook integration specs.'}
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-3">
          <textarea
            rows={3}
            value={planInput}
            onChange={(e) => setPlanInput(e.target.value)}
            placeholder={
              isAr
                ? 'الصق ملخص خطتك أو اوصف نشاط شركتك والإدارات اللي عايز تأتمتها (أو اضغط "حوّل خطتك لفريق AI Agents" من أي تقرير استشاري)...'
                : 'Paste your active plan summary or describe the departments you want automated...'
            }
            className="w-full p-3.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'المخطط مصمّم وفق عقود TypeScript (AgentBlueprint / AutomationWebhook) للربط الفوري مع Python/FastAPI.'
                : 'Output matches production AgentBlueprint & AutomationWebhook contracts for immediate FastAPI wiring.'}
            </span>
            <button
              type="submit"
              disabled={loading || !planInput.trim()}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? (isAr ? 'جاري هندسة فريق الـ AI...' : 'Designing Agents...') : isAr ? 'صمّم فريق الـ AI Agents الآن' : 'Design AI Workforce'}</span>
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Blueprint Output */}
      {latestWorkforcePlan && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-[#0B1D38] dark:text-white">
                  {latestWorkforcePlan.projectTitle}
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {latestWorkforcePlan.executiveSummary}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-end">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isAr ? 'إجمالي ساعات العمل الموفّرة شهرياً' : 'Est. Monthly Hours Saved'}
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {latestWorkforcePlan.totalEstimatedHoursSavedPerMonth} {isAr ? 'ساعة/شهر' : 'hrs/mo'}
                  </div>
                </div>
                <button
                  onClick={handleDownloadJsonBlueprint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 text-[#0B1D38] dark:text-[#E5C76B] hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تحميل ملف JSON للمطورين' : 'Download Dev JSON Blueprint'}</span>
                </button>
              </div>
            </div>

            {latestWorkforcePlan.readinessChecklist?.length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 text-xs">
                <strong className="text-[#0B1D38] dark:text-white me-2">
                  {isAr ? 'متطلبات الجاهزية قبل التنفيذ:' : 'Automation Readiness Checklist:'}
                </strong>
                <span className="text-slate-600 dark:text-slate-300">
                  {latestWorkforcePlan.readinessChecklist.join(' · ')}
                </span>
              </div>
            )}

            <ExportActionBar
              showWorkforceBridge={false}
              payload={{
                title: latestWorkforcePlan.projectTitle,
                context: businessContext,
                executiveSummary: latestWorkforcePlan.executiveSummary,
                sections: latestWorkforcePlan.agents.map((ag) => ({
                  heading: `${ag.agentName} (${ag.department})`,
                  summary: ag.mission,
                  bullets: [
                    ...ag.responsibilities,
                    `Inputs: ${ag.inputs.join(', ')}`,
                    `Outputs: ${ag.outputs.join(', ')}`,
                  ],
                })),
                kpis: latestWorkforcePlan.agents.flatMap((ag) =>
                  ag.kpis.map((k) => ({
                    department: ag.department,
                    metric: `${ag.agentName}: ${k.metric}`,
                    currentOrBaseline: 'Manual',
                    target: k.target,
                    cadence: 'Weekly',
                  }))
                ),
              }}
            />
          </section>

          {/* Agent Blueprint Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {latestWorkforcePlan.agents.map((agent) => (
              <article
                key={agent.id}
                className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">
                      {agent.department} · {agent.roleTitle}
                    </div>
                    <h4 className="text-lg font-extrabold text-[#0B1D38] dark:text-white mt-0.5">
                      {agent.agentName}
                    </h4>
                  </div>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                    ~{agent.estimatedMonthlyHoursSaved} {isAr ? 'ساعة/شهر' : 'hrs/mo'}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {agent.mission}
                </p>

                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#0B1D38] dark:text-white">
                    {isAr ? 'المسؤوليات الأساسية:' : 'Core Responsibilities:'}
                  </div>
                  <ul className="list-disc ps-5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                    {agent.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-[#071426] p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="font-bold text-slate-500 dark:text-slate-400 mb-1">
                      {isAr ? 'المدخلات (Inputs)' : 'Inputs'}
                    </div>
                    <div className="text-slate-800 dark:text-slate-200">{agent.inputs.join(' · ')}</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-500 dark:text-slate-400 mb-1">
                      {isAr ? 'المخرجات (Outputs)' : 'Outputs'}
                    </div>
                    <div className="text-slate-800 dark:text-slate-200">{agent.outputs.join(' · ')}</div>
                  </div>
                </div>

                {/* Capabilities & Webhooks */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  {agent.capabilities?.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Cpu className="w-3.5 h-3.5 text-[#9E7616] shrink-0 mt-0.5" />
                      <div className="text-slate-600 dark:text-slate-300">
                        <strong>{isAr ? 'التكاملات:' : 'Integrations:'}</strong>{' '}
                        {agent.capabilities.map((c) => `${c.name} (${c.toolOrIntegration})`).join(' · ')}
                      </div>
                    </div>
                  )}
                  {agent.triggers?.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Webhook className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <div className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {agent.triggers[0].targetEndpointPlaceholder} ({agent.triggers[0].frequency})
                      </div>
                    </div>
                  )}
                  {agent.kpis?.length > 0 && (
                    <div className="flex items-start gap-2">
                      <Code2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="text-slate-700 dark:text-slate-200">
                        <strong>KPIs:</strong> {agent.kpis.map((k) => `${k.metric}: ${k.target}`).join(' · ')}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Automation Partner Handoff Card */}
      <section className="bg-[#0B1D38] text-white rounded-2xl p-6 sm:p-8 border border-[#1E3A5F]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E5C76B]">
              {isAr ? 'بوابة التنفيذ الفعلي · شريك الأتمتة والذكاء الاصطناعي' : 'Official Execution Partner · AI Automation'}
            </div>
            <h3 className="text-xl font-extrabold">{partnerConfig.companyName}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{partnerConfig.tagline}</p>
            <div className="text-xs text-slate-300 pt-1">
              {partnerConfig.specialties.join(' · ')}
            </div>
            <div className="text-xs text-[#E5C76B] pt-2">
              {partnerConfig.contactEmail} · {partnerConfig.whatsappOrPhone}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white/5 border border-white/10 rounded-xl p-5">
            {leadSubmitted ? (
              <div className="py-6 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <div className="text-base font-bold">
                  {isAr ? 'تم إرسال طلب التنفيذ ومخطط الوكلاء بنجاح!' : 'Implementation Request & Blueprint Sent!'}
                </div>
                <p className="text-xs text-slate-300">
                  {isAr
                    ? 'سيتواصل معك فريق التنفيذ لتسعير وبناء الـ AI Agents وربطها بأنظمتك.'
                    : 'Our automation partner team will contact you with a build timeline and quote.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitPartnerLead} className="space-y-3">
                <div className="text-sm font-bold text-white">
                  {isAr ? 'اطلب تنفيذ هذا المخطط برمجياً لشركتك:' : 'Request Turnkey Implementation of This Blueprint:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={isAr ? 'الاسم الكامل *' : 'Full Name *'}
                    className="px-3 py-2 text-xs rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400"
                  />
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={isAr ? 'اسم الشركة / المشروع' : 'Company Name'}
                    className="px-3 py-2 text-xs rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder={isAr ? 'رقم الواتساب أو البريد الإلكتروني *' : 'WhatsApp or Email *'}
                  className="w-full px-3 py-2 text-xs rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg bg-[#D4AF37] text-[#071426] hover:bg-[#E5C76B] transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إرسال الطلب والمخطط لشريك الأتمتة' : 'Send Blueprint to Automation Partner'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
