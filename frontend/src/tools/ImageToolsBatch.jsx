import { useState, useEffect, useCallback } from 'react';
import { Image as ImageIcon, Download, Eraser, Copy, Check, Code2 } from 'lucide-react';

export default function ImageToolsBatch({ toolId }) {
  const [imgSrc, setImgSrc] = useState('');
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);

  // Tool 1: Resizer, Cropper & Compressor states
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [cropAspect, setCropAspect] = useState('free');
  const [resizeFormat, setResizeFormat] = useState('image/jpeg');
  const [compressMode, setCompressMode] = useState('quality'); // 'quality' | 'targetKb'
  const [quality, setQuality] = useState(0.85);
  const [targetKb, setTargetKb] = useState(50);
  const [livePreviewUrl, setLivePreviewUrl] = useState('');
  const [liveStats, setLiveStats] = useState('');

  // Tool 2: Format Converter states
  const [targetFormat, setTargetFormat] = useState('image/png');

  // Tool 3: Background Remover & White Background Maker states
  const [bgRemoved, setBgRemoved] = useState(true);
  const [tolerance, setTolerance] = useState(35);
  const [bgFill, setBgFill] = useState('#ffffff');
  const [bgPreviewUrl, setBgPreviewUrl] = useState('');

  // Tool 4: Image <-> Base64 states
  const [base64Value, setBase64Value] = useState('');
  const [b64Preview, setB64Preview] = useState('');
  const [copied, setCopied] = useState(false);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setImgSrc(url);
      setBase64Value(url);
      setB64Preview(url);
      const img = new Image();
      img.onload = () => {
        setOrigW(img.width);
        setOrigH(img.height);
        setWidth(img.width);
        setHeight(img.height);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);
  };

  // Binary search quality for exact KB target (works with JPG and WebP)
  const encodeToTargetKb = (canvas, mime, maxKb) => {
    const activeMime = mime === 'image/png' ? 'image/jpeg' : mime;
    const targetBytes = maxKb * 1024;
    let min = 0.05;
    let max = 0.98;
    let best = canvas.toDataURL(activeMime, 0.5);

    for (let i = 0; i < 8; i++) {
      const mid = (min + max) / 2;
      const candidate = canvas.toDataURL(activeMime, mid);
      const bytes = Math.round(((candidate.length - candidate.indexOf(',') - 1) * 3) / 4);
      if (bytes <= targetBytes) {
        best = candidate;
        min = mid;
      } else {
        max = mid;
      }
    }
    return best;
  };

  // Live preview generator for Tool 1 (Resizer + Cropper + Compressor + Format)
  const updateResizerPreview = useCallback(() => {
    if (!imgSrc || !toolId.includes('resizer')) return;
    const img = new Image();
    img.onload = () => {
      const tw = Math.max(10, Number(width) || img.width);
      const th = Math.max(10, Number(height) || img.height);
      const targetRatio = tw / th;
      const srcRatio = img.width / img.height;

      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (srcRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else if (srcRatio < targetRatio) {
        sh = img.width / targetRatio;
        sy = (img.height - sh) / 2;
      }

      const canvas = document.createElement('canvas');
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext('2d');

      if (resizeFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tw, th);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);

      const outUrl =
        compressMode === 'targetKb'
          ? encodeToTargetKb(canvas, resizeFormat, Number(targetKb) || 50)
          : canvas.toDataURL(resizeFormat, Number(quality));

      const kb = (((outUrl.length - outUrl.indexOf(',') - 1) * 3) / 4 / 1024).toFixed(1);
      const extLabel = resizeFormat === 'image/jpeg' ? 'JPG' : resizeFormat.split('/')[1].toUpperCase();
      setLivePreviewUrl(outUrl);
      setLiveStats(`${tw} × ${th} px • ${kb} KB (${extLabel})`);
    };
    img.src = imgSrc;
  }, [imgSrc, toolId, width, height, resizeFormat, compressMode, quality, targetKb]);

  useEffect(() => {
    updateResizerPreview();
  }, [updateResizerPreview]);

  // Live preview generator for Tool 3 (Background Remover & White Background Maker)
  const updateBgPreview = useCallback(() => {
    if (!imgSrc || !toolId.includes('background')) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      if (bgRemoved) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        const r0 = data[0], g0 = data[1], b0 = data[2];
        const tol = Number(tolerance) * 2.5;

        for (let i = 0; i < data.length; i += 4) {
          const dist = Math.sqrt(
            (data[i] - r0) ** 2 + (data[i + 1] - g0) ** 2 + (data[i + 2] - b0) ** 2
          );
          if (dist <= tol) {
            data[i + 3] = 0;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = canvas.width;
      finalCanvas.height = canvas.height;
      const fCtx = finalCanvas.getContext('2d');

      if (bgFill !== 'transparent') {
        fCtx.fillStyle = bgFill;
        fCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
      }
      fCtx.drawImage(canvas, 0, 0);

      setBgPreviewUrl(finalCanvas.toDataURL('image/png'));
    };
    img.src = imgSrc;
  }, [imgSrc, toolId, bgRemoved, tolerance, bgFill]);

  useEffect(() => {
    updateBgPreview();
  }, [updateBgPreview]);

  const triggerDownloadUrl = (url, filename) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  // =========================================================================
  // LAYOUT 1: IMAGE RESIZER, CROPPER & COMPRESSOR (With Format Section + Live Preview)
  // =========================================================================
  if (toolId.includes('resizer')) {
    const downloadExt = resizeFormat === 'image/jpeg' ? 'jpg' : resizeFormat.split('/')[1];

    return (
      <div className="space-y-5">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-5 bg-slate-50 hover:border-indigo-500 cursor-pointer">
          <ImageIcon className="w-7 h-7 text-indigo-600 mb-1" />
          <span className="text-sm font-semibold text-slate-700">
            {imgSrc ? `Original: ${origW} × ${origH} px (Click to change)` : 'Upload Image to Resize, Crop & Compress'}
          </span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        {imgSrc && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Column: Controls */}
            <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
              {/* 1. Resize & Crop */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">1. Resize & Crop</span>
                <label className="flex items-center gap-1.5 text-xs text-slate-700">
                  <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} />
                  Lock Ratio
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Width (px)</label>
                  <input
                    type="number"
                    value={width}
                    onChange={(e) => {
                      const w = Number(e.target.value) || 1;
                      setWidth(w);
                      if (lockRatio && origW) setHeight(Math.round((w / origW) * origH));
                    }}
                    className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Height (px)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => {
                      const h = Number(e.target.value) || 1;
                      setHeight(h);
                      if (lockRatio && origH) setWidth(Math.round((h / origH) * origW));
                    }}
                    className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Crop Aspect Ratio</label>
                <select
                  value={cropAspect}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCropAspect(val);
                    if (val !== 'free') {
                      const [aw, ah] = val.split(':').map(Number);
                      setHeight(Math.round((width * ah) / aw));
                    }
                  }}
                  className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="free">Custom / Free</option>
                  <option value="1:1">1:1 (Square)</option>
                  <option value="20:23">20:23 (Passport)</option>
                  <option value="7:3">7:3 (Signature)</option>
                  <option value="3:1">3:1 (Wide Signature)</option>
                  <option value="4:3">4:3</option>
                  <option value="16:9">16:9</option>
                </select>
              </div>

              {/* 2. Output Format Section */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                <span className="block text-xs font-bold uppercase text-slate-500">2. Output Format</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'JPG', val: 'image/jpeg' },
                    { label: 'PNG', val: 'image/png' },
                    { label: 'WebP', val: 'image/webp' },
                  ].map((fmt) => (
                    <button
                      key={fmt.val}
                      onClick={() => setResizeFormat(fmt.val)}
                      className={`py-2 text-xs font-semibold rounded-lg border ${
                        resizeFormat === fmt.val
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Compress Size */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <span className="block text-xs font-bold uppercase text-slate-500">3. Compress Size</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCompressMode('quality')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${compressMode === 'quality' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
                  >
                    Quality %
                  </button>
                  <button
                    onClick={() => setCompressMode('targetKb')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${compressMode === 'targetKb' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
                  >
                    Target KB
                  </button>
                </div>

                {compressMode === 'quality' ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Quality: {Math.round(quality * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={quality}
                      onChange={(e) => setQuality(e.target.value)}
                      className="w-full"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Max File Size (KB)</label>
                    <input
                      type="number"
                      min="5"
                      max="5000"
                      value={targetKb}
                      onChange={(e) => setTargetKb(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Preview & Download */}
            <div className="space-y-3 bg-slate-900 text-white rounded-xl p-4 flex flex-col items-center">
              <div className="w-full flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">LIVE PREVIEW</span>
                <span className="font-mono text-emerald-400">{liveStats}</span>
              </div>

              <div className="w-full h-64 bg-slate-800 rounded-lg flex items-center justify-center overflow-hidden p-2">
                {livePreviewUrl && (
                  <img src={livePreviewUrl} alt="Live Preview" className="max-h-full max-w-full object-contain" />
                )}
              </div>

              <button
                onClick={() => triggerDownloadUrl(livePreviewUrl, `kitflowz-resized.${downloadExt}`)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg"
              >
                <Download className="w-4 h-4" />
                Download Processed Image ({downloadExt.toUpperCase()})
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 2: IMAGE FORMAT CONVERTER (Upload -> Select Option -> Download)
  // =========================================================================
  if (toolId.includes('converter')) {
    const convertAndDownload = () => {
      if (!imgSrc) return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (targetFormat === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const ext = targetFormat.split('/')[1] === 'jpeg' ? 'jpg' : targetFormat.split('/')[1];
        triggerDownloadUrl(canvas.toDataURL(targetFormat, 0.92), `kitflowz-converted.${ext}`);
      };
      img.src = imgSrc;
    };

    return (
      <div className="max-w-lg space-y-4">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 bg-slate-50 hover:border-indigo-500 cursor-pointer">
          <ImageIcon className="w-8 h-8 text-indigo-600 mb-2" />
          <span className="text-sm font-semibold text-slate-700">
            {imgSrc ? `Image Ready (${origW} × ${origH} px)` : 'Upload Image (JPG, PNG, WebP, BMP, GIF)'}
          </span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        {imgSrc && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Convert To Format</label>
              <select
                value={targetFormat}
                onChange={(e) => setTargetFormat(e.target.value)}
                className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white font-medium"
              >
                <option value="image/png">PNG (.png)</option>
                <option value="image/jpeg">JPG / JPEG (.jpg)</option>
                <option value="image/webp">WebP (.webp)</option>
              </select>
            </div>

            <button
              onClick={convertAndDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
            >
              <Download className="w-4 h-4" />
              Convert & Download
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 3: BACKGROUND REMOVER & WHITE BACKGROUND MAKER
  // =========================================================================
  if (toolId.includes('background')) {
    return (
      <div className="space-y-5">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-5 bg-slate-50 hover:border-indigo-500 cursor-pointer">
          <Eraser className="w-7 h-7 text-indigo-600 mb-1" />
          <span className="text-sm font-semibold text-slate-700">
            {imgSrc ? 'Upload Another Image' : 'Upload Photo to Remove or Change Background'}
          </span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        {imgSrc && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={bgRemoved}
                  onChange={(e) => setBgRemoved(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600"
                />
                Remove Outer Background
              </label>

              {bgRemoved && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Edge Tolerance: {tolerance}%
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    value={tolerance}
                    onChange={(e) => setTolerance(e.target.value)}
                    className="w-full"
                  />
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 space-y-2">
                <span className="block text-xs font-semibold text-slate-600">Select Background Color</span>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { label: 'White', val: '#ffffff' },
                    { label: 'Transparent', val: 'transparent' },
                    { label: 'Light Blue', val: '#dbeafe' },
                    { label: 'Royal Blue', val: '#1d4ed8' },
                    { label: 'Light Gray', val: '#f1f5f9' },
                  ].map((c) => (
                    <button
                      key={c.val}
                      onClick={() => setBgFill(c.val)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                        bgFill === c.val ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                  <input
                    type="color"
                    value={bgFill === 'transparent' ? '#ffffff' : bgFill}
                    onChange={(e) => setBgFill(e.target.value)}
                    title="Custom Background Color"
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 bg-slate-900 text-white rounded-xl p-4 flex flex-col items-center">
              <div className="w-full flex justify-between text-xs text-slate-300">
                <span className="font-semibold">LIVE PREVIEW</span>
                <span>{bgFill === 'transparent' ? 'Transparent PNG' : `Fill: ${bgFill}`}</span>
              </div>

              <div
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #334155 25%, transparent 25%), linear-gradient(-45deg, #334155 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #334155 75%), linear-gradient(-45deg, transparent 75%, #334155 75%)',
                  backgroundSize: '16px 16px',
                  backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
                }}
                className="w-full h-64 bg-slate-800 rounded-lg flex items-center justify-center overflow-hidden p-2"
              >
                {bgPreviewUrl && (
                  <img src={bgPreviewUrl} alt="Background Preview" className="max-h-full max-w-full object-contain" />
                )}
              </div>

              <button
                onClick={() => triggerDownloadUrl(bgPreviewUrl, 'kitflowz-background.png')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg"
              >
                <Download className="w-4 h-4" />
                Download Image (PNG)
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 4: IMAGE TO BASE64 & BASE64 TO IMAGE
  // =========================================================================
   // =========================================================================
  // LAYOUT 4: IMAGE TO BASE64 (.txt Download) & BASE64 TO IMAGE (Direct Download)
  // =========================================================================
  const downloadTxtFile = () => {
    if (!base64Value) return;
    const blob = new Blob([base64Value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kitflowz-base64.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadImageFromBase64 = () => {
    const trimmed = b64Preview.trim();
    if (!trimmed) return;
    const dataUrl = trimmed.startsWith('data:image')
      ? trimmed
      : `data:image/png;base64,${trimmed}`;
    triggerDownloadUrl(dataUrl, 'kitflowz-decoded-image.png');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Left: Image -> Base64 String + .txt Download */}
      <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <span className="text-xs font-bold uppercase text-slate-600 flex items-center gap-1.5">
          <Code2 className="w-4 h-4 text-indigo-600" /> 1. Image → Base64 String
        </span>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-5 bg-white hover:border-indigo-500 cursor-pointer">
          <ImageIcon className="w-6 h-6 text-indigo-600 mb-1" />
          <span className="text-xs font-semibold text-slate-700">Upload Image to Generate Base64</span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>

        <textarea
          rows={6}
          readOnly
          value={base64Value}
          placeholder="Base64 string will be generated here..."
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono bg-white"
        />

        {base64Value && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(base64Value);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy String'}
            </button>

            <button
              onClick={downloadTxtFile}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
            >
              <Download className="w-4 h-4" />
              Download .TXT
            </button>
          </div>
        )}
      </div>

      {/* Right: Base64 String -> Direct Image Download */}
      <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <span className="text-xs font-bold uppercase text-slate-600 flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-emerald-600" /> 2. Base64 String → Image
        </span>

        <textarea
          rows={9}
          value={b64Preview}
          onChange={(e) => setB64Preview(e.target.value)}
          placeholder="Base64 string paste here"
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono bg-white"
        />

        <button
          onClick={downloadImageFromBase64}
          disabled={!b64Preview.trim()}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg"
        >
          <Download className="w-4 h-4" />
          Convert & Download Image
        </button>
      </div>
    </div>
  );
}
