import { useState, useEffect } from 'react';
import {
  RefreshCw,
  Download,
  Plus,
  Trash2,
  TrendingUp,
  FileText,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Save,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  CURRENCIES,
  BANK_PRESETS,
  fetchLiveRate,
  calculatePayoutComparison,
  generateExportInvoicePdf,
} from './engines/fxEngine';
import {
  clampNumber,
  sanitizeText,
  loadSafeStorage,
  saveSafeStorage,
  clearSafeStorage,
} from './utils/security.jsx';

const PROFILE_STORAGE_KEY = 'kitflowz_exporter_profile_v1';

export default function FxWorkbench() {
  const [activeTab, setActiveTab] = useState('calculator');
  const [currency, setCurrency] = useState('USD');
  const [amount, setAmount] = useState(2500);
  const [rate, setRate] = useState(93.45);
  const [rateMeta, setRateMeta] = useState({ source: 'Default', date: '' });
  const [loadingRate, setLoadingRate] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // Opt-in localStorage profile
  const savedProfile = loadSafeStorage(PROFILE_STORAGE_KEY, {
    senderName: '',
    senderAddress: '',
    senderGstin: '',
    lutNumber: '',
  });
  const [saveProfileLocally, setSaveProfileLocally] = useState(
    Boolean(savedProfile.senderName || savedProfile.senderGstin || savedProfile.lutNumber)
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // Invoice State
  const [invoice, setInvoice] = useState({
    invoiceNumber: 'INV-2026-001',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    status: 'Draft',
    senderName: savedProfile.senderName,
    senderAddress: savedProfile.senderAddress,
    senderGstin: savedProfile.senderGstin,
    lutNumber: savedProfile.lutNumber,
    clientName: '',
    clientAddress: '',
    taxMode: 'lut',
    showInrNote: true,
    notes: BANK_PRESETS[0].text,
    items: [{ description: 'Software Development & Consulting Services', sac: '998314', qty: 1, rate: 2500 }],
  });

  const loadRate = async (curr, isManualClick = false) => {
    if (isManualClick && cooldown) return;
    setLoadingRate(true);
    if (isManualClick) {
      setCooldown(true);
      setTimeout(() => setCooldown(false), 4000);
    }

    try {
      const res = await fetchLiveRate(curr, 'INR');
      setRate(res.rate);
      setRateMeta({ source: res.source, date: res.date });
    } catch {
      setRateMeta((prev) => ({ ...prev, source: 'Manual / Offline Fallback' }));
    } finally {
      setLoadingRate(false);
    }
  };

  useEffect(() => {
    loadRate(currency, false);
  }, [currency]);

  // Persist business profile if opt-in is checked
  useEffect(() => {
    if (saveProfileLocally) {
      saveSafeStorage(PROFILE_STORAGE_KEY, {
        senderName: invoice.senderName,
        senderAddress: invoice.senderAddress,
        senderGstin: invoice.senderGstin,
        lutNumber: invoice.lutNumber,
      });
    } else {
      clearSafeStorage(PROFILE_STORAGE_KEY);
    }
  }, [
    saveProfileLocally,
    invoice.senderName,
    invoice.senderAddress,
    invoice.senderGstin,
    invoice.lutNumber,
  ]);

  const numericAmount = clampNumber(amount, 0, 100000000, 0);
  const numericRate = clampNumber(rate, 0.01, 10000, 93.45);
  const comparisons = calculatePayoutComparison(numericAmount, numericRate);
  const bestInr = comparisons[0]?.netInr || 0;
  const worstInr = comparisons[comparisons.length - 1]?.netInr || 0;
  const spreadRange = Math.max(1, bestInr - worstInr);

  // Sync FX amount & currency into Export Invoice Builder
  const handleUseInInvoice = () => {
    const updatedItems = [...invoice.items];
    if (updatedItems.length > 0) {
      updatedItems[0] = { ...updatedItems[0], rate: numericAmount };
    }
    setInvoice({ ...invoice, items: updatedItems });
    setActiveTab('invoice');
  };

  // Invoice Live Totals
  const invoiceSubtotal = invoice.items.reduce(
    (sum, item) => sum + clampNumber(item.qty, 0, 100000, 0) * clampNumber(item.rate, 0, 100000000, 0),
    0
  );
  const invoiceGst = invoice.taxMode === 'gst18' ? invoiceSubtotal * 0.18 : 0;
  const invoiceGrandTotal = invoiceSubtotal + invoiceGst;
  const invoiceInrTotal = invoiceGrandTotal * numericRate;

  const updateItem = (index, field, value) => {
    const updated = [...invoice.items];
    if (field === 'qty' || field === 'rate') {
      updated[index][field] = value === '' ? '' : Math.max(0, Number(value));
    } else {
      updated[index][field] = sanitizeText(value, field === 'sac' ? 15 : 140);
    }
    setInvoice({ ...invoice, items: updated });
  };

  const addItem = () => {
    if (invoice.items.length >= 25) return;
    setInvoice({
      ...invoice,
      items: [...invoice.items, { description: '', sac: '998314', qty: 1, rate: 0 }],
    });
  };

  const removeItem = (index) => {
    if (invoice.items.length === 1) return;
    setInvoice({
      ...invoice,
      items: invoice.items.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('calculator')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'calculator'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4 shrink-0" />
          FX Payout & Fee Comparator
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('invoice')}
          className={`flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'invoice'
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          Export / GST LUT Invoice Builder
        </button>
      </div>

      {/* TAB 1: FX FEE & PAYOUT COMPARATOR */}
      {activeTab === 'calculator' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Client Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Invoice Amount ({currency})
              </label>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="100000000"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-semibold text-slate-700">Mid-Market Rate (₹)</label>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {rateMeta.source} {rateMeta.date ? `• ${rateMeta.date}` : ''}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  value={rate}
                  onChange={(e) => {
                    setRate(e.target.value);
                    setRateMeta({ source: 'Manual Override', date: '' });
                  }}
                  className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => loadRate(currency, true)}
                  disabled={loadingRate || cooldown}
                  aria-label="Refresh Live FX Rate"
                  title={cooldown ? 'Please wait a few seconds before refreshing' : 'Refresh Live Rate'}
                  className="px-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 text-slate-700 ${loadingRate ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Action Bar + Disclaimer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-indigo-50/70 border border-indigo-100 px-4 py-3 rounded-xl">
            <p className="text-xs text-slate-600 flex items-start gap-1.5">
              <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                Fee comparisons use standard published tier estimates (including 18% Indian GST on FX/service fees where applicable).
              </span>
            </p>
            <button
              type="button"
              onClick={handleUseInInvoice}
              className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3.5 py-2.5 min-h-[40px] rounded-lg shrink-0 transition-colors"
            >
              Use {currency} {numericAmount.toLocaleString()} in Export Invoice
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Comparison Cards with Relative Bars & Expandable Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Estimated Net INR in Your Bank Account
              </h3>
              <span className="text-xs text-slate-500">Click any row for fee breakdown</span>
            </div>

            {comparisons.map((item, idx) => {
              // Relative visual scaling so ₹2,000–₹15,000 differences are clearly visible
              const relativePct =
                bestInr === worstInr
                  ? 100
                  : Math.round(35 + ((item.netInr - worstInr) / spreadRange) * 65);
              const diffFromBest = bestInr - item.netInr;
              const isExpanded = expandedId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border transition-colors ${
                    idx === 0 ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="w-full text-left p-4 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900">{item.name}</span>
                        {idx === 0 && (
                          <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                            Highest Payout
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <div className="sm:text-right">
                          <div className="text-base font-bold text-slate-900">
                            ₹{item.netInr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </div>
                          <div className="text-xs text-slate-600">
                            Eff. ₹{item.effectiveRate.toFixed(2)}/{currency} • Total Loss: ₹
                            {item.totalFeeInr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            {diffFromBest > 1 && (
                              <span className="font-semibold text-rose-700 ml-1.5">
                                (-₹{diffFromBest.toLocaleString('en-IN', { maximumFractionDigits: 0 })} vs best)
                              </span>
                            )}
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                      </div>
                    </div>

                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          idx === 0 ? 'bg-emerald-500' : 'bg-indigo-500'
                        }`}
                        style={{ width: `${relativePct}%` }}
                      />
                    </div>
                  </button>

                  {/* Expandable Fee Breakdown */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50/70 rounded-b-xl">
                      <div>
                        <div className="text-slate-500">FX Markup / Spread</div>
                        <div className="font-semibold text-slate-900">
                          ₹{item.breakdown.fxSpreadInr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.breakdown.spreadPct}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Transfer / Platform Fee</div>
                        <div className="font-semibold text-slate-900">
                          ₹{item.breakdown.platformFeeInr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">GST on Fees (18%)</div>
                        <div className="font-semibold text-slate-900">
                          ₹{item.breakdown.gstInr.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">FIRA / FIRC Compliance</div>
                        <div className="font-semibold text-slate-900">{item.firaNote}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: EXPORT INVOICE BUILDER */}
      {activeTab === 'invoice' && (
        <div className="space-y-5">
          {/* Top Metadata Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Number</label>
              <input
                type="text"
                maxLength={40}
                value={invoice.invoiceNumber}
                onChange={(e) => setInvoice({ ...invoice, invoiceNumber: sanitizeText(e.target.value, 40) })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Date</label>
              <input
                type="date"
                value={invoice.invoiceDate}
                onChange={(e) => setInvoice({ ...invoice, invoiceDate: e.target.value })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={invoice.dueDate}
                onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GST Export Treatment</label>
              <select
                value={invoice.taxMode}
                onChange={(e) => setInvoice({ ...invoice, taxMode: e.target.value })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              >
                <option value="lut">0% IGST (Export under LUT)</option>
                <option value="gst18">18% IGST (Standard)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Status</label>
              <select
                value={invoice.status}
                onChange={(e) => setInvoice({ ...invoice, status: e.target.value })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
          </div>

          {/* Exporter & Client Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border border-slate-200 rounded-xl space-y-3 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase text-slate-600">Your Details (Exporter)</h4>
                <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveProfileLocally}
                    onChange={(e) => {
                      setSaveProfileLocally(e.target.checked);
                      if (e.target.checked) {
                        setSavedNotice(true);
                        setTimeout(() => setSavedNotice(false), 2500);
                      }
                    }}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <Save className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Save locally in browser</span>
                </label>
              </div>
              {savedNotice && (
                <div className="text-[11px] text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved to your browser's localStorage only.
                </div>
              )}
              <input
                type="text"
                maxLength={100}
                placeholder="Your Name / Company Name"
                value={invoice.senderName}
                onChange={(e) => setInvoice({ ...invoice, senderName: sanitizeText(e.target.value, 100) })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              />
              <textarea
                rows={2}
                maxLength={250}
                placeholder="Full Business Address, State, India"
                value={invoice.senderAddress}
                onChange={(e) => setInvoice({ ...invoice, senderAddress: sanitizeText(e.target.value, 250) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-base sm:text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={30}
                  placeholder="GSTIN (Optional)"
                  value={invoice.senderGstin}
                  onChange={(e) => setInvoice({ ...invoice, senderGstin: sanitizeText(e.target.value, 30) })}
                  className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
                />
                <input
                  type="text"
                  maxLength={50}
                  placeholder="LUT ARN Number"
                  value={invoice.lutNumber}
                  onChange={(e) => setInvoice({ ...invoice, lutNumber: sanitizeText(e.target.value, 50) })}
                  className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
                />
              </div>
            </div>

            <div className="p-4 border border-slate-200 rounded-xl space-y-3 bg-white">
              <h4 className="text-xs font-bold uppercase text-slate-600">Client Details (Bill To)</h4>
              <input
                type="text"
                maxLength={100}
                placeholder="Client Name / Company"
                value={invoice.clientName}
                onChange={(e) => setInvoice({ ...invoice, clientName: sanitizeText(e.target.value, 100) })}
                className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
              />
              <textarea
                rows={4}
                maxLength={250}
                placeholder="Client Address, Country, Tax ID / VAT"
                value={invoice.clientAddress}
                onChange={(e) => setInvoice({ ...invoice, clientAddress: sanitizeText(e.target.value, 250) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-base sm:text-sm"
              />
            </div>
          </div>

          {/* Line Items with Explicit Headers & Mobile Card Layout */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-slate-600">Line Items ({currency})</h4>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline min-h-[36px] px-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add Line Item
              </button>
            </div>

            {/* Desktop Column Headers */}
            <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-1 text-[11px] font-semibold uppercase text-slate-500">
              <div className="col-span-5">Description</div>
              <div className="col-span-2">SAC Code</div>
              <div className="col-span-2">Qty</div>
              <div className="col-span-2">Unit Rate ({currency})</div>
              <div className="col-span-1 text-center">Remove</div>
            </div>

            {invoice.items.map((item, idx) => (
              <div
                key={idx}
                className="p-3 sm:p-0 border sm:border-0 border-slate-200 rounded-xl bg-slate-50/60 sm:bg-transparent grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-2 items-center"
              >
                <div className="sm:col-span-5">
                  <label className="block sm:hidden text-[11px] font-semibold text-slate-500 mb-1">Description</label>
                  <input
                    type="text"
                    maxLength={140}
                    placeholder="Service Description"
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 sm:contents gap-2">
                  <div className="sm:col-span-2">
                    <label className="block sm:hidden text-[11px] font-semibold text-slate-500 mb-1">SAC</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={15}
                      placeholder="998314"
                      value={item.sac}
                      onChange={(e) => updateItem(idx, 'sac', e.target.value)}
                      className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block sm:hidden text-[11px] font-semibold text-slate-500 mb-1">Qty</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      placeholder="Qty"
                      value={item.qty}
                      onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                      className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block sm:hidden text-[11px] font-semibold text-slate-500 mb-1">Rate</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      placeholder="Rate"
                      value={item.rate}
                      onChange={(e) => updateItem(idx, 'rate', e.target.value)}
                      className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
                    />
                  </div>
                </div>
                <div className="sm:col-span-1 flex justify-end sm:justify-center">
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label="Remove line item"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Live Totals Summary Card */}
          <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={invoice.showInrNote}
                  onChange={(e) => setInvoice({ ...invoice, showInrNote: e.target.checked })}
                  className="rounded border-slate-600 text-indigo-500"
                />
                <span>Include INR Equivalent & Exchange Rate on PDF (for GST/FIRC bookkeeping)</span>
              </label>
              <div className="text-xs text-slate-400">
                Exchange Rate Applied: 1 {currency} = ₹{numericRate}
              </div>
            </div>
            <div className="sm:text-right space-y-0.5">
              <div className="text-xs text-slate-300">
                Subtotal: {currency} {invoiceSubtotal.toFixed(2)} • IGST:{' '}
                {invoice.taxMode === 'gst18' ? `${currency} ${invoiceGst.toFixed(2)}` : '0.00 (LUT)'}
              </div>
              <div className="text-lg font-bold text-emerald-400">
                Total Due: {currency} {invoiceGrandTotal.toFixed(2)}
              </div>
              {invoice.showInrNote && (
                <div className="text-xs text-indigo-300">
                  ≈ ₹{invoiceInrTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })} INR
                </div>
              )}
            </div>
          </div>

          {/* Bank Instruction Presets & Notes */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-700">Bank / Payment Instructions</label>
              <div className="flex flex-wrap gap-1.5">
                {BANK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setInvoice({ ...invoice, notes: preset.text })}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700"
                  >
                    + {preset.label.split(' ')[0]} Preset
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={2}
              maxLength={400}
              value={invoice.notes}
              onChange={(e) => setInvoice({ ...invoice, notes: sanitizeText(e.target.value, 400) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => generateExportInvoicePdf({ ...invoice, currency, exchangeRate: numericRate })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-3 min-h-[44px] rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Export Invoice PDF
          </button>
        </div>
      )}
    </div>
  );
}
