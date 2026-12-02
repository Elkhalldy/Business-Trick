import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { BUSINESS_TRICK_BRAND } from '../config/businessTrickDNA';
import { ExportPayload } from '../types/aiAgents';

function safeFileName(title: string, ext: string): string {
  const cleaned = title
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\s-_]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 48);
  return `BusinessTrick_${cleaned || 'Executive_Report'}.${ext}`;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// ==========================================
// 1. REAL EXCEL (.xlsx) WITH LIVE FORMULAS
// ==========================================
export function exportToExcel(payload: ExportPayload) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Executive Summary
  const summaryRows: Array<Array<string | number>> = [
    ['Business Trick — Management Business Solution', ''],
    ['Founder Methodology', BUSINESS_TRICK_BRAND.founder],
    ['Report Title', payload.title],
    ['Generated At', new Date().toLocaleString()],
    ['Country / Market', payload.context?.country || '-'],
    ['Sector', payload.context?.sector || '-'],
    ['Sales Model', payload.context?.salesModel || '-'],
    ['', ''],
    ['Executive Verdict / Summary', payload.executiveSummary],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 30 }, { wch: 75 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Executive Summary');

  // Sheet 2: Budget & Financial Model WITH REAL WORKING FORMULAS
  if (payload.budget) {
    const b = payload.budget;
    const budgetData: Array<Array<string | number | { f: string }>> = [
      ['Business Trick — Corporate Budget & Financial Model', 'Value', 'Formula / Notes'],
      ['Currency', b.currency, 'Active reporting currency'],
      ['Capital Invested', b.capital, 'Owner/Investor capital'],
      ['Target ROI (%)', b.targetRoiPct / 100, 'Investor required return'],
      ['Required Net Profit', { f: 'B3*B4' }, '=Capital * Target ROI%'],
      ['Expected Operating Expenses (OPEX Baseline)', b.expectedOpex, 'Operational overhead'],
      ['Required Gross Profit', { f: 'B5+B6' }, '=Required Net Profit + OPEX'],
      ['Target Gross Margin (%)', b.grossMarginPct / 100, 'Average gross margin'],
      ['Reverse Sales Target (Formula)', { f: 'IF(B8>0,B7/B8,0)' }, '=Required Gross Profit / Margin%'],
      ['', '', ''],
      ['Market Size & Reality Filter', '', ''],
      ['Available Market Projects', b.marketProjectsCount, 'Total addressable deals'],
      ['Average Project Value', b.avgProjectValue, 'Average deal value'],
      ['Total Market Size', { f: 'B12*B13' }, '=Projects * Avg Value'],
      ['Target Market Share (%)', b.targetMarketSharePct / 100, 'Desired market slice'],
      ['Market-Based Sales Target', { f: 'B14*B15' }, '=Market Size * Share%'],
      ['Reality Filter (%)', b.realityFilterPct / 100, 'Conservative filter (70%-80%)'],
      ['Realistic Filtered Target', { f: 'B16*B17' }, '=Target * Reality Filter'],
      ['', '', ''],
      ['Sales Capacity & Gap Analysis', '', ''],
      ['Number of Sales Reps', b.salesReps, 'Active field/inside reps'],
      ['Visits / Calls per Week per Rep', b.visitsPerWeek, 'Weekly activity'],
      ['Conversion Rate (%)', b.conversionRatePct / 100, 'Deal close rate'],
      ['Average Order Value', b.avgOrderValue, 'Average closed deal'],
      ['Total Annual Sales Capacity', { f: 'B21*B22*52*B23*B24' }, '=Reps*Visits*52*Conv%*AOV'],
      ['Sales Capacity Gap (Target - Capacity)', { f: 'B16-B25' }, '=Target - Team Capacity'],
      ['', '', ''],
      ['Marketing Investment (CAC vs LTV)', '', ''],
      ['Marketing Budget', b.marketingBudget, 'Planned investment'],
      ['Target New Customers', b.newCustomersAcquired, 'Expected acquisitions'],
      ['Customer Acquisition Cost (CAC)', { f: 'IF(B30>0,B29/B30,0)' }, '=Marketing Budget / Customers'],
      ['Customer Lifetime Net Profit (LTV)', b.avgCustomerLifetimeProfit, 'Net profit per customer'],
      ['LTV to CAC Ratio', { f: 'IF(B31>0,B32/B31,0)' }, 'Healthy >= 2.5x'],
      ['', '', ''],
      ['Full P&L & Cash Flow Trap Simulator', '', ''],
      ['Projected Revenue', { f: 'B16' }, 'Linked to Market Target'],
      ['COGS (%)', b.cogsPct / 100, 'Cost of goods sold %'],
      ['COGS Amount', { f: 'B36*B37' }, '=Revenue * COGS%'],
      ['Gross Profit', { f: 'B36-B38' }, '=Revenue - COGS'],
      ['Warehouse & Fleet Cost', b.warehouseAndFleetCost, 'Direct OPEX'],
      ['Maintenance & Utilities', b.maintenanceAndUtilities, 'Direct OPEX'],
      ['Operational Depreciation', b.operationalDepreciation, 'Non-cash operational'],
      ['Logistics Orders Count', b.logisticsOrdersCount, 'Annual shipments'],
      ['Cost per Shipment', b.costPerShipment, 'Unit delivery cost'],
      ['Total Logistics Cost', { f: 'B43*B44' }, '=Orders * Cost/Shipment'],
      ['Total Operational OPEX', { f: 'SUM(B40:B42,B45)' }, '=SUM(OPEX components)'],
      ['Admin Salaries + Insurance + Rent + IT', b.adminSalaries + b.adminInsuranceAndHiring + b.officeRentAndUtilities + b.itAndErpCost, 'Cost of Existence'],
      ['Marketing Spend', { f: 'B29' }, 'Linked to Marketing Budget'],
      ['CAPEX Investment (Cash Out)', b.capexInvestment, 'Asset purchases'],
      ['Asset Useful Life (Years)', b.assetUsefulLifeYears, 'Depreciation period'],
      ['Annual CAPEX Depreciation', { f: 'IF(B50>0,B49/B50,0)' }, '=CAPEX / Years'],
      ['Operating Net Profit (P&L)', { f: 'B39-B46-B47-B48-B51' }, '=Gross Profit - OPEX - Admin - Mktg - Depr'],
      ['', '', ''],
      ['Break-even & Cash Flow Trap', '', ''],
      ['Fixed Costs (Break-even)', b.fixedCostsForBreakEven, 'Annual fixed burden'],
      ['Unit Selling Price', b.unitPriceForBreakEven, 'Price per unit'],
      ['Unit Variable Cost', b.unitVariableCostForBreakEven, 'Variable cost per unit'],
      ['Contribution Margin per Unit', { f: 'B56-B57' }, '=Price - Variable Cost'],
      ['Break-even Units', { f: 'IF(B58>0,B55/B58,0)' }, '=Fixed Costs / Contribution'],
      ['Break-even Revenue', { f: 'B59*B56' }, '=Break-even Units * Price'],
      ['Supplier Payables Days (DPO)', b.supplierPayablesDays, 'Cash out speed'],
      ['Customer Receivables Days (DSO)', b.customerReceivablesDays, 'Cash in speed'],
      ['Cash Funding Gap Days (DSO - DPO)', { f: 'B62-B61' }, 'Positive = Cash Trap Risk'],
      ['Estimated Cash Trap Amount', { f: 'IF(B63>0,(B38/365)*B63,0)' }, 'Working capital needed'],
    ];

    const wsBudget = XLSX.utils.aoa_to_sheet(budgetData);
    wsBudget['!cols'] = [{ wch: 42 }, { wch: 22 }, { wch: 36 }];
    XLSX.utils.book_append_sheet(wb, wsBudget, 'Budget & Cash Flow');
  }

  // Sheet 3: SPACE Matrix & SWOT/TOWS WITH LIVE FORMULAS
  if (payload.space) {
    const s = payload.space;
    const spaceData: Array<Array<string | number | { f: string }>> = [
      ['Business Trick — SPACE Matrix Calculator', 'Score', 'Scale & Meaning'],
      ['Financial Strength (FS)', s.fs, '+1 (Weak) to +6 (Strong)'],
      ['Industry Strength (IS)', s.is, '+1 (Slow) to +6 (Booming)'],
      ['Competitive Advantage (CA)', s.ca, '-1 (Strong Advantage) to -6 (Weak)'],
      ['Environmental Stability (ES)', s.es, '-1 (Stable) to -6 (Turbulent)'],
      ['', '', ''],
      ['Horizontal Coordinate X (IS + CA)', { f: 'B3+B4' }, '=IS + CA'],
      ['Vertical Coordinate Y (FS + ES)', { f: 'B2+B5' }, '=FS + ES'],
      [
        'Strategic Quadrant Decision',
        { f: 'IF(AND(B7>=0,B8>=0),"Aggressive (SO)",IF(AND(B7<0,B8>=0),"Conservative (WO)",IF(AND(B7>=0,B8<0),"Competitive (ST)","Defensive (WT)")))' },
        'Auto-calculated from (X, Y)',
      ],
    ];
    const wsSpace = XLSX.utils.aoa_to_sheet(spaceData);
    wsSpace['!cols'] = [{ wch: 34 }, { wch: 22 }, { wch: 34 }];
    XLSX.utils.book_append_sheet(wb, wsSpace, 'SPACE Matrix');
  }

  if (payload.swot) {
    const swotRows: Array<Array<string | number>> = [
      ['Quadrant', 'Factor', 'Fact / Metric Evidence', 'Pareto Weight (1-5)'],
      ...payload.swot.strengths.map((i) => ['Strength (S)', i.text, i.evidenceMetric || '', i.impactWeight || 3]),
      ...payload.swot.weaknesses.map((i) => ['Weakness (W)', i.text, i.evidenceMetric || '', i.impactWeight || 3]),
      ...payload.swot.opportunities.map((i) => ['Opportunity (O)', i.text, i.evidenceMetric || '', i.impactWeight || 3]),
      ...payload.swot.threats.map((i) => ['Threat (T)', i.text, i.evidenceMetric || '', i.impactWeight || 3]),
    ];
    const wsSwot = XLSX.utils.aoa_to_sheet(swotRows);
    wsSwot['!cols'] = [{ wch: 18 }, { wch: 48 }, { wch: 34 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsSwot, 'SWOT Audit');
  }

  if (payload.tows && payload.tows.length > 0) {
    const towsRows: Array<Array<string>> = [
      ['Code', 'Quadrant', 'Strategy Title', 'Linked Inputs', 'Action Plan', 'KPI'],
      ...payload.tows.map((t) => [t.code, t.quadrant, t.title, t.inputsLinked, t.action, t.kpi]),
    ];
    const wsTows = XLSX.utils.aoa_to_sheet(towsRows);
    wsTows['!cols'] = [{ wch: 10 }, { wch: 12 }, { wch: 28 }, { wch: 18 }, { wch: 48 }, { wch: 30 }];
    XLSX.utils.book_append_sheet(wb, wsTows, 'TOWS Strategies');
  }

  // Sheet 4: Google Ads Media Plan WITH REAL EXCEL FORMULAS
  if (payload.googleAdsPlan && payload.googleAdsPlan.length > 0) {
    const adsRows: Array<Array<string | number | { f: string }>> = [
      [
        'Campaign',
        'Ad Group',
        'Target Keywords',
        'Monthly Budget',
        'Est. CPC',
        'Est. Clicks (=Budget/CPC)',
        'Conv. Rate %',
        'Est. Conversions (=Clicks*CR)',
        'Est. CPA (=Budget/Conv)',
        'Avg Order Value',
        'Est. Revenue (=Conv*AOV)',
        'Est. ROAS (=Rev/Budget)',
      ],
    ];
    payload.googleAdsPlan.forEach((row, idx) => {
      const r = idx + 2;
      adsRows.push([
        row.campaign,
        row.adGroup,
        row.keywords,
        row.monthlyBudget,
        row.estCpc,
        { f: `IF(E${r}>0,D${r}/E${r},0)` },
        row.estConversionRatePct / 100,
        { f: `F${r}*G${r}` },
        { f: `IF(H${r}>0,D${r}/H${r},0)` },
        row.avgOrderValue,
        { f: `H${r}*J${r}` },
        { f: `IF(D${r}>0,K${r}/D${r},0)` },
      ]);
    });
    const lastR = payload.googleAdsPlan.length + 1;
    adsRows.push([
      'TOTAL',
      '',
      '',
      { f: `SUM(D2:D${lastR})` },
      { f: `AVERAGE(E2:E${lastR})` },
      { f: `SUM(F2:F${lastR})` },
      { f: `AVERAGE(G2:G${lastR})` },
      { f: `SUM(H2:H${lastR})` },
      { f: `IF(H${lastR + 1}>0,D${lastR + 1}/H${lastR + 1},0)` },
      { f: `AVERAGE(J2:J${lastR})` },
      { f: `SUM(K2:K${lastR})` },
      { f: `IF(D${lastR + 1}>0,K${lastR + 1}/D${lastR + 1},0)` },
    ]);
    const wsAds = XLSX.utils.aoa_to_sheet(adsRows);
    wsAds['!cols'] = [
      { wch: 24 },
      { wch: 20 },
      { wch: 28 },
      { wch: 15 },
      { wch: 12 },
      { wch: 16 },
      { wch: 13 },
      { wch: 16 },
      { wch: 14 },
      { wch: 15 },
      { wch: 16 },
      { wch: 14 },
    ];
    XLSX.utils.book_append_sheet(wb, wsAds, 'Google Ads Plan');
  }

  // Sheet 5: 90-Day Action Plan
  if (payload.actionPlan90Days && payload.actionPlan90Days.length > 0) {
    const planRows: Array<Array<string | number>> = [
      ['#', 'Phase', 'Initiative', 'Owner', 'KPI', 'Target', 'Cadence', 'Completion % (Track)'],
      ...payload.actionPlan90Days.map((item, i) => [
        i + 1,
        item.phase,
        item.initiative,
        item.owner,
        item.kpi,
        item.target,
        item.cadence,
        0,
      ]),
    ];
    const lastRow = payload.actionPlan90Days.length + 1;
    const wsPlan = XLSX.utils.aoa_to_sheet([
      ...planRows,
      ['', 'Overall Execution Progress', '', '', '', '', '', { f: `AVERAGE(H2:H${lastRow})` }],
    ]);
    wsPlan['!cols'] = [{ wch: 6 }, { wch: 22 }, { wch: 36 }, { wch: 20 }, { wch: 24 }, { wch: 22 }, { wch: 14 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, wsPlan, '90-Day Action Plan');
  }

  // Sheet 6: Operational KPIs Tracker
  if (payload.kpis && payload.kpis.length > 0) {
    const kpiRows: Array<Array<string | number | { f: string }>> = [
      ['Department', 'KPI Metric', 'Baseline', 'Target', 'Cadence', 'Actual (Fill)', 'Status'],
      ...payload.kpis.map((k, idx) => {
        const r = idx + 2;
        return [
          k.department,
          k.metric,
          k.currentOrBaseline,
          k.target,
          k.cadence,
          '',
          { f: `IF(F${r}="","Pending","Tracked")` },
        ];
      }),
    ];
    const wsKpi = XLSX.utils.aoa_to_sheet(kpiRows);
    wsKpi['!cols'] = [{ wch: 18 }, { wch: 32 }, { wch: 18 }, { wch: 22 }, { wch: 14 }, { wch: 16 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, wsKpi, 'KPIs Dashboard');
  }

  // Custom extra tables
  if (payload.tables) {
    for (const tbl of payload.tables) {
      const ws = XLSX.utils.aoa_to_sheet([tbl.headers, ...tbl.rows]);
      XLSX.utils.book_append_sheet(wb, ws, tbl.sheetName.slice(0, 30));
    }
  }

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([out], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, safeFileName(payload.title, 'xlsx'));
}

// ==========================================
// 2. EDITABLE POWERPOINT (.pptx) EXECUTIVE DECK
// ==========================================
async function fetchLogoAsDataUri(): Promise<string | null> {
  try {
    const res = await fetch(BUSINESS_TRICK_BRAND.logoPath);
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportToPptx(payload: ExportPayload) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = `${BUSINESS_TRICK_BRAND.founder} — ${BUSINESS_TRICK_BRAND.name}`;
  pptx.title = payload.title;

  const NAVY = '0B1D38';
  const GOLD = 'C59B27';
  const SLATE = '334155';
  const LIGHT = 'F8FAFC';

  const logoData = await fetchLogoAsDataUri();

  // Slide 1: Executive Title Slide
  const s1 = pptx.addSlide();
  s1.background = { color: NAVY };
  if (logoData) {
    s1.addImage({ data: logoData, x: 10.6, y: 0.45, w: 2.1, h: 1.4 });
  }
  s1.addText('BUSINESS TRICK · MANAGEMENT BUSINESS SOLUTION', {
    x: 0.7,
    y: 0.7,
    w: 9.2,
    h: 0.4,
    fontSize: 12,
    bold: true,
    color: GOLD,
    align: 'right',
  });
  s1.addText(payload.title, {
    x: 0.7,
    y: 1.9,
    w: 11.8,
    h: 1.4,
    fontSize: 30,
    bold: true,
    color: 'FFFFFF',
    align: 'right',
    rtlMode: true,
  });
  s1.addText(payload.executiveSummary.slice(0, 380), {
    x: 0.7,
    y: 3.6,
    w: 11.8,
    h: 2.1,
    fontSize: 15,
    color: 'E2E8F0',
    align: 'right',
    rtlMode: true,
  });
  s1.addText(
    `${payload.context?.country || ''}  |  ${payload.context?.sector || ''}  |  ${payload.context?.salesModel || ''}  |  ${new Date().toLocaleDateString()}`,
    {
      x: 0.7,
      y: 6.55,
      w: 11.8,
      h: 0.4,
      fontSize: 11,
      color: GOLD,
      align: 'right',
    }
  );

  // Content Sections Slides
  for (const sec of payload.sections.slice(0, 8)) {
    const slide = pptx.addSlide();
    slide.background = { color: LIGHT };
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.95, fill: { color: NAVY } });
    slide.addText(sec.heading, {
      x: 0.6,
      y: 0.2,
      w: 10.8,
      h: 0.55,
      fontSize: 20,
      bold: true,
      color: 'FFFFFF',
      align: 'right',
      rtlMode: true,
    });
    if (logoData) {
      slide.addImage({ data: logoData, x: 0.35, y: 0.12, w: 1.05, h: 0.7 });
    }
    slide.addText(sec.summary, {
      x: 0.6,
      y: 1.2,
      w: 12.1,
      h: 1.15,
      fontSize: 14,
      color: NAVY,
      bold: true,
      align: 'right',
      rtlMode: true,
    });
    const bulletLines = sec.bullets.slice(0, 7).map((b) => `• ${b}`).join('\n\n');
    slide.addText(bulletLines, {
      x: 0.6,
      y: 2.45,
      w: 12.1,
      h: 4.4,
      fontSize: 13,
      color: SLATE,
      align: 'right',
      rtlMode: true,
    });
  }

  // 90-Day Action Plan Slide
  if (payload.actionPlan90Days && payload.actionPlan90Days.length > 0) {
    const slide = pptx.addSlide();
    slide.background = { color: LIGHT };
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.9, fill: { color: NAVY } });
    slide.addText('خطة العمل التنفيذية (90-Day Master Action Plan)', {
      x: 0.6,
      y: 0.18,
      w: 12.1,
      h: 0.55,
      fontSize: 20,
      bold: true,
      color: GOLD,
      align: 'right',
      rtlMode: true,
    });
    const tableRows: PptxGenJS.TableRow[] = [
      [
        { text: 'المستهدف', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المؤشر (KPI)', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المسؤول', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المبادرة التنفيذية', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المرحلة', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
      ],
      ...payload.actionPlan90Days.slice(0, 7).map((a) => [
        { text: a.target, options: { align: 'right' as const } },
        { text: a.kpi, options: { align: 'right' as const } },
        { text: a.owner, options: { align: 'right' as const } },
        { text: a.initiative, options: { align: 'right' as const } },
        { text: a.phase, options: { bold: true, align: 'right' as const } },
      ]),
    ];
    slide.addTable(tableRows, {
      x: 0.5,
      y: 1.15,
      w: 12.3,
      fontSize: 11,
      border: { pt: 0.5, color: 'CBD5E1' },
      color: NAVY,
    });
  }

  // KPIs Slide
  if (payload.kpis && payload.kpis.length > 0) {
    const slide = pptx.addSlide();
    slide.background = { color: LIGHT };
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.9, fill: { color: NAVY } });
    slide.addText('لوحة مؤشرات الأداء التشغيلية (Operational KPIs)', {
      x: 0.6,
      y: 0.18,
      w: 12.1,
      h: 0.55,
      fontSize: 20,
      bold: true,
      color: GOLD,
      align: 'right',
      rtlMode: true,
    });
    const kpiTable: PptxGenJS.TableRow[] = [
      [
        { text: 'المتابعة', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المستهدف', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المرجع الحالي', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'المؤشر', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
        { text: 'الإدارة', options: { bold: true, fill: { color: NAVY }, color: 'FFFFFF', align: 'right' } },
      ],
      ...payload.kpis.slice(0, 7).map((k) => [
        { text: k.cadence, options: { align: 'right' as const } },
        { text: k.target, options: { bold: true, align: 'right' as const } },
        { text: k.currentOrBaseline, options: { align: 'right' as const } },
        { text: k.metric, options: { align: 'right' as const } },
        { text: k.department, options: { bold: true, align: 'right' as const } },
      ]),
    ];
    slide.addTable(kpiTable, {
      x: 0.5,
      y: 1.15,
      w: 12.3,
      fontSize: 11,
      border: { pt: 0.5, color: 'CBD5E1' },
      color: NAVY,
    });
  }

  await pptx.writeFile({ fileName: safeFileName(payload.title, 'pptx') });
}

