import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileUp,
  Globe,
  Link2,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { CONTEXT_PROFILES } from '../config/businessTrickDNA';
import { useApp } from '../context/AppContext';
import { ReplyTone, SalesModel, UploadedClientFile } from '../types/aiAgents';

const SALES_MODELS: SalesModel[] = ['B2B', 'B2C', 'B2G', 'B2R', 'Hybrid'];

export const ContextProfilerBar: React.FC = () => {
  const { language, businessContext, updateBusinessContext } = useApp();
  const [expanded, setExpanded] = useState(false);
  const isAr = language === 'ar';

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;

    const processed: UploadedClientFile[] = [];
    for (const file of selected.slice(0, 4)) {
      const id = `f_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const isBinarySupported =
        file.type.startsWith('image/') || file.type === 'application/pdf';

      if (isBinarySupported) {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const res = String(reader.result || '');
            resolve(res.split(',')[1] || '');
          };
          reader.readAsDataURL(file);
        });
        processed.push({ id, name: file.name, mimeType: file.type, size: file.size, base64 });
      } else {
        const textPreview = await file.text().catch(() => '');
        processed.push({
          id,
          name: file.name,
          mimeType: file.type || 'text/plain',
          size: file.size,
          textPreview: textPreview.slice(0, 12000),
        });
      }
    }

    updateBusinessContext({
      files: [...businessContext.files, ...processed].slice(0, 4),
    });
    e.target.value = '';
  };

  const removeFile = (id: string) => {
    updateBusinessContext({
      files: businessContext.files.filter((f) => f.id !== id),
    });
  };

  return (
    <section className="bg-white dark:bg-[#0B1D38] border border-slate-200 dark:border-slate-800 rounded-xl p-4 mb-6">
      {/* Row 1: Step 0 Profile Selector */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal className="w-4 h-4 text-[#9E7616] dark:text-[#E5C76B]" />
          <span className="text-xs font-bold text-[#0B1D38] dark:text-white whitespace-nowrap">
            {isAr ? 'الخطوة 0 · تحديد مستوى وسياق العمل:' : 'Step 0 · Dynamic Context Profile:'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 flex-1">
          {CONTEXT_PROFILES.map((prof) => {
            const selected = businessContext.profile === prof.id;
            return (
              <button
                key={prof.id}
                onClick={() =>
                  updateBusinessContext({
                    profile: prof.id,
                    entitySize: prof.defaultEntitySize,
                  })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? 'bg-[#0B1D38] text-white dark:bg-[#D4AF37] dark:text-[#071426]'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isAr ? prof.labelAr : prof.labelEn}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0B1D38] dark:text-[#E5C76B] border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 self-start xl:self-auto"
        >
          <span>
            {isAr
              ? `متغيرات السوق والملفات (${businessContext.files.length})`
              : `Market Context & Files (${businessContext.files.length})`}
          </span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Compact Context Summary Strip when collapsed */}
      {!expanded && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            <strong className="text-slate-700 dark:text-slate-300">{isAr ? 'الدولة:' : 'Market:'}</strong>{' '}
            {businessContext.country}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-slate-700 dark:text-slate-300">{isAr ? 'القطاع:' : 'Sector:'}</strong>{' '}
            {businessContext.sector}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-slate-700 dark:text-slate-300">{isAr ? 'البيع:' : 'Model:'}</strong>{' '}
            {businessContext.salesModel}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-slate-700 dark:text-slate-300">{isAr ? 'البحث الحي:' : 'Live Web:'}</strong>{' '}
            {businessContext.useLiveSearch ? (isAr ? 'مفعّل' : 'Active') : isAr ? 'متوقف' : 'Off'}
          </span>
        </div>
      )}

      {/* Expanded 5 Governing Variables + File Upload + Competitor URLs */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {isAr ? '1. الدولة والسوق المستهدف' : '1. Country & Target Market'}
            </label>
            <input
              type="text"
              value={businessContext.country}
              onChange={(e) => updateBusinessContext({ country: e.target.value })}
              placeholder={isAr ? 'مثال: السعودية، مصر، الإمارات' : 'e.g., Saudi Arabia, Egypt, UAE'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {isAr ? '2. القطاع / الصناعة' : '2. Sector / Industry'}
            </label>
            <input
              type="text"
              value={businessContext.sector}
              onChange={(e) => updateBusinessContext({ sector: e.target.value })}
              placeholder={isAr ? 'مثال: مواد بناء، مطاعم، عيادات، برمجيات' : 'e.g., Retail, Clinics, SaaS'}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {isAr ? '3. نموذج البيع (Sales Model)' : '3. Business / Sales Model'}
            </label>
            <div className="flex gap-1">
              {SALES_MODELS.map((m) => (
                <button
                  key={m}
                  onClick={() => updateBusinessContext({ salesModel: m })}
                  className={`flex-1 py-2 text-[11px] font-semibold rounded-lg border transition-colors ${
                    businessContext.salesModel === m
                      ? 'bg-[#0B1D38] text-white border-[#0B1D38] dark:bg-[#D4AF37] dark:text-[#071426] dark:border-[#D4AF37]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {isAr ? '4. حجم الكيان / المرحلة' : '4. Entity Size / Stage'}
            </label>
            <input
              type="text"
              value={businessContext.entitySize}
              onChange={(e) => updateBusinessContext({ entitySize: e.target.value })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" />
              <span>{isAr ? '5. روابط أو معلومات منافسين (اختياري)' : '5. Competitor URLs or Notes (Optional)'}</span>
            </label>
            <input
              type="text"
              value={businessContext.competitorUrls}
              onChange={(e) => updateBusinessContext({ competitorUrls: e.target.value })}
              placeholder="https://competitor.com — أو أسماء المنافسين الرئيسيين في السوق"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none focus:border-[#0B1D38] dark:focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {isAr ? 'أسلوب ولغة الرد الاستشاري' : 'Consulting Reply Tone'}
            </label>
            <select
              value={businessContext.replyTone}
              onChange={(e) => updateBusinessContext({ replyTone: e.target.value as ReplyTone })}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071426] text-slate-900 dark:text-white focus:outline-none"
            >
              <option value="egyptian">العامية المصرية المهنية (أسلوب أحمد الخالدي)</option>
              <option value="msa">العربية الفصحى التنفيذية</option>
              <option value="english">Executive English</option>
            </select>
          </div>

          <div className="flex flex-col justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={businessContext.useLiveSearch}
                onChange={(e) => updateBusinessContext({ useLiveSearch: e.target.checked })}
                className="rounded border-slate-300 text-[#0B1D38] focus:ring-[#0B1D38]"
              />
              <Globe className="w-3.5 h-3.5 text-[#9E7616] dark:text-[#E5C76B]" />
              <span>{isAr ? 'بحث Google الحي للسوق والمنافسين' : 'Live Google Market Grounding'}</span>
            </label>

            <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
              <FileUp className="w-3.5 h-3.5 text-[#9E7616] dark:text-[#E5C76B]" />
              <span>{isAr ? 'رفع ملفات (PDF / CSV / صور)' : 'Upload Client Files'}</span>
              <input
                type="file"
                multiple
                accept=".pdf,.csv,.txt,.json,.md,.docx,.xlsx,image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {businessContext.files.length > 0 && (
            <div className="col-span-full flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {isAr ? 'الملفات المرفقة للتحليل:' : 'Attached files:'}
              </span>
              {businessContext.files.map((f) => (
                <div
                  key={f.id}
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <span className="truncate max-w-[180px]">{f.name}</span>
                  <button
                    onClick={() => removeFile(f.id)}
                    className="text-slate-400 hover:text-red-600"
                    aria-label="Remove file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
