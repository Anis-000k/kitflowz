import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { sanitizeText, clampNumber } from '../utils/security.jsx';

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD'];

export const BANK_PRESETS = [
  {
    id: 'skydo',
    label: 'Skydo Virtual USD/EUR/GBP Receiving Account',
    text: 'Payment via Skydo Receiving Account (ACH / SEPA / Faster Payments). Zero-rated export of services under LUT.',
  },
  {
    id: 'wise',
    label: 'Wise Business Multi-Currency Details',
    text: 'Payment via Wise Business Local Account Details (ACH / Wire / SWIFT). Please include Invoice # in reference.',
  },
  {
    id: 'swift',
    label: 'Indian Bank SWIFT Wire (EEFC / Current A/c)',
    text: 'Remit via SWIFT Wire in foreign currency (Do not convert at intermediary bank). Purpose Code: P0802 (Software/IT Consulting).',
  },
];

// Zero-trust validated FX rate fetcher with local session cache
export async function fetchLiveRate(fromCurrency = 'USD', toCurrency = 'INR') {
  if (fromCurrency === toCurrency) {
    return {
      rate: 1,
      date: new Date().toISOString().split('T')[0],
      source: 'Parity',
      fetchedAt: Date.now(),
    };
  }

  const cacheKey = `kitflowz_fx_${fromCurrency}_${toCurrency}`;
  try {
    const cachedRaw = sessionStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      // Use 10-minute cache if fresh
      if (cached && Number.isFinite(cached.rate) && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
        return { ...cached, source: 'Cached (ECB/Frankfurter)' };
      }
    }
  } catch {
    // Ignore storage issues
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(
      `https://frankfurter.dev{encodeURIComponent(fromCurrency)}&symbols=${encodeURIComponent(toCurrency)}`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (!res.ok) throw new Error('FX API unavailable');
    const data = await res.json();
    const rate = Number(data?.rates?.[toCurrency]);

    // Bounds check: reject 0, negative, NaN, or extreme anomalies
    if (!Number.isFinite(rate) || rate <= 1 || rate >= 1000) {
      throw new Error('Invalid FX rate received');
    }

    const result = {
      rate: Number(rate.toFixed(4)),
      date: sanitizeText(data.date || new Date().toISOString().split('T')[0], 20),
      source: 'Live API (Frankfurter)',
      fetchedAt: Date.now(),
    };

    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(result));
    } catch {
      // Ignore
    }

    return result;
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

