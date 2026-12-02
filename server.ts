import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '25mb' }));

const TEXT_MODEL = 'gemini-4-hydrogen';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function safeParseJson<T>(raw: string | undefined): T {
  if (!raw) throw new Error('Empty response from AI model.');
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    const firstBracket = candidate.indexOf('[');
    const lastBracket = candidate.lastIndexOf(']');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
    }
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      return JSON.parse(candidate.slice(firstBracket, lastBracket + 1)) as T;
    }
    throw new Error('Failed to parse structured JSON response from AI.');
  }
}

function buildFileParts(files?: Array<{ name: string; mimeType: string; base64?: string; textPreview?: string }>) {
  const parts: Array<Record<string, unknown>> = [];
  if (!Array.isArray(files)) return parts;

  for (const file of files.slice(0, 4)) {
    const supportedInline =
      file.mimeType?.startsWith('image/') ||
      file.mimeType === 'application/pdf';
    if (supportedInline && file.base64) {
      parts.push({
        inlineData: {
          mimeType: file.mimeType,
          data: file.base64,
        },
      });
    } else if (file.textPreview) {
      parts.push({
        text: `\n--- محتوى ملف مرفق من العميل (${file.name}) ---\n${file.textPreview.slice(0, 12000)}\n`,
      });
    }
  }
  return parts;
}

function extractGroundingSources(response: unknown): Array<{ title: string; uri: string }> {
  const res = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{ web?: { title?: string; uri?: string } }>;
      };
    }>;
  };
  const chunks = res?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seen = new Set<string>();
  const sources: Array<{ title: string; uri: string }> = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      sources.push({
        title: chunk.web?.title || uri,
        uri,
      });
    }
  }
  return sources;
}

function formatContextBlock(context: Record<string, unknown> | undefined) {
  if (!context) return '';
  return `
سياق العميل (5 متغيرات حاكمة):
- مستوى/نوع المستخدم (Profile): ${context.profile || 'sme_corporate'}
- الدولة والسوق المستهدف: ${context.country || 'مصر / السعودية'}
- القطاع/الصناعة: ${context.sector || 'عام'}
- نموذج البيع: ${context.salesModel || 'B2B'}
- حجم الكيان والمرحلة: ${context.entitySize || 'شركة قائمة'}
- الهدف أو المشكلة الرئيسية: ${context.objective || ''}
- روابط أو معلومات منافسين: ${context.competitorUrls || 'لا يوجد'}
`;
}

