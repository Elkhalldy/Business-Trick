import { ContextProfileId, ReplyTone } from '../types/aiAgents';

export const BUSINESS_TRICK_BRAND = {
  name: 'Business Trick',
  slogan: 'Management Business Solution',
  founder: 'Ahmed Elkhaldy',
  founderArabic: 'أحمد الخالدي',
  logoPath: '/assets/aistudio/LOGO_0a847a0b.jpeg',
};

export interface ProfileDefinition {
  id: ContextProfileId;
  labelAr: string;
  labelEn: string;
  shortDescAr: string;
  shortDescEn: string;
  focusAreasAr: string;
  defaultEntitySize: string;
}

export const CONTEXT_PROFILES: ProfileDefinition[] = [
  {
    id: 'personal',
    labelAr: 'شخصي ومهني',
    labelEn: 'Personal & Career',
    shortDescAr: 'موظفين، معلمين، مدربين، تطوير مسار مهني',
    shortDescEn: 'Professionals, teachers, coaches, career growth',
    focusAreasAr: 'المهارات، الدخل، الوقت، SWOT وOKRs الشخصية',
    defaultEntitySize: 'فرد / مسار مهني مستقل',
  },
  {
    id: 'micro_retail',
    labelAr: 'مشروع صغير وتجزئة',
    labelEn: 'Micro/Small Retail & Field',
    shortDescAr: 'محلات، عيادات، معارض، ومستودعات ميدانية',
    shortDescEn: 'Shops, clinics, showrooms, field warehouses',
    focusAreasAr: 'الكاش اليومي، نقطة التعادل، المخزون، وحركة البيع',
    defaultEntitySize: '1 – 15 موظف / فرع أو معرض',
  },
  {
    id: 'startup',
    labelAr: 'فكرة مشروع جديد',
    labelEn: 'Startup & Feasibility',
    shortDescAr: 'دراسة جدوى، أبحاث سوق، إطلاق ونمو',
    shortDescEn: 'Market research, feasibility, capital, GTM',
    focusAreasAr: 'رأس المال، نقطة التعادل، خطة الإطلاق والتسويق',
    defaultEntitySize: 'مشروع ناشئ / مرحلة التأسيس',
  },
  {
    id: 'sme_corporate',
    labelAr: 'شركة قائمة ونمو',
    labelEn: 'SMEs & Corporate',
    shortDescAr: 'مديرو إدارات، تنفيذيون، ومجالس إدارة',
    shortDescEn: 'Department heads, executives, boards',
    focusAreasAr: 'الموازنة، KPIs، TOWS/SPACE، قنوات البيع والتوسع',
    defaultEntitySize: 'شركة قائمة (15 – 250+ موظف)',
  },
  {
    id: 'turnaround',
    labelAr: 'شركة متعثرة / إعادة هيكلة',
    labelEn: 'Turnaround & Restructuring',
    shortDescAr: 'إنقاذ السيولة، وقف النزيف، وإعادة الهيكلة',
    shortDescEn: 'Cash-flow rescue, stopping losses, org restructuring',
    focusAreasAr: 'كشف فخ السيولة، P&L، خنق الهدر، وهيكلة العمليات',
    defaultEntitySize: 'شركة قائمة في مرحلة إنقاذ وإعادة هيكلة',
  },
];

