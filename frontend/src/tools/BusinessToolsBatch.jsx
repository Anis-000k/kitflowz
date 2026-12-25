import { useState } from 'react';
import { Plus, Trash2, Printer, Download, Copy, Check, RefreshCw } from 'lucide-react';

export default function BusinessToolsBatch({ toolId }) {
  const [copiedItem, setCopiedItem] = useState('');

  // 1. Invoice / Receipt / Quotation / PO states
  const [docType, setDocType] = useState('INVOICE');
  const [docNumber, setDocNumber] = useState('INV-2026-001');
  const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
  const [bizName, setBizName] = useState('KitFlowz Digital Solutions');
  const [bizAddress, setBizAddress] = useState('Guwahati, Assam • GSTIN: 18AABCU9603R1ZM');
  const [clientName, setClientName] = useState('Brahmaputra Traders');
  const [clientAddress, setClientAddress] = useState('Bilasipara, Assam');
  const [taxRate, setTaxRate] = useState(18);
  const [lineItems, setLineItems] = useState([
    { id: 1, desc: 'Website Design & Development', qty: 1, rate: 15000 },
    { id: 2, desc: 'SEO & Performance Setup', qty: 1, rate: 5000 },
  ]);

  // 2. Business Name Generator states
  const [brandKeyword, setBrandKeyword] = useState('Assam');
  const [brandStyle, setBrandStyle] = useState('modern');
  const [generatedNames, setGeneratedNames] = useState([]);

  // 3. Profit / Break-Even / Margin / Commission states
  const [sellingPrice, setSellingPrice] = useState('1200');
  const [unitCost, setUnitCost] = useState('700');
  const [fixedCosts, setFixedCosts] = useState('25000');
  const [unitsSold, setUnitsSold] = useState('100');
  const [commissionPct, setCommissionPct] = useState('5');

  // 4. Salary Slip / Payslip states
  const [empName, setEmpName] = useState('Rahul Das');
  const [empId, setEmpId] = useState('EMP-104');
  const [empDesignation, setEmpDesignation] = useState('Software Engineer');
  const [payMonth, setPayMonth] = useState('December 2026');
  const [basicPay, setBasicPay] = useState('30000');
  const [hraPay, setHraPay] = useState('12000');
  const [allowancePay, setAllowancePay] = useState('8000');
  const [pfDeduct, setPfDeduct] = useState('3600');
  const [taxDeduct, setTaxDeduct] = useState('200');

  // 5. Barcode Generator states
  const [barcodeText, setBarcodeText] = useState('KF-2026-8841');
  const [barcodeLabel, setBarcodeLabel] = useState('KitFlowz Product SKU');

  // 6. Business Card Maker states
  const [cardName, setCardName] = useState('Aarav Sharma');
  const [cardTitle, setCardTitle] = useState('Founder & Managing Director');
  const [cardPhone, setCardPhone] = useState('+91 98765 43210');
  const [cardEmail, setCardEmail] = useState('hello@kitflowz.com');
  const [cardWeb, setCardWeb] = useState('kitflowz.com');
  const [cardTheme, setCardTheme] = useState('indigo'); // 'indigo' | 'emerald' | 'slate'

  const copyText = (val) => {
    navigator.clipboard.writeText(val);
    setCopiedItem(val);
    setTimeout(() => setCopiedItem(''), 1500);
  };

  // =========================================================================
  // 1. INVOICE / RECEIPT / QUOTATION / PURCHASE ORDER GENERATOR
  // =========================================================================
  if (toolId.includes('invoice')) {
    const addRow = () =>
      setLineItems((prev) => [...prev, { id: Date.now(), desc: 'New Item / Service', qty: 1, rate: 1000 }]);

    const updateRow = (id, field, value) =>
      setLineItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));

    const removeRow = (id) =>
      setLineItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));

    const subtotal = lineItems.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0), 0);
    const taxAmount = (subtotal * (Number(taxRate) || 0)) / 100;
    const grandTotal = subtotal + taxAmount;

    return (
      <div className="space-y-6">
        {/* Controls */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Document Type</label>
              <select value={docType} onChange={(e) => setDocType(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white font-semibold">
                <option value="INVOICE">Tax Invoice</option>
                <option value="RECEIPT">Payment Receipt</option>
                <option value="QUOTATION">Quotation / Estimate</option>
                <option value="PURCHASE ORDER">Purchase Order</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Document #</label>
              <input type="text" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
              <input type="date" value={docDate} onChange={(e) => setDocDate(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">GST / Tax (%)</label>
              <input type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <input type="text" value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Your Business Name" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
              <input type="text" value={bizAddress} onChange={(e) => setBizAddress(e.target.value)} placeholder="Your Address / GSTIN" className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white" />
            </div>
            <div className="space-y-2">
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client / Vendor Name" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
              <input type="text" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} placeholder="Client Address" className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white" />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-slate-500">Line Items</div>
            {lineItems.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.desc}
                  onChange={(e) => updateRow(item.id, 'desc', e.target.value)}
                  className="col-span-6 p-2 border border-slate-300 rounded-lg text-xs bg-white"
                />
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => updateRow(item.id, 'qty', e.target.value)}
                  className="col-span-2 p-2 border border-slate-300 rounded-lg text-xs bg-white"
                />
                <input
                  type="number"
                  value={item.rate}
                  onChange={(e) => updateRow(item.id, 'rate', e.target.value)}
                  className="col-span-3 p-2 border border-slate-300 rounded-lg text-xs bg-white"
                />
                <button onClick={() => removeRow(item.id)} className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button onClick={addRow} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline pt-1">
              <Plus className="w-3.5 h-3.5" /> Add Another Item
            </button>
          </div>
        </div>

        {/* Printable Document Preview */}
        <div className="p-6 bg-white border-2 border-slate-200 rounded-xl space-y-5 shadow-sm">
          <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{bizName}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{bizAddress}</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded">
                {docType}
              </span>
              <div className="text-xs text-slate-600 mt-1 font-mono">#{docNumber} • {docDate}</div>
            </div>
          </div>

          <div className="text-xs">
            <div className="text-slate-400 uppercase font-bold">Bill To / Party:</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">{clientName}</div>
            <div className="text-slate-600">{clientAddress}</div>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 uppercase">
                <th className="py-2 px-3">Description</th>
                <th className="py-2 px-3 text-right">Qty</th>
                <th className="py-2 px-3 text-right">Rate</th>
                <th className="py-2 px-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lineItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 px-3 font-medium text-slate-800">{item.desc}</td>
                  <td className="py-2 px-3 text-right">{item.qty}</td>
                  <td className="py-2 px-3 text-right">₹{Number(item.rate).toLocaleString()}</td>
                  <td className="py-2 px-3 text-right font-semibold">
                    ₹{((Number(item.qty) || 0) * (Number(item.rate) || 0)).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-60 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST ({taxRate}%):</span>
                <span>₹{taxAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-300">
                <span>Grand Total:</span>
                <span>₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg"
          >
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. BUSINESS NAME GENERATOR
  // =========================================================================
  if (toolId.includes('name-generator')) {
    const generateNames = () => {
      const k = brandKeyword.trim() || 'Nova';
      const banks = {
        modern: ['Flow', 'Labs', 'Stack', 'Pulse', 'Sync', 'Grid', 'Vibe', 'Wave', 'Cloud', 'Spark', 'Nest', 'Core'],
        corporate: ['Enterprises', 'Holdings', 'Solutions', 'Group', 'Associates', 'Ventures', 'Global', 'Systems', 'Partners', 'Capital', 'Industries', 'Corp'],
        creative: ['Studio', 'Craft', 'House', 'Works', 'Forge', 'Mint', 'Canvas', 'Bloom', ' Loom', 'Haven', 'Roots', 'Story'],
      };
      const suffixes = banks[brandStyle] || banks.modern;
      const results = suffixes.map((suf, i) => (i % 3 === 0 ? `The ${k} ${suf.trim()}` : `${k} ${suf.trim()}`));
      setGeneratedNames(results);
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
          <input
            type="text"
            value={brandKeyword}
            onChange={(e) => setBrandKeyword(e.target.value)}
            placeholder="Enter keyword (e.g. Tech, Green)..."
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <select value={brandStyle} onChange={(e) => setBrandStyle(e.target.value)} className="p-2.5 border border-slate-300 rounded-lg text-sm">
            <option value="modern">Modern / Tech Startup</option>
            <option value="corporate">Corporate / Agency</option>
            <option value="creative">Creative / Boutique</option>
          </select>
          <button onClick={generateNames} className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <RefreshCw className="w-3.5 h-3.5" /> Generate Names
          </button>
        </div>

        {generatedNames.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {generatedNames.map((name) => (
              <div
                key={name}
                onClick={() => copyText(name)}
                className="p-3.5 bg-slate-50 border border-slate-200 hover:border-indigo-500 rounded-xl flex items-center justify-between cursor-pointer"
              >
                <span className="text-sm font-bold text-slate-800">{name}</span>
                {copiedItem === name ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-400" />}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 3. PROFIT / LOSS / BREAK-EVEN / MARKUP / MARGIN / COMMISSION CALCULATOR
  // =========================================================================
  if (toolId.includes('profit')) {
    const sp = Number(sellingPrice) || 0;
    const cp = Number(unitCost) || 0;
    const fc = Number(fixedCosts) || 0;
    const qty = Number(unitsSold) || 0;
    const commRate = Number(commissionPct) || 0;

    const unitProfit = sp - cp;
    const totalRevenue = sp * qty;
    const commissionAmt = (totalRevenue * commRate) / 100;
    const netProfit = unitProfit * qty - fc - commissionAmt;
    const margin = sp ? ((unitProfit / sp) * 100).toFixed(2) : 0;
    const markup = cp ? ((unitProfit / cp) * 100).toFixed(2) : 0;
    const breakEvenUnits = unitProfit > 0 ? Math.ceil(fc / unitProfit) : 'N/A';

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Selling Price / Unit (₹)</label>
            <input type="number" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cost / Unit (₹)</label>
            <input type="number" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Fixed Costs (₹)</label>
            <input type="number" value={fixedCosts} onChange={(e) => setFixedCosts(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Units Sold</label>
            <input type="number" value={unitsSold} onChange={(e) => setUnitsSold(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Commission (%)</label>
            <input type="number" value={commissionPct} onChange={(e) => setCommissionPct(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className={`p-4 rounded-xl border ${netProfit >= 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'}`}>
            <div className="text-xs font-semibold opacity-75">Net Profit / Loss</div>
            <div className="text-2xl font-bold mt-1">₹{netProfit.toLocaleString()}</div>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-xs font-semibold text-slate-500">Profit Margin / Markup</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{margin}% / {markup}%</div>
          </div>
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
            <div className="text-xs font-semibold text-indigo-700">Break-Even Point</div>
            <div className="text-xl font-bold text-indigo-950 mt-1">{breakEvenUnits} units</div>
            <div className="text-[11px] text-indigo-600">Commission: ₹{commissionAmt.toLocaleString()}</div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. SALARY SLIP / PAYSLIP GENERATOR
  // =========================================================================
  if (toolId.includes('salary-slip')) {
    const grossEarnings = (Number(basicPay) || 0) + (Number(hraPay) || 0) + (Number(allowancePay) || 0);
    const totalDeductions = (Number(pfDeduct) || 0) + (Number(taxDeduct) || 0);
    const netSalary = grossEarnings - totalDeductions;

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <input type="text" value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Company Name" className="p-2 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Employee Name" className="p-2 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={empDesignation} onChange={(e) => setEmpDesignation(e.target.value)} placeholder="Designation" className="p-2 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={payMonth} onChange={(e) => setPayMonth(e.target.value)} placeholder="Pay Month" className="p-2 border border-slate-300 rounded-lg text-sm bg-white" />

          <div>
            <label className="block text-[11px] font-semibold text-slate-500">Basic Salary (₹)</label>
            <input type="number" value={basicPay} onChange={(e) => setBasicPay(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500">HRA (₹)</label>
            <input type="number" value={hraPay} onChange={(e) => setHraPay(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500">Special Allowance (₹)</label>
            <input type="number" value={allowancePay} onChange={(e) => setAllowancePay(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500">EPF + Tax Deductions (₹)</label>
            <div className="flex gap-1">
              <input type="number" value={pfDeduct} onChange={(e) => setPfDeduct(e.target.value)} className="w-1/2 p-2 border border-slate-300 rounded-lg text-sm bg-white" />
              <input type="number" value={taxDeduct} onChange={(e) => setTaxDeduct(e.target.value)} className="w-1/2 p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white border-2 border-slate-200 rounded-xl space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <div>
              <h3 className="font-bold text-lg text-slate-900">{bizName}</h3>
              <p className="text-xs text-slate-500">Payslip for {payMonth}</p>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold text-slate-800">{empName} ({empId})</div>
              <div className="text-slate-500">{empDesignation}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5 border p-3 rounded-lg">
              <div className="font-bold uppercase text-emerald-700 border-b pb-1">Earnings</div>
              <div className="flex justify-between"><span>Basic Pay:</span><span>₹{Number(basicPay).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>HRA:</span><span>₹{Number(hraPay).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Allowances:</span><span>₹{Number(allowancePay).toLocaleString()}</span></div>
              <div className="flex justify-between font-bold pt-1 border-t"><span>Gross Earnings:</span><span>₹{grossEarnings.toLocaleString()}</span></div>
            </div>

            <div className="space-y-1.5 border p-3 rounded-lg">
              <div className="font-bold uppercase text-rose-700 border-b pb-1">Deductions</div>
              <div className="flex justify-between"><span>Provident Fund (EPF):</span><span>₹{Number(pfDeduct).toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Professional Tax / TDS:</span><span>₹{Number(taxDeduct).toLocaleString()}</span></div>
              <div className="flex justify-between font-bold pt-1 border-t"><span>Total Deductions:</span><span>₹{totalDeductions.toLocaleString()}</span></div>
            </div>
          </div>

          <div className="p-3 bg-indigo-50 rounded-lg flex justify-between items-center">
            <span className="text-sm font-bold text-indigo-950">Net Take-Home Salary:</span>
            <span className="text-xl font-bold text-indigo-700">₹{netSalary.toLocaleString()}</span>
          </div>

          <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg">
            <Printer className="w-3.5 h-3.5" /> Print / Save Payslip
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. BARCODE GENERATOR (Canvas PNG Download)
  // =========================================================================
  if (toolId.includes('barcode')) {
    const downloadBarcodePng = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 520;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 520, 200);

      // Deterministic bar pattern from input characters
      const text = barcodeText || '1234567890';
      let x = 40;
      ctx.fillStyle = '#0f172a';
      for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        for (let bit = 0; bit < 7; bit++) {
          const isBar = ((code >> bit) & 1) === 1 || bit % 2 === 0;
          const w = ((code + bit) % 3) + 2;
          if (isBar && x + w < 480) {
            ctx.fillRect(x, 30, w, 110);
          }
          x += w + 2;
        }
      }

      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text, 260, 165);
      if (barcodeLabel) {
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.fillText(barcodeLabel, 260, 185);
      }

      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `barcode-${text}.png`;
      a.click();
    };

    return (
      <div className="max-w-md space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Barcode Value / SKU / Number</label>
          <input type="text" value={barcodeText} onChange={(e) => setBarcodeText(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Optional Sub-Label</label>
          <input type="text" value={barcodeLabel} onChange={(e) => setBarcodeLabel(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <button onClick={downloadBarcodePng} className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
          <Download className="w-4 h-4" /> Download Barcode PNG
        </button>
      </div>
    );
  }

  // =========================================================================
  // 6. BUSINESS CARD MAKER (Canvas PNG Export)
  // =========================================================================
  const themes = {
    indigo: { bg: '#1e1b4b', accent: '#6366f1', sub: '#c7d2fe' },
    emerald: { bg: '#064e3b', accent: '#10b981', sub: '#a7f3d0' },
    slate: { bg: '#0f172a', accent: '#38bdf8', sub: '#cbd5e1' },
  };
  const activeTheme = themes[cardTheme];

  const downloadBusinessCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1050;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = activeTheme.bg;
    ctx.fillRect(0, 0, 1050, 600);

    ctx.fillStyle = activeTheme.accent;
    ctx.fillRect(0, 0, 28, 600);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(cardName, 80, 190);

    ctx.fillStyle = activeTheme.sub;
    ctx.font = '28px sans-serif';
    ctx.fillText(cardTitle, 80, 240);

    ctx.fillStyle = activeTheme.accent;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(bizName, 80, 330);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '24px sans-serif';
    ctx.fillText(`${cardPhone}  |  ${cardEmail}  |  ${cardWeb}`, 80, 500);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'kitflowz-business-card.png';
    a.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Full Name" className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={cardTitle} onChange={(e) => setCardTitle(e.target.value)} placeholder="Job Title" className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={bizName} onChange={(e) => setBizName(e.target.value)} placeholder="Company Name" className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={cardPhone} onChange={(e) => setCardPhone(e.target.value)} placeholder="Phone Number" className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={cardEmail} onChange={(e) => setCardEmail(e.target.value)} placeholder="Email Address" className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <input type="text" value={cardWeb} onChange={(e) => setCardWeb(e.target.value)} placeholder="Website" className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <span className="text-xs font-semibold text-slate-600">Card Theme:</span>
          {['indigo', 'emerald', 'slate'].map((t) => (
            <button
              key={t}
              onClick={() => setCardTheme(t)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize border ${cardTheme === t ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div
          style={{ backgroundColor: activeTheme.bg, borderLeft: `10px solid ${activeTheme.accent}` }}
          className="p-6 rounded-xl text-white shadow-md space-y-4"
        >
          <div>
            <div className="text-xl font-bold">{cardName}</div>
            <div style={{ color: activeTheme.sub }} className="text-xs">{cardTitle}</div>
          </div>
          <div style={{ color: activeTheme.accent }} className="text-sm font-bold">{bizName}</div>
          <div className="text-[11px] text-slate-200 pt-2 border-t border-white/10">
            {cardPhone} • {cardEmail} • {cardWeb}
          </div>
        </div>

        <button
          onClick={downloadBusinessCard}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
        >
          <Download className="w-4 h-4" /> Download High-Res Card (1050×600 PNG)
        </button>
      </div>
    </div>
  );
}
