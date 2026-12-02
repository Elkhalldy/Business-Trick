import React, { useState } from 'react';
import {
  Bot,
  CalendarCheck,
  FileSpreadsheet,
  FileText,
  Presentation,
  Printer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  exportToDocx,
  exportToExcel,
  exportToPptx,
  exportToPrintablePdf,
} from '../services/exportEngine';
import { ExportPayload } from '../types/aiAgents';

interface Props {
  payload: ExportPayload;
  showWorkforceBridge?: boolean;
}

export const ExportActionBar: React.FC<Props> = ({ payload, showWorkforceBridge = true }) => {
  const { language, setActivePlanSummary, setActiveModule, setBookingModalOpen } = useApp();
  const [busy, setBusy] = useState<string | null>(null);
  const isAr = language === 'ar';

  const runExport = async (type: 'xlsx' | 'pptx' | 'docx' | 'pdf') => {
    setBusy(type);
    try {
      if (type === 'xlsx') exportToExcel(payload);
      else if (type === 'pptx') await exportToPptx(payload);
      else if (type === 'docx') await exportToDocx(payload);
      else exportToPrintablePdf(payload);
    } finally {
      setTimeout(() => setBusy(null), 400);
    }
  };

  const handleConvertToAgents = () => {
    const summaryText = `${payload.title}\n${payload.executiveSummary}\n${payload.sections
      .map((s) => `${s.heading}: ${s.summary}`)
      .join('\n')}`;
    setActivePlanSummary(summaryText);
    setActiveModule('ai_workforce');
  };

  const handleBookWithContext = () => {
    setActivePlanSummary(`${payload.title} — ${payload.executiveSummary}`);
    setBookingModalOpen(true);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 rounded-xl no-print">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 me-1 whitespace-nowrap">
          {isAr ? 'تصدير ملفات التنفيذ:' : 'Execution Exports:'}
        </span>

        <button
          onClick={() => runExport('xlsx')}
          disabled={busy !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 transition-colors whitespace-nowrap disabled:opacity-60"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>{busy === 'xlsx' ? '...' : isAr ? 'إكسيل بمعادلات (.xlsx)' : 'Excel Formulas (.xlsx)'}</span>
        </button>

        <button
          onClick={() => runExport('pptx')}
          disabled={busy !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors whitespace-nowrap disabled:opacity-60"
        >
          <Presentation className="w-3.5 h-3.5 text-[#E5C76B]" />
          <span>{busy === 'pptx' ? '...' : isAr ? 'برزنتيشن (.pptx)' : 'Slides (.pptx)'}</span>
        </button>

        <button
          onClick={() => runExport('docx')}
          disabled={busy !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1D38] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap disabled:opacity-60"
        >
          <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>{busy === 'docx' ? '...' : isAr ? 'تقرير وورد (.docx)' : 'Word (.docx)'}</span>
        </button>

        <button
          onClick={() => runExport('pdf')}
          disabled={busy !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1D38] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap disabled:opacity-60"
        >
          <Printer className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>{isAr ? 'طباعة PDF' : 'Print PDF'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showWorkforceBridge && (
          <button
            onClick={handleConvertToAgents}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#C59B27] text-[#9E7616] dark:text-[#E5C76B] hover:bg-[#C59B27]/10 transition-colors whitespace-nowrap"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>{isAr ? 'حوّل خطتك لفريق AI Agents' : 'Convert to AI Workforce'}</span>
          </button>
        )}

        <button
          onClick={handleBookWithContext}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-300 hover:text-[#0B1D38] dark:hover:text-white underline underline-offset-4 whitespace-nowrap"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>{isAr ? 'اعتماد الخطة مع أحمد الخالدي' : 'Review with Ahmed Elkhaldy'}</span>
        </button>
      </div>
    </div>
  );
};
