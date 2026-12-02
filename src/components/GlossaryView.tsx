import React, { useMemo, useState } from 'react';
import { BookMarked, Check, Loader2, Plus, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { GlossaryTerm, ReplyTone } from '../types/aiAgents';

const CATEGORIES: Array<'All' | GlossaryTerm['category']> = [
  'All',
  'Strategy',
  'Finance',
  'Sales',
  'Marketing',
  'Operations',
  'HR & JD',
];

export const GlossaryView: React.FC = () => {
  const { language, glossary, addGlossaryTerm, businessContext } = useApp();
  const isAr = language === 'ar';

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | GlossaryTerm['category']>('All');

  // "اسأل Business Trick" Decoder State
  const [query, setQuery] = useState('');
  const [decoderTone, setDecoderTone] = useState<ReplyTone>(businessContext.replyTone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [decoded, setDecoded] = useState<{
    term: string;
    arabicTitle: string;
    category: string;
    simpleExplanation: string;
    fieldExample: string;
    formulaOrRule?: string;
    howToUseInWork: string;
  } | null>(null);

  const filteredTerms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return glossary.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.arabicTitle.toLowerCase().includes(q) ||
        item.simpleExplanation.toLowerCase().includes(q) ||
        item.fieldExample.toLowerCase().includes(q)
      );
    });
  }, [glossary, search, selectedCategory]);

  const handleAskDecoder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSavedFlag(false);
    try {
      const res = await aiOrchestrator.decodeGlossaryTerm({
        query: query.trim(),
        replyTone: decoderTone,
        context: businessContext,
        dnaPrompt: '',
      });
      setDecoded(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decode business term.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToGlossary = () => {
    if (!decoded) return;
    const validCat: GlossaryTerm['category'] = (
      ['Strategy', 'Finance', 'Sales', 'Marketing', 'Operations', 'HR & JD'] as const
    ).includes(decoded.category as GlossaryTerm['category'])
      ? (decoded.category as GlossaryTerm['category'])
      : 'Strategy';

    addGlossaryTerm({
      id: `g_${Date.now()}`,
      term: decoded.term,
      arabicTitle: decoded.arabicTitle,
      category: validCat,
      simpleExplanation: decoded.simpleExplanation,
      fieldExample: decoded.fieldExample,
      formula: decoded.formulaOrRule,
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      {/* Ask Business Trick AI Decoder */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
              <BookMarked className="w-4 h-4" />
              <span>{isAr ? 'مترجم لغة البيزنس وسوق العمل' : 'Business Language & Job Market Decoder'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1D38] dark:text-white">
              {isAr
                ? 'اسأل Business Trick — افهم أي مصطلح إداري أو مالي أو وصف وظيفي بوضوح عملي'
                : 'Ask Business Trick — Decode Any Corporate Term, Metric, or Job Description Phrase'}
            </h2>
          </div>

          {/* Tone Selector */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#071426] p-1 rounded-xl">
            {(
              [
                { id: 'egyptian' as ReplyTone, label: 'العامية المصرية' },
                { id: 'msa' as ReplyTone, label: 'العربية الفصحى' },
                { id: 'english' as ReplyTone, label: 'English' },
              ]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDecoderTone(t.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  decoderTone === t.id
                    ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAskDecoder} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'اكتب أي مصطلح أو جملة شفتها في اجتماع أو إعلان وظيفة (مثلاً: EBITDA, Go-To-Market, Cross-Functional, Working Capital, Unit Economics)...'
                : 'Type any corporate term, KPI, or job description phrase to decode...'
            }
            className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isAr ? 'ترجم واشرح عملياً' : 'Decode Practically'}</span>
          </button>
        </form>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {decoded && (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#071426] border border-[#C59B27]/50 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">{decoded.category}</div>
                <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
                  {decoded.term} — <span className="font-semibold text-slate-600 dark:text-slate-300">{decoded.arabicTitle}</span>
                </h3>
              </div>
              <button
                onClick={handleSaveToGlossary}
                disabled={savedFlag}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1D38] text-slate-700 dark:text-slate-200 disabled:opacity-60 whitespace-nowrap"
              >
                {savedFlag ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{savedFlag ? (isAr ? 'تم الحفظ في القاموس' : 'Saved') : isAr ? 'حفظ في القاموس' : 'Save to Glossary'}</span>
              </button>
            </div>

            <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">{decoded.simpleExplanation}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3 rounded-lg bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                  {isAr ? 'مثال حي من أرض الواقع:' : 'Field Example:'}
                </div>
                <div className="text-slate-700 dark:text-slate-200">{decoded.fieldExample}</div>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-bold text-[#0B1D38] dark:text-white mb-1">
                  {isAr ? 'كيف تستخدمه في شغلك غداً؟' : 'How to Apply It Tomorrow:'}
                </div>
                <div className="text-slate-700 dark:text-slate-200">{decoded.howToUseInWork}</div>
              </div>
            </div>

            {decoded.formulaOrRule && (
              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                <strong>{isAr ? 'المعادلة / القاعدة:' : 'Formula / Rule:'}</strong> {decoded.formulaOrRule}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Searchable Glossary Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#0B1D38] text-white border-[#0B1D38] dark:bg-[#D4AF37] dark:text-[#071426] dark:border-[#D4AF37]'
                    : 'bg-white dark:bg-[#0B1D38] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                }`}
              >
                {cat === 'All' ? (isAr ? `الكل (${glossary.length})` : `All (${glossary.length})`) : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? 'ابحث في المصطلحات...' : 'Search glossary...'}
              className="w-full ps-9 pe-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1D38]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTerms.map((item) => (
            <article
              key={item.id}
              className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-[#9E7616] dark:text-[#E5C76B]">{item.category}</div>
                <h4 className="text-base font-extrabold text-[#0B1D38] dark:text-white leading-snug">
                  {item.term}
                </h4>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.arabicTitle}</div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {item.simpleExplanation}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                <div className="text-slate-600 dark:text-slate-300">
                  <strong className="text-[#0B1D38] dark:text-white">{isAr ? 'في الميدان:' : 'In Practice:'}</strong>{' '}
                  {item.fieldExample}
                </div>
                {item.formula && (
                  <div className="font-mono text-[11px] text-[#9E7616] dark:text-[#E5C76B] bg-slate-50 dark:bg-[#071426] p-2 rounded-lg">
                    {item.formula}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
