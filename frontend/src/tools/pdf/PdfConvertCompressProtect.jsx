import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';
import JSZip from 'jszip';
import { Lock, Unlock, FileText, Image as ImageIcon, Minimize2 } from 'lucide-react';
import { renderPdfPages, extractPdfText, triggerDownload } from './pdfHelper';
import * as pdfjsLib from 'pdfjs-dist';

export default function PdfConvertCompressProtect({ toolId }) {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  // 1. Compression Presets vs 2. Manual Target Size (KB/MB)
  const [compressMode, setCompressMode] = useState('presets'); // 'presets' | 'manual'
  const [presetLevel, setPresetLevel] = useState('recommended'); // 'extreme' | 'recommended' | 'less'
  const [targetValue, setTargetValue] = useState('500');
  const [targetUnit, setTargetUnit] = useState('KB'); // 'KB' | 'MB'

  const [imgFormat, setImgFormat] = useState('image/jpeg');
  const [password, setPassword] = useState('');

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files || []));
    setStatus('');
  };

  const buildCompressedPdf = async (renderedPages, quality, scaleFactor = 1) => {
    const doc = await PDFDocument.create();
    for (const p of renderedPages) {
      const img = new Image();
      await new Promise((res) => {
        img.onload = res;
        img.src = p.previewUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(100, Math.round(img.width * scaleFactor));
      canvas.height = Math.max(100, Math.round(img.height * scaleFactor));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const jpegUrl = canvas.toDataURL('image/jpeg', quality);
      const jpegBytes = await fetch(jpegUrl).then((r) => r.arrayBuffer());
      const embedded = await doc.embedJpg(jpegBytes);
      const page = doc.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
    }
    return await doc.save();
  };

  // 1. PDF TO WORD / TEXT
  const handlePdfToText = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Extracting text from PDF...');
    try {
      const text = await extractPdfText(await file.arrayBuffer());
      const isDoc = toolId.includes('word');
      const mime = isDoc ? 'application/msword' : 'text/plain;charset=utf-8';
      const ext = isDoc ? 'doc' : 'txt';
      triggerDownload(
        new Blob([text || 'No selectable text found in this PDF.'], { type: mime }),
        `kitflowz-extracted.${ext}`,
        mime
      );
      setStatus(`Extracted text downloaded as .${ext.toUpperCase()}!`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 2. PDF TO IMAGES
  const handlePdfToImages = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Rendering PDF pages to images...');
    try {
      const pages = await renderPdfPages(await file.arrayBuffer(), 1.8);
      const zip = new JSZip();
      const ext = imgFormat === 'image/png' ? 'png' : 'jpg';
      pages.forEach((p) => {
        zip.file(`page-${p.pageNumber}.${ext}`, p.previewUrl.split(',')[1], { base64: true });
      });
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(zipBlob, 'kitflowz-pdf-pages.zip', 'application/zip');
      setStatus(`Converted ${pages.length} page(s) into a ZIP file!`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 3. IMAGES TO PDF
  const handleImagesToPdf = async () => {
    if (!files.length) return setStatus('Please upload one or more images first.');
    setBusy(true);
    setStatus('Combining images into PDF...');
    try {
      const pdfDoc = await PDFDocument.create();
      for (const imgFile of files) {
        const bytes = await imgFile.arrayBuffer();
        const embedded =
          imgFile.type === 'image/png'
            ? await pdfDoc.embedPng(bytes)
            : await pdfDoc.embedJpg(bytes);
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }
      triggerDownload(await pdfDoc.save(), 'kitflowz-images.pdf');
      setStatus(`Merged ${files.length} image(s) into PDF!`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 4. PDF COMPRESSOR (1. Compression Presets | 2. Manual Target Size KB/MB)
  const handleCompressPdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Compressing PDF...');
    try {
      const pages = await renderPdfPages(await file.arrayBuffer(), 1.25);
      let outBytes;

      if (compressMode === 'presets') {
        const map = {
          extreme: { q: 0.3, s: 0.7 },
          recommended: { q: 0.55, s: 0.9 },
          less: { q: 0.8, s: 1.0 },
        };
        const cfg = map[presetLevel] || map.recommended;
        outBytes = await buildCompressedPdf(pages, cfg.q, cfg.s);
      } else {
        const multiplier = targetUnit === 'MB' ? 1024 * 1024 : 1024;
        const targetBytes = Math.max(20 * 1024, (Number(targetValue) || 500) * multiplier);
        let low = 0.08;
        let high = 0.92;
        let bestBytes = await buildCompressedPdf(pages, 0.1, 0.75);

        for (let step = 0; step < 5; step++) {
          const mid = (low + high) / 2;
          const candidate = await buildCompressedPdf(pages, mid, 0.9);
          if (candidate.byteLength <= targetBytes) {
            bestBytes = candidate;
            low = mid;
          } else {
            high = mid;
          }
        }
        outBytes = bestBytes;
      }

      triggerDownload(outBytes, `compressed-${file.name}`);
      setStatus(
        `Compressed from ${(file.size / 1024).toFixed(1)} KB to ${(outBytes.byteLength / 1024).toFixed(1)} KB!`
      );
    } catch (err) {
      setStatus(`Compression Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 5. PDF PASSWORD PROTECTOR
  const handleProtectPdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    if (!password.trim()) return setStatus('Please enter a password.');
    setBusy(true);
    setStatus('Encrypting PDF...');
    try {
      const pdfBytes = new Uint8Array(await file.arrayBuffer());
      const encryptedBytes = await encryptPDF(pdfBytes, password, password);
      triggerDownload(encryptedBytes, `protected-${file.name}`);
      setStatus('Password-protected PDF downloaded!');
    } catch (err) {
      setStatus(`Password Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 6. PDF UNLOCKER (Verifies password with pdfjs-dist & exports unlocked PDF)
  const handleUnlockPdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a locked PDF file first.');
    if (!password.trim()) return setStatus('Please enter the PDF password to unlock.');
    setBusy(true);
    setStatus('Verifying password & unlocking PDF...');
    try {
      const rawBuf = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(rawBuf.slice(0)),
        password: password,
      });
      const pdf = await loadingTask.promise;

      // Password is correct! Rebuild clean unencrypted PDF from decrypted pages
      const unlockedDoc = await PDFDocument.create();
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;

        const pngUrl = canvas.toDataURL('image/png');
        const pngBytes = await fetch(pngUrl).then((r) => r.arrayBuffer());
        const embedded = await unlockedDoc.embedPng(pngBytes);
        const newPage = unlockedDoc.addPage([embedded.width, embedded.height]);
        newPage.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }

      const unlockedBytes = await unlockedDoc.save();
      triggerDownload(unlockedBytes, `unlocked-${file.name}`);
      setStatus('Password verified! Unlocked PDF downloaded.');
    } catch (err) {
      if (err?.name === 'PasswordException' || err?.message?.toLowerCase().includes('password')) {
        setStatus('Wrong Password! Please check the password and try again.');
      } else {
        setStatus(`Unlock Error: ${err.message}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const isImagesToPdf = toolId.includes('images-to-pdf') || toolId.includes('jpg-to-pdf') || toolId.includes('png-to-pdf');
  const isPdfToImages = toolId.includes('pdf-to-images') || toolId.includes('pdf-to-jpg') || toolId.includes('pdf-to-png');
  const isCompress = toolId.includes('compress');
  const isProtect = toolId.includes('protect') || toolId.includes('locker');
  const isUnlock = !isProtect && (toolId.includes('unlock') || toolId.includes('remover'));

  return (
    <div className="space-y-4">
      <input
        type="file"
        multiple={isImagesToPdf}
        accept={isImagesToPdf ? 'image/jpeg,image/png' : 'application/pdf'}
        onChange={handleFileChange}
        className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
      />

      {isCompress && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCompressMode('presets')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border ${
                compressMode === 'presets'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              1. Compression Presets
            </button>
            <button
              type="button"
              onClick={() => setCompressMode('manual')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border ${
                compressMode === 'manual'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              2. Manual Target Size (KB/MB)
            </button>
          </div>

          {compressMode === 'presets' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'extreme', label: 'Extreme Compression', desc: 'Smallest size, lower quality' },
                { id: 'recommended', label: 'Recommended', desc: 'Balanced size & sharp text' },
                { id: 'less', label: 'Less Compression', desc: 'High quality, larger size' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPresetLevel(opt.id)}
                  className={`p-3 text-left rounded-xl border ${
                    presetLevel === opt.id
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="text-[11px] opacity-75 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 max-w-xs">
              <input
                type="number"
                min="1"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-28 p-2 border border-slate-300 rounded-lg text-sm bg-white"
              />
              <select
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value)}
                className="p-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="KB">KB</option>
                <option value="MB">MB</option>
              </select>
            </div>
          )}

          <button
            disabled={busy}
            onClick={handleCompressPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg"
          >
            <Minimize2 className="w-4 h-4" />
            {busy ? 'Compressing...' : 'Compress & Download PDF'}
          </button>
        </div>
      )}

      {isPdfToImages && (
        <div className="max-w-xs">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Output Image Format</label>
          <select
            value={imgFormat}
            onChange={(e) => setImgFormat(e.target.value)}
            className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="image/jpeg">JPG (.jpg)</option>
            <option value="image/png">PNG (.png)</option>
          </select>
        </div>
      )}

      {isProtect && (
        <div className="space-y-3">
          <div className="max-w-sm">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Set PDF Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password to lock PDF..."
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            />
          </div>
          <button
            disabled={busy}
            onClick={handleProtectPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
          >
            <Lock className="w-4 h-4" />
            {busy ? 'Encrypting...' : 'Lock & Download PDF'}
          </button>
        </div>
      )}

      {isUnlock && (
        <div className="space-y-3">
          <div className="max-w-sm">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              PDF Password (Optional if owner-locked)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password if required..."
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            />
          </div>
          <button
            disabled={busy}
            onClick={handleUnlockPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
          >
            <Unlock className="w-4 h-4" />
            {busy ? 'Unlocking...' : 'Unlock & Download PDF'}
          </button>
        </div>
      )}

      {!isCompress && !isProtect && !isUnlock && (
        <button
          disabled={busy}
          onClick={
            isImagesToPdf
              ? handleImagesToPdf
              : isPdfToImages
              ? handlePdfToImages
              : handlePdfToText
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
        >
          {isImagesToPdf || isPdfToImages ? (
            <ImageIcon className="w-4 h-4" />
          ) : (
            <FileText className="w-4 h-4" />
          )}
          {busy
            ? 'Processing...'
            : isImagesToPdf
            ? 'Convert Images to PDF'
            : isPdfToImages
            ? 'Convert PDF to Images (ZIP)'
            : 'Extract & Download Text'}
        </button>
      )}

      {status && (
        <p className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 p-3 rounded-lg">
          {status}
        </p>
      )}
    </div>
  );
}