// ==========================================
// 1. OPEN-FRAMEWORK SMART DECISION ENGINE
// ==========================================
app.post('/api/ai/consult', async (req, res) => {
  try {
    const { problem, context, dnaPrompt, toneInstruction, academyTools, history } = req.body;
    const ai = getAI();

    const useSearch = Boolean(context?.useLiveSearch);
    const hasUrls = Boolean(context?.competitorUrls && String(context.competitorUrls).includes('http'));
    const tools: Array<Record<string, unknown>> = [];
    if (useSearch) tools.push({ googleSearch: {} });
    if (hasUrls) tools.push({ urlContext: {} });

    const systemInstruction = `${dnaPrompt}

${toneInstruction}

الأدوات التي لها شرح جاهز في أكاديمية Business Trick حالياً: ${JSON.stringify(academyTools || ['SWOT', 'TOWS', 'SPACE Matrix', 'Budget', 'KPIs'])}.
مهم جداً: لا تحصر نفسك في هذه الأدوات فقط! رشّح واستخدم أي أداة إدارية أو مالية أو تسويقية أو تشغيلية عالمية مناسبة لحالة العميل (مثل McKinsey 7S, Porter's 5 Forces, PESTEL, Ansoff, Value Chain, OKRs, PMBOK/PPM, BPMN, GTM, Maslow, Sales Capacity, Break-even, Cash Flow Trap, Google Ads Architecture, Blue Ocean ERRC وغيرها) ورتّبها في تسلسل منطقي للتنفيذ.

يجب أن تُرجع النتيجة بصيغة JSON صالحة تماماً بدون أي نص خارج الـ JSON تطابق الهيكل التالي:
{
  "title": "عنوان تنفيذي واضح للتشخيص والخطة",
  "executiveVerdict": "حكم استشاري حاسم ومباشر في 2-3 جمل بأسلوب أحمد الخالدي بالأرقام والواقع بدون حشو",
  "diagnosticQuestions": ["سؤال تشخيصي عميق 1 يختبر افتراضات العميل", "سؤال 2", "سؤال 3", "سؤال 4"],
  "recommendedFrameworks": [
    {
      "name": "اسم الأداة",
      "category": "Strategy | Finance | Sales | Marketing | Operations | HR",
      "why": "لماذا نحتاج هذه الأداة تحديداً لهذه الحالة",
      "sequenceOrder": 1,
      "hasAcademyGuide": true
    }
  ],
  "sections": [
    {
      "heading": "عنوان القسم التحليلي أو الأداة المطبقة",
      "summary": "شرح عملي مباشر ومربوط ببلد وقطاع العميل",
      "bullets": ["نقطة تنفيذية 1 بالأرقام", "نقطة 2", "نقطة 3"],
      "metrics": [{"label": "اسم المؤشر", "value": "القيمة أو المعادلة"}]
    }
  ],
  "actionPlan90Days": [
    {
      "phase": "الشهر الأول (1-30)",
      "initiative": "المبادرة التنفيذية المحددة",
      "owner": "المسؤول المباشر",
      "kpi": "مؤشر القياس",
      "target": "المستهدف الرقمي",
      "cadence": "أسبوعياً / شهرياً"
    }
  ],
  "kpis": [
    {
      "department": "الإدارة أو المسار",
      "metric": "اسم المؤشر",
      "currentOrBaseline": "الوضع الحالي أو المرجعي",
      "target": "المستهدف الرقمي",
      "cadence": "دورية المتابعة"
    }
  ],
  "financialHighlights": [
    {
      "item": "بند مالي رئيسي (مثل نقطة التعادل أو هامش الربح أو فجوة السيولة)",
      "formulaDescription": "شرح المعادلة ببساطة",
      "estimatedValue": 100000,
      "unit": "SAR أو EGP أو %"
    }
  ],
  "externalResources": [
    {
      "type": "book | article | video",
      "title": "اسم الكتاب أو المقال أو الفيديو",
      "authorOrChannel": "المؤلف أو القناة",
      "why": "ماذا سيتعلم منه تحديداً لحالته"
    }
  ]
}`;

    const historyText = Array.isArray(history) && history.length > 0
      ? `\nسجل النقاش السابق مع العميل:\n${history.map((m: { role: string; text: string }) => `${m.role}: ${m.text}`).join('\n')}\n`
      : '';

    const userPrompt = `${formatContextBlock(context)}
${historyText}
مشكلة / طلب العميل الحالي:
${problem}

حلل المشكلة بعمق، اربطها بواقع السوق والبلد والقطاع ونموذج البيع (${context?.salesModel || 'B2B'})، رشح التسلسل الصحيح للأدوات، طبّق التحليل فوراً بخطوات عملية، واخرج بخطة 90 يوم ومؤشرات قياس وأرقام تقديرية واضحة. أرجع JSON فقط.`;

    const parts: Array<Record<string, unknown>> = [
      ...buildFileParts(context?.files),
      { text: userPrompt },
    ];

    const config: Record<string, unknown> = {
      systemInstruction,
    };
    if (tools.length > 0) {
      config.tools = tools;
    } else {
      config.responseMimeType = 'application/json';
    }

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: [{ role: 'user', parts: parts as never }],
      config: config as never,
    });

    const parsed = safeParseJson<Record<string, unknown>>(response.text);
    const sources = extractGroundingSources(response);

    res.json({
      result: {
        id: `consult_${Date.now()}`,
        timestamp: new Date().toISOString(),
        ...parsed,
        sources,
        rawContext: context,
      },
    });
  } catch (err: unknown) {
    console.error('Consult API error:', err);
    const message = err instanceof Error ? err.message : 'AI consultation failed.';
    res.status(500).json({ error: message });
  }
});

