import { useState, useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import {
  Download,
  Layers,
  QrCode,
  Barcode,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import {
  BOARD_PRESETS,
  BOX_STYLES,
  buildBoxDieline,
  exportDielinePdf,
  exportDielineDxf,
} from './engines/dielineEngine';
import { clampNumber, sanitizeText, validateSafePayload } from './utils/security.jsx';

export default function DielineStudio() {
  const [boxName, setBoxName] = useState('Cosmetic / Supplement Carton');
  const [boxStyle, setBoxStyle] = useState('rte');
  const [boardId, setBoardId] = useState('300gsm');
  const [lengthMm, setLengthMm] = useState(80);
  const [widthMm, setWidthMm] = useState(50);
  const [heightMm, setHeightMm] = useState(130);
  const [glueFlapMm, setGlueFlapMm] = useState(15);
  const [tuckFlapMm, setTuckFlapMm] = useState(18);
  const [bleedMm, setBleedMm] = useState(3);
  const [zoomPct, setZoomPct] = useState(100);

  // Barcode State
  const [barcodeFormat, setBarcodeFormat] = useState('EAN13');
  const [barcodeValue, setBarcodeValue] = useState('890123456789');
  const [barcodeError, setBarcodeError] = useState('');

  // QR Code State
  const [qrValue, setQrValue] = useState('https://kitflowz.online');
  const [qrEcc, setQrEcc] = useState('M');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvgString, setQrSvgString] = useState('');
  const [qrError, setQrError] = useState('');

  const barcodeSvgRef = useRef(null);
  const dielineSvgRef = useRef(null);

  const selectedBoard = BOARD_PRESETS.find((b) => b.id === boardId) || BOARD_PRESETS[0];

  const dieline = buildBoxDieline({
    lengthMm,
    widthMm,
    heightMm,
    glueFlapMm,
    tuckFlapMm,
    bleedMm,
    caliperMm: selectedBoard.caliperMm,
    boxStyle,
  });

  // Render Barcode with Format Validation
  useEffect(() => {
    if (!barcodeSvgRef.current) return;
    const raw = sanitizeText(barcodeValue, 40).trim();
    if (!raw) {
      setBarcodeError('Enter a barcode number or SKU.');
      return;
    }

    try {
      setBarcodeError('');
      JsBarcode(barcodeSvgRef.current, raw, {
        format: barcodeFormat,
        width: 1.7,
        height: 48,
        displayValue: true,
        fontSize: 12,
        margin: 10, // White quiet-zone padding for reliable retail scanning
      });
    } catch {
      if (barcodeFormat === 'EAN13') {
        setBarcodeError('EAN-13 requires 12 digits (auto check-digit) or 13 valid digits.');
      } else if (barcodeFormat === 'UPC') {
        setBarcodeError('UPC-A requires 11 or 12 numeric digits.');
      } else {
        setBarcodeError('Invalid characters for selected barcode symbology.');
      }
    }
  }, [barcodeValue, barcodeFormat]);

  // Render QR Code (PNG + Vector SVG) with URI Allowlist Check
  useEffect(() => {
    const check = validateSafePayload(qrValue);
    if (!check.valid) {
      setQrError(check.error);
      setQrDataUrl('');
      setQrSvgString('');
      return;
    }
    setQrError('');

    QRCode.toDataURL(check.value, {
      width: 240,
      margin: 3, // Quiet zone
      errorCorrectionLevel: qrEcc,
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrError('Could not encode QR payload.'));

    QRCode.toString(check.value, {
      type: 'svg',
      margin: 3,
      errorCorrectionLevel: qrEcc,
    })
      .then((svg) => setQrSvgString(svg))
      .catch(() => {});
  }, [qrValue, qrEcc]);

  const triggerBlobDownload = (content, mimeType, filename) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadDielineSvg = () => {
    if (!dielineSvgRef.current) return;
    const svgStr = new XMLSerializer().serializeToString(dielineSvgRef.current);
    triggerBlobDownload(
      svgStr,
      'image/svg+xml;charset=utf-8',
      `dieline-${boxStyle}-${lengthMm}x${widthMm}x${heightMm}mm.svg`
    );
  };

  const downloadBarcodeSvg = () => {
    if (!barcodeSvgRef.current || barcodeError) return;
    const svgStr = new XMLSerializer().serializeToString(barcodeSvgRef.current);
    triggerBlobDownload(svgStr, 'image/svg+xml;charset=utf-8', `barcode-${barcodeFormat}-${barcodeValue}.svg`);
  };

  const downloadBarcodePng = () => {
    if (!barcodeSvgRef.current || barcodeError) return;
    const svgData = new XMLSerializer().serializeToString(barcodeSvgRef.current);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `barcode-${barcodeFormat}-${barcodeValue}.png`;
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const downloadQrSvg = () => {
    if (!qrSvgString || qrError) return;
    triggerBlobDownload(qrSvgString, 'image/svg+xml;charset=utf-8', 'packaging-qr.svg');
  };

  return (
    <div className="space-y-6">
      {/* Header Row: Box Name, Box Style & Board Caliper */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Box / Project Label</label>
          <input
            type="text"
            maxLength={80}
            value={boxName}
            onChange={(e) => setBoxName(sanitizeText(e.target.value, 80))}
            className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Carton Style</label>
          <select
            value={boxStyle}
            onChange={(e) => setBoxStyle(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
          >
            {BOX_STYLES.map((st) => (
              <option key={st.id} value={st.id}>{st.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Board Thickness (Caliper Offset)</label>
          <select
            value={boardId}
            onChange={(e) => setBoardId(e.target.value)}
            className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
          >
            {BOARD_PRESETS.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Dimensions Grid (Responsive 2 -> 3 -> 6 cols) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Inner Length L (mm)</label>
          <input
            type="number"
            inputMode="decimal"
            min="15"
            max="2000"
            value={lengthMm}
            onChange={(e) => setLengthMm(clampNumber(e.target.value, 15, 2000, 80))}
            className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Inner Width W (mm)</label>
          <input
            type="number"
            inputMode="decimal"
            min="15"
            max="2000"
            value={widthMm}
            onChange={(e) => setWidthMm(clampNumber(e.target.value, 15, 2000, 50))}
            className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Inner Height H (mm)</label>
          <input
            type="number"
            inputMode="decimal"
            min="15"
            max="2000"
            value={heightMm}
            onChange={(e) => setHeightMm(clampNumber(e.target.value, 15, 2000, 130))}
            className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Glue Flap (mm)</label>
          <input
            type="number"
            inputMode="decimal"
            min="8"
            max="200"
            value={glueFlapMm}
            onChange={(e) => setGlueFlapMm(clampNumber(e.target.value, 8, 200, 15))}
            className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tuck Flap (mm)</label>
          <input
            type="number"
            inputMode="decimal"
            min="8"
            max="200"
            value={tuckFlapMm}
            onChange={(e) => setTuckFlapMm(clampNumber(e.target.value, 8, 200, 18))}
            className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Bleed Margin (mm)</label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            max="25"
            value={bleedMm}
            onChange={(e) => setBleedMm(clampNumber(e.target.value, 0, 25, 3))}
            className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
          />
        </div>
      </div>

      {/* Interactive Blueprint Preview */}
      <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
        <div className="px-4 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 font-semibold">
              <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
              Trim Size: <span className="text-emerald-300">{dieline.trimWidthMm} × {dieline.trimHeightMm} mm</span>
            </span>
            <span className="text-slate-300">
              With Bleed: <span className="text-cyan-300 font-semibold">{dieline.bleedSheetWidthMm} × {dieline.bleedSheetHeightMm} mm</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-500 inline-block" /> Cut
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-b border-dashed border-emerald-400 inline-block" /> Crease
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-cyan-400 inline-block" /> Bleed
            </span>

            {/* Mobile & Desktop Zoom Controls */}
            <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1 ml-1">
              <button
                type="button"
                aria-label="Zoom Out"
                onClick={() => setZoomPct((z) => Math.max(60, z - 20))}
                className="p-1.5 hover:bg-slate-700 rounded"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 text-[11px] font-mono">{zoomPct}%</span>
              <button
                type="button"
                aria-label="Zoom In"
                onClick={() => setZoomPct((z) => Math.min(220, z + 20))}
                className="p-1.5 hover:bg-slate-700 rounded"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Reset Zoom"
                onClick={() => setZoomPct(100)}
                className="p-1.5 hover:bg-slate-700 rounded"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 overflow-auto max-h-[460px]">
          <div
            style={{ width: `${zoomPct}%`, minWidth: '100%' }}
            className="flex justify-center transition-all"
          >
            <svg
              ref={dielineSvgRef}
              viewBox={`0 0 ${dieline.totalWidthMm} ${dieline.totalHeightMm}`}
              className="w-full max-w-3xl bg-white border border-slate-200 rounded-lg shadow-xs"
            >
              {/* Bleed Layer */}
              <g id="BLEED">
                <rect
                  x={dieline.bleedBox.x}
                  y={dieline.bleedBox.y}
                  width={dieline.bleedBox.width}
                  height={dieline.bleedBox.height}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="0.4"
                />
              </g>
              {/* Crease Layer */}
              <g id="CREASE">
                {dieline.creaseLines.map(([x1, y1, x2, y2], idx) => (
                  <line
                    key={`crease-${idx}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#10b981"
                    strokeWidth="0.6"
                    strokeDasharray="2,1.5"
                  />
                ))}
              </g>
              {/* Cut Layer */}
              <g id="CUT">
                {dieline.cutLines.map(([x1, y1, x2, y2], idx) => (
                  <line
                    key={`cut-${idx}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#e11d48"
                    strokeWidth="0.8"
                  />
                ))}
              </g>
            </svg>
          </div>
        </div>

        {/* Responsive Export Buttons */}
        <div className="p-4 bg-white border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() =>
              exportDielinePdf(dieline, { boxName, lengthMm, widthMm, heightMm })
            }
            className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            Export Vector PDF
          </button>
          <button
            type="button"
            onClick={() =>
              exportDielineDxf(dieline, { boxName, lengthMm, widthMm, heightMm })
            }
            className="w-full inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            Export CAD / Laser DXF
          </button>
          <button
            type="button"
            onClick={downloadDielineSvg}
            className="w-full inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-4 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            Download Illustrator SVG
          </button>
        </div>
      </div>

      {/* Retail Barcode & Smart Packaging QR Code */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Barcode Card */}
        <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Barcode className="w-4 h-4 text-indigo-600" />
              Retail Packaging Barcode
            </span>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={downloadBarcodeSvg}
                disabled={Boolean(barcodeError)}
                className="text-indigo-600 hover:underline disabled:opacity-40"
              >
                Download SVG
              </button>
              <button
                type="button"
                onClick={downloadBarcodePng}
                disabled={Boolean(barcodeError)}
                className="text-slate-700 hover:underline disabled:opacity-40"
              >
                Download PNG
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <select
              value={barcodeFormat}
              onChange={(e) => {
                const fmt = e.target.value;
                setBarcodeFormat(fmt);
                if (fmt === 'EAN13' && barcodeValue.length < 12) setBarcodeValue('890123456789');
                if (fmt === 'UPC' && barcodeValue.length !== 11) setBarcodeValue('01234567890');
              }}
              aria-label="Barcode Format"
              className="col-span-1 px-2.5 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            >
              <option value="EAN13">EAN-13</option>
              <option value="UPC">UPC-A</option>
              <option value="CODE128">Code128</option>
            </select>
            <input
              type="text"
              inputMode={barcodeFormat === 'CODE128' ? 'text' : 'numeric'}
              maxLength={35}
              value={barcodeValue}
              onChange={(e) => setBarcodeValue(sanitizeText(e.target.value, 35))}
              placeholder={barcodeFormat === 'EAN13' ? '12 or 13 digits' : 'SKU / Number'}
              className="col-span-2 px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>

          {barcodeError ? (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{barcodeError}</span>
            </div>
          ) : null}

          <div className="flex justify-center p-3 bg-white rounded-lg border border-slate-200 overflow-x-auto">
            <svg ref={barcodeSvgRef} />
          </div>
        </div>

        {/* QR Code Card */}
        <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <QrCode className="w-4 h-4 text-indigo-600" />
              Smart Packaging QR Code
            </span>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={downloadQrSvg}
                disabled={!qrSvgString}
                className="text-indigo-600 hover:underline disabled:opacity-40"
              >
                Download SVG
              </button>
              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download="packaging-qr.png"
                  className="text-slate-700 hover:underline"
                >
                  Download PNG
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <input
              type="url"
              maxLength={500}
              value={qrValue}
              onChange={(e) => setQrValue(e.target.value)}
              placeholder="https://yourbrand.com"
              className="col-span-2 px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
            <select
              value={qrEcc}
              onChange={(e) => setQrEcc(e.target.value)}
              aria-label="QR Error Correction Level"
              title="QR Error Correction Level"
              className="col-span-1 px-2.5 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            >
              <option value="L">ECC: Low (L)</option>
              <option value="M">ECC: Med (M)</option>
              <option value="Q">ECC: High (Q)</option>
              <option value="H">ECC: Max (H)</option>
            </select>
          </div>

          {qrError ? (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{qrError}</span>
            </div>
          ) : (
            <div className="flex justify-center p-3 bg-white rounded-lg border border-slate-200">
              {qrDataUrl && <img src={qrDataUrl} alt="Packaging QR Code" className="w-24 h-24" />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
