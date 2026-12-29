import * as THREE from 'three';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { clampNumber, sanitizeText } from '../utils/security.jsx';

export const MATERIALS = [
  { id: 'pla', name: 'PLA Standard', density: 1.24, defaultPricePerKg: 1100 },
  { id: 'petg', name: 'PETG Tough', density: 1.27, defaultPricePerKg: 1300 },
  { id: 'abs', name: 'ABS / ASA', density: 1.04, defaultPricePerKg: 1400 },
  { id: 'tpu', name: 'TPU Flexible', density: 1.21, defaultPricePerKg: 1800 },
  { id: 'resin', name: 'Standard UV Resin', density: 1.15, defaultPricePerKg: 2200 },
];

export const QUOTE_CURRENCIES = {
  INR: { symbol: '₹', rateFromInr: 1 },
  USD: { symbol: '$', rateFromInr: 1 / 93.45 },
  EUR: { symbol: '€', rateFromInr: 1 / 101.2 },
};

// Reconstructs Three.js BufferGeometry on the main thread from transferred worker buffers
export function buildGeometryFromWorkerMesh(meshData) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(meshData.positions, 3));
  if (meshData.normals) {
    geometry.setAttribute('normal', new THREE.BufferAttribute(meshData.normals, 3));
  } else {
    geometry.computeVertexNormals();
  }
  if (meshData.indices) {
    geometry.setIndex(new THREE.BufferAttribute(meshData.indices, 1));
  }
  geometry.computeBoundingBox();
  return geometry;
}

export function calculatePrintQuote(rawParams) {
  const weightGrams = clampNumber(rawParams.weightGrams, 0, 100000, 0);
  const filamentPricePerKg = clampNumber(rawParams.filamentPricePerKg, 0, 1000000, 0);
  const wasteFactorPct = clampNumber(rawParams.wasteFactorPct, 0, 200, 0);
  const printTimeHours = clampNumber(rawParams.printTimeHours, 0, 10000, 0);
  const printerWattage = clampNumber(rawParams.printerWattage, 0, 10000, 0);
  const electricityRatePerKwh = clampNumber(rawParams.electricityRatePerKwh, 0, 500, 0);
  const machineHourlyRate = clampNumber(rawParams.machineHourlyRate, 0, 50000, 0);
  const laborMinutes = clampNumber(rawParams.laborMinutes, 0, 10000, 0);
  const laborHourlyRate = clampNumber(rawParams.laborHourlyRate, 0, 50000, 0);
  const failureRiskPct = clampNumber(rawParams.failureRiskPct, 0, 200, 0);
  const profitMarginPct = clampNumber(rawParams.profitMarginPct, 0, 1000, 0);
  const quantity = clampNumber(rawParams.quantity, 1, 100000, 1);

  const packagingPerUnit = clampNumber(rawParams.packagingPerUnit, 0, 100000, 0);
  const shippingTotal = clampNumber(rawParams.shippingTotal, 0, 1000000, 0);
  const marketplaceFeePct = clampNumber(rawParams.marketplaceFeePct, 0, 60, 0);
  const gstPct = clampNumber(rawParams.gstPct, 0, 50, 0);
  const conversionMultiplier = clampNumber(rawParams.conversionMultiplier, 0.0001, 10000, 1);

  const effectiveGrams = weightGrams * (1 + wasteFactorPct / 100);
  const filamentCostInr = (effectiveGrams / 1000) * filamentPricePerKg;
  const electricityCostInr = (printerWattage / 1000) * printTimeHours * electricityRatePerKwh;
  const machineWearCostInr = printTimeHours * machineHourlyRate;
  const laborCostInr = (laborMinutes / 60) * laborHourlyRate;

  const manufacturingBaseInr = filamentCostInr + electricityCostInr + machineWearCostInr + laborCostInr;
  const riskBufferInr = manufacturingBaseInr * (failureRiskPct / 100);
  const trueUnitCostInr = manufacturingBaseInr + riskBufferInr + packagingPerUnit;

  const unitBeforeFeesInr = trueUnitCostInr * (1 + profitMarginPct / 100);
  const batchBeforeFeesInr = unitBeforeFeesInr * quantity + shippingTotal;

  const feeDivisor = Math.max(0.1, 1 - marketplaceFeePct / 100);
  const batchPreTaxInr = batchBeforeFeesInr / feeDivisor;
  const marketplaceFeeInr = batchPreTaxInr - batchBeforeFeesInr;

  const gstAmountInr = batchPreTaxInr * (gstPct / 100);
  const grandTotalInr = batchPreTaxInr + gstAmountInr;
  const unitSellPriceInr = grandTotalInr / quantity;
  const netProfitInr = batchBeforeFeesInr - (trueUnitCostInr * quantity + shippingTotal);

  const c = (val) => Number((val * conversionMultiplier).toFixed(2));

  return {
    effectiveGrams: Number(effectiveGrams.toFixed(1)),
    filamentCost: c(filamentCostInr),
    electricityCost: c(electricityCostInr),
    machineWearCost: c(machineWearCostInr),
    laborCost: c(laborCostInr),
    riskBuffer: c(riskBufferInr),
    packagingCost: c(packagingPerUnit),
    shippingTotal: c(shippingTotal),
    marketplaceFee: c(marketplaceFeeInr),
    gstAmount: c(gstAmountInr),
    trueUnitCost: c(trueUnitCostInr),
    unitSellPrice: c(unitSellPriceInr),
    totalSellPrice: c(grandTotalInr),
    totalProfit: c(netProfitInr),
  };
}

