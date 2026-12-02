import React, { useState } from 'react';
import { Loader2, MessageSquareWarning, Send } from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';

interface Props {
  moduleName: string;
  originalSummary: string;
}

export const ObjectionBox: React.FC<Props> = ({ moduleName, originalSummary }) => {
  const { language, businessContext, dnaPrompt, logObjection } = useApp();
  const [open, setOpen] = useState(false);
  const [objectionText, setObjectionText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<{
    assessment: string;
    revisedRecommendation: string;
    updatedSteps: string[];
    dnaLearningNote: string;
  } | null>(null);

  const isAr = language === 'ar';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!objectionText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await aiOrchestrator.handleObjection({
        originalOutput: originalSummary,
        objectionText: objectionText.trim(),
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      });
      setResponse(res);
      logObjection({
        module: moduleName,
        originalSummary: originalSummary.slice(0, 350),
        userObjection: objectionText.trim(),
        aiRevisedResponse: `${res.revisedRecommendation} | DNA Note: ${res.dnaLearningNote}`,
      });
      setObjectionText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process objection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0B1D38] p-4 no-print">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquareWarning className="w-4 h-4 text-[#9E7616] dark:text-[#E5C76B]" />
          <span className="text-sm font-semibold text-[#0B1D38] dark:text-white">
            {isAr ? 'هل الحل مقنع؟ عندك اعتراض أو تعديل؟' : 'Is this solution convincing? Have an objection?'}
          </span>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          {open
            ? isAr ? 'إخفاء صندوق النقاش' : 'Hide Debate Box'
            : isAr ? 'ناقش المستشار وعدّل الخطة' : 'Challenge & Adapt Plan'}
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          <textarea
            rows={2}
            value={objectionText}
            onChange={(e) => setObjectionText(e.target.value)}
            placeholder={
              isAr
                ? 'اكتب اعتراضك أو واقع السوق المختلف عندك (مثلاً: الموردين عندي مش هيوافقوا على 60 يوم، أو الميزانية أقل من كده)...'
                : 'Explain your objection or real-world constraint so the AI re-evaluates and adapts...'
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'يتم تسجيل ملاحظتك في سجل التحسين المستمر لتطوير منهجية المنصة.'
                : 'Your feedback is logged in the Admin Improvement Log to refine system DNA.'}
            </span>
            <button
              type="submit"
              disabled={loading || !objectionText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{isAr ? 'إعادة تقييم منطقية' : 'Re-evaluate'}</span>
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs">
          {error}
        </div>
      )}

      {response && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm">
          <div>
            <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
              {isAr ? 'تقييم اعتراضك بموضوعية:' : 'Objective Assessment:'}
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{response.assessment}</p>
          </div>
          <div>
            <div className="text-xs font-bold text-[#0B1D38] dark:text-white mb-1">
              {isAr ? 'التوصية المعدّلة / البديل العملي:' : 'Revised Recommendation:'}
            </div>
            <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
              {response.revisedRecommendation}
            </p>
          </div>
          {response.updatedSteps?.length > 0 && (
            <ul className="list-disc ps-5 space-y-1 text-slate-700 dark:text-slate-300 text-xs">
              {response.updatedSteps.map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ul>
          )}
          <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <strong>{isAr ? 'ملاحظة مسجّلة لتطوير الـ DNA:' : 'Logged DNA Learning Note:'}</strong>{' '}
            {response.dnaLearningNote}
          </div>
        </div>
      )}
    </div>
  );
};
