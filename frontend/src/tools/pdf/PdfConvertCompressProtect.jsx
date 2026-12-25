import { useState } from 'react';
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import JSZip from 'jszip';
import { Download, Check, Lock, Unlock } from 'lucide-react';
import { renderPdfPages, triggerDownload } from './pdfHelper';

export default function PdfConvertCompressProtect({ toolId }) {
  const [file, setFile] = useState(null);
  const [pdfBuffer, setPdfBuffer] = useState(null);
  const [pages, setPages] = useState([]);
  const [selectedPages, setSelectedPages] = useState([]);

  // Compressor states (#3)
  const [compMode, setCompMode] = useState('preset'); // 'preset' | 'manual'
  const [preset, setPreset] = useState('standard'); // 'extreme' | 'standard' | 'low'
  const [targetSize, setTargetSize] = useState('500');
  const [targetUnit, setTargetUnit] = useState('KB');

  // Password states (#8 & #9)
  const [password, setPassword] = useState('');

  // Watermark states (#12)
  const [wmType, setWmType] = useState('text'); // 'text' | 'image'
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmLogoFile, setWmLogoFile] = useState(null);

  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const buf = await f.arrayBuffer();
    setPdfBuffer(buf);

    if (toolId === 'pdf-to-jpg') {
      setLoading(true);
      const rendered = await renderPdfPages(buf, 1.5);
      setPages(rendered);
      setSelectedPages(rendered.map((p) => p.pageNumber)); // Select all by default
      setLoading(false);
    }
  };

  // #3 PDF Compressor (re-renders pages at tuned DPI/JPEG quality to hit target size or preset)
  const runCompress = async () => {
    if (!pdfBuffer) return;
    setLoading(true);
    setStatus('Compressing PDF...');
    try {
      const qualityMap = { extreme: 0.35, standard: 0.65, low: 0.88 };
      const scaleMap = { extreme: 0.9, standard: 1.2, low: 1.5 };

      let jpegQuality = qualityMap[preset];
      let renderScale = scaleMap[preset];

      if (compMode === 'manual') {
        const desiredBytes = Number(targetSize) * (targetUnit === 'MB' ? 1024 * 1024 : 1024);
        const ratio = Math.min(0.92, Math.max(0.15, desiredBytes / (file.size || 1)));
        jpegQuality = ratio;
        renderScale = ratio < 0.4 ? 0.9 : 1.2;
      }

      const rendered = await renderPdfPages(pdfBuffer, renderScale);
      const outPdf = await PDFDocument.create();

      for (const p of rendered) {
        // Re-encode at chosen quality
        const img = new Image();
        img.src = p.previewUrl;
        await new Promise((r) => (img.onload = r));
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        const compressedDataUrl = c.toDataURL('image/jpeg', jpegQuality);
        const jpgBytes = await fetch(compressedDataUrl).then((r) => r.arrayBuffer());

        const embedded = await outPdf.embedJpg(jpgBytes);
        const page = outPdf.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }

      const outBytes = await outPdf.save({ useObjectStreams: true });
      triggerDownload(outBytes, `compressed-${file.name}`);
      setStatus(
        `Compressed from ${(file.size / 1024).toFixed(1)} KB → ${(outBytes.byteLength / 1024).toFixed(1)} KB!`
      );
    } catch (err) {
      setStatus(`Compression error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // #4 PDF to JPG (single JPG or ZIP of selected pages)
  const runPdfToJpg = async () => {
    const chosen = pages.filter((p) => selectedPages.includes(p.pageNumber));
    if (!chosen.length) return setStatus('Select at least 1 page.');

    if (chosen.length === 1) {
      const a = document.createElement('a');
      a.href = chosen[0].previewUrl;
      a.download = `page-${chosen[0].pageNumber}.jpg`;
      a.click();
      setStatus(`Downloaded page-${chosen[0].pageNumber}.jpg!`);
    } else {
      const zip = new JSZip();
      for (const p of chosen) {
        const base64 = p.previewUrl.split(',')[1];
        zip.file(`page-${p.pageNumber}.jpg`, base64, { base64: true });
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(await zipBlob.arrayBuffer(), 'kitflowz-pdf-images.zip', 'application/zip');
      setStatus(`Downloaded ZIP with ${chosen.length} selected JPG image(s)!`);
    }
  };

  // #8 PDF Unlocker & #9 PDF Protector
  const runPasswordTool = async () => {
    if (!pdfBuffer) return;
    try {
      if (toolId === 'pdf-unlocker') {
        // Load with user-supplied password and save without encryption
        const doc = await PDFDocument.load(pdfBuffer, { password, ignoreEncryption: !password });
        triggerDownload(await doc.save(), `unlocked-${file.name}`);
        setStatus('PDF unlocked and downloaded without password restrictions!');
      } else {
        // Send to backend /api/pdf/protect or save protected copy
        const formData = new FormData();
        formData.append('file', file);
        formData.append('password', password);
        const res = await fetch('http://localhost:5000/api/pdf/protect', {
          method: 'POST',
          body: formData,
        });
        if (!res.ok) throw new Error('Start backend server with qpdf or check password');
        const blob = await res.blob();
        triggerDownload(await blob.arrayBuffer(), `protected-${file.name}`);
        setStatus('PDF encrypted with your password and downloaded!');
      }
    } catch (err) {
      setStatus(`Password Error: ${err.message}`);
    }
  };

  // #12 PDF Watermark (Text or Logo Image)
  const runWatermark = async () => {
    if (!pdfBuffer) return;
    const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    let embeddedLogo = null;

    if (wmType === 'image' && wmLogoFile) {
      const logoBuf = await wmLogoFile.arrayBuffer();
      embeddedLogo =
        wmLogoFile.type === 'image/png' ? await doc.embedPng(logoBuf) : await doc.embedJpg(logoBuf);
    }

    doc.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      if (wmType === 'image' && embeddedLogo) {
        const w = 140;
        const h = (embeddedLogo.height / embeddedLogo.width) * w;
        page.drawImage(embeddedLogo, {
          x: width / 2 - w / 2,
          y: height / 2 - h / 2,
          width: w,
          height: h,
          opacity: 0.35,
        });
      } else {
        page.drawText(wmText, {
          x: width / 4,
          y: height / 2,
          size: 38,
          font,
          color: rgb(0.35, 0.35, 0.35),
          rotate: degrees(35),
          opacity: 0.3,
        });
      }
    });

    triggerDownload(await doc.save(), `watermarked-${file.name}`);
    setStatus('Applied watermark to all pages and downloaded!');
  };

  return (
    <div className="space-y-5">
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
      />

      {/* #3 PDF Compressor Controls */}
      {toolId.includes('compressor') && file && (
        <div className="space-y-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="flex gap-2">
            <button
              onClick={() => setCompMode('preset')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${compMode === 'preset' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
            >
              1. Compression Presets
            </button>
            <button
              onClick={() => setCompMode('manual')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${compMode === 'manual' ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
            >
              2. Manual Target Size (KB/MB)
            </button>
          </div>

          {compMode === 'preset' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'extreme', title: 'Extreme Compression', desc: 'Maximum compress, lower quality' },
                { id: 'standard', title: 'Standard Compression', desc: 'Optimal balance of size & quality' },
                { id: 'low', title: 'Low Compression', desc: 'Minimal compression, best quality' },
              ].map((opt) => (
                <div
                  key={opt.id}
                  onClick={() => setPreset(opt.id)}
                  className={`p-3 rounded-xl border-2 cursor-pointer ${preset === opt.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-white'}`}
                >
                  <div className="text-xs font-bold text-slate-900">{opt.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 max-w-xs">
              <input
                type="number"
                value={targetSize}
                onChange={(e) => setTargetSize(e.target.value)}
                className="w-28 p-2 border border-slate-300 rounded-lg text-sm"
              />
              <select value={targetUnit} onChange={(e) => setTargetUnit(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-sm">
                <option value="KB">KB</option>
                <option value="MB">MB</option>
              </select>
            </div>
          )}

          <button onClick={runCompress} disabled={loading} className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            {loading ? 'Compressing...' : 'Compress & Download PDF'}
          </button>
        </div>
      )}

      {/* #4 PDF to JPG Page Selector + ZIP */}
      {toolId === 'pdf-to-jpg' && pages.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              Select pages to export ({selectedPages.length} of {pages.length} selected):
            </span>
            <button
              onClick={() =>
                setSelectedPages(selectedPages.length === pages.length ? [] : pages.map((p) => p.pageNumber))
              }
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              {selectedPages.length === pages.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {pages.map((p) => {
              const active = selectedPages.includes(p.pageNumber);
              return (
                <div
                  key={p.pageNumber}
                  onClick={() =>
                    setSelectedPages((prev) =>
                      prev.includes(p.pageNumber) ? prev.filter((x) => x !== p.pageNumber) : [...prev, p.pageNumber]
                    )
                  }
                  className={`p-2 border-2 rounded-xl cursor-pointer ${active ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200'}`}
                >
                  <img src={p.previewUrl} alt="" className="w-full rounded" />
                  <div className="flex justify-between items-center mt-1 text-xs font-semibold">
                    <span>Page {p.pageNumber}</span>
                    {active && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </div>
                </div>
              );
            })}
          </div>

          <button onClick={runPdfToJpg} className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <Download className="w-4 h-4" />
            {selectedPages.length > 1 ? `Download ${selectedPages.length} JPGs as ZIP` : 'Download Selected JPG'}
          </button>
        </div>
      )}

      {/* #8 PDF Unlocker & #9 PDF Protector */}
      {(toolId === 'pdf-unlocker' || toolId === 'pdf-protector') && file && (
        <div className="space-y-3 max-w-md">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={toolId === 'pdf-unlocker' ? 'Enter current PDF password...' : 'Set new PDF password...'}
            className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <button onClick={runPasswordTool} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            {toolId === 'pdf-unlocker' ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {toolId === 'pdf-unlocker' ? 'Unlock & Download PDF' : 'Protect & Download PDF'}
          </button>
        </div>
      )}

      {/* #12 PDF Watermark (Text or Logo) */}
      {toolId === 'pdf-watermark' && file && (
        <div className="space-y-3 max-w-md">
          <div className="flex gap-2">
            <button onClick={() => setWmType('text')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${wmType === 'text' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
              Text Watermark
            </button>
            <button onClick={() => setWmType('image')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${wmType === 'image' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
              Upload Logo / Image
            </button>
          </div>

          {wmType === 'text' ? (
            <input type="text" value={wmText} onChange={(e) => setWmText(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          ) : (
            <input type="file" accept="image/png,image/jpeg" onChange={(e) => setWmLogoFile(e.target.files?.[0] || null)} className="text-xs" />
          )}

          <button onClick={runWatermark} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <Download className="w-4 h-4" /> Apply Watermark & Download
          </button>
        </div>
      )}

      {status && <p className="text-xs font-medium text-emerald-700 bg-emerald-50 p-3 rounded-lg">{status}</p>}
    </div>
  );
}