// ==========================================
// 2. STARTUP, FEASIBILITY & GROWTH STUDIO
// ==========================================
app.post('/api/ai/project-builder', async (req, res) => {
  try {
    const { ideaDescription, capital, currency, targetMonths, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const useSearch = Boolean(context?.useLiveSearch);
    const tools: Array<Record<string, unknown>> = [];
    if (useSearch) tools.push({ googleSearch: {} });
    if (context?.competitorUrls && String(context.competitorUrls).includes('http')) {
      tools.push({ urlContext: {} });
    }

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

أنت تبني الآن ملف مشروع متكامل (Feasibility Study + Market Research + Business Plan + 90-Day Action Plan + Marketing Strategy & Google Ads Architecture + Sales Plan لـ ${context?.salesModel || 'B2B'}).
احسب الأرقام بواقعية (مع تطبيق فلتر الواقعية 70%-80%، ونقطة التعادل Break-even، وCAC vs LTV، وفترة الاسترداد Payback).

أرجع JSON صالح فقط بالهيكل التالي:
{
  "title": "اسم المشروع وخلاصة الدراسة",
  "executiveVerdict": "هل الفكرة مجدية اقتصادياً؟ وما الشرط الحاسم للنجاح؟",
  "feasibilityMetrics": {
    "initialCapital": 500000,
    "monthlyFixedCosts": 45000,
    "estimatedGrossMarginPct": 35,
    "monthlyBreakEvenRevenue": 128571,
    "projectedYear1Revenue": 2100000,
    "projectedYear1NetProfit": 315000,
    "estimatedRoiPct": 63,
    "paybackMonths": 16,
    "currency": "SAR"
  },
  "marketResearch": {
    "tamSamSom": "تقدير حجم السوق الكلي والمتاح والحصة المستهدفة",
    "targetSegments": ["شريحة 1 مع قدرتها الشرائية", "شريحة 2"],
    "competitors": [
      {"name": "اسم المنافس أو الفئة", "strength": "نقطة قوته", "weakness": "ثغرته التي نقتنصها", "pricingPosition": "متوسط/مرتفع/اقتصادي"}
    ],
    "marketTrends": ["اتجاه سوقي 1", "اتجاه 2"]
  },
  "businessPlanSections": [
    {"heading": "نموذج العمل وعرض القيمة", "summary": "ملخص عملي", "bullets": ["نقطة 1", "نقطة 2"]},
    {"heading": "خطة التشغيل وسلاسل الإمداد", "summary": "ملخص عملي", "bullets": ["نقطة 1", "نقطة 2"]},
    {"heading": "الهيكل الإداري والمخاطر والتحوط", "summary": "ملخص عملي", "bullets": ["نقطة 1", "نقطة 2"]}
  ],
  "marketingStrategy": {
    "positioning": "التموضع التنافسي والـ Hook التسويقي",
    "channels": ["قناة 1 مع دورها", "قناة 2", "قناة 3"],
    "estimatedCac": 350,
    "estimatedLtv": 1800,
    "googleAdsPlan": [
      {
        "campaign": "اسم الحملة (Search / Performance Max / Remarketing)",
        "adGroup": "المجموعة الإعلانية",
        "keywords": "أهم الكلمات المفتاحية المستهدفة",
        "monthlyBudget": 10000,
        "estCpc": 4.5,
        "estConversionRatePct": 3.5,
        "avgOrderValue": 1200
      }
    ]
  },
  "salesStrategy": {
    "salesModel": "B2B | B2C | B2G | B2R",
    "channels": ["قناة بيع 1", "قناة بيع 2"],
    "forecastingMethod": "منهجية التوقع وفلتر الواقعية 75%",
    "teamCapacityPlan": "عدد المناديب / الزيارات / نسبة التحويل / خط السير",
    "quarterlyTargets": [
      {"quarter": "Q1", "revenueTarget": 350000, "focus": "التأسيس واقتناص أول 30 عميل"},
      {"quarter": "Q2", "revenueTarget": 500000, "focus": "توسيع القنوات"},
      {"quarter": "Q3", "revenueTarget": 600000, "focus": "عقود سنوية"},
      {"quarter": "Q4", "revenueTarget": 650000, "focus": "تعظيم التكرار والهامش"}
    ]
  },
  "actionPlan90Days": [
    {"phase": "الشهر الأول (1-30)", "initiative": "المبادرة", "owner": "المسؤول", "kpi": "المؤشر", "target": "المستهدف", "cadence": "أسبوعياً"}
  ],
  "kpis": [
    {"department": "المبيعات", "metric": "المؤشر", "currentOrBaseline": "0", "target": "المستهدف", "cadence": "شهرياً"}
  ],
  "externalResources": [
    {"type": "book", "title": "عنوان", "authorOrChannel": "مؤلف", "why": "السبب"}
  ]
}`;

    const prompt = `${formatContextBlock(context)}
فكرة المشروع أو هدف التوسع: ${ideaDescription}
رأس المال المتاح: ${capital || 'غير محدد'} ${currency || 'SAR'}
الإطار الزمني المستهدف للخطة: ${targetMonths || 12} شهر

اصنع دراسة جدوى، بحث سوق ومنافسين، خطة عمل، استراتيجية تسويق وخطة Google Ads رقمية قابلة للتنفيذ، وخطة مبيعات مفصلة متوافقة مع نموذج البيع (${context?.salesModel || 'B2B'}). أرجع JSON فقط.`;

    const config: Record<string, unknown> = { systemInstruction };
    if (tools.length > 0) config.tools = tools;
    else config.responseMimeType = 'application/json';

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: [{ role: 'user', parts: [...buildFileParts(context?.files), { text: prompt }] as never }],
      config: config as never,
    });

    const parsed = safeParseJson<Record<string, unknown>>(response.text);
    const sources = extractGroundingSources(response);

    res.json({ result: { id: `proj_${Date.now()}`, timestamp: new Date().toISOString(), ...parsed, sources } });
  } catch (err: unknown) {
    console.error('Project Builder error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Project builder failed.' });
  }
});

// ==========================================
// 3. TURNAROUND & RESTRUCTURING CLINIC
// ==========================================
app.post('/api/ai/restructure', async (req, res) => {
  try {
    const { symptoms, financialsSummary, orgIssues, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

أنت الآن داخل "غرفة إعادة الهيكلة والإنقاذ" (Turnaround & Restructuring Clinic).
مهمتك: تشخيص النزيف المالي (Cash Flow Trap & P&L Audit)، اكتشاف اختناقات العمليات (BPMN & Value Chain)، فحص الهيكل التنظيمي (McKinsey 7S)، ووضع خطة إنقاذ حاسمة خلال 30/60/90 يوم بضوابط صارمة لوقف الخسائر.

أرجع JSON صالح فقط بالهيكل التالي:
{
  "title": "تقرير الإنقاذ وإعادة الهيكلة",
  "severityLevel": "حرج — تدخل فوري | مرتفع — يتطلب ضبط خلال 30 يوم | متوسط — تحسين هيكلي",
  "executiveVerdict": "التشخيص الصريح بلا تجميل: أين النزيف بالضبط وما أول قرار غداً صباحاً؟",
  "cashFlowAndPnlAudit": {
    "bleedingPoints": ["نقطة نزيف 1", "نقطة 2", "نقطة 3"],
    "cashTrapAnalysis": "تحليل فجوة التحصيل (DSO) مقابل الموردين (DPO) والمخزون الراكد",
    "immediateStopOrders": ["قرار وقف صرف فوري 1", "قرار 2", "قرار 3"]
  },
  "operationalBottlenecks": [
    {"processArea": "المسار التشغيلي (BPMN / Value Chain)", "bottleneck": "عنق الزجاجة", "rootCause": "السبب الجذري", "fix": "إعادة هندسة الإجراء", "expectedImpact": "الأثر الرقمي المتوقع"}
  ],
  "mckinsey7S": [
    {"element": "Strategy | Structure | Systems | Shared Values | Style | Staff | Skills", "currentGap": "الخلل الحالي", "restructuringAction": "الإجراء التصحيحي"}
  ],
  "actionPlan90Days": [
    {"phase": "الشهر الأول (1-30) — وقف النزيف", "initiative": "المبادرة", "owner": "المسؤول", "kpi": "المؤشر", "target": "المستهدف", "cadence": "أسبوعياً"}
  ],
  "kpis": [
    {"department": "المالية", "metric": "فترة التحصيل DSO", "currentOrBaseline": "الحالي", "target": "المستهدف", "cadence": "أسبوعياً"}
  ],
  "controlRules": ["ضابط حوكمة صارم 1", "ضابط 2", "ضابط 3"]
}`;

    const prompt = `${formatContextBlock(context)}
أعراض الأزمة والمشاكل الحالية: ${symptoms}
ملخص الوضع المالي والسيولة: ${financialsSummary || 'غير مذكور تفصيلياً'}
مشاكل الإدارات والفريق والعمليات: ${orgIssues || 'غير مذكور تفصيلياً'}

قدّم تشخيصاً حاسماً وخطة إعادة هيكلة عملية قابلة للتطبيق من غدٍ صباحاً. أرجع JSON فقط.`;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: [{ role: 'user', parts: [...buildFileParts(context?.files), { text: prompt }] as never }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const parsed = safeParseJson<Record<string, unknown>>(response.text);
    res.json({ result: { id: `restruct_${Date.now()}`, timestamp: new Date().toISOString(), ...parsed } });
  } catch (err: unknown) {
    console.error('Restructure error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Restructuring analysis failed.' });
  }
});

// ==========================================
// 4. DYNAMIC FREE-TOOL & FRAMEWORK WORKSPACE
// ==========================================
app.post('/api/ai/framework', async (req, res) => {
  try {
    const { frameworkName, userInputs, depthMode, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const useSearch = Boolean(context?.useLiveSearch);
    const tools = useSearch ? [{ googleSearch: {} }] : [];

    const depthInstruction =
      depthMode === 'pareto'
        ? 'طبّق وضع Business Trick المركّز (قاعدة باريتو 80/20): ركّز على أثقل 3 إلى 5 عناصر جوهرية تصنع 80% من الأثر الميداني واستبعد الحشو.'
        : 'طبّق وضع Business Trick الشامل المفتوح: حلّل كافة العناصر التي أدخلها العميل بشكل متكامل مع ترتيبها حسب الأولوية.';

    const systemInstruction = `${dnaPrompt}
${toneInstruction}
${depthInstruction}

أنت تشغّل الآن ورشة عمل تفاعلية لأداة: "${frameworkName}".
أرجع JSON صالح فقط بالهيكل التالي:
{
  "frameworkName": "${frameworkName}",
  "whatIsRequired": "ما المطلوب من العميل لفهم هذه الأداة واستخدامها صح في سطرين",
  "executiveSummary": "خلاصة نتائج تطبيق الأداة على حالة العميل بالأرقام",
  "matrixBlocks": [
    {
      "blockTitle": "اسم المحور أو البعد داخل الأداة",
      "items": ["عنصر تحليلي محدد بالأرقام والواقع 1", "عنصر 2", "عنصر 3"],
      "actionTakeaway": "القرار العملي المباشر من هذا المحور"
    }
  ],
  "towsOrCrossStrategies": [
    {"code": "S-1", "quadrant": "SO | WO | ST | WT | Action", "title": "اسم المبادرة", "inputsLinked": "العناصر المتقاطعة", "action": "الإجراء التنفيذي", "kpi": "مؤشر القياس"}
  ],
  "actionPlan90Days": [
    {"phase": "الشهر الأول (1-30)", "initiative": "المبادرة", "owner": "المسؤول", "kpi": "المؤشر", "target": "المستهدف", "cadence": "أسبوعياً"}
  ],
  "kpis": [
    {"department": "الإدارة", "metric": "المؤشر", "currentOrBaseline": "الحالي", "target": "المستهدف", "cadence": "شهرياً"}
  ],
  "externalResources": [
    {"type": "book | article | video", "title": "اسم المرجع", "authorOrChannel": "المصدر", "why": "الفائدة العملية"}
  ]
}`;

    const prompt = `${formatContextBlock(context)}
الأداة المطلوبة: ${frameworkName}
مدخلات العميل وتفاصيل حالته:
${userInputs}

طبّق الأداة بدقة عملية على سياق العميل وأرجع JSON فقط.`;

    const config: Record<string, unknown> = { systemInstruction };
    if (tools.length > 0) config.tools = tools;
    else config.responseMimeType = 'application/json';

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: [{ role: 'user', parts: [...buildFileParts(context?.files), { text: prompt }] as never }],
      config: config as never,
    });

    const parsed = safeParseJson<Record<string, unknown>>(response.text);
    const sources = extractGroundingSources(response);
    res.json({ result: { ...parsed, sources } });
  } catch (err: unknown) {
    console.error('Framework API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Framework execution failed.' });
  }
});