// ==========================================
// 3. FORMATTED WORD (.docx) EXECUTION REPORT
// ==========================================
export async function exportToDocx(payload: ExportPayload) {
  const children: Array<Paragraph | Table> = [
    new Paragraph({
      bidirectional: true,
      heading: HeadingLevel.TITLE,
      children: [
        new TextRun({
          text: `${BUSINESS_TRICK_BRAND.name} — ${BUSINESS_TRICK_BRAND.slogan}`,
          bold: true,
          color: '0B1D38',
          size: 28,
        }),
      ],
    }),
    new Paragraph({
      bidirectional: true,
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: payload.title, bold: true, size: 32, color: 'B88A1E' })],
    }),
    new Paragraph({
      bidirectional: true,
      spacing: { after: 200 },
      children: [new TextRun({ text: payload.executiveSummary, size: 22 })],
    }),
  ];

  for (const sec of payload.sections) {
    children.push(
      new Paragraph({
        bidirectional: true,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 100 },
        children: [new TextRun({ text: sec.heading, bold: true, color: '0B1D38', size: 26 })],
      }),
      new Paragraph({
        bidirectional: true,
        spacing: { after: 120 },
        children: [new TextRun({ text: sec.summary, size: 22 })],
      })
    );
    for (const b of sec.bullets) {
      children.push(
        new Paragraph({
          bidirectional: true,
          bullet: { level: 0 },
          children: [new TextRun({ text: b, size: 21 })],
        })
      );
    }
  }

  if (payload.actionPlan90Days && payload.actionPlan90Days.length > 0) {
    children.push(
      new Paragraph({
        bidirectional: true,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 120 },
        children: [new TextRun({ text: 'خطة العمل التنفيذية (90 يوماً)', bold: true, color: '0B1D38', size: 26 })],
      })
    );
    const rows = [
      new TableRow({
        children: ['المرحلة', 'المبادرة', 'المسؤول', 'المؤشر', 'المستهدف'].map(
          (h) =>
            new TableCell({
              children: [new Paragraph({ bidirectional: true, children: [new TextRun({ text: h, bold: true })] })],
            })
        ),
      }),
      ...payload.actionPlan90Days.map(
        (a) =>
          new TableRow({
            children: [a.phase, a.initiative, a.owner, a.kpi, a.target].map(
              (v) =>
                new TableCell({
                  children: [new Paragraph({ bidirectional: true, children: [new TextRun({ text: v || '' })] })],
                })
            ),
          })
      ),
    ];
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows,
      })
    );
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, safeFileName(payload.title, 'docx'));
}

