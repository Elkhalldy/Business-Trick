import { BUSINESS_TRICK_BRAND } from '../config/businessTrickDNA';
import { TaxInvoiceConfig } from '../types/aiAgents';

export interface CheckoutOrder {
  orderId: string;
  planName: string;
  customerName: string;
  customerEmail: string;
  customerTaxId?: string;
  subtotal: number;
  vatRatePct: number;
  vatAmount: number;
  totalAmount: number;
  currency: string;
  gateway: TaxInvoiceConfig['gatewayProvider'];
  issuedAt: string;
}

export interface PaymentAdapter {
  provider: TaxInvoiceConfig['gatewayProvider'];
  initializeCheckout(params: {
    planName: string;
    subtotal: number;
    customerName: string;
    customerEmail: string;
    customerTaxId?: string;
    config: TaxInvoiceConfig;
  }): Promise<{ status: 'paid' | 'pending_redirect'; order: CheckoutOrder }>;
}

/**
 * Modular PaymentAdapter ready for production webhook integration
 * with Paymob / Kashier / Tap / Paddle.
 */
export function createPaymentAdapter(provider: TaxInvoiceConfig['gatewayProvider']): PaymentAdapter {
  return {
    provider,
    async initializeCheckout({ planName, subtotal, customerName, customerEmail, customerTaxId, config }) {
      const vatAmount = Number(((subtotal * config.vatRatePct) / 100).toFixed(2));
      const totalAmount = Number((subtotal + vatAmount).toFixed(2));
      const order: CheckoutOrder = {
        orderId: `BT-INV-${Date.now().toString().slice(-6)}`,
        planName,
        customerName,
        customerEmail,
        customerTaxId,
        subtotal,
        vatRatePct: config.vatRatePct,
        vatAmount,
        totalAmount,
        currency: config.currency,
        gateway: provider,
        issuedAt: new Date().toISOString(),
      };
      return { status: 'paid', order };
    },
  };
}

export function printTaxInvoicePdf(order: CheckoutOrder, config: TaxInvoiceConfig) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const html = `<!doctype html>
  <html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>فاتورة ضريبية — ${order.orderId}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap" rel="stylesheet" />
    <style>
      body { font-family: 'IBM Plex Sans Arabic', sans-serif; color: #0F172A; margin: 28px; }
      .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0B1D38; padding-bottom: 14px; }
      .top img { height: 56px; border-radius: 6px; }
      h1 { font-family: 'Cairo', sans-serif; margin: 0; font-size: 22px; color: #0B1D38; }
      .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0; font-size: 13px; background: #F8FAFC; padding: 14px; border: 1px solid #CBD5E1; border-radius: 8px; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
      th, td { border: 1px solid #CBD5E1; padding: 10px; text-align: right; }
      th { background: #0B1D38; color: #fff; }
      .totals { margin-top: 16px; width: 320px; margin-right: auto; font-size: 14px; }
      .totals div { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #E2E8F0; }
      .totals .grand { font-weight: 700; font-size: 16px; color: #0B1D38; border-bottom: 2px solid #0B1D38; }
    </style>
  </head>
  <body>
    <div class="top">
      <div>
        <h1>فاتورة ضريبية إلكترونية — Tax Invoice</h1>
        <div style="font-size:12px;color:#64748B;">${config.legalEntityName}</div>
      </div>
      <img src="${window.location.origin}${BUSINESS_TRICK_BRAND.logoPath}" alt="Business Trick" />
    </div>
    <div class="meta">
      <div>
        <div><strong>رقم الفاتورة:</strong> ${order.orderId}</div>
        <div><strong>التاريخ:</strong> ${new Date(order.issuedAt).toLocaleDateString('ar-EG')}</div>
        <div><strong>السجل التجاري (CR):</strong> ${config.commercialRegister}</div>
        <div><strong>البطاقة الضريبية (Tax ID):</strong> ${config.taxCardNumber}</div>
        <div><strong>العنوان:</strong> ${config.address}</div>
      </div>
      <div>
        <div><strong>العميل:</strong> ${order.customerName}</div>
        <div><strong>البريد الإلكتروني:</strong> ${order.customerEmail}</div>
        <div><strong>الرقم الضريبي للعميل:</strong> ${order.customerTaxId || 'غير مسجل'}</div>
        <div><strong>بوابة الدفع:</strong> ${order.gateway}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>البند / الخدمة</th><th>الكمية</th><th>السعر قبل الضريبة</th><th>ضريبة القيمة المضافة (${order.vatRatePct}%)</th><th>الإجمالي</th></tr></thead>
      <tbody>
        <tr>
          <td>${order.planName}</td>
          <td>1</td>
          <td>${order.subtotal.toLocaleString()} ${order.currency}</td>
          <td>${order.vatAmount.toLocaleString()} ${order.currency}</td>
          <td><strong>${order.totalAmount.toLocaleString()} ${order.currency}</strong></td>
        </tr>
      </tbody>
    </table>
    <div class="totals">
      <div><span>الإجمالي الفرعي:</span><span>${order.subtotal.toLocaleString()} ${order.currency}</span></div>
      <div><span>ضريبة القيمة المضافة (${order.vatRatePct}%):</span><span>${order.vatAmount.toLocaleString()} ${order.currency}</span></div>
      <div class="grand"><span>الإجمالي المستحق:</span><span>${order.totalAmount.toLocaleString()} ${order.currency}</span></div>
    </div>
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
  }, 450);
}