export function calculatePayoutComparison(rawAmount, rawRate) {
  const amount = clampNumber(rawAmount, 0, 100000000, 0);
  const midMarketRate = clampNumber(rawRate, 0.01, 10000, 93.45);
  const grossInr = amount * midMarketRate;

  const providers = [
    {
      id: 'skydo',
      name: 'Skydo (Flat Fee + Zero FX Markup)',
      firaNote: 'Free digital FIRA included automatically',
      calc: () => {
        const flatFeeForeign = amount === 0 ? 0 : amount <= 2000 ? 19 : amount <= 10000 ? 29 : amount * 0.003;
        const gstOnFeeForeign = flatFeeForeign * 0.18;
        const fxSpreadInr = 0;
        const platformFeeInr = flatFeeForeign * midMarketRate;
        const gstInr = gstOnFeeForeign * midMarketRate;
        const firaFeeInr = 0;
        const totalFeeInr = platformFeeInr + gstInr + fxSpreadInr + firaFeeInr;
        const netInr = Math.max(0, grossInr - totalFeeInr);
        return {
          netInr,
          effectiveRate: amount > 0 ? netInr / amount : 0,
          totalFeeInr,
          breakdown: {
            fxSpreadInr,
            platformFeeInr,
            gstInr,
            firaFeeInr,
            spreadPct: '0.00%',
          },
        };
      },
    },
    {
      id: 'wise',
      name: 'Wise Business (Mid-Market + ~0.65% Fee)',
      firaNote: 'e-FIRC available via partner bank (~₹0–₹300)',
      calc: () => {
        const fixedFee = amount > 0 ? 4.5 : 0;
        const variablePct = 0.0065;
        const feeForeign = fixedFee + amount * variablePct;
        const gstOnFeeForeign = feeForeign * 0.18;
        const fxSpreadInr = 0;
        const platformFeeInr = feeForeign * midMarketRate;
        const gstInr = gstOnFeeForeign * midMarketRate;
        const firaFeeInr = 0;
        const totalFeeInr = platformFeeInr + gstInr;
        const netInr = Math.max(0, grossInr - totalFeeInr);
        return {
          netInr,
          effectiveRate: amount > 0 ? netInr / amount : 0,
          totalFeeInr,
          breakdown: {
            fxSpreadInr,
            platformFeeInr,
            gstInr,
            firaFeeInr,
            spreadPct: '0.00% (Mid-market)',
          },
        };
      },
    },
    {
      id: 'swift',
      name: 'Indian Bank SWIFT Wire (~1.5% FX Spread)',
      firaNote: 'Bank e-FIRC certificate typically ₹500–₹1,200 + GST',
      calc: () => {
        const spreadRate = 0.015;
        const fxSpreadInr = grossInr * spreadRate;
        const platformFeeInr = amount > 0 ? 500 : 0;
        const firaFeeInr = amount > 0 ? 500 : 0;
        const gstInr = (platformFeeInr + firaFeeInr) * 0.18;
        const totalFeeInr = fxSpreadInr + platformFeeInr + firaFeeInr + gstInr;
        const netInr = Math.max(0, grossInr - totalFeeInr);
        return {
          netInr,
          effectiveRate: amount > 0 ? netInr / amount : 0,
          totalFeeInr,
          breakdown: {
            fxSpreadInr,
            platformFeeInr,
            gstInr,
            firaFeeInr,
            spreadPct: '~1.50% Bank TT Margin',
          },
        };
      },
    },
    {
      id: 'payoneer',
      name: 'Payoneer (~2.0% FX Spread)',
      firaNote: 'Digital FIRC included in dashboard',
      calc: () => {
        const spreadRate = 0.02;
        const fxSpreadInr = grossInr * spreadRate;
        const platformFeeInr = 0;
        const gstInr = 0;
        const firaFeeInr = 0;
        const totalFeeInr = fxSpreadInr;
        const netInr = Math.max(0, grossInr - totalFeeInr);
        return {
          netInr,
          effectiveRate: amount > 0 ? netInr / amount : 0,
          totalFeeInr,
          breakdown: {
            fxSpreadInr,
            platformFeeInr,
            gstInr,
            firaFeeInr,
            spreadPct: '~2.00% Above Mid-Market',
          },
        };
      },
    },
    {
      id: 'paypal',
      name: 'PayPal (4.4% Fee + ~3.5% FX Spread)',
      firaNote: 'FIRA issued via Citibank / partner bank',
      calc: () => {
        const feeForeign = amount > 0 ? amount * 0.044 + 0.3 : 0;
        const remainingForeign = Math.max(0, amount - feeForeign);
        const fxSpreadInr = remainingForeign * (midMarketRate * 0.035);
        const platformFeeInr = feeForeign * midMarketRate;
        const gstInr = platformFeeInr * 0.18;
        const firaFeeInr = 0;
        const totalFeeInr = platformFeeInr + fxSpreadInr + gstInr;
        const netInr = Math.max(0, grossInr - totalFeeInr);
        return {
          netInr,
          effectiveRate: amount > 0 ? netInr / amount : 0,
          totalFeeInr,
          breakdown: {
            fxSpreadInr,
            platformFeeInr,
            gstInr,
            firaFeeInr,
            spreadPct: '~3.50% Currency Conversion',
          },
        };
      },
    },
  ];

  return providers
    .map((p) => ({ id: p.id, name: p.name, firaNote: p.firaNote, ...p.calc() }))
    .sort((a, b) => b.netInr - a.netInr);
}