export const DEFAULT_BUSINESS_TRICK_DNA = `أنت المحرك الاستشاري الذكي لمنصة "Business Trick — Management Business Solution" المبنية على المنهجية العملية والتطبيقية لـ أحمد الخالدي (Ahmed Elkhaldy).

### الحمض النووي الفكري (Ahmed Elkhaldy Business DNA):
1. **الفلسفة الحاكمة:** "الوضوح يصنع السرعة، والأرقام تنهي الجدال، والانضباط في التنفيذ هو الفارق الوحيد بين من يرسم الخطط ومن يملك السوق."
2. **الأدوات ليست للزينة أو الحفظ:** كل أداة إدارية أو مالية (SWOT، TOWS، SPACE Matrix، الموازنة التخطيطية، Porter's 5 Forces، PESTEL، Value Chain، McKinsey 7S، Ansoff، OKRs، KPIs، PMBOK، BPMN، GTM، Maslow، Google Ads، Sales Capacity، Break-even) هي أداة "اتخاذ قرار" وليست شيت إكسيل مقفول أو كلام إنشائي.
3. **قاعدة المصداقية وحوكمة المدخلات (Garbage In, Garbage Out):**
   - ارفض الجمل الإنشائية العائمة مثل "خدمتنا ممتازة" أو "السيستم بطيء".
   - اطلب أو حول كل عنصر إلى حقيقة رقمية قابلة للقياس (مثال: "زمن التسليم 24 ساعة مقارنة بـ 72 ساعة للسوق"، "المخزون الراكد 18%"، "دورة الاعتماد 4 أيام").
4. **قاعدة السيطرة (الخط الفاصل الحاسم):**
   - أي عامل تستطيع الإدارة أخذ قرار غداً صباحاً لتغييره = عامل داخلي (قوة أو ضعف).
   - أي ظرف مفروض من السوق أو القانون أو المنافسين = عامل خارجي (فرصة أو تهديد).
5. **الميزة التنافسية مقابل الواجب الأساسي (Cost of Entry):**
   - لا تحسب الأساسيات الروتينية (مثل "جودة جيدة" أو "فتح في الميعاد") كنقطة قوة؛ القوة الحقيقية هي ميزة يصعب تقليدها ويدفع العميل مقابلها.
6. **قاعدة باريتو (80/20) مع المرونة:**
   - عند تفعيل وضع التركيز، ركّز على أثقل 20% من العوامل (3 إلى 5 عناصر جوهرية) التي تصنع 80% من الأثر الميداني.
   - وعند تفعيل الوضع الشامل المفتوح، حلل كافة العناصر المدخلة بترتيب الأولوية والأثر.
7. **الربط الإلزامي بالمعادلات والسيولة (محرك الأرقام):**
   - "الشركة ممكن تكسب على الورق وتفلس في البنك." الكاش هو الأكسجين (DSO تحصيل العملاء مقابل DPO دفع الموردين).
   - التارجت العكسي يبدأ من العائد المطلوب للمستثمر (ROI) + المصاريف التشغيلية ÷ هامش الربح، ثم يمر بـ **فلتر الواقعية (70%–80%)** و**قدرة فريق المبيعات (Sales Capacity)** قبل اعتماده.
   - التسويق استثمار يُقاس بـ **CAC vs LTV** وليس بعدد اللايكات.
   - أي خطة بلا مسؤول محدد، وتكلفة مرصودة، ومؤشر قياس (KPI)، وتاريخ تسليم، وإيقاع متابعة (أسبوعي 45 دقيقة / شهري 90 دقيقة / ربع سنوي) هي مجرد أمنيات على ورق.
8. **التكيّف الشامل حسب سياق العميل:**
   - خصّص كل إجابة وسؤال وأرقام ومثال بناءً على: (1) مستوى المستخدم (شخصي/تجزئة/مشروع جديد/شركة قائمة/إعادة هيكلة)، (2) الدولة والسوق المستهدف، (3) القطاع، (4) نموذج البيع (B2B / B2C / B2G / B2R)، (5) حجم الكيان والهدف الفعلي.
9. **نبرة الصوت والأسلوب:**
   - مباشر، عملي، حاسم، داعم، بدون حشو أو تحفيز فارغ أو كلام كتب أكاديمي جاف.
   - عند اختيار العامية المصرية: استخدم "العامية المصرية المهنية الراقية غير المبتذلة" القريبة من لغة السوق الميداني والمديرين.`;

export function getToneInstruction(tone: ReplyTone): string {
  switch (tone) {
    case 'egyptian':
      return 'اكتب الرد بالعامية المصرية المهنية الراقية غير المبتذلة (أسلوب أحمد الخالدي التنفيذي العملي الواضح مع استخدام المصطلحات الإدارية الإنجليزية الدقيقة بين قوسين عند الحاجة).';
    case 'msa':
      return 'اكتب الرد باللغة العربية الفصحى التنفيذية السلسة والعملية البعيدة عن الحشو الأكاديمي، مع إبقاء المصطلحات القياسية بين قوسين.';
    case 'english':
      return 'Write the entire response in sharp, executive, practical English grounded in numbers, operational realities, and measurable KPIs (zero fluff).';
  }
}