export function generatePrintQuotePdf(data) {
  const doc = new jsPDF();
  const quoteNumber = sanitizeText(data.quoteNumber || 'QT-2026-001', 30);
  const validUntil = sanitizeText(data.validUntil || '', 20);
  const leadTime = sanitizeText(data.leadTime || '3–5 Business Days', 40);
  const shopName = sanitizeText(data.shopName || '3D Print & Maker Studio', 100);
  const clientName = sanitizeText(data.clientName || 'Valued Client', 100);
  const partName = sanitizeText(data.partName || 'Custom 3D Printed Part', 100);
  const materialName = sanitizeText(data.materialName || 'PLA', 50);
  const notes = sanitizeText(data.notes || 'Prices include material, machine time, and quality inspection.', 300);
  const sym = data.currencySymbol || 'INR ';
  const b = data.breakdown;

  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text('3D PRINTING & MANUFACTURING QUOTE', 14, 20);

  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Quote #: ${quoteNumber}`, 14, 28);
  doc.text(`Issue Date: ${new Date().toISOString().split('T')[0]}`, 14, 33);
  if (validUntil) doc.text(`Valid Until: ${validUntil}`, 14, 38);
  doc.text(`Est. Lead Time: ${leadTime}`, 14, 43);

  doc.setTextColor(15, 23, 42);
  doc.setFont(undefined, 'bold');
  doc.text(`From: ${shopName}`, 120, 28);
  doc.setFont(undefined, 'normal');
  doc.text(`Prepared For: ${clientName}`, 120, 34);

  const dimsText = data.dimensionsMm
    ? `${data.dimensionsMm.x} x ${data.dimensionsMm.y} x ${data.dimensionsMm.z} mm`
    : 'Custom / G-Code';

  autoTable(doc, {
    startY: 52,
    head: [['Part / Model Name', 'Material', 'Dimensions', 'Weight/Unit', 'Qty', 'Unit Price', 'Line Total']],
    body: [
      [
        partName,
        materialName,
        dimsText,
        `${data.weightGrams} g`,
        data.quantity,
        `${sym}${b.unitSellPrice.toFixed(2)}`,
        `${sym}${(b.unitSellPrice * data.quantity).toFixed(2)}`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 8.5 },
  });

  const y = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  if (b.shippingTotal > 0) {
    doc.text(`Shipping & Handling: ${sym}${b.shippingTotal.toFixed(2)}`, 130, y);
  }
  if (b.gstAmount > 0) {
    doc.text(`Included Tax / GST: ${sym}${b.gstAmount.toFixed(2)}`, 130, y + 6);
  }
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text(`Grand Total: ${sym}${b.totalSellPrice.toLocaleString()}`, 130, y + 14);

  doc.setFont(undefined, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const noteLines = doc.splitTextToSize(`Terms & Notes: ${notes}`, 180);
  doc.text(noteLines, 14, y + 24);

  doc.save(`${quoteNumber.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`);
}