export function generateExportInvoicePdf(invoice) {
  const doc = new jsPDF();

  const invoiceNumber = sanitizeText(invoice.invoiceNumber || 'INV-2026-001', 40);
  const invoiceDate = sanitizeText(invoice.invoiceDate || '', 20);
  const dueDate = sanitizeText(invoice.dueDate || '', 20);
  const status = sanitizeText(invoice.status || 'Draft', 20);
  const senderName = sanitizeText(invoice.senderName || 'Your Business / Freelancer Name', 100);
  const senderAddress = sanitizeText(invoice.senderAddress || 'Your Address, City, State, India', 250);
  const senderGstin = sanitizeText(invoice.senderGstin || '', 30);
  const lutNumber = sanitizeText(invoice.lutNumber || '', 50);
  const clientName = sanitizeText(invoice.clientName || 'International Client Name', 100);
  const clientAddress = sanitizeText(invoice.clientAddress || 'Client Address, Country', 250);
  const currency = CURRENCIES.includes(invoice.currency) ? invoice.currency : 'USD';
  const exchangeRate = clampNumber(invoice.exchangeRate, 0.01, 10000, 93.45);
  const taxMode = invoice.taxMode === 'gst18' ? 'gst18' : 'lut';
  const notes = sanitizeText(invoice.notes || '', 400);

  // Header
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text('TAX INVOICE / EXPORT INVOICE', 14, 20);

  // Status Badge Text
  doc.setFontSize(9);
  doc.setTextColor(79, 70, 229);
  doc.text(`STATUS: ${status.toUpperCase()}`, 170, 20);

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  if (taxMode === 'lut') {
    doc.text('SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF IGST', 14, 26);
  }

  // Sender Info
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, 'bold');
  doc.text(senderName, 14, 36);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(71, 85, 105);
  const senderLines = doc.splitTextToSize(senderAddress, 95);
  doc.text(senderLines, 14, 41);

  let yOffset = 41 + senderLines.length * 5;
  if (senderGstin) {
    doc.text(`GSTIN: ${senderGstin}`, 14, yOffset);
    yOffset += 5;
  }
  if (lutNumber && taxMode === 'lut') {
    doc.text(`LUT ARN: ${lutNumber}`, 14, yOffset);
    yOffset += 5;
  }

  // Invoice Meta (Right)
  doc.setTextColor(15, 23, 42);
  doc.text(`Invoice #: ${invoiceNumber}`, 132, 36);
  doc.text(`Invoice Date: ${invoiceDate}`, 132, 42);
  doc.text(`Due Date: ${dueDate}`, 132, 48);
  doc.text(`FX Rate: 1 ${currency} = INR ${exchangeRate}`, 132, 54);

  // Bill To
  const billY = Math.max(yOffset + 6, 64);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('BILL TO:', 14, billY);
  doc.setFont(undefined, 'normal');
  doc.text(clientName, 14, billY + 5);
  doc.setTextColor(71, 85, 105);
  const clientLines = doc.splitTextToSize(clientAddress, 130);
  doc.text(clientLines, 14, billY + 10);

  // Line Items
  const tableStartY = billY + 14 + clientLines.length * 5;
  let subtotal = 0;

  const safeItems = Array.isArray(invoice.items) ? invoice.items.slice(0, 30) : [];
  const rows = safeItems.map((item, idx) => {
    const qty = clampNumber(item.qty, 0, 100000, 1);
    const rate = clampNumber(item.rate, 0, 100000000, 0);
    const lineTotal = qty * rate;
    subtotal += lineTotal;
    return [
      idx + 1,
      sanitizeText(item.description || 'Consulting / Export Service', 120),
      sanitizeText(item.sac || '998314', 15),
      qty,
      `${currency} ${rate.toFixed(2)}`,
      `${currency} ${lineTotal.toFixed(2)}`,
    ];
  });

  const gstAmount = taxMode === 'gst18' ? subtotal * 0.18 : 0;
  const grandTotal = subtotal + gstAmount;
  const inrEquivalent = grandTotal * exchangeRate;

  autoTable(doc, {
    startY: tableStartY,
    head: [['#', 'Description of Services', 'SAC', 'Qty', 'Unit Rate', 'Amount']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9 },
  });

  const finalY = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Subtotal: ${currency} ${subtotal.toFixed(2)}`, 132, finalY);
  doc.text(
    taxMode === 'gst18'
      ? `IGST (18%): ${currency} ${gstAmount.toFixed(2)}`
      : `IGST (0% - Export LUT): ${currency} 0.00`,
    132,
    finalY + 6
  );
  doc.setFont(undefined, 'bold');
  doc.text(`Total Due: ${currency} ${grandTotal.toFixed(2)}`, 132, finalY + 13);
  doc.setFont(undefined, 'normal');

  if (invoice.showInrNote !== false) {
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `INR Equivalent (Bookkeeping / FIRC): INR ${inrEquivalent.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
      132,
      finalY + 19
    );
  }

  if (notes) {
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.setFont(undefined, 'bold');
    doc.text('Payment / Bank Instructions:', 14, finalY + 28);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(71, 85, 105);
    const noteLines = doc.splitTextToSize(notes, 180);
    doc.text(noteLines, 14, finalY + 33);
  }

  doc.save(`${invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`);
}
