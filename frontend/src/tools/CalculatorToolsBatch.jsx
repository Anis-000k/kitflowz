import { useState } from 'react';

export default function CalculatorToolsBatch({ toolId }) {
  // 1. Age / Percentage / Fraction / Ratio / Average states
  const [subTab, setSubTab] = useState('age');
  const [dob, setDob] = useState('2000-01-01');
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split('T')[0]);
  const [pctA, setPctA] = useState('18');
  const [pctB, setPctB] = useState('2500');
  const [num1, setNum1] = useState('24');
  const [den1, setDen1] = useState('36');
  const [avgList, setAvgList] = useState('78, 85, 92, 64, 88');

  // 2. Scientific Calculator states
  const [expr, setExpr] = useState('');
  const [sciResult, setSciResult] = useState('0');

  // 3. BMI / BMR / Calorie states
  const [gender, setGender] = useState('male');
  const [ageYrs, setAgeYrs] = useState('25');
  const [weightKg, setWeightKg] = useState('68');
  const [heightCm, setHeightCm] = useState('172');
  const [activity, setActivity] = useState('1.55');

  // 4. EMI / Loan / Compound Interest states
  const [principal, setPrincipal] = useState('500000');
  const [annualRate, setAnnualRate] = useState('9.5');
  const [tenureMonths, setTenureMonths] = useState('60');
  const [compFreq, setCompFreq] = useState('12');

  // 5. GST / Discount / Margin / Salary states
  const [bizTab, setBizTab] = useState('gst');
  const [basePrice, setBasePrice] = useState('10000');
  const [gstRate, setGstRate] = useState('18');
  const [gstMode, setGstMode] = useState('exclusive'); // 'exclusive' | 'inclusive'
  const [discountPct, setDiscountPct] = useState('20');
  const [costPrice, setCostPrice] = useState('7500');
  const [annualCtc, setAnnualCtc] = useState('600000');

  // 6. Unit Converter states
  const [unitCategory, setUnitCategory] = useState('length');
  const [unitVal, setUnitVal] = useState('10');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  // =========================================================================
  // 1. AGE / PERCENTAGE / FRACTION / RATIO / AVERAGE CALCULATOR
  // =========================================================================
  if (toolId.includes('age')) {
    const birth = new Date(dob);
    const target = new Date(asOfDate);
    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(target.getFullYear(), target.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.max(0, Math.floor((target - birth) / (1000 * 60 * 60 * 24)));

    const gcd = (a, b) => (!b ? Math.abs(a) : gcd(b, a % b));
    const g = gcd(Number(num1) || 0, Number(den1) || 1);

    const nums = avgList.split(',').map(Number).filter((n) => !isNaN(n));
    const sum = nums.reduce((s, v) => s + v, 0);
    const mean = nums.length ? sum / nums.length : 0;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'age', label: 'Age & Date' },
            { id: 'pct', label: 'Percentage' },
            { id: 'frac', label: 'Fraction & Ratio' },
            { id: 'avg', label: 'Average' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${subTab === t.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'age' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth</label>
                <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Age As Of Date</label>
                <input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>Exact Age: <strong>{Math.max(0, years)} Years, {Math.max(0, months)} Months, {Math.max(0, days)} Days</strong></div>
              <div>Total Days Lived: <strong>{totalDays.toLocaleString()} days</strong></div>
            </div>
          </div>
        )}

        {subTab === 'pct' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 max-w-md">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Value X (%)</label>
                <input type="number" value={pctA} onChange={(e) => setPctA(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Value Y</label>
                <input type="number" value={pctB} onChange={(e) => setPctB(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>{pctA}% of {pctB} = <strong>{((Number(pctA) * Number(pctB)) / 100).toFixed(2)}</strong></div>
              <div>{pctA} is what % of {pctB}? = <strong>{Number(pctB) ? ((Number(pctA) / Number(pctB)) * 100).toFixed(2) : 0}%</strong></div>
            </div>
          </div>
        )}

        {subTab === 'frac' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 max-w-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Numerator / A</label>
                <input type="number" value={num1} onChange={(e) => setNum1(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Denominator / B</label>
                <input type="number" value={den1} onChange={(e) => setDen1(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>Simplified Fraction / Ratio: <strong>{Number(num1) / g} / {Number(den1) / g}</strong> ({Number(num1) / g} : {Number(den1) / g})</div>
              <div>Decimal Value: <strong>{Number(den1) ? (Number(num1) / Number(den1)).toFixed(4) : 'Undefined'}</strong></div>
            </div>
          </div>
        )}

        {subTab === 'avg' && (
          <div className="space-y-4">
            <input
              type="text"
              value={avgList}
              onChange={(e) => setAvgList(e.target.value)}
              placeholder="Enter numbers separated by commas..."
              className="w-full max-w-md p-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>Count: <strong>{nums.length}</strong> • Sum: <strong>{sum.toFixed(2)}</strong></div>
              <div>Arithmetic Mean (Average): <strong>{mean.toFixed(2)}</strong></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. SCIENTIFIC CALCULATOR
  // =========================================================================
  if (toolId.includes('scientific')) {
    const appendToken = (tok) => setExpr((prev) => prev + tok);

    const evaluateExpr = () => {
      try {
        const sanitized = expr
          .replace(/π/g, 'Math.PI')
          .replace(/e/g, 'Math.E')
          .replace(/sin\(/g, 'Math.sin(')
          .replace(/cos\(/g, 'Math.cos(')
          .replace(/tan\(/g, 'Math.tan(')
          .replace(/log\(/g, 'Math.log10(')
          .replace(/ln\(/g, 'Math.log(')
          .replace(/√\(/g, 'Math.sqrt(')
          .replace(/\^/g, '**');

        if (!/^[0-9+\-*/().,MathPIEsincoagqrt\s]+$/.test(sanitized)) {
          setSciResult('Invalid Expression');
          return;
        }
        const val = Function(`"use strict"; return (${sanitized})`)();
        setSciResult(Number.isFinite(val) ? String(Number(val.toFixed(8))) : 'Error');
      } catch {
        setSciResult('Syntax Error');
      }
    };

    const keys = [
      'sin(', 'cos(', 'tan(', '√(',
      'log(', 'ln(', '(', ')',
      '7', '8', '9', '/',
      '4', '5', '6', '*',
      '1', '2', '3', '-',
      '0', '.', 'π', '+',
    ];

    return (
      <div className="max-w-sm space-y-3 bg-slate-900 p-4 rounded-2xl text-white">
        <div className="bg-slate-800 p-3 rounded-xl text-right space-y-1">
          <input
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="0"
            className="w-full bg-transparent text-right text-sm text-slate-300 font-mono focus:outline-none"
          />
          <div className="text-2xl font-mono font-bold text-emerald-400 truncate">{sciResult}</div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {keys.map((k) => (
            <button
              key={k}
              onClick={() => appendToken(k)}
              className="py-2.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-mono font-semibold"
            >
              {k}
            </button>
          ))}
          <button onClick={() => { setExpr(''); setSciResult('0'); }} className="py-2.5 bg-rose-600 hover:bg-rose-500 rounded-lg text-xs font-bold">
            AC
          </button>
          <button onClick={() => setExpr((p) => p.slice(0, -1))} className="py-2.5 bg-amber-600 hover:bg-amber-500 rounded-lg text-xs font-bold">
            DEL
          </button>
          <button onClick={evaluateExpr} className="col-span-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-bold">
            =
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. BMI / BMR / CALORIE CALCULATOR
  // =========================================================================
  if (toolId.includes('bmi')) {
    const w = Number(weightKg) || 0;
    const hM = (Number(heightCm) || 1) / 100;
    const bmi = w / (hM * hM);
    const bmiCategory =
      bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal Weight' : bmi < 30 ? 'Overweight' : 'Obese';

    const bmr =
      gender === 'male'
        ? 10 * w + 6.25 * Number(heightCm) - 5 * Number(ageYrs) + 5
        : 10 * w + 6.25 * Number(heightCm) - 5 * Number(ageYrs) - 161;

    const maintenance = Math.round(bmr * Number(activity));

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Age (Years)</label>
            <input type="number" value={ageYrs} onChange={(e) => setAgeYrs(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Weight (kg)</label>
            <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Height (cm)</label>
            <input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Activity Level</label>
            <select value={activity} onChange={(e) => setActivity(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="1.2">Sedentary</option>
              <option value="1.375">Light Exercise</option>
              <option value="1.55">Moderate (3–5d/wk)</option>
              <option value="1.725">Active (6–7d/wk)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
            <div className="text-xs font-semibold text-indigo-700">Body Mass Index (BMI)</div>
            <div className="text-2xl font-bold text-indigo-950 mt-1">{bmi.toFixed(1)}</div>
            <div className="text-xs font-semibold text-indigo-600 mt-0.5">{bmiCategory}</div>
          </div>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-xs font-semibold text-slate-500">Basal Metabolic Rate (BMR)</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{Math.round(bmr)} kcal</div>
            <div className="text-xs text-slate-500 mt-0.5">Calories burned at rest</div>
          </div>
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="text-xs font-semibold text-emerald-700">Daily Calorie Target</div>
            <div className="text-2xl font-bold text-emerald-950 mt-1">{maintenance} kcal</div>
            <div className="text-xs text-emerald-700 mt-0.5">Weight loss: ~{Math.max(1200, maintenance - 450)} kcal</div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. EMI / LOAN / INTEREST / COMPOUND INTEREST CALCULATOR
  // =========================================================================
  if (toolId.includes('emi')) {
    const p = Number(principal) || 0;
    const rate = Number(annualRate) || 0;
    const n = Math.max(1, Number(tenureMonths) || 1);
    const monthlyR = rate / 12 / 100;

    const emi =
      monthlyR === 0 ? p / n : (p * monthlyR * Math.pow(1 + monthlyR, n)) / (Math.pow(1 + monthlyR, n) - 1);
    const totalPayable = emi * n;
    const totalInterest = totalPayable - p;

    const years = n / 12;
    const freq = Number(compFreq);
    const compoundTotal = p * Math.pow(1 + rate / 100 / freq, freq * years);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Principal Amount (₹)</label>
            <input type="number" value={principal} onChange={(e) => setPrincipal(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Annual Interest Rate (%)</label>
            <input type="number" step="0.1" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tenure (Months)</label>
            <input type="number" value={tenureMonths} onChange={(e) => setTenureMonths(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Compounding Frequency</label>
            <select value={compFreq} onChange={(e) => setCompFreq(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="1">Yearly</option>
              <option value="4">Quarterly</option>
              <option value="12">Monthly</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1.5">
            <div className="text-xs font-bold uppercase text-slate-400">Loan EMI Breakdown</div>
            <div>Monthly EMI: <strong className="text-lg">₹{Math.round(emi).toLocaleString()}</strong></div>
            <div>Total Interest Payable: <strong>₹{Math.round(totalInterest).toLocaleString()}</strong></div>
            <div>Total Payment (Principal + Interest): <strong>₹{Math.round(totalPayable).toLocaleString()}</strong></div>
          </div>

          <div className="p-4 bg-indigo-950 text-sky-300 rounded-xl text-sm space-y-1.5">
            <div className="text-xs font-bold uppercase text-indigo-300">Compound Interest Growth ({years.toFixed(1)} Yrs)</div>
            <div>Maturity Value: <strong className="text-lg">₹{Math.round(compoundTotal).toLocaleString()}</strong></div>
            <div>Compound Interest Earned: <strong>₹{Math.round(compoundTotal - p).toLocaleString()}</strong></div>
            <div>Simple Interest Equivalent: <strong>₹{Math.round((p * rate * years) / 100).toLocaleString()}</strong></div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. GST / VAT / DISCOUNT / PROFIT MARGIN / SALARY CALCULATOR
  // =========================================================================
  if (toolId.includes('gst')) {
    const amt = Number(basePrice) || 0;
    const rate = Number(gstRate) || 0;
    const gstAmt =
      gstMode === 'exclusive' ? (amt * rate) / 100 : amt - amt / (1 + rate / 100);
    const netAmt = gstMode === 'exclusive' ? amt : amt - gstAmt;
    const grossAmt = gstMode === 'exclusive' ? amt + gstAmt : amt;

    const discountedPrice = amt - (amt * (Number(discountPct) || 0)) / 100;
    const profit = amt - (Number(costPrice) || 0);
    const marginPct = amt ? ((profit / amt) * 100).toFixed(2) : 0;

    const ctc = Number(annualCtc) || 0;
    const monthlyGross = ctc / 12;
    const epf = monthlyGross * 0.4 * 0.12;
    const profTax = 200;
    const monthlyTakeHome = Math.max(0, monthlyGross - epf - profTax);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'gst', label: 'GST / VAT Tax' },
            { id: 'discount', label: 'Discount & Margin' },
            { id: 'salary', label: 'CTC Salary Breakdown' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setBizTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${bizTab === t.id ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {bizTab === 'gst' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹)</label>
                <input type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">GST Slab (%)</label>
                <select value={gstRate} onChange={(e) => setGstRate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
                  <option value="5">5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                  <option value="28">28%</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tax Type</label>
                <select value={gstMode} onChange={(e) => setGstMode(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
                  <option value="exclusive">Add GST (Exclusive)</option>
                  <option value="inclusive">Remove GST (Inclusive)</option>
                </select>
              </div>
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>Net Pre-Tax Price: <strong>₹{netAmt.toFixed(2)}</strong></div>
              <div>Total GST ({rate}%): <strong>₹{gstAmt.toFixed(2)}</strong> (CGST: ₹{(gstAmt / 2).toFixed(2)} + SGST: ₹{(gstAmt / 2).toFixed(2)})</div>
              <div>Final Invoice Price: <strong>₹{grossAmt.toFixed(2)}</strong></div>
            </div>
          </div>
        )}

        {bizTab === 'discount' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Selling / MRP Price (₹)</label>
                <input type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Discount (%)</label>
                <input type="number" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Cost Price (₹)</label>
                <input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>Final Price After {discountPct}% Off: <strong>₹{discountedPrice.toFixed(2)}</strong> (You Save ₹{(amt - discountedPrice).toFixed(2)})</div>
              <div>Net Profit: <strong>₹{profit.toFixed(2)}</strong> • Profit Margin: <strong>{marginPct}%</strong></div>
            </div>
          </div>
        )}

        {bizTab === 'salary' && (
          <div className="space-y-4">
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Annual CTC (₹)</label>
              <input type="number" value={annualCtc} onChange={(e) => setAnnualCtc(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
              <div>Monthly Gross Salary: <strong>₹{Math.round(monthlyGross).toLocaleString()}</strong></div>
              <div>Est. Monthly Deductions (PF + PT): <strong>-₹{Math.round(epf + profTax).toLocaleString()}</strong></div>
              <div>Est. Monthly In-Hand Salary: <strong>₹{Math.round(monthlyTakeHome).toLocaleString()}</strong></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 6. UNIT / LENGTH / WEIGHT CONVERTER
  // =========================================================================
  const unitTables = {
    length: {
      label: 'Length',
      units: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    },
    weight: {
      label: 'Weight & Mass',
      units: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.0283495, ton: 1000 },
    },
    area: {
      label: 'Area',
      units: { sqm: 1, sqkm: 1000000, sqft: 0.092903, acre: 4046.86, hectare: 10000 },
    },
    data: {
      label: 'Digital Storage',
      units: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
    },
  };

  const activeUnits = unitTables[unitCategory].units;
  const baseInMetersOrKg = (Number(unitVal) || 0) * (activeUnits[fromUnit] || 1);
  const convertedVal = baseInMetersOrKg / (activeUnits[toUnit] || 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {Object.entries(unitTables).map(([key, obj]) => (
          <button
            key={key}
            onClick={() => {
              setUnitCategory(key);
              const keys = Object.keys(obj.units);
              setFromUnit(keys[0]);
              setToUnit(keys[1]);
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${unitCategory === key ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            {obj.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Value</label>
          <input type="number" value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">From Unit</label>
          <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
            {Object.keys(activeUnits).map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">To Unit</label>
          <select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
            {Object.keys(activeUnits).map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-base font-mono">
        {unitVal} {fromUnit} = <strong>{Number(convertedVal.toFixed(6))} {toUnit}</strong>
      </div>
    </div>
  );
}
