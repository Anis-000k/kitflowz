import { useState, useEffect } from 'react';
import { Copy, Check, Download, RefreshCw, ArrowLeftRight, Image as ImageIcon } from 'lucide-react';

export default function DesignToolsBatch({ toolId }) {
  const [copied, setCopied] = useState('');

  // 1. Color Picker & Palette Generator states
  const [baseHex, setBaseHex] = useState('#4f46e5');
  const [harmony, setHarmony] = useState('analogous'); // 'analogous' | 'monochromatic' | 'triadic'

  // 2. CSS Gradient / Box Shadow / Border Radius states
  const [gradType, setGradType] = useState('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [stop1, setStop1] = useState('#4f46e5');
  const [stop2, setStop2] = useState('#ec4899');
  const [radiusTL, setRadiusTL] = useState(20);
  const [radiusTR, setRadiusTR] = useState(20);
  const [radiusBR, setRadiusBR] = useState(20);
  const [radiusBL, setRadiusBL] = useState(20);
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(16);
  const [shadowBlur, setShadowBlur] = useState(32);
  const [shadowOpacity, setShadowOpacity] = useState(0.22);

  // 3. Font Pairing & Preview states
  const [headingFont, setHeadingFont] = useState('Poppins');
  const [bodyFont, setBodyFont] = useState('Inter');
  const [previewHeadline, setPreviewHeadline] = useState('Design Faster With Clean Typography');
  const [previewBody, setPreviewBody] = useState(
    'Great font pairing balances a bold, expressive display typeface with a highly readable body font for effortless scanning.'
  );
  const [fontSizePx, setFontSizePx] = useState(16);

  // 4. WCAG Color Contrast Checker states
  const [fgHex, setFgHex] = useState('#ffffff');
  const [bgHex, setBgHex] = useState('#4f46e5');

  // 5. Image Palette Extractor states
  const [extractedColors, setExtractedColors] = useState([]);
  const [uploadedPreview, setUploadedPreview] = useState('');

  // 6. SVG Generator / Optimizer states
  const [svgTab, setSvgTab] = useState('generate'); // 'generate' | 'optimize'
  const [svgShape, setSvgShape] = useState('wave');
  const [svgColor1, setSvgColor1] = useState('#4f46e5');
  const [svgColor2, setSvgColor2] = useState('#06b6d4');
  const [rawSvgInput, setRawSvgInput] = useState(
    '<!-- Sample SVG -->\n<svg xmlns="http://w3.org" width="120" height="120" viewBox="0 0 120 120">\n  <circle cx="60" cy="60" r="50" fill="#4f46e5" />\n</svg>'
  );

  // 7. Logo Maker & Favicon Generator states
  const [logoText, setLogoText] = useState('KF');
  const [logoShape, setLogoShape] = useState('squircle'); // 'circle' | 'squircle' | 'square'
  const [logoBg1, setLogoBg1] = useState('#4f46e5');
  const [logoBg2, setLogoBg2] = useState('#7c3aed');
  const [logoTextColor, setLogoTextColor] = useState('#ffffff');

  // Dynamically load selected Google Fonts for Tool #3
  useEffect(() => {
    if (!toolId.includes('font')) return;
    const families = [headingFont, bodyFont]
      .map((f) => f.replace(/\s+/g, '+') + ':wght@400;600;700')
      .join('&family=');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://googleapis.com{families}&display=swap`;
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, [toolId, headingFont, bodyFont]);

  const copyVal = (val) => {
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1500);
  };

  // Color conversion helpers
  const hexToRgb = (hex) => {
    const clean = hex.replace('#', '').padEnd(6, '0');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  const hslToHex = (h, s, l) => {
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
  };

  const hexToHsl = (hex) => {
    let [r, g, b] = hexToRgb(hex).map((v) => v / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  };

  // =========================================================================
  // 1. COLOR PICKER / COLOR PALETTE GENERATOR
  // =========================================================================
  if (toolId.includes('color-picker')) {
    const [h, s, l] = hexToHsl(baseHex);
    const palette =
      harmony === 'monochromatic'
        ? [
            hslToHex(h, s, Math.max(15, l - 25)),
            hslToHex(h, s, Math.max(25, l - 12)),
            baseHex,
            hslToHex(h, s, Math.min(82, l + 14)),
            hslToHex(h, s, Math.min(92, l + 26)),
          ]
        : harmony === 'triadic'
        ? [
            baseHex,
            hslToHex((h + 120) % 360, s, l),
            hslToHex((h + 240) % 360, s, l),
            hslToHex((h + 120) % 360, s, Math.min(85, l + 18)),
            hslToHex((h + 240) % 360, s, Math.max(20, l - 15)),
          ]
        : [
            hslToHex((h - 40 + 360) % 360, s, l),
            hslToHex((h - 20 + 360) % 360, s, l),
            baseHex,
            hslToHex((h + 20) % 360, s, l),
            hslToHex((h + 40) % 360, s, l),
          ];

    const [r, g, b] = hexToRgb(baseHex);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <input type="color" value={baseHex} onChange={(e) => setBaseHex(e.target.value)} className="w-14 h-14 rounded-xl cursor-pointer" />
          <div className="space-y-1 text-xs font-mono">
            <div>HEX: <strong>{baseHex.toUpperCase()}</strong></div>
            <div>RGB: <strong>rgb({r}, {g}, {b})</strong></div>
            <div>HSL: <strong>hsl({h}, {s}%, {l}%)</strong></div>
          </div>

          <div className="ml-auto flex flex-wrap gap-2">
            {['analogous', 'monochromatic', 'triadic'].map((mode) => (
              <button
                key={mode}
                onClick={() => setHarmony(mode)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize border ${
                  harmony === mode ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {palette.map((hex, idx) => (
            <div
              key={`${hex}-${idx}`}
              onClick={() => copyVal(hex.toUpperCase())}
              className="rounded-xl overflow-hidden border border-slate-200 shadow-sm cursor-pointer group"
            >
              <div style={{ backgroundColor: hex }} className="h-28 w-full" />
              <div className="p-2.5 bg-white flex items-center justify-between text-xs font-mono font-bold">
                <span>{hex.toUpperCase()}</span>
                {copied === hex.toUpperCase() ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. CSS GRADIENT / BOX SHADOW / BORDER RADIUS GENERATOR
  // =========================================================================
  if (toolId.includes('css-gradient')) {
    const bgCss =
      gradType === 'linear'
        ? `linear-gradient(${gradAngle}deg, ${stop1}, ${stop2})`
        : `radial-gradient(circle, ${stop1}, ${stop2})`;
    const radiusCss = `${radiusTL}px ${radiusTR}px ${radiusBR}px ${radiusBL}px`;
    const shadowCss = `${shadowX}px ${shadowY}px ${shadowBlur}px rgba(15, 23, 42, ${shadowOpacity})`;
    const fullCss = `background: ${bgCss};\nborder-radius: ${radiusCss};\nbox-shadow: ${shadowCss};`;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <select value={gradType} onChange={(e) => setGradType(e.target.value)} className="p-2 border rounded-lg bg-white font-semibold">
              <option value="linear">Linear Gradient</option>
              <option value="radial">Radial Gradient</option>
            </select>
            <input type="color" value={stop1} onChange={(e) => setStop1(e.target.value)} className="w-9 h-9 rounded cursor-pointer" />
            <input type="color" value={stop2} onChange={(e) => setStop2(e.target.value)} className="w-9 h-9 rounded cursor-pointer" />
            {gradType === 'linear' && (
              <label className="flex items-center gap-1.5">
                Angle ({gradAngle}°):
                <input type="range" min="0" max="360" value={gradAngle} onChange={(e) => setGradAngle(e.target.value)} className="w-24" />
              </label>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
            <label>Top-Left Radius: {radiusTL}px<input type="range" min="0" max="100" value={radiusTL} onChange={(e) => setRadiusTL(e.target.value)} className="w-full" /></label>
            <label>Top-Right Radius: {radiusTR}px<input type="range" min="0" max="100" value={radiusTR} onChange={(e) => setRadiusTR(e.target.value)} className="w-full" /></label>
            <label>Bottom-Right Radius: {radiusBR}px<input type="range" min="0" max="100" value={radiusBR} onChange={(e) => setRadiusBR(e.target.value)} className="w-full" /></label>
            <label>Bottom-Left Radius: {radiusBL}px<input type="range" min="0" max="100" value={radiusBL} onChange={(e) => setRadiusBL(e.target.value)} className="w-full" /></label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
            <label>Shadow X: {shadowX}px<input type="range" min="-40" max="40" value={shadowX} onChange={(e) => setShadowX(e.target.value)} className="w-full" /></label>
            <label>Shadow Y: {shadowY}px<input type="range" min="-40" max="40" value={shadowY} onChange={(e) => setShadowY(e.target.value)} className="w-full" /></label>
            <label>Shadow Blur: {shadowBlur}px<input type="range" min="0" max="80" value={shadowBlur} onChange={(e) => setShadowBlur(e.target.value)} className="w-full" /></label>
            <label>Shadow Opacity: {shadowOpacity}<input type="range" min="0" max="0.8" step="0.02" value={shadowOpacity} onChange={(e) => setShadowOpacity(e.target.value)} className="w-full" /></label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-56 bg-slate-100 rounded-xl flex items-center justify-center p-6 border border-slate-200">
            <div
              style={{ background: bgCss, borderRadius: radiusCss, boxShadow: shadowCss }}
              className="w-48 h-36 flex items-center justify-center text-white font-bold text-sm"
            >
              Live Card Preview
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-500">CSS Code</span>
              <button onClick={() => copyVal(fullCss)} className="text-xs font-semibold text-indigo-600 hover:underline">
                {copied === fullCss ? 'Copied!' : 'Copy CSS'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono">{fullCss}</pre>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. FONT PAIRING / FONT PREVIEW TOOL (Google Fonts)
  // =========================================================================
  if (toolId.includes('font')) {
    const fonts = ['Poppins', 'Inter', 'Playfair Display', 'Roboto', 'Montserrat', 'Lora', 'Space Grotesk', 'Merriweather', 'DM Sans'];
    const googleImport = `@import url('https://googleapis.com{headingFont.replace(/\s+/g, '+')}:wght@700&family=${bodyFont.replace(/\s+/g, '+')}:wght@400&display=swap');`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Heading Font</label>
            <select value={headingFont} onChange={(e) => setHeadingFont(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white">
              {fonts.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Body Font</label>
            <select value={bodyFont} onChange={(e) => setBodyFont(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white">
              {fonts.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Body Size ({fontSizePx}px)</label>
            <input type="range" min="13" max="24" value={fontSizePx} onChange={(e) => setFontSizePx(e.target.value)} className="w-full mt-2" />
          </div>
        </div>

        <div className="p-6 bg-white border border-slate-200 rounded-2xl space-y-3">
          <input
            type="text"
            value={previewHeadline}
            onChange={(e) => setPreviewHeadline(e.target.value)}
            style={{ fontFamily: `'${headingFont}', sans-serif` }}
            className="w-full text-2xl sm:text-3xl font-bold text-slate-900 focus:outline-none border-b border-transparent focus:border-slate-200 pb-1"
          />
          <textarea
            rows={3}
            value={previewBody}
            onChange={(e) => setPreviewBody(e.target.value)}
            style={{ fontFamily: `'${bodyFont}', sans-serif`, fontSize: `${fontSizePx}px` }}
            className="w-full text-slate-600 leading-relaxed focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono">
          <span className="truncate mr-3">{googleImport}</span>
          <button onClick={() => copyVal(googleImport)} className="shrink-0 text-white font-semibold">
            {copied === googleImport ? 'Copied!' : 'Copy @import'}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. COLOR CONTRAST CHECKER (WCAG 2.1 AA & AAA)
  // =========================================================================
  if (toolId.includes('contrast')) {
    const getLuminance = (hex) => {
      const [r, g, b] = hexToRgb(hex).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const l1 = getLuminance(fgHex);
    const l2 = getLuminance(bgHex);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-50 border p-2.5 rounded-xl">
            <input type="color" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="w-9 h-9 rounded cursor-pointer" />
            <div className="text-xs">
              <div className="text-slate-500">Text Color</div>
              <div className="font-mono font-bold uppercase">{fgHex}</div>
            </div>
          </div>

          <button
            onClick={() => {
              setFgHex(bgHex);
              setBgHex(fgHex);
            }}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700"
            title="Swap Colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 bg-slate-50 border p-2.5 rounded-xl">
            <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="w-9 h-9 rounded cursor-pointer" />
            <div className="text-xs">
              <div className="text-slate-500">Background</div>
              <div className="font-mono font-bold uppercase">{bgHex}</div>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: bgHex, color: fgHex }} className="p-6 rounded-2xl border border-slate-200 space-y-1">
          <div className="text-2xl font-bold">Contrast Ratio: {ratio.toFixed(2)} : 1</div>
          <p className="text-sm opacity-95">
            Sample body text preview — check readability across normal and large typography sizes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            { label: 'WCAG AA Normal Text (≥ 4.5:1)', pass: ratio >= 4.5 },
            { label: 'WCAG AAA Normal Text (≥ 7.0:1)', pass: ratio >= 7.0 },
            { label: 'WCAG AA Large Text (≥ 3.0:1)', pass: ratio >= 3.0 },
          ].map((rule) => (
            <div
              key={rule.label}
              className={`p-3.5 rounded-xl border font-semibold ${
                rule.pass ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div>{rule.label}</div>
              <div className="text-sm font-bold mt-1">{rule.pass ? 'PASS ✓' : 'FAIL ✕'}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. IMAGE PALETTE EXTRACTOR
  // =========================================================================
  if (toolId.includes('image-palette')) {
    const extractFromImage = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      setUploadedPreview(url);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 64, 64);
        const { data } = ctx.getImageData(0, 0, 64, 64);

        const buckets = {};
        for (let i = 0; i < data.length; i += 16) {
          // Quantize into 24-step color buckets
          const r = Math.min(255, Math.round(data[i] / 24) * 24);
          const g = Math.min(255, Math.round(data[i + 1] / 24) * 24);
          const b = Math.min(255, Math.round(data[i + 2] / 24) * 24);
          const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
          buckets[hex] = (buckets[hex] || 0) + 1;
        }

        const top8 = Object.entries(buckets)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([hex]) => hex.toUpperCase());

        setExtractedColors(top8);
      };
      img.src = url;
    };

    return (
      <div className="space-y-4">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer">
          <ImageIcon className="w-7 h-7 text-indigo-600 mb-1" />
          <span className="text-sm font-semibold text-slate-700">Upload Photo to Extract Dominant Color Palette</span>
          <input type="file" accept="image/*" onChange={extractFromImage} className="hidden" />
        </label>

        {uploadedPreview && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
            <img src={uploadedPreview} alt="Source" className="max-h-52 rounded-xl border object-contain mx-auto" />
            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {extractedColors.map((hex) => (
                <div
                  key={hex}
                  onClick={() => copyVal(hex)}
                  className="border border-slate-200 rounded-xl overflow-hidden cursor-pointer shadow-sm"
                >
                  <div style={{ backgroundColor: hex }} className="h-16" />
                  <div className="p-2 bg-white text-xs font-mono font-bold text-center">
                    {copied === hex ? 'Copied!' : hex}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 6. SVG GENERATOR / SVG OPTIMIZER
  // =========================================================================
  if (toolId.includes('svg')) {
    const generatedSvg =
      svgShape === 'wave'
        ? `<svg xmlns="http://w3.org" viewBox="0 0 1440 320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${svgColor1}"/><stop offset="100%" stop-color="${svgColor2}"/></linearGradient></defs><path fill="url(#g)" d="M0,192L80,186.7C160,181,320,171,480,181.3C640,192,800,224,960,218.7C1120,213,1280,171,1360,149.3L1440,128L1440,320L0,320Z"/></svg>`
        : `<svg xmlns="http://w3.org" width="240" height="240" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${svgColor1}"/><stop offset="100%" stop-color="${svgColor2}"/></linearGradient></defs><rect x="20" y="20" width="200" height="200" rx="56" fill="url(#g)"/></svg>`;

    const optimizedSvg = rawSvgInput
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();

    const downloadSvg = (code, filename) => {
      const blob = new Blob([code], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button onClick={() => setSvgTab('generate')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${svgTab === 'generate' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            SVG Shape / Wave Generator
          </button>
          <button onClick={() => setSvgTab('optimize')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${svgTab === 'optimize' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            SVG Code Optimizer
          </button>
        </div>

        {svgTab === 'generate' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <select value={svgShape} onChange={(e) => setSvgShape(e.target.value)} className="p-2 border rounded-lg text-sm">
                <option value="wave">Section Divider Wave</option>
                <option value="badge">Rounded Squircle Badge</option>
              </select>
              <input type="color" value={svgColor1} onChange={(e) => setSvgColor1(e.target.value)} className="w-9 h-9 rounded" />
              <input type="color" value={svgColor2} onChange={(e) => setSvgColor2(e.target.value)} className="w-9 h-9 rounded" />
              <button onClick={() => downloadSvg(generatedSvg, 'kitflowz-graphic.svg')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                <Download className="w-3.5 h-3.5" /> Download .SVG
              </button>
            </div>
            <div className="p-4 bg-slate-100 rounded-xl flex justify-center" dangerouslySetInnerHTML={{ __html: generatedSvg }} />
          </div>
        ) : (
          <div className="space-y-3">
            <textarea rows={5} value={rawSvgInput} onChange={(e) => setRawSvgInput(e.target.value)} className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono" />
            <div className="text-xs text-slate-600">
              Original: <strong>{rawSvgInput.length} B</strong> → Optimized: <strong>{optimizedSvg.length} B</strong>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono whitespace-pre-wrap break-all">
              {optimizedSvg}
            </pre>
            <button onClick={() => copyVal(optimizedSvg)} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
              {copied === optimizedSvg ? 'Copied!' : 'Copy Minified SVG'}
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 7. LOGO MAKER & FAVICON GENERATOR (512px Logo + 32px Favicon PNGs)
  // =========================================================================
  const exportBrandAsset = (size, filename) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, logoBg1);
    grad.addColorStop(1, logoBg2);
    ctx.fillStyle = grad;

    if (logoShape === 'circle') {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (logoShape === 'squircle') {
      const r = size * 0.22;
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, r);
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, size, size);
    }

    ctx.fillStyle = logoTextColor;
    ctx.font = `bold ${Math.round(size * 0.44)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(logoText.slice(0, 3), size / 2, size * 0.53);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = filename;
    a.click();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Logo Monogram / Letters (1–3 chars)</label>
          <input type="text" maxLength={3} value={logoText} onChange={(e) => setLogoText(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-bold bg-white" />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Badge Shape</label>
          <div className="flex gap-2">
            {['squircle', 'circle', 'square'].map((sh) => (
              <button
                key={sh}
                onClick={() => setLogoShape(sh)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize border ${logoShape === sh ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300'}`}
              >
                {sh}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs pt-1">
          <label className="flex items-center gap-1.5">Color 1: <input type="color" value={logoBg1} onChange={(e) => setLogoBg1(e.target.value)} /></label>
          <label className="flex items-center gap-1.5">Color 2: <input type="color" value={logoBg2} onChange={(e) => setLogoBg2(e.target.value)} /></label>
          <label className="flex items-center gap-1.5">Text: <input type="color" value={logoTextColor} onChange={(e) => setLogoTextColor(e.target.value)} /></label>
        </div>
      </div>

      <div className="flex flex-col items-center space-y-4">
        <div
          style={{
            background: `linear-gradient(135deg, ${logoBg1}, ${logoBg2})`,
            color: logoTextColor,
            borderRadius: logoShape === 'circle' ? '9999px' : logoShape === 'squircle' ? '28px' : '0px',
          }}
          className="w-36 h-36 flex items-center justify-center text-5xl font-bold shadow-lg select-none"
        >
          {logoText.slice(0, 3)}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => exportBrandAsset(512, 'kitflowz-logo-512.png')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <Download className="w-3.5 h-3.5" /> Logo (512×512 PNG)
          </button>
          <button onClick={() => exportBrandAsset(32, 'favicon-32x32.png')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            <Download className="w-3.5 h-3.5" /> Favicon (32×32 PNG)
          </button>
        </div>
      </div>
    </div>
  );
}
