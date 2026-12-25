import { useState } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';

export default function MathToolsBatch({ toolId }) {
  const [copied, setCopied] = useState(false);

  // 1. Prime Checker & Generator states
  const [primeCheckNum, setPrimeCheckNum] = useState('97');
  const [primeLimit, setPrimeLimit] = useState('100');

  // 2. Factorial / GCD / LCM / Roots states
  const [factNum, setFactNum] = useState('10');
  const [gcdList, setGcdList] = useState('24, 36, 60');
  const [rootNum, setRootNum] = useState('64');

  // 3. Percentage Difference / Exponent / Logarithm states
  const [valA, setValA] = useState('120');
  const [valB, setValB] = useState('150');
  const [baseX, setBaseX] = useState('2');
  const [expY, setExpY] = useState('10');
  const [logVal, setLogVal] = useState('1000');
  const [logBase, setLogBase] = useState('10');

  // 4. Quadratic / Matrix / Statistics / Probability states
  const [advTab, setAdvTab] = useState('quadratic'); // 'quadratic' | 'matrix' | 'stats' | 'prob'
  const [qa, setQa] = useState('1');
  const [qb, setQb] = useState('-7');
  const [qc, setQc] = useState('12');
  const [mA, setMA] = useState('4');
  const [mB, setMB] = useState('7');
  const [mC, setMC] = useState('2');
  const [mD, setMD] = useState('6');
  const [datasetStr, setDatasetStr] = useState('12, 15, 12, 18, 22, 25, 30');
  const [probN, setProbN] = useState('10');
  const [probR, setProbR] = useState('3');

  // 5. Random Number & Number to Words states
  const [randMin, setRandMin] = useState('1');
  const [randMax, setRandMax] = useState('100');
  const [randCount, setRandCount] = useState('5');
  const [randResults, setRandResults] = useState([]);
  const [wordNum, setWordNum] = useState('125430');
  const [numSystem, setNumSystem] = useState('indian'); // 'indian' | 'international'

  const copyText = (val) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // =========================================================================
  // 1. PRIME NUMBER CHECKER / PRIME NUMBER GENERATOR
  // =========================================================================
  if (toolId.includes('prime')) {
    const n = Math.floor(Number(primeCheckNum));
    const checkPrime = (x) => {
      if (x < 2) return false;
      for (let i = 2; i <= Math.sqrt(x); i++) if (x % i === 0) return false;
      return true;
    };

    const getPrimeFactors = (x) => {
      if (x < 2) return [];
      const factors = [];
      let d = 2;
      let temp = x;
      while (temp >= d * d) {
        if (temp % d === 0) {
          factors.push(d);
          temp /= d;
        } else {
          d++;
        }
      }
      if (temp > 1) factors.push(temp);
      return factors;
    };

    const isPrime = checkPrime(n);
    const factors = !isPrime && n > 1 && n <= 100000000 ? getPrimeFactors(n) : [];

    const maxRange = Math.min(5000, Math.max(2, Number(primeLimit) || 100));
    const primesUpToMax = [];
    for (let i = 2; i <= maxRange; i++) if (checkPrime(i)) primesUpToMax.push(i);

    return (
      <div className="space-y-6">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <span className="block text-xs font-bold uppercase text-slate-600">1. Prime Number Checker</span>
          <input
            type="number"
            value={primeCheckNum}
            onChange={(e) => setPrimeCheckNum(e.target.value)}
            className="w-full max-w-xs p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
          />
          <div className={`p-3.5 rounded-xl text-sm font-semibold ${isPrime ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-900 border border-amber-200'}`}>
            {isNaN(n) || n < 2
              ? 'Enter an integer ≥ 2.'
              : isPrime
              ? `${n.toLocaleString()} IS a Prime Number!`
              : `${n.toLocaleString()} is Composite (Factors: ${factors.join(' × ')})`}
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-slate-600">2. Prime Generator (Up to {maxRange})</span>
            <input
              type="number"
              min="2"
              max="5000"
              value={primeLimit}
              onChange={(e) => setPrimeLimit(e.target.value)}
              className="w-28 p-1.5 border border-slate-300 rounded-lg text-xs bg-white"
            />
          </div>
          <div className="p-3.5 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono max-h-48 overflow-y-auto leading-relaxed">
            <div className="text-slate-400 mb-1">Total Primes Found: {primesUpToMax.length}</div>
            {primesUpToMax.join(', ')}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. FACTORIAL / GCD / LCM / SQUARE ROOT / CUBE ROOT CALCULATOR
  // =========================================================================
  if (toolId.includes('factorial')) {
    const fInt = Math.min(200, Math.max(0, Math.floor(Number(factNum) || 0)));
    let factBig = 1n;
    for (let i = 2n; i <= BigInt(fInt); i++) factBig *= i;

    const nums = gcdList
      .split(',')
      .map((s) => Math.abs(Math.floor(Number(s))))
      .filter((x) => !isNaN(x) && x > 0);

    const gcd2 = (a, b) => (!b ? a : gcd2(b, a % b));
    const lcm2 = (a, b) => (a * b) / gcd2(a, b);
    const totalGcd = nums.length ? nums.reduce((acc, v) => gcd2(acc, v)) : 0;
    const totalLcm = nums.length ? nums.reduce((acc, v) => lcm2(acc, v)) : 0;

    const rVal = Number(rootNum) || 0;

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Factorial */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-600">Factorial (n! up to 200)</label>
            <input type="number" min="0" max="200" value={factNum} onChange={(e) => setFactNum(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
            <div className="p-2.5 bg-slate-900 text-emerald-300 rounded-lg text-xs font-mono break-all max-h-28 overflow-y-auto">
              {fInt}! = {factBig.toString()}
            </div>
          </div>

          {/* GCD & LCM */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-600">Multi-Number GCD & LCM</label>
            <input type="text" value={gcdList} onChange={(e) => setGcdList(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
            <div className="p-2.5 bg-slate-900 text-sky-300 rounded-lg text-xs font-mono space-y-1">
              <div>GCD (HCF): <strong>{totalGcd}</strong></div>
              <div>LCM: <strong>{totalLcm}</strong></div>
            </div>
          </div>

          {/* Square & Cube Root */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-600">Square & Cube Root</label>
            <input type="number" value={rootNum} onChange={(e) => setRootNum(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
            <div className="p-2.5 bg-slate-900 text-amber-300 rounded-lg text-xs font-mono space-y-1">
              <div>√{rVal} = <strong>{rVal >= 0 ? Math.sqrt(rVal).toFixed(6) : 'NaN'}</strong></div>
              <div>∛{rVal} = <strong>{Math.cbrt(rVal).toFixed(6)}</strong></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. PERCENTAGE DIFFERENCE / EXPONENT / LOGARITHM CALCULATOR
  // =========================================================================
  if (toolId.includes('percentage-difference')) {
    const a = Number(valA) || 0;
    const b = Number(valB) || 0;
    const pctDiff = (Math.abs(a - b) / ((Math.abs(a) + Math.abs(b)) / 2 || 1)) * 100;
    const pctChange = a !== 0 ? ((b - a) / Math.abs(a)) * 100 : 0;

    const lv = Number(logVal);
    const lb = Number(logBase);
    const customLog = lv > 0 && lb > 0 && lb !== 1 ? Math.log(lv) / Math.log(lb) : NaN;

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <span className="block text-xs font-bold uppercase text-slate-600">Percentage Difference & Change</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={valA} onChange={(e) => setValA(e.target.value)} placeholder="Value 1" className="p-2 border rounded-lg text-sm bg-white" />
            <input type="number" value={valB} onChange={(e) => setValB(e.target.value)} placeholder="Value 2" className="p-2 border rounded-lg text-sm bg-white" />
          </div>
          <div className="p-3 bg-slate-900 text-emerald-300 rounded-lg text-xs font-mono space-y-1">
            <div>Difference: <strong>{pctDiff.toFixed(2)}%</strong></div>
            <div>Change (A→B): <strong>{pctChange >= 0 ? `+${pctChange.toFixed(2)}%` : `${pctChange.toFixed(2)}%`}</strong></div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <span className="block text-xs font-bold uppercase text-slate-600">Exponent (xʸ)</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={baseX} onChange={(e) => setBaseX(e.target.value)} placeholder="Base (x)" className="p-2 border rounded-lg text-sm bg-white" />
            <input type="number" value={expY} onChange={(e) => setExpY(e.target.value)} placeholder="Power (y)" className="p-2 border rounded-lg text-sm bg-white" />
          </div>
          <div className="p-3 bg-slate-900 text-sky-300 rounded-lg text-xs font-mono">
            {baseX}^{expY} = <strong>{Math.pow(Number(baseX), Number(expY))}</strong>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <span className="block text-xs font-bold uppercase text-slate-600">Logarithm (log, ln, log_b)</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={logVal} onChange={(e) => setLogVal(e.target.value)} placeholder="Value (x)" className="p-2 border rounded-lg text-sm bg-white" />
            <input type="number" value={logBase} onChange={(e) => setLogBase(e.target.value)} placeholder="Base (b)" className="p-2 border rounded-lg text-sm bg-white" />
          </div>
          <div className="p-3 bg-slate-900 text-amber-300 rounded-lg text-xs font-mono space-y-1">
            <div>log_{logBase}({logVal}) = <strong>{isNaN(customLog) ? 'Invalid' : customLog.toFixed(6)}</strong></div>
            <div>ln({logVal}) = <strong>{lv > 0 ? Math.log(lv).toFixed(6) : 'Invalid'}</strong></div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. QUADRATIC / MATRIX / STATISTICS / PROBABILITY CALCULATOR
  // =========================================================================
  if (toolId.includes('quadratic')) {
    const a = Number(qa) || 0, b = Number(qb) || 0, c = Number(qc) || 0;
    const disc = b * b - 4 * a * c;

    // 2x2 Matrix determinant & inverse
    const det = Number(mA) * Number(mD) - Number(mB) * Number(mC);

    // Statistics
    const dataArr = datasetStr.split(',').map(Number).filter((x) => !isNaN(x));
    const sorted = [...dataArr].sort((x, y) => x - y);
    const mean = dataArr.length ? dataArr.reduce((s, v) => s + v, 0) / dataArr.length : 0;
    const median =
      sorted.length === 0
        ? 0
        : sorted.length % 2
        ? sorted[Math.floor(sorted.length / 2)]
        : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
    const variance = dataArr.length
      ? dataArr.reduce((s, v) => s + (v - mean) ** 2, 0) / dataArr.length
      : 0;

    // Combinations & Permutations
    const factSmall = (k) => {
      let r = 1;
      for (let i = 2; i <= k; i++) r *= i;
      return r;
    };
    const nVal = Math.min(20, Math.max(0, Math.floor(Number(probN) || 0)));
    const rVal = Math.min(nVal, Math.max(0, Math.floor(Number(probR) || 0)));
    const nPr = factSmall(nVal) / factSmall(nVal - rVal);
    const nCr = nPr / factSmall(rVal);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'quadratic', label: 'Quadratic Solver' },
            { id: 'matrix', label: '2×2 Matrix' },
            { id: 'stats', label: 'Statistics' },
            { id: 'prob', label: 'nCr & nPr Probability' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setAdvTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${advTab === t.id ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {advTab === 'quadratic' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3 max-w-sm">
              <input type="number" value={qa} onChange={(e) => setQa(e.target.value)} placeholder="a" className="p-2 border rounded-lg text-sm" />
              <input type="number" value={qb} onChange={(e) => setQb(e.target.value)} placeholder="b" className="p-2 border rounded-lg text-sm" />
              <input type="number" value={qc} onChange={(e) => setQc(e.target.value)} placeholder="c" className="p-2 border rounded-lg text-sm" />
            </div>
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono space-y-1">
              <div>Equation: {a}x² + ({b})x + ({c}) = 0 • Discriminant (Δ): {disc}</div>
              {a === 0 ? (
                <div>a cannot be 0.</div>
              ) : disc >= 0 ? (
                <div>
                  Roots: x₁ = {((-b + Math.sqrt(disc)) / (2 * a)).toFixed(4)}, x₂ = {((-b - Math.sqrt(disc)) / (2 * a)).toFixed(4)}
                </div>
              ) : (
                <div>Complex Roots: {(-b / (2 * a)).toFixed(3)} ± {(Math.sqrt(-disc) / (2 * a)).toFixed(3)}i</div>
              )}
            </div>
          </div>
        )}

        {advTab === 'matrix' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 max-w-[200px]">
              <input type="number" value={mA} onChange={(e) => setMA(e.target.value)} className="p-2 border rounded text-center text-sm" />
              <input type="number" value={mB} onChange={(e) => setMB(e.target.value)} className="p-2 border rounded text-center text-sm" />
              <input type="number" value={mC} onChange={(e) => setMC(e.target.value)} className="p-2 border rounded text-center text-sm" />
              <input type="number" value={mD} onChange={(e) => setMD(e.target.value)} className="p-2 border rounded text-center text-sm" />
            </div>
            <div className="p-4 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono space-y-1">
              <div>Determinant |A| = {det}</div>
              <div>
                Inverse A⁻¹ ={' '}
                {det === 0
                  ? 'Singular Matrix (No Inverse)'
                  : `[[${(mD / det).toFixed(3)}, ${(-mB / det).toFixed(3)}], [${(-mC / det).toFixed(3)}, ${(mA / det).toFixed(3)}]]`}
              </div>
            </div>
          </div>
        )}

        {advTab === 'stats' && (
          <div className="space-y-3">
            <input type="text" value={datasetStr} onChange={(e) => setDatasetStr(e.target.value)} className="w-full max-w-lg p-2.5 border rounded-lg text-sm" />
            <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>Mean: <strong>{mean.toFixed(2)}</strong></div>
              <div>Median: <strong>{median}</strong></div>
              <div>Variance: <strong>{variance.toFixed(2)}</strong></div>
              <div>Std Dev (σ): <strong>{Math.sqrt(variance).toFixed(2)}</strong></div>
            </div>
          </div>
        )}

        {advTab === 'prob' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 max-w-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Total Items (n)</label>
                <input type="number" min="0" max="20" value={probN} onChange={(e) => setProbN(e.target.value)} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Chosen (r)</label>
                <input type="number" min="0" max="20" value={probR} onChange={(e) => setProbR(e.target.value)} className="w-full p-2 border rounded-lg text-sm" />
              </div>
            </div>
            <div className="p-4 bg-slate-900 text-amber-300 rounded-xl text-xs font-mono space-y-1">
              <div>Combinations ({nVal}C{rVal}): <strong>{nCr.toLocaleString()}</strong></div>
              <div>Permutations ({nVal}P{rVal}): <strong>{nPr.toLocaleString()}</strong></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 5. RANDOM NUMBER GENERATOR / NUMBER TO WORDS CONVERTER (Indian & International)
  // =========================================================================
  const generateNumbers = () => {
    const lo = Math.min(Number(randMin), Number(randMax));
    const hi = Math.max(Number(randMin), Number(randMax));
    const cnt = Math.min(50, Math.max(1, Number(randCount) || 5));
    const out = Array.from({ length: cnt }, () => Math.floor(Math.random() * (hi - lo + 1)) + lo);
    setRandResults(out);
  };

  const convertNumberToWords = (val, system) => {
    const num = Math.floor(Math.abs(Number(val)));
    if (isNaN(num)) return 'Enter a valid number';
    if (num === 0) return 'Zero';

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const belowThousand = (n) => {
      if (n < 20) return ones[n];
      if (n < 100) return `${tens[Math.floor(n / 10)]} ${ones[n % 10]}`.trim();
      return `${ones[Math.floor(n / 100)]} Hundred ${belowThousand(n % 100)}`.trim();
    };

    if (system === 'indian') {
      const crore = Math.floor(num / 10000000);
      const lakh = Math.floor((num % 10000000) / 100000);
      const thousand = Math.floor((num % 100000) / 1000);
      const rest = num % 1000;
      return [
        crore ? `${belowThousand(crore)} Crore` : '',
        lakh ? `${belowThousand(lakh)} Lakh` : '',
        thousand ? `${belowThousand(thousand)} Thousand` : '',
        rest ? belowThousand(rest) : '',
      ]
        .filter(Boolean)
        .join(' ');
    }

    const billion = Math.floor(num / 1000000000);
    const million = Math.floor((num % 1000000000) / 1000000);
    const thousand = Math.floor((num % 1000000) / 1000);
    const rest = num % 1000;
    return [
      billion ? `${belowThousand(billion)} Billion` : '',
      million ? `${belowThousand(million)} Million` : '',
      thousand ? `${belowThousand(thousand)} Thousand` : '',
      rest ? belowThousand(rest) : '',
    ]
      .filter(Boolean)
      .join(' ');
  };

  const wordsOutput = convertNumberToWords(wordNum, numSystem);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Random Number Generator */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
        <span className="block text-xs font-bold uppercase text-slate-600">Random Number Generator</span>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[11px] font-medium text-slate-500">Min</label>
            <input type="number" value={randMin} onChange={(e) => setRandMin(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500">Max</label>
            <input type="number" value={randMax} onChange={(e) => setRandMax(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500">Count</label>
            <input type="number" min="1" max="50" value={randCount} onChange={(e) => setRandCount(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
          </div>
        </div>

        <button onClick={generateNumbers} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
          <RefreshCw className="w-3.5 h-3.5" /> Generate Numbers
        </button>

        {randResults.length > 0 && (
          <div className="p-3 bg-slate-900 text-emerald-300 rounded-xl text-sm font-mono">
            {randResults.join(', ')}
          </div>
        )}
      </div>

      {/* Number to Words Converter */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold uppercase text-slate-600">Number to Words</span>
          <div className="flex gap-1.5">
            {['indian', 'international'].map((sys) => (
              <button
                key={sys}
                onClick={() => setNumSystem(sys)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded capitalize ${numSystem === sys ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
              >
                {sys}
              </button>
            ))}
          </div>
        </div>

        <input
          type="number"
          value={wordNum}
          onChange={(e) => setWordNum(e.target.value)}
          placeholder="Enter any number..."
          className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
        />

        <div className="p-3.5 bg-indigo-950 text-sky-200 rounded-xl text-sm flex items-start justify-between gap-2">
          <span>{wordsOutput}</span>
          <button onClick={() => copyText(wordsOutput)} className="shrink-0 text-white">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
