import React, { useState } from 'react';
import {
  CalendarCheck,
  Check,
  CreditCard,
  FileText,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CheckoutOrder, createPaymentAdapter, printTaxInvoicePdf } from '../services/paymentAdapter';

interface PlanCard {
  id: string;
  nameAr: string;
  nameEn: string;
  priceEgp: number;
  cadenceAr: string;
  cadenceEn: string;
  descAr: string;
  descEn: string;
  featured?: boolean;
  featuresAr: string[];
  featuresEn: string[];
}

const PLANS: PlanCard[] = [
  {
    id: 'free',
    nameAr: 'الباقة المجانية (بداية ذكية)',
    nameEn: 'Free Starter',
    priceEgp: 0,
    cadenceAr: 'مجاناً للأبد',
    cadenceEn: 'Free forever',
    descAr: 'لتجربة قوة التشخيص ومترجم المصطلحات وأدوات التخطيط الأساسية.',
    descEn: 'Explore core consulting diagnostics, glossary decoder, and starter tools.',
    featuresAr: [
      '3 جلسات استشارية ذكية شهرياً',
      'حاسبة SWOT & SPACE Matrix التفاعلية',
      'مترجم لغة البيزنس وسوق العمل بالكامل',
      'معاينة فصول أكاديمية Business Trick',
    ],
    featuresEn: [
      '3 Smart Consultant sessions / month',
      'Interactive SWOT & SPACE Calculator',
      'Full Business Language Decoder',
      'Business Trick Academy preview',
    ],
  },
  {
    id: 'pro',
    nameAr: 'باقة Pro للأعمال والشركات',
    nameEn: 'Business Pro Subscription',
    priceEgp: 1450,
    cadenceAr: 'جنيه / شهرياً (أو وفر 20% سنوياً)',
    cadenceEn: 'EGP / month (Save 20% annually)',
    descAr: 'لأصحاب الشركات والمديرين ورواد الأعمال لتشغيل كامل غرفة القيادة بلا حدود.',
    descEn: 'Unlimited access to all frameworks, exports, live market search, and AI Workforce.',
    featured: true,
    featuresAr: [
      'استشارات وباني مشاريع وغرفة إعادة هيكلة بلا حدود',
      'تصدير كامل: Excel بمعادلات حية + PPTX + DOCX + PDF',
      'أكاديمية Business Trick الكاملة + الشرح الصوتي بالعامية المصرية',
      'مصمم فريق موظفي الذكاء الاصطناعي (AI Workforce Blueprint)',
      'بحث السوق الحي وتحليل روابط المنافسين (Google Grounding)',
    ],
    featuresEn: [
      'Unlimited Consultant, Project Builder & Turnaround Clinic',
      'All exports: Live-Formula Excel, PPTX, DOCX & PDF',
      'Full Academy + Egyptian Arabic Audio Voiceovers',
      'AI Workforce Blueprint Architect',
      'Live Market Search & Competitor URL Analysis',
    ],
  },
  {
    id: 'kit',
    nameAr: 'شراء لمرة واحدة (Pay-Per-Kit)',
    nameEn: 'One-Time Executive Kit',
    priceEgp: 2900,
    cadenceAr: 'دفعة واحدة لملف مشروع كامل',
    cadenceEn: 'One-time payment per full project kit',
    descAr: 'مثالية لرواد الأعمال الراغبين في ملف مشروع ودراسة جدوى وGoogle Ads بدون اشتراك شهري.',
    descEn: 'Ideal for founders needing a complete investor-ready feasibility & execution pack.',
    featuresAr: [
      'ملف جدوى + بحث سوق + خطة تسويق و Google Ads + خطة مبيعات',
      'نموذج Excel مالي كامل بمعادلات P&L وفخ السيولة',
      'عرض PowerPoint احترافي جاهز للمستثمرين والإدارة',
      'فاتورة ضريبية معتمدة + أولوية حجز جلسة مراجعة',
    ],
    featuresEn: [
      'Feasibility + Market Research + Google Ads + Sales Plan',
      'Full live-formula Excel Budget & Cash Flow Trap model',
      'Editable PowerPoint deck ready for board/investors',
      'Official Tax Invoice PDF + Priority advisory slot',
    ],
  },
];