// ==========================================
// 5. INPUT FACT VALIDATOR (GARBAGE IN, GARBAGE OUT)
// ==========================================
app.post('/api/ai/validate-inputs', async (req, res) => {
  try {
    const { swot, depthMode, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

مهمتك: فحص مدخلات SWOT وفق قاعدة "المصداقية وحوكمة المدخلات (Garbage In, Garbage Out)" وقاعدة "السيطرة (داخلي vs خارجي)" وقاعدة "الميزة التنافسية مقابل الواجب الأساسي".
لكل بند: حدد هل هو واقعي ومبني على أرقام أم إنشائي عائم؟ هل تم تصنيفه في الخانة الصحيحة؟ واقترح صياغة رقمية أقوى، وحدد وزنه وفق باريتو (1-5).
وكذلك اقترح مصفوفة TOWS (SO, WO, ST, WT) مستخلصة من هذه البنود!

أرجع JSON صالح فقط:
{
  "overallAuditNote": "تقييم عام لجودة المدخلات ودرجة واقعيتها",
  "validatedItems": [
    {
      "quadrant": "strengths | weaknesses | opportunities | threats",
      "originalText": "النص الأصلي",
      "isFactBased": true,
      "misclassifiedWarning": "",
      "feedback": "ملاحظة مهذبة وحاسمة",
      "improvedMetricVersion": "صياغة أقوى برقم أو حقيقة قابلة للقياس",
      "paretoWeight": 5
    }
  ],
  "generatedTows": [
    {
      "code": "SO-1",
      "quadrant": "SO",
      "title": "عنوان المناورة",
      "inputsLinked": "S1 + O1",
      "action": "القرار التنفيذي المحدد",
      "kpi": "مؤشر الأداء والمستهدف"
    }
  ]
}`;

    const prompt = `${formatContextBlock(context)}
وضع التحليل المختار: ${depthMode === 'pareto' ? 'باريتو 80/20 (التركيز على أثقل 3-5 نقاط)' : 'الوضع الشامل المفتوح (تحليل كل العناصر)'}
عناصر SWOT المدخلة من العميل:
${JSON.stringify(swot, null, 2)}

راجع المدخلات، صحح الكلام الإنشائي، وولّد استراتيجيات TOWS (SO, WO, ST, WT) عملية ومربوطة بـ KPIs. أرجع JSON فقط.`;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const parsed = safeParseJson<Record<string, unknown>>(response.text);
    res.json({ result: parsed });
  } catch (err: unknown) {
    console.error('Validate inputs error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Validation failed.' });
  }
});

// ==========================================
// 6. GUIDED QUESTIONS GENERATOR ("ساعدني بأسئلة")
// ==========================================
app.post('/api/ai/generate-questions', async (req, res) => {
  try {
    const { toolName, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

العميل واقف ومش عارف يكتب عناصر أداة "${toolName}".
أعطِه مجموعة أسئلة كاشفة ومحددة لبلده وقطاعه ومستواه تساعده يستخرج حقائق وأرقام حقيقية.
أرجع JSON صالح فقط:
{
  "briefing": "توضيح سريع في سطرين للمطلوب من العميل في هذه الأداة",
  "groups": [
    {
      "groupTitle": "اسم المحور (مثلاً نقاط القوة أو المحور المالي)",
      "questions": ["سؤال كاشف 1 برقم أو مثال", "سؤال 2", "سؤال 3"]
    }
  ]
}`;

    const prompt = `${formatContextBlock(context)}
الأداة: ${toolName}
ولّد أسئلة عملية ذكية تساعد العميل يستخرج بيانات حقيقية بسرعة. أرجع JSON فقط.`;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    res.json({ result: safeParseJson(response.text) });
  } catch (err: unknown) {
    console.error('Generate questions error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Question generation failed.' });
  }
});