// ==========================================
// 4. CRISP ARABIC RTL EXECUTIVE PDF (PRINT ENGINE)
// ==========================================
function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportToPrintablePdf(payload: ExportPayload) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const sectionsHtml = payload.sections
    .map(
      (s) => `
      <div class="sec">
        <h2>${escapeHtml(s.heading)}</h2>
        <p class="summary">${escapeHtml(s.summary)}</p>
        <ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      </div>`
    )
    .join('');

  const planHtml =
    payload.actionPlan90Days && payload.actionPlan90Days.length > 0
      ? `
      <div class="sec">
        <h2>خطة العمل التنفيذية (90-Day Action Plan)</h2>
        <table>
          <thead><tr><th>المرحلة</th><th>المبادرة</th><th>المسؤول</th><th>مؤشر الأداء</th><th>المستهدف</th><th>المتابعة</th></tr></thead>
          <tbody>
            ${payload.actionPlan90Days
              .map(
                (a) =>
                  `<tr><td>${escapeHtml(a.phase)}</td><td>${escapeHtml(a.initiative)}</td><td>${escapeHtml(a.owner)}</td><td>${escapeHtml(a.kpi)}</td><td>${escapeHtml(a.target)}</td><td>${escapeHtml(a.cadence)}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`
      : '';

  const kpiHtml =
    payload.kpis && payload.kpis.length > 0
      ? `
      <div class="sec">
        <h2>لوحة مؤشرات الأداء (KPIs)</h2>
        <table>
          <thead><tr><th>الإدارة</th><th>المؤشر</th><th>الوضع الحالي</th><th>المستهدف</th><th>الدورية</th></tr></thead>
          <tbody>
            ${payload.kpis
              .map(
                (k) =>
                  `<tr><td>${escapeHtml(k.department)}</td><td>${escapeHtml(k.metric)}</td><td>${escapeHtml(k.currentOrBaseline)}</td><td>${escapeHtml(k.target)}</td><td>${escapeHtml(k.cadence)}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`
      : '';

  const html = `<!doctype html>
  <html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(payload.title)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet" />
    <style>
      body { font-family: 'IBM Plex Sans Arabic', sans-serif; color: #0F172A; margin: 24px; line-height: 1.65; }
      header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0B1D38; padding-bottom: 14px; margin-bottom: 20px; }
      .brand h1 { font-family: 'Cairo', sans-serif; margin: 0; font-size: 20px; color: #0B1D38; }
      .brand p { margin: 2px 0 0; font-size: 12px; color: #9E7616; font-weight: 600; }
      header img { height: 54px; border-radius: 6px; }
      .verdict { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; }
      .sec { margin-bottom: 18px; page-break-inside: avoid; }
      h2 { font-family: 'Cairo', sans-serif; font-size: 16px; color: #0B1D38; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; margin-bottom: 8px; }
      ul { margin: 6px 0; padding-right: 18px; }
      li { margin-bottom: 4px; font-size: 13px; }
      table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
      th, td { border: 1px solid #CBD5E1; padding: 7px 8px; text-align: right; }
      th { background: #0B1D38; color: #FFFFFF; }
      footer { margin-top: 28px; border-top: 1px solid #E2E8F0; padding-top: 10px; font-size: 11px; color: #64748B; display: flex; justify-content: space-between; }
    </style>
  </head>
  <body>
    <header>
      <div class="brand">
        <h1>${escapeHtml(payload.title)}</h1>
        <p>Business Trick — Management Business Solution · منهجية أحمد الخالدي</p>
      </div>
      <img src="${window.location.origin}${BUSINESS_TRICK_BRAND.logoPath}" alt="Business Trick Logo" />
    </header>
    <div class="verdict">
      <strong>الخلاصة التنفيذية:</strong> ${escapeHtml(payload.executiveSummary)}
    </div>
    ${sectionsHtml}
    ${planHtml}
    ${kpiHtml}
    <footer>
      <span>تم التوليد عبر منصة Business Trick</span>
      <span>${new Date().toLocaleDateString('ar-EG')}</span>
    </footer>
  </body>
  </html>`;

  const doc = iframe.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => document.body.removeChild(iframe), 2000);
  }, 500);
}
