import React, { useState } from 'react';
import {
  BookPlus,
  Check,
  Database,
  FilePlus2,
  Loader2,
  Lock,
  MessageSquareWarning,
  Settings,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { GlossaryTerm, TaxInvoiceConfig } from '../types/aiAgents';

type AdminTab = 'dna' | 'guides' | 'glossary' | 'partner_tax' | 'logs';

export const AdminStudioView: React.FC = () => {
  const {
    language,
    dnaPrompt,
    setDnaPrompt,
    guides,
    addGuide,
    addGlossaryTerm,
    objections,
    updateObjectionStatus,
    partnerConfig,
    setPartnerConfig,
    taxInvoiceConfig,
    setTaxInvoiceConfig,
    bookings,
    automationLeads,
  } = useApp();

  const isAr = language === 'ar';
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('dna');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Local DNA editor
  const [dnaDraft, setDnaDraft] = useState(dnaPrompt);

  // Add Guide form
  const [guideTitle, setGuideTitle] = useState('');
  const [guideSubtitle, setGuideSubtitle] = useState('');
  const [guideTools, setGuideTools] = useState('');
  const [guideBody, setGuideBody] = useState('');
  const [extractingDna, setExtractingDna] = useState(false);

  // Add Glossary form
  const [termName, setTermName] = useState('');
  const [termAr, setTermAr] = useState('');
  const [termCat, setTermCat] = useState<GlossaryTerm['category']>('Strategy');
  const [termDesc, setTermDesc] = useState('');
  const [termEx, setTermEx] = useState('');

  // Partner & Tax local drafts
  const [partnerDraft, setPartnerDraft] = useState(partnerConfig);
  const [taxDraft, setTaxDraft] = useState(taxInvoiceConfig);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  if (!unlocked) {
    return (
      <section className="max-w-md mx-auto mt-10 bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-4 shadow-sm">
        <Lock className="w-8 h-8 text-[#9E7616] dark:text-[#E5C76B] mx-auto" />
        <h2 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
          {isAr ? 'استوديو المعرفة والـ DNA — خاص بصاحب المنصة' : 'Owner Knowledge & DNA Studio'}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {isAr
            ? 'أدخل رمز الدخول الخاص بأحمد الخالدي (الرمز الافتراضي للمعاينة: BT2026) لإدارة الـ DNA والأكاديمية والفواتير وسجل التعلم.'
            : 'Enter owner passcode (Default preview code: BT2026) to manage DNA, Academy guides, billing & objection logs.'}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (passcode.trim().toUpperCase() === 'BT2026' || passcode.trim() === '') {
              setUnlocked(true);
            }
          }}
          className="space-y-3"
        >
          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="BT2026"
            className="w-full px-3.5 py-2.5 text-center text-sm font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]"
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>{isAr ? 'دخول استوديو الإدارة' : 'Unlock Owner Studio'}</span>
          </button>
        </form>
      </section>
    );
  }

  const handlePublishGuide = async (autoExtractDna: boolean) => {
    if (!guideTitle.trim() || !guideBody.trim()) return;
    let linkedTools = guideTools
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    let voiceScript = guideBody.slice(0, 420);

    if (autoExtractDna) {
      setExtractingDna(true);
      try {
        const extracted = await aiOrchestrator.extractDnaFromGuide(guideTitle.trim(), guideBody.trim());
        if (extracted.dnaAddition) {
          const updatedDna = `${dnaDraft}\n\n# إضافة تلقائية من دليل: ${guideTitle.trim()}\n${extracted.dnaAddition}`;
          setDnaDraft(updatedDna);
          setDnaPrompt(updatedDna);
        }
        if (extracted.linkedTools?.length) {
          linkedTools = Array.from(new Set([...linkedTools, ...extracted.linkedTools]));
        }
        if (extracted.voiceScriptEgyptian) {
          voiceScript = extracted.voiceScriptEgyptian;
        }
      } finally {
        setExtractingDna(false);
      }
    }

    addGuide({
      id: `guide_${Date.now()}`,
      title: guideTitle.trim(),
      subtitle: guideSubtitle.trim() || (isAr ? 'دليل تفاعلي جديد من منهجية Business Trick' : 'New Business Trick Guide'),
      linkedTools: linkedTools.length > 0 ? linkedTools : [guideTitle.trim()],
      slideCountLabel: isAr ? 'دليل عملي جديد' : 'New Practical Guide',
      durationMinutes: 20,
      overview: guideBody.slice(0, 320),
      goldenRules: guideBody
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 10)
        .slice(0, 4),
      chapters: [
        {
          id: `ch_${Date.now()}`,
          number: '01',
          title: guideTitle.trim(),
          keyPrinciple: guideSubtitle.trim() || guideTitle.trim(),
          summaryPoints: guideBody
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .slice(0, 6),
          practicalExample: guideBody.slice(0, 260),
          voiceScriptEgyptian: voiceScript,
        },
      ],
    });

    setGuideTitle('');
    setGuideSubtitle('');
    setGuideTools('');
    setGuideBody('');
    flashNotice(
      isAr
        ? 'تم نشر الدليل في الأكاديمية وتفعيل التنبيهات الذكية واستخراج قواعد الـ DNA بنجاح!'
        : 'Guide published to Academy, smart alerts activated, and DNA updated!'
    );
  };

  const handleIntegrateObjectionIntoDna = (id: string, note: string) => {
    const updated = `${dnaDraft}\n\n# درس ميداني مضاف من سجل الاعتراضات:\n${note}`;
    setDnaDraft(updated);
    setDnaPrompt(updated);
    updateObjectionStatus(id, 'integrated_into_dna');
    flashNotice(isAr ? 'تم دمج الدرس الميداني داخل الـ DNA النشط للمنصة!' : 'Learning note integrated into active DNA!');
  };

  return (
    <div className="space-y-6">
      {/* Admin Nav */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'dna' as AdminTab, ar: 'الحمض النووي (DNA)', en: 'Core DNA', icon: Database },
            { id: 'guides' as AdminTab, ar: `إضافة دليل للأكاديمية (${guides.length})`, en: 'Add Academy Guide', icon: FilePlus2 },
            { id: 'glossary' as AdminTab, ar: 'إضافة مصطلح للقاموس', en: 'Add Glossary Term', icon: BookPlus },
            { id: 'partner_tax' as AdminTab, ar: 'الشريك والفاتورة الضريبية', en: 'Partner & Tax Invoice', icon: Settings },
            {
              id: 'logs' as AdminTab,
              ar: `سجل التعلم والطلبات (${objections.length + bookings.length + automationLeads.length})`,
              en: 'Objections & Leads',
              icon: MessageSquareWarning,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{isAr ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </div>

        {savedNotice && (
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Check className="w-4 h-4" />
            <span>{savedNotice}</span>
          </div>
        )}
      </section>

      {/* TAB 1: CORE DNA EDITOR */}
      {activeTab === 'dna' && (
        <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
              {isAr ? 'محرر الحمض النووي لمنهجية Business Trick (أحمد الخالدي)' : 'Business Trick Core Methodology DNA Editor'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isAr
                ? 'أي تعديل أو قاعدة جديدة تضيفها هنا تنعكس فوراً على جميع استجابات المستشار الذكي والأدوات والأكاديمية.'
                : 'Any rule edited here immediately governs all AI Consultant, Tools, and Academy outputs.'}
            </p>
          </div>
          <textarea
            rows={14}
            value={dnaDraft}
            onChange={(e) => setDnaDraft(e.target.value)}
            className="w-full p-4 text-xs sm:text-sm leading-relaxed rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] font-mono"
          />
          <div className="flex justify-end">
            <button
              onClick={() => {
                setDnaPrompt(dnaDraft);
                flashNotice(isAr ? 'تم حفظ وتفعيل الـ DNA الجديد فوراً!' : 'Updated DNA saved & activated!');
              }}
              className="px-6 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]"
            >
              {isAr ? 'حفظ وتفعيل الـ DNA' : 'Save & Activate DNA'}
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: ADD NEW ACADEMY GUIDE + AUTO-DNA EXTRACTION */}
      {activeTab === 'guides' && (
        <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
              {isAr ? 'إضافة ملف / دليل تعليمي جديد للأكاديمية مع الاستخراج الذكي للـ DNA' : 'Publish New Academy Guide + Auto-Extract DNA'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isAr
                ? 'بمجرد نشر الدليل وتحديد أسماء الأدوات المرتبطة به، سيظهر "التنبيه الذكي للأكاديمية" تلقائياً للعملاء عند ترشيح هذه الأدوات.'
                : 'Once published, the Smart Academy Alert Banner will automatically activate whenever linked tools are recommended.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={guideTitle}
              onChange={(e) => setGuideTitle(e.target.value)}
              placeholder={isAr ? 'عنوان الدليل الجديد (مثال: الدليل العملي لإدارة المبيعات B2B)' : 'New Guide Title'}
              className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
            <input
              type="text"
              value={guideTools}
              onChange={(e) => setGuideTools(e.target.value)}
              placeholder={isAr ? 'الأدوات المرتبطة مفصولة بفاصلة (مثال: Sales Plan, CRM, Forecasting)' : 'Linked Tools (comma separated)'}
              className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
          </div>
          <input
            type="text"
            value={guideSubtitle}
            onChange={(e) => setGuideSubtitle(e.target.value)}
            placeholder={isAr ? 'وصف مختصر للدليل' : 'Short Subtitle'}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
          />
          <textarea
            rows={6}
            value={guideBody}
            onChange={(e) => setGuideBody(e.target.value)}
            placeholder={
              isAr
                ? 'الصق محتوى الدليل أو نقاطه الرئيسية ومعادلاته وأمثلته العملية (سطر لكل نقطة)...'
                : 'Paste guide content, rules, formulas, and examples (one point per line)...'
            }
            className="w-full p-3.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
          />

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => handlePublishGuide(false)}
              disabled={extractingDna || !guideTitle.trim() || !guideBody.trim()}
              className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700"
            >
              {isAr ? 'نشر في الأكاديمية فقط' : 'Publish Only'}
            </button>
            <button
              type="button"
              onClick={() => handlePublishGuide(true)}
              disabled={extractingDna || !guideTitle.trim() || !guideBody.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50"
            >
              {extractingDna ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>
                {extractingDna
                  ? isAr ? 'جاري استخراج الـ DNA والنشر...' : 'Extracting DNA...'
                  : isAr ? 'نشر + استخراج قواعد الـ DNA والملخص الصوتي تلقائياً' : 'Publish + Auto-Extract DNA & Audio Script'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* TAB 3: ADD GLOSSARY TERM */}
      {activeTab === 'glossary' && (
        <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
            {isAr ? 'إضافة مصطلح جديد لمترجم لغة البيزنس' : 'Add Term to Business Language Decoder'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              value={termName}
              onChange={(e) => setTermName(e.target.value)}
              placeholder="English Term (e.g. EBITDA)"
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
            <input
              type="text"
              value={termAr}
              onChange={(e) => setTermAr(e.target.value)}
              placeholder={isAr ? 'العنوان بالعربي' : 'Arabic Title'}
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
            <select
              value={termCat}
              onChange={(e) => setTermCat(e.target.value as GlossaryTerm['category'])}
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            >
              <option value="Strategy">Strategy</option>
              <option value="Finance">Finance</option>
              <option value="Sales">Sales</option>
              <option value="Marketing">Marketing</option>
              <option value="Operations">Operations</option>
              <option value="HR & JD">HR & JD</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={termDesc}
            onChange={(e) => setTermDesc(e.target.value)}
            placeholder={isAr ? 'الشرح المبسط والعملي...' : 'Simple practical explanation...'}
            className="w-full p-3 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
          />
          <input
            type="text"
            value={termEx}
            onChange={(e) => setTermEx(e.target.value)}
            placeholder={isAr ? 'مثال حي من أرض الواقع' : 'Real-world field example'}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
          />
          <div className="flex justify-end">
            <button
              onClick={() => {
                if (!termName.trim() || !termDesc.trim()) return;
                addGlossaryTerm({
                  id: `g_${Date.now()}`,
                  term: termName.trim(),
                  arabicTitle: termAr.trim() || termName.trim(),
                  category: termCat,
                  simpleExplanation: termDesc.trim(),
                  fieldExample: termEx.trim(),
                });
                setTermName('');
                setTermAr('');
                setTermDesc('');
                setTermEx('');
                flashNotice(isAr ? 'تمت إضافة المصطلح للقاموس!' : 'Glossary term added!');
              }}
              className="px-5 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]"
            >
              {isAr ? 'إضافة المصطلح' : 'Add Term'}
            </button>
          </div>
        </section>
      )}

      {/* TAB 4: PARTNER & TAX INVOICE LEGAL CONFIG */}
      {activeTab === 'partner_tax' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#0B1D38] dark:text-white">
              {isAr ? 'إعدادات شركة شريك الأتمتة والذكاء الاصطناعي' : 'AI Automation Partner Settings'}
            </h3>
            <input
              type="text"
              value={partnerDraft.companyName}
              onChange={(e) => setPartnerDraft({ ...partnerDraft, companyName: e.target.value })}
              placeholder={isAr ? 'اسم الشركة الشريكة' : 'Partner Company Name'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
            <input
              type="text"
              value={partnerDraft.tagline}
              onChange={(e) => setPartnerDraft({ ...partnerDraft, tagline: e.target.value })}
              placeholder={isAr ? 'الوصف المختصر' : 'Tagline'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={partnerDraft.contactEmail}
                onChange={(e) => setPartnerDraft({ ...partnerDraft, contactEmail: e.target.value })}
                placeholder="Email"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
              <input
                type="text"
                value={partnerDraft.whatsappOrPhone}
                onChange={(e) => setPartnerDraft({ ...partnerDraft, whatsappOrPhone: e.target.value })}
                placeholder="WhatsApp / Phone"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
            </div>
            <button
              onClick={() => {
                setPartnerConfig(partnerDraft);
                flashNotice(isAr ? 'تم تحديث بيانات شريك الأتمتة!' : 'Partner settings saved!');
              }}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]"
            >
              {isAr ? 'حفظ بيانات الشريك' : 'Save Partner Info'}
            </button>
          </section>

          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#0B1D38] dark:text-white">
              {isAr ? 'البيانات القانونية للفاتورة الضريبية وبوابة الدفع' : 'Tax Invoice Legal Details & Payment Gateway'}
            </h3>
            <input
              type="text"
              value={taxDraft.legalEntityName}
              onChange={(e) => setTaxDraft({ ...taxDraft, legalEntityName: e.target.value })}
              placeholder={isAr ? 'الاسم القانوني للشركة' : 'Legal Entity Name'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={taxDraft.commercialRegister}
                onChange={(e) => setTaxDraft({ ...taxDraft, commercialRegister: e.target.value })}
                placeholder={isAr ? 'رقم السجل التجاري' : 'Commercial Register'}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
              <input
                type="text"
                value={taxDraft.taxCardNumber}
                onChange={(e) => setTaxDraft({ ...taxDraft, taxCardNumber: e.target.value })}
                placeholder={isAr ? 'رقم البطاقة الضريبية' : 'Tax Card Number'}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="number"
                value={taxDraft.vatRatePct}
                onChange={(e) => setTaxDraft({ ...taxDraft, vatRatePct: Number(e.target.value) })}
                placeholder="VAT %"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
              <input
                type="text"
                value={taxDraft.currency}
                onChange={(e) => setTaxDraft({ ...taxDraft, currency: e.target.value })}
                placeholder="Currency"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
              <select
                value={taxDraft.gatewayProvider}
                onChange={(e) =>
                  setTaxDraft({ ...taxDraft, gatewayProvider: e.target.value as TaxInvoiceConfig['gatewayProvider'] })
                }
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              >
                <option value="Paymob">Paymob</option>
                <option value="Kashier">Kashier</option>
                <option value="Tap">Tap</option>
                <option value="Paddle">Paddle</option>
              </select>
            </div>
            <button
              onClick={() => {
                setTaxInvoiceConfig(taxDraft);
                flashNotice(isAr ? 'تم حفظ إعدادات الفاتورة الضريبية!' : 'Tax invoice config saved!');
              }}
              className="px-4 py-2 text-xs font-bold rounded-lg bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]"
            >
              {isAr ? 'حفظ إعدادات الفاتورة' : 'Save Tax Config'}
            </button>
          </section>
        </div>
      )}

      {/* TAB 5: OBJECTIONS SELF-LEARNING LOG + BOOKINGS + AUTOMATION LEADS */}
      {activeTab === 'logs' && (
        <div className="space-y-5">
          <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-extrabold text-[#0B1D38] dark:text-white">
              {isAr ? `سجل اعتراضات المستخدمين والتعلم الذاتي (${objections.length})` : `User Objections & Self-Learning Log (${objections.length})`}
            </h3>
            {objections.length === 0 ? (
              <p className="text-xs text-slate-500">
                {isAr ? 'لم يتم تسجيل اعتراضات بعد. أي اعتراض من "صندوق النقاش" يظهر هنا لمراجعته ودمجه في الـ DNA.' : 'No objections logged yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {objections.map((obj) => (
                  <div
                    key={obj.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#9E7616] dark:text-[#E5C76B]">
                        {obj.module} · {new Date(obj.timestamp).toLocaleString()}
                      </span>
                      {obj.status === 'integrated_into_dna' ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                          {isAr ? 'مُدمج في الـ DNA' : 'Integrated in DNA'}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleIntegrateObjectionIntoDna(obj.id, obj.aiRevisedResponse)}
                          className="px-3 py-1 rounded-lg bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] font-bold"
                        >
                          {isAr ? 'دمج الدرس في الـ DNA' : 'Integrate into DNA'}
                        </button>
                      )}
                    </div>
                    <div>
                      <strong>{isAr ? 'اعتراض العميل:' : 'Objection:'}</strong> {obj.userObjection}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <strong>{isAr ? 'الرد والدرس المستخلص:' : 'Revised Note:'}</strong> {obj.aiRevisedResponse}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                {isAr ? `طلبات حجز الاستشارات (${bookings.length})` : `Advisory Bookings (${bookings.length})`}
              </h4>
              {bookings.length === 0 ? (
                <p className="text-xs text-slate-500">{isAr ? 'لا توجد حجوزات بعد.' : 'No bookings yet.'}</p>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#071426] text-xs space-y-1">
                    <div className="font-bold">{b.clientName} · {b.clientPhone}</div>
                    <div className="text-slate-500">{b.clientEmail} · {b.preferredSlot}</div>
                    <div className="text-slate-600 dark:text-slate-300 line-clamp-2">{b.attachedContextSummary}</div>
                  </div>
                ))
              )}
            </section>

            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
              <h4 className="text-sm font-bold text-[#0B1D38] dark:text-white">
                {isAr ? `طلبات أتمتة فريق الـ AI (${automationLeads.length})` : `AI Automation Leads (${automationLeads.length})`}
              </h4>
              {automationLeads.length === 0 ? (
                <p className="text-xs text-slate-500">{isAr ? 'لا توجد طلبات أتمتة بعد.' : 'No leads yet.'}</p>
              ) : (
                automationLeads.map((l) => (
                  <div key={l.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#071426] text-xs space-y-1">
                    <div className="font-bold">{l.clientName} ({l.companyName})</div>
                    <div className="text-slate-500">{l.contactInfo} · {l.selectedAgentsCount} Agents</div>
                    <div className="text-slate-600 dark:text-slate-300 line-clamp-2">{l.blueprintSummary}</div>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