// ==========================================
// 7. GLOSSARY / MARKET DECODER ("اسأل Business Trick")
// ==========================================
app.post('/api/ai/glossary', async (req, res) => {
  try {
    const { query, replyTone, context, dnaPrompt } = req.body;
    const ai = getAI();

    const toneMap: Record<string, string> = {
      egyptian: 'اشرح بالعامية المصرية المهنية الراقية غير المبتذلة بأسلوب أحمد الخالدي العملي.',
      msa: 'اشرح بالعربية الفصحى التنفيذية البسيطة والواضحة.',
      english: 'Explain in clear, sharp, practical executive English.',
    };

    const systemInstruction = `${dnaPrompt}
${toneMap[replyTone] || toneMap.egyptian}
لا تذكر كلمة LinkedIn نهائياً في الرد.
أرجع JSON صالح فقط:
{
  "term": "المصطلح أو الجملة",
  "arabicTitle": "المعنى بالعربي",
  "category": "Strategy | Finance | Sales | Marketing | Operations | HR & JD",
  "simpleExplanation": "شرح مبسط وعملي جداً يزيل الغموض",
  "fieldExample": "مثال حي من أرض الواقع في قطاع وبلد العميل",
  "formulaOrRule": "المعادلة أو القاعدة الذهبية المرتبطة به إن وجدت",
  "howToUseInWork": "إزاي تستخدمه بكرة الصبح في شغلك أو في اجتماع أو مقابلة عمل"
}`;

    const prompt = `${formatContextBlock(context)}
المصطلح أو الجملة أو الموقف الذي يسأل عنه المستخدم: "${query}"
اشرحه ببساطة وعمق عملي وأرجع JSON فقط.`;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    res.json({ result: safeParseJson(response.text) });
  } catch (err: unknown) {
    console.error('Glossary API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Glossary query failed.' });
  }
});

