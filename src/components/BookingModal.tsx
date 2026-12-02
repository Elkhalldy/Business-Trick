import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, X } from 'lucide-react';
import { BUSINESS_TRICK_BRAND } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';

export const BookingModal: React.FC = () => {
  const {
    language,
    bookingModalOpen,
    setBookingModalOpen,
    businessContext,
    activePlanSummary,
    addBooking,
  } = useApp();
  const isAr = language === 'ar';

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(
    isAr ? 'الأسبوع القادم — مساءً (توقيت القاهرة / الرياض)' : 'Next Week — Evening (Cairo/Riyadh Time)'
  );
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!bookingModalOpen) return null;

  const autoContextSummary =
    activePlanSummary ||
    `${businessContext.country} · ${businessContext.sector} · ${businessContext.salesModel} · ${businessContext.entitySize}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) return;
    addBooking({
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      preferredSlot,
      notes: notes.trim(),
      attachedContextSummary: autoContextSummary,
    });
    setSubmitted(true);
  };

  const closeAndReset = () => {
    setBookingModalOpen(false);
    setTimeout(() => {
      setSubmitted(false);
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setNotes('');
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print">
      <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={BUSINESS_TRICK_BRAND.logoPath}
              alt="Business Trick"
              className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
            />
            <div>
              <h3 className="text-base font-extrabold text-[#0B1D38] dark:text-white">
                {isAr ? 'حجز جلسة استشارية مع أحمد الخالدي' : 'Book Advisory Session with Ahmed Elkhaldy'}
              </h3>
              <div className="text-[11px] text-[#9E7616] dark:text-[#E5C76B]">
                {isAr ? 'مراجعة خطتك وأرقامك واعتماد قرارات التنفيذ' : 'Review your plan, numbers, and execution roadmap'}
              </div>
            </div>
          </div>
          <button
            onClick={closeAndReset}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <div className="text-base font-extrabold text-[#0B1D38] dark:text-white">
              {isAr ? 'تم استلام طلب حجز الاستشارة بنجاح!' : 'Advisory Booking Request Received!'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isAr
                ? 'تم إرفاق ملخص تشخيصك وأرقام مشروعك تلقائياً مع الطلب، وسيتواصل معك مكتب أحمد الخالدي لتأكيد الموعد.'
                : 'Your diagnostic summary has been bundled automatically. Our team will confirm your time slot shortly.'}
            </p>
            <button
              onClick={closeAndReset}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]"
            >
              {isAr ? 'العودة لغرفة القيادة' : 'Back to Workspace'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 text-xs">
              <div className="font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                {isAr ? 'الملف المرفق تلقائياً مع الحجز:' : 'Auto-Attached Diagnostic Context:'}
              </div>
              <div className="text-slate-600 dark:text-slate-300 line-clamp-2">{autoContextSummary}</div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder={isAr ? 'الاسم الكامل *' : 'Full Name *'}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
              <input
                type="text"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder={isAr ? 'رقم الواتساب / الهاتف *' : 'WhatsApp / Phone *'}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder={isAr ? 'البريد الإلكتروني' : 'Email Address'}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
              <input
                type="text"
                value={preferredSlot}
                onChange={(e) => setPreferredSlot(e.target.value)}
                placeholder={isAr ? 'الموعد المفضل' : 'Preferred Slot'}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
              />
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isAr ? 'أهم نقطة تريد حسمها في الجلسة...' : 'Key decision you want to finalize in this session...'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] hover:opacity-95"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{isAr ? 'تأكيد طلب الاستشارة' : 'Confirm Advisory Request'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