export const PricingAndBookingView: React.FC = () => {
  const { language, taxInvoiceConfig, setBookingModalOpen } = useApp();
  const isAr = language === 'ar';

  const [selectedPlan, setSelectedPlan] = useState<PlanCard | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerTaxId, setCustomerTaxId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<CheckoutOrder | null>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !customerName.trim() || !customerEmail.trim()) return;
    setProcessing(true);
    try {
      const adapter = createPaymentAdapter(taxInvoiceConfig.gatewayProvider);
      const res = await adapter.initializeCheckout({
        planName: isAr ? selectedPlan.nameAr : selectedPlan.nameEn,
        subtotal: selectedPlan.priceEgp,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerTaxId: customerTaxId.trim() || undefined,
        config: taxInvoiceConfig,
      });
      setCompletedOrder(res.order);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
            <CreditCard className="w-4 h-4" />
            <span>{isAr ? 'الباقات والفوترة الضريبية والاستشارات المباشرة' : 'Pricing Plans, Tax Invoicing & Direct Advisory'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1D38] dark:text-white">
            {isAr
              ? 'اختر الباقة المناسبة لشركتك مع إصدار فاتورة ضريبية إلكترونية فورية'
              : 'Flexible Plans with Instant Electronic Tax Invoices'}
          </h2>
        </div>

        <button
          onClick={() => setBookingModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] whitespace-nowrap"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>{isAr ? 'احجز جلسة استشارية مباشرة مع أحمد الخالدي' : 'Book 1-on-1 Session with Ahmed Elkhaldy'}</span>
        </button>
      </section>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-2xl p-6 flex flex-col justify-between gap-5 border ${
              plan.featured
                ? 'bg-[#0B1D38] text-white border-[#C59B27] shadow-lg'
                : 'bg-white dark:bg-[#0B1D38] text-slate-900 dark:text-white border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold">{isAr ? plan.nameAr : plan.nameEn}</h3>
                {plan.featured && (
                  <span className="text-[11px] font-bold text-[#E5C76B]">
                    {isAr ? 'الأكثر طلباً' : 'Most Popular'}
                  </span>
                )}
              </div>
              <div>
                <span className="text-3xl font-extrabold tabular-nums">
                  {plan.priceEgp === 0 ? (isAr ? 'مجاناً' : 'Free') : plan.priceEgp.toLocaleString()}
                </span>
                {plan.priceEgp > 0 && (
                  <span className={`text-xs ms-1.5 ${plan.featured ? 'text-slate-300' : 'text-slate-500'}`}>
                    {taxInvoiceConfig.currency}
                  </span>
                )}
                <div className={`text-xs mt-1 ${plan.featured ? 'text-[#E5C76B]' : 'text-slate-500 dark:text-slate-400'}`}>
                  {isAr ? plan.cadenceAr : plan.cadenceEn}
                </div>
              </div>
              <p className={`text-xs leading-relaxed ${plan.featured ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'}`}>
                {isAr ? plan.descAr : plan.descEn}
              </p>

              <ul className="space-y-2 pt-2 border-t border-slate-200/20 text-xs sm:text-sm">
                {(isAr ? plan.featuresAr : plan.featuresEn).map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        plan.featured ? 'text-[#E5C76B]' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => {
                setCompletedOrder(null);
                setSelectedPlan(plan);
              }}
              className={`w-full py-2.5 px-4 text-xs sm:text-sm font-bold rounded-xl transition-colors ${
                plan.featured
                  ? 'bg-[#D4AF37] text-[#071426] hover:bg-[#E5C76B]'
                  : 'bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-slate-700 dark:hover:bg-slate-600'
              }`}
            >
              {plan.priceEgp === 0
                ? isAr ? 'مفعّلة حالياً' : 'Currently Active'
                : isAr ? 'اشترك وأصدر فاتورة ضريبية' : 'Subscribe & Issue Tax Invoice'}
            </button>
          </div>
        ))}
      </div>

      {/* Legal Tax & Gateway Info Strip */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong>{taxInvoiceConfig.legalEntityName}</strong> · {isAr ? 'السجل التجاري:' : 'CR:'}{' '}
            <span className="font-mono">{taxInvoiceConfig.commercialRegister}</span> ·{' '}
            {isAr ? 'البطاقة الضريبية:' : 'Tax ID:'}{' '}
            <span className="font-mono">{taxInvoiceConfig.taxCardNumber}</span>
          </span>
        </div>
        <div>
          {isAr ? 'بوابة الدفع المفعّلة:' : 'Active Payment Adapter:'}{' '}
          <strong className="text-[#0B1D38] dark:text-[#E5C76B]">{taxInvoiceConfig.gatewayProvider}</strong> · VAT{' '}
          {taxInvoiceConfig.vatRatePct}%
        </div>
      </section>

      {/* Checkout & Tax Invoice Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#9E7616] dark:text-[#E5C76B]" />
                <h3 className="text-base font-extrabold text-[#0B1D38] dark:text-white">
                  {isAr ? 'إتمام الاشتراك والفاتورة الضريبية' : 'Checkout & Tax Invoice'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {completedOrder ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5 text-xs">
                  <div className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                    {isAr ? 'تم إصدار الفاتورة الضريبية بنجاح!' : 'Tax Invoice Issued Successfully!'}
                  </div>
                  <div>{isAr ? 'رقم الفاتورة:' : 'Invoice #:'} <strong>{completedOrder.orderId}</strong></div>
                  <div>{isAr ? 'الباقة:' : 'Plan:'} {completedOrder.planName}</div>
                  <div className="tabular-nums">
                    {isAr ? 'الإجمالي شامل الضريبة:' : 'Total incl. VAT:'}{' '}
                    <strong>{completedOrder.totalAmount.toLocaleString()} {completedOrder.currency}</strong>
                  </div>
                </div>
                <button
                  onClick={() => printTaxInvoicePdf(completedOrder, taxInvoiceConfig)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] text-xs font-bold"
                >
                  <Printer className="w-4 h-4" />
                  <span>{isAr ? 'طباعة / تحميل الفاتورة الضريبية (PDF)' : 'Print / Save Tax Invoice PDF'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 text-xs space-y-1 tabular-nums">
                  <div className="font-bold text-[#0B1D38] dark:text-white">
                    {isAr ? selectedPlan.nameAr : selectedPlan.nameEn}
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>{isAr ? 'السعر قبل الضريبة:' : 'Subtotal:'}</span>
                    <span>{selectedPlan.priceEgp.toLocaleString()} {taxInvoiceConfig.currency}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>{isAr ? `ضريبة القيمة المضافة (${taxInvoiceConfig.vatRatePct}%):` : `VAT (${taxInvoiceConfig.vatRatePct}%):`}</span>
                    <span>{((selectedPlan.priceEgp * taxInvoiceConfig.vatRatePct) / 100).toLocaleString()} {taxInvoiceConfig.currency}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#0B1D38] dark:text-[#E5C76B] pt-1 border-t border-slate-200 dark:border-slate-700">
                    <span>{isAr ? 'الإجمالي المستحق:' : 'Total:'}</span>
                    <span>
                      {(selectedPlan.priceEgp * (1 + taxInvoiceConfig.vatRatePct / 100)).toLocaleString()}{' '}
                      {taxInvoiceConfig.currency}
                    </span>
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={isAr ? 'الاسم / اسم الشركة للفاتورة *' : 'Full Name / Company Name *'}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
                />
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder={isAr ? 'البريد الإلكتروني *' : 'Email Address *'}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
                />
                <input
                  type="text"
                  value={customerTaxId}
                  onChange={(e) => setCustomerTaxId(e.target.value)}
                  placeholder={isAr ? 'الرقم الضريبي للعميل (اختياري للشركات)' : 'Customer Tax ID (Optional)'}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
                />

                <button
                  type="submit"
                  disabled={processing}
                  className="w-full py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] hover:opacity-95"
                >
                  {processing
                    ? '...'
                    : isAr
                    ? `تأكيد عبر ${taxInvoiceConfig.gatewayProvider} وإصدار الفاتورة`
                    : `Confirm via ${taxInvoiceConfig.gatewayProvider} & Issue Invoice`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