// ==========================================
// 8. ACADEMY INTERACTIVE BUSINESS TUTOR
// ==========================================
app.post('/api/ai/tutor', async (req, res) => {
  try {
    const { message, history, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

أنت الآن داخل ركن "تعلّم البيزنس عملياً" في أكاديمية Business Trick.
مهمتك: تعليم المستخدم كيف ينجح بيزنس معين أو يطبّق أداة معينة على إدارته أو شركته بناءً على البلد والقطاع والحجم، عبر نقاش تفاعلي متبادل (أسئلة وأجوبة وتطبيق عملي بالأرقام)، مع تقديم خطوات منظمة وقابلة للتحويل إلى شيت عمل.
اجعل ردك منظماً بعناوين واضحة ونقاط مرقمة وأرقام عملية، واختم بسؤال تفاعلي ذكي يكمل به المستخدم التطبيق معك.`;

    const contents = [
      ...(Array.isArray(history)
        ? history.map((m: { role: string; text: string }) => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.text }],
          }))
        : []),
      {
        role: 'user',
        parts: [{ text: `${formatContextBlock(context)}\nسؤال / مداخلة المتعلم:\n${message}` }],
      },
    ];

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: contents as never,
      config: { systemInstruction },
    });

    res.json({ reply: response.text || '' });
  } catch (err: unknown) {
    console.error('Tutor API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Tutor response failed.' });
  }
});

// ==========================================
// 9. AI WORKFORCE BLUEPRINT GENERATOR
// ==========================================
app.post('/api/ai/workforce', async (req, res) => {
  try {
    const { planSummary, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

أنت الآن تصمم "مخطط فريق موظفي الذكاء الاصطناعي" (AI Workforce Blueprint) لتحويل خطة عمل العميل وإداراته إلى وكلاء ذكاء اصطناعي (AI Agents) بمسؤوليات واضحة ومحددة ومهيأة للتنفيذ البرمجي والربط مع الـ CRM وERP والواتساب والإيميل.

أرجع JSON صالح فقط يطابق هيكل AIWorkforcePlan:
{
  "projectTitle": "اسم مخطط فريق الـ AI Agents",
  "executiveSummary": "كيف سيغير هذا الفريق سرعة التشغيل وتكلفة الإدارة في المشروع",
  "totalEstimatedHoursSavedPerMonth": 320,
  "readinessChecklist": ["شرط جاهزية بيانات 1", "شرط 2", "شرط 3"],
  "agents": [
    {
      "id": "agent_marketing",
      "agentName": "اسم الوكيل (مثلاً: وكيل التسويق والحملات)",
      "department": "Marketing | Sales | Customer Service | Operations | Finance",
      "roleTitle": "المسمى الوظيفي للوكيل",
      "mission": "المهمة الجوهرية في سطرين",
      "responsibilities": ["مسؤولية 1", "مسؤولية 2", "مسؤولية 3"],
      "inputs": ["مدخل بيانات 1", "مدخل 2"],
      "outputs": ["مخرج ملموس 1", "مخرج 2"],
      "kpis": [{"metric": "مؤشر قياس الوكيل", "target": "المستهدف الرقمي"}],
      "capabilities": [
        {"id": "cap_1", "name": "اسم القدرة", "toolOrIntegration": "Google Ads / WhatsApp / CRM / ERP", "description": "ماذا يفعل تحديداً", "requiresHumanApproval": false}
      ],
      "triggers": [
        {"eventTrigger": "عند وصول عميل محتمل جديد", "sourceSystem": "CRM / Website", "targetEndpointPlaceholder": "/api/webhooks/agents/sales-qualifier", "payloadFields": ["leadName", "phone", "budget"], "frequency": "realtime"}
      ],
      "estimatedMonthlyHoursSaved": 80
    }
  ]
}`;

    const prompt = `${formatContextBlock(context)}
ملخص الخطة أو نشاط الشركة المطلوب تحويله لموظفي AI Agents:
${planSummary}

صمّم فريقاً متكاملاً من 4 إلى 5 وكلاء AI Agents (التسويق، تأهيل المبيعات، خدمة العملاء، العمليات وإدارة المهام، والمتابعة المالية/KPIs) بدقة هندسية وإدارية. أرجع JSON فقط.`;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const parsed = safeParseJson<Record<string, unknown>>(response.text);
    res.json({ result: { id: `wf_${Date.now()}`, ...parsed } });
  } catch (err: unknown) {
    console.error('Workforce API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'AI Workforce generation failed.' });
  }
});

// ==========================================
// 10. OBJECTION & SELF-LEARNING DEBATE LOOP
// ==========================================
app.post('/api/ai/objection', async (req, res) => {
  try {
    const { originalOutput, objectionText, context, dnaPrompt, toneInstruction } = req.body;
    const ai = getAI();

    const systemInstruction = `${dnaPrompt}
${toneInstruction}

العميل لديه اعتراض أو عدم اقتناع أو تعديل على التوصية السابقة!
قاعدة Business Trick في النقاش: لا توافق العميل لمجرد المجاملة، ولا تعانده بدون دليل.
1. قيّم اعتراضه بعقلانية وموضوعية بناءً على الأرقام وواقع السوق.
2. إذا كان لديه نقطة حقيقية من أرض الواقع، عدّل الخطة بذكاء واشرح سبب التعديل.
3. إذا كان اعتراضه يقع في فخ إداري (مثل التمني أو تجاهل السيولة)، اشرح له الخطر بالأرقام وقدم بديلاً عملياً وسطاً.
4. استخرج "درساً مستفاداً" يمكن إضافته لاحقاً لذاكرة Business Trick.

أرجع JSON صالح فقط:
{
  "assessment": "تقييم موضوعي لاعتراض العميل",
  "revisedRecommendation": "التوصية المعدلة أو البديل العملي الحاسم",
  "updatedSteps": ["خطوة معدلة 1", "خطوة 2", "خطوة 3"],
  "dnaLearningNote": "الدرس المنهجي المستخلص لتحسين النظام في الحالات المماثلة"
}`;

    const prompt = `${formatContextBlock(context)}
ملخص التوصية الأصلية:
${originalOutput}

اعتراض أو تعديل العميل:
${objectionText}

ناقش العميل بمنطق بشري حاد ومقنع وأرجع JSON فقط.`;

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    res.json({ result: safeParseJson(response.text) });
  } catch (err: unknown) {
    console.error('Objection API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'Objection handling failed.' });
  }
});

// ==========================================
// 11. EGYPTIAN ARABIC PROFESSIONAL VOICEOVER (TTS)
// ==========================================
app.post('/api/ai/tts', async (req, res) => {
  try {
    const { text, voiceName } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required for audio narration.' });
    }
    const ai = getAI();

    const trimmedText = text.slice(0, 1800);
    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: trimmedText,
              speechMetadata: {
                style: 'Confident, warm, authoritative Egyptian Arabic executive business mentor speaking clearly and professionally',
              },
            },
          ],
        },
      ] as never,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || 'Charon' },
          },
        },
      } as never,
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(502).json({ error: 'Audio narration was not returned by TTS model.' });
    }

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err: unknown) {
    console.error('TTS API error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'TTS synthesis failed.' });
  }
});

