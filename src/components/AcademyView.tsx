import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Headphones,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';
import { ExportActionBar } from './ExportActionBar';

export const AcademyView: React.FC = () => {
  const {
    language,
    guides,
    selectedAcademyGuideId,
    updateGuideAudio,
    businessContext,
    dnaPrompt,
  } = useApp();
  const isAr = language === 'ar';

  const [activeTab, setActiveTab] = useState<'guides' | 'tutor'>('guides');
  const [activeGuideId, setActiveGuideId] = useState<string>(
    selectedAcademyGuideId || guides[0]?.id || ''
  );
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  // Audio player state
  const [ttsLoading, setTtsLoading] = useState(false);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [audioError, setAudioError] = useState<string | null>(null);

  // Interactive Business Learning Corner ("تعلّم البيزنس عملياً")
  const [tutorInput, setTutorInput] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorMessages, setTutorMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: isAr
        ? 'أهلاً بيك في ركن "تعلّم البيزنس عملياً" بأكاديمية Business Trick! اكتب لي عايز تتعلم إيه بالظبط (مثلاً: إزاي أعمل Budget لمطعم أو شركة توزيع؟ إزاي أطبّق SWOT/TOWS/SPACE على فرعي؟ أو إزاي أدير السيولة والمخزون؟) وهنمشي مع بعض خطوة بخطوة بالأرقام والأسئلة.'
        : 'Welcome to the Interactive Business Learning Corner! Tell me what business skill or management framework you want to master practically for your sector, and we will work through it step-by-step with real numbers.',
    },
  ]);

  useEffect(() => {
    if (selectedAcademyGuideId && guides.some((g) => g.id === selectedAcademyGuideId)) {
      setActiveGuideId(selectedAcademyGuideId);
      setActiveChapterIdx(0);
    }
  }, [selectedAcademyGuideId, guides]);

  const currentGuide = guides.find((g) => g.id === activeGuideId) || guides[0];
  const currentChapter = currentGuide?.chapters[activeChapterIdx] || currentGuide?.chapters[0];

  const handleGenerateVoiceover = async () => {
    if (!currentChapter) return;
    setTtsLoading(true);
    setAudioError(null);
    try {
      const dataUrl = await aiOrchestrator.synthesizeVoiceover(currentChapter.voiceScriptEgyptian);
      setAudioUrls((prev) => ({ ...prev, [currentChapter.id]: dataUrl }));
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'Audio generation failed');
    } finally {
      setTtsLoading(false);
    }
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentGuide) return;
    const objectUrl = URL.createObjectURL(file);
    updateGuideAudio(currentGuide.id, objectUrl);
    e.target.value = '';
  };

  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = tutorInput.trim();
    if (!msg) return;
    setTutorLoading(true);
    const updatedHistory = [...tutorMessages, { role: 'user' as const, text: msg }];
    setTutorMessages(updatedHistory);
    setTutorInput('');
    try {
      const reply = await aiOrchestrator.askTutor({
        message: msg,
        history: tutorMessages,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      });
      setTutorMessages([...updatedHistory, { role: 'assistant', text: reply }]);
    } catch (err) {
      setTutorMessages([
        ...updatedHistory,
        { role: 'assistant', text: err instanceof Error ? err.message : 'Error generating response.' },
      ]);
    } finally {
      setTutorLoading(false);
    }
  };

  const activeAudioSource =
    (currentChapter && audioUrls[currentChapter.id]) || currentGuide?.customAudioUrl || null;

  return (
    <div className="space-y-6">
      {/* Academy Header & Tab Switcher */}
      <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
            <GraduationCap className="w-4 h-4" />
            <span>{isAr ? 'أكاديمية Business Trick والتعلم العملي' : 'Business Trick Academy & Practical Learning'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1D38] dark:text-white">
            {isAr
              ? 'الأدلة التفاعلية + الشرح الصوتي بالعامية المصرية + ركن تعلّم البيزنس عملياً'
              : 'Interactive Guides · Egyptian Arabic Audio Mentor · Practical Learning Corner'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#071426] p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('guides')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'guides'
                ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? `مكتبة الأدلة (${guides.length})` : `Guides Library (${guides.length})`}</span>
          </button>
          <button
            onClick={() => setActiveTab('tutor')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'tutor'
                ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{isAr ? 'تعلّم البيزنس عملياً (تفاعلي)' : 'Interactive Business Tutor'}</span>
          </button>
        </div>
      </section>

      {/* TAB 1: STRUCTURED GUIDES + AUDIO PLAYER */}
      {activeTab === 'guides' && currentGuide && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Guide List & Chapters Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {isAr ? 'الأدلة التفاعلية المعتمدة:' : 'Published Methodology Guides:'}
              </div>
              {guides.map((g) => {
                const selected = g.id === currentGuide.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      setActiveGuideId(g.id);
                      setActiveChapterIdx(0);
                    }}
                    className={`w-full text-start p-3.5 rounded-xl border transition-colors ${
                      selected
                        ? 'border-[#0B1D38] dark:border-[#D4AF37] bg-[#0B1D38]/5 dark:bg-[#D4AF37]/10'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#0B1D38] dark:text-white">{g.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {g.slideCountLabel} · {g.durationMinutes} {isAr ? 'دقيقة' : 'min'}
                    </div>
                    <div className="text-[11px] text-[#9E7616] dark:text-[#E5C76B] mt-1 font-medium">
                      {g.linkedTools.join(' · ')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Chapters Selector */}
            <div className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                {isAr ? 'فصول الدليل:' : 'Guide Chapters:'}
              </div>
              {currentGuide.chapters.map((ch, idx) => (
                <button
                  key={ch.id}
                  onClick={() => setActiveChapterIdx(idx)}
                  className={`w-full text-start px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-colors flex items-start gap-2.5 ${
                    activeChapterIdx === idx
                      ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono opacity-75">{ch.number}</span>
                  <span>{ch.title}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Active Guide & Chapter Reader */}
          <div className="lg:col-span-8 space-y-5">
            <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">
                  {currentGuide.slideCountLabel} · {currentGuide.linkedTools.join(' · ')}
                </div>
                <h3 className="text-xl font-extrabold text-[#0B1D38] dark:text-white mt-1">
                  {currentGuide.title}
                </h3>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {currentGuide.overview}
                </p>
              </div>

              {/* Built-In Audio Studio (Egyptian Arabic TTS + Custom Audio Upload) */}
              {currentChapter && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Headphones className="w-4 h-4 text-[#9E7616] dark:text-[#E5C76B]" />
                      <span className="text-xs sm:text-sm font-bold text-[#0B1D38] dark:text-white">
                        {isAr
                          ? `الخلاصة الصوتية للفصل ${currentChapter.number} (العامية المصرية المحترفة)`
                          : `Chapter ${currentChapter.number} Executive Voiceover (Egyptian Arabic)`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleGenerateVoiceover}
                        disabled={ttsLoading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap"
                      >
                        {ttsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>
                          {ttsLoading
                            ? isAr ? 'جاري توليد الصوت...' : 'Synthesizing...'
                            : isAr ? 'استمع بالشرح الصوتي (AI)' : 'Listen (AI Voice)'}
                        </span>
                      </button>

                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1D38] text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isAr ? 'ارفع تسجيلك الصوتي' : 'Upload Custom Audio'}</span>
                        <input type="file" accept="audio/*" onChange={handleCustomAudioUpload} className="hidden" />
                      </label>
                    </div>
                  </div>

                  {audioError && <div className="text-xs text-rose-600 dark:text-rose-400">{audioError}</div>}

                  {activeAudioSource && (
                    <audio controls src={activeAudioSource} className="w-full h-10" />
                  )}

                  <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                    "{currentChapter.voiceScriptEgyptian}"
                  </p>
                </div>
              )}

              {/* Active Chapter Content */}
              {currentChapter && (
                <div className="pt-2 space-y-4">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B]">
                      {isAr ? `الفصل ${currentChapter.number}` : `Chapter ${currentChapter.number}`}
                    </div>
                    <h4 className="text-lg font-extrabold text-[#0B1D38] dark:text-white mt-0.5">
                      {currentChapter.title}
                    </h4>
                    <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {currentChapter.keyPrinciple}
                    </p>
                  </div>

                  <ul className="list-disc ps-5 space-y-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {currentChapter.summaryPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>

                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
                    <div className="text-xs font-bold text-[#9E7616] dark:text-[#E5C76B] mb-1">
                      {isAr ? 'مثال عملي من أرض الواقع:' : 'Field Case Example:'}
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                      {currentChapter.practicalExample}
                    </p>
                  </div>
                </div>
              )}

              {/* Golden Rules of the Guide */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h5 className="text-sm font-bold text-[#0B1D38] dark:text-white mb-2.5">
                  {isAr ? 'القواعد الذهبية الحاكمة في هذا الدليل:' : 'Governing Golden Rules:'}
                </h5>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc ps-5">
                  {currentGuide.goldenRules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE BUSINESS LEARNING CORNER */}
      {activeTab === 'tutor' && (
        <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#0B1D38] dark:text-white">
                {isAr ? 'ركن "تعلّم البيزنس عملياً"' : 'Interactive Business Learning Corner'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'اختر أي موضوع أو مشروع واسأل وتناقش مع معلم Business Trick خطوة بخطوة بالأرقام.'
                  : 'Ask any business question and learn interactively with real-world formulas tailored to your context.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                isAr ? 'علمني إزاي أعمل Budget لمشروعي من الصفر' : 'Teach me how to build a corporate budget',
                isAr ? 'إزاي أطبق SWOT و TOWS و SPACE على فرعي؟' : 'How to apply SWOT, TOWS & SPACE to my branch?',
                isAr ? 'إزاي أحسب نقطة التعادل وأمنع فخ السيولة؟' : 'How to calculate break-even & avoid cash trap?',
              ].map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => setTutorInput(prompt)}
                  className="px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#C59B27]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="h-96 overflow-y-auto space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-[#071426] border border-slate-200 dark:border-slate-800">
            {tutorMessages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                      : 'bg-white dark:bg-[#0B1D38] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {tutorLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isAr ? 'المعلم يجهزلك الشرح العملي...' : 'Preparing practical lesson...'}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleTutorSubmit} className="flex gap-2">
            <input
              type="text"
              value={tutorInput}
              onChange={(e) => setTutorInput(e.target.value)}
              placeholder={
                isAr ? 'اكتب سؤالك أو إجابتك للمعلم التفاعلي...' : 'Type your question or answer to the tutor...'
              }
              className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={tutorLoading || !tutorInput.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-[#0B1D38] text-white hover:bg-[#132A4E] dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isAr ? 'إرسال' : 'Send'}</span>
            </button>
          </form>

          {tutorMessages.length > 2 && (
            <ExportActionBar
              showWorkforceBridge={false}
              payload={{
                title: isAr ? 'ملخص جلسة التعلم العملي — Business Trick' : 'Business Trick Learning Notes',
                context: businessContext,
                executiveSummary: tutorMessages[tutorMessages.length - 1].text.slice(0, 300),
                sections: [
                  {
                    heading: isAr ? 'سجل الجلسة التعليمية' : 'Learning Session Transcript',
                    summary: isAr ? 'ملاحظات وتطبيقات عملية من ركن تعلّم البيزنس عملياً' : 'Practical business lesson notes',
                    bullets: tutorMessages.map((m) => `${m.role === 'user' ? 'المتعلم' : 'Business Trick'}: ${m.text}`),
                  },
                ],
              }}
            />
          )}
        </section>
      )}
    </div>
  );
};
