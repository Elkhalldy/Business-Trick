import React, { useState } from 'react';
import { Loader2, Send, Sparkles, X } from 'lucide-react';
import { getToneInstruction } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { aiOrchestrator } from '../services/aiOrchestrator';

export const ConsultantDrawer: React.FC = () => {
  const { language, drawerOpen, setDrawerOpen, businessContext, dnaPrompt } = useApp();
  const isAr = language === 'ar';

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: isAr
        ? 'أهلاً بيك! أنا المستشار الفوري لـ Business Trick. اسألني أي سؤال سريع في الأرقام، التفاوض، التوظيف، أو أي قرار إداري وأنت شغال على أي صفحة.'
        : 'Welcome! I am your quick Business Trick Advisor. Ask any fast management, finance, or operational question while working anywhere in the app.',
    },
  ]);

  if (!drawerOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const txt = input.trim();
    if (!txt) return;
    setLoading(true);
    const nextHistory = [...messages, { role: 'user' as const, text: txt }];
    setMessages(nextHistory);
    setInput('');
    try {
      const reply = await aiOrchestrator.askTutor({
        message: txt,
        history: messages,
        context: businessContext,
        dnaPrompt,
        toneInstruction: getToneInstruction(businessContext.replyTone),
      });
      setMessages([...nextHistory, { role: 'assistant', text: reply }]);
    } catch (err) {
      setMessages([
        ...nextHistory,
        { role: 'assistant', text: err instanceof Error ? err.message : 'Unable to respond right now.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 no-print">
      <div className="w-full max-w-md bg-white dark:bg-[#0B1D38] h-full shadow-2xl border-s border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#9E7616] dark:text-[#E5C76B]" />
            <div>
              <div className="text-sm font-extrabold text-[#0B1D38] dark:text-white">
                {isAr ? 'المستشار الفوري · Business Trick' : 'Quick AI Consultant'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {businessContext.country} · {businessContext.salesModel}
              </div>
            </div>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-[#071426]">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] p-3 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                    : 'bg-white dark:bg-[#0B1D38] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{isAr ? 'جاري التحليل...' : 'Thinking...'}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isAr ? 'اكتب سؤالك السريع هنا...' : 'Ask a quick question...'}
            className="flex-1 px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#071426]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-3.5 py-2 rounded-xl bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426] disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