// ==========================================
// 12. ADMIN DNA EXTRACTOR FOR NEW GUIDES
// ==========================================
app.post('/api/ai/extract-dna', async (req, res) => {
  try {
    const { guideTitle, guideContent } = req.body;
    const ai = getAI();

    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `حلل هذا الدليل التعليمي الجديد المضاف بواسطة أحمد الخالدي واستخرج منه 4 قواعد تنفيذية ومعادلات ومبادئ مختصرة بلغة حاسمة لإضافتها إلى "الحمض النووي لمنصة Business Trick (DNA)"، واذكر أسماء الأدوات الإدارية المرتبطة به.
عنوان الدليل: ${guideTitle}
محتوى الدليل:
${String(guideContent || '').slice(0, 10000)}

أرجع JSON فقط:
{
  "dnaAddition": "فقرة منظمة من 4 قواعد عملية للإضافة الفورية للـ DNA",
  "linkedTools": ["اسم الأداة 1", "اسم الأداة 2"],
  "voiceScriptEgyptian": "ملخص صوتي قصير بالعامية المصرية المهنية الراقية في 5 جمل"
}`,
      config: { responseMimeType: 'application/json' },
    });

    res.json({ result: safeParseJson(response.text) });
  } catch (err: unknown) {
    console.error('Extract DNA error:', err);
    res.status(500).json({ error: err instanceof Error ? err.message : 'DNA extraction failed.' });
  }
});

async function startServer() {
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Business Trick server running on http://localhost:${PORT}`);
  });
}

startServer();
