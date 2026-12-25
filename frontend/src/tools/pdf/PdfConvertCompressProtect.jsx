import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';
import JSZip from 'jszip';
import { Upload, Lock, Unlock, FileText, Image as ImageIcon, Minimize2 } from 'lucide-react';
import { renderPdfPages, extractPdfText, triggerDownload } from './pdfHelper';

export default function PdfConvertCompressProtect({ toolId }) {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  // Compressor & Image conversion options
  const [compressQuality, setCompressQuality] = useState(0.55);
  const [imgFormat, setImgFormat] = useState('image/jpeg');

  // Password protector / unlocker state
  const [password, setPassword] = useState('');

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files || []));
    setStatus('');
  };

  // =========================================================================
  // 1. PDF TO WORD / TEXT EXTRACTOR
  // =========================================================================
  const handlePdfToText = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Extracting text from PDF...');
    try {
      const buf = await file.arrayBuffer();
      const text = await extractPdfText(buf);
      const isDoc = toolId.includes('word');
      const mime = isDoc ? 'application/msword' : 'text/plain;charset=utf-8';
      const ext = isDoc ? 'doc' : 'txt';
      const blob = new Blob([text || 'No selectable text found in this PDF.'], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kitflowz-extracted.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus(`Extracted text downloaded as .${ext.toUpperCase()}!`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // =========================================================================
  // 2. PDF TO IMAGES (Exports ZIP of JPG/PNG pages)
  // =========================================================================
  const handlePdfToImages = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Rendering PDF pages to images...');
    try {
      const buf = await file.arrayBuffer();
      const pages = await renderPdfPages(buf, 1.8);
      const zip = new JSZip();
      const ext = imgFormat === 'image/png' ? 'png' : 'jpg';

      pages.forEach((p) => {
        const base64Data = p.previewUrl.split(',')[1];
        zip.file(`page-${p.pageNumber}.${ext}`, base64Data, { base64: true });
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kitflowz-pdf-pages.zip';
      a.click();
      URL.revokeObjectURL(url);
      setStatus(`Converted ${pages.length} page(s) into a ZIP file!`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // =========================================================================
  // 3. IMAGES TO PDF
  // =========================================================================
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
      const outBytes = await pdfDoc.save();
      triggerDownload(outBytes, 'kitflowz-images.pdf');
      setStatus(`Merged ${files.length} image(s) into PDF!`);
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  // =========================================================================
  // 4. PDF COMPRESSOR
  // =========================================================================
  const handleCompressPdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Compressing PDF pages...');
    try {
      const buf = await file.arrayBuffer();
      const pages = await renderPdfPages(buf, 1.25);
      const compressedDoc = await PDFDocument.create();

      for (const p of pages) {
        const img = new Image();
        await new Promise((res) => {
          img.onload = res;
          img.src = p.previewUrl;
        });
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const jpegUrl = canvas.toDataURL('image/jpeg', Number(compressQuality));
        const jpegBytes = await fetch(jpegUrl).then((r) => r.arrayBuffer());
        const embedded = await compressedDoc.embedJpg(jpegBytes);
        const page = compressedDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      }

      const outBytes = await compressedDoc.save();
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

  // =========================================================================
  // 5. PDF PASSWORD PROTECTOR (100% Instant Client-Side Encryption)
  // =========================================================================
  const handleProtectPdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    if (!password.trim()) return setStatus('Please enter a password.');
    setBusy(true);
    setStatus('Encrypting PDF in your browser...');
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

  // =========================================================================
  // 6. PDF UNLOCKER / PASSWORD REMOVER
  // =========================================================================
  const handleUnlockPdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a locked PDF file first.');
    setBusy(true);
    setStatus('Unlocking PDF in your browser...');
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      const unlockedBytes = await doc.save();
      triggerDownload(unlockedBytes, `unlocked-${file.name}`);
      setStatus('Unlocked PDF downloaded!');
    } catch (err) {
      setStatus(`Unlock Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const isImagesToPdf = toolId === 'images-to-pdf' || toolId === 'jpg-to-pdf' || toolId === 'png-to-pdf';
  const isPdfToImages = toolId === 'pdf-to-images' || toolId === 'pdf-to-jpg' || toolId === 'pdf-to-png';
  const isCompress = toolId === 'pdf-compressor' || toolId === 'compress-pdf';
  const isProtect = toolId === 'pdf-password-protector' || toolId === 'protect-pdf';
  const isUnlock = toolId.includes('unlock') || toolId.includes('password-remover');

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer text-center">
        <Upload className="w-7 h-7 text-indigo-600 mb-1" />
        <span className="text-sm font-semibold text-slate-700">
          {files.length
            ? `${files.length} file(s) selected: ${files[0].name}`
            : isImagesToPdf
            ? 'Upload JPG or PNG Images'
            : 'Upload PDF File'}
        </span>
        <input
          type="file"
          multiple={isImagesToPdf}
          accept={isImagesToPdf ? 'image/jpeg,image/png' : 'application/pdf'}
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {isCompress && (
        <div className="max-w-xs space-y-1">
          <label className="block text-xs font-semibold text-slate-600">
            Compression Quality ({Math.round(compressQuality * 100)}%)
          </label>
          <input
            type="range"
            min="0.2"
            max="0.9"
            step="0.05"
            value={compressQuality}
            onChange={(e) => setCompressQuality(e.target.value)}
            className="w-full"
          />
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

      {(isProtect || isUnlock) && (
        <div className="max-w-sm">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            {isProtect ? 'Set PDF Password' : 'Current PDF Password (if required)'}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={isProtect ? 'Enter password to lock PDF...' : 'Enter password to unlock...'}
            className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
          />
        </div>
      )}

      <button
        disabled={busy}
        onClick={
          isImagesToPdf
            ? handleImagesToPdf
            : isPdfToImages
            ? handlePdfToImages
            : isCompress
            ? handleCompressPdf
            : isProtect
            ? handleProtectPdf
            : isUnlock
            ? handleUnlockPdf
            : handlePdfToText
        }
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
      >
        {isProtect ? (
          <Lock className="w-4 h-4" />
        ) : isUnlock ? (
          <Unlock className="w-4 h-4" />
        ) : isCompress ? (
          <Minimize2 className="w-4 h-4" />
        ) : isImagesToPdf || isPdfToImages ? (
          <ImageIcon className="w-4 h-4" />
        ) : (
          <FileText className="w-4 h-4" />
        )}
        {busy
          ? 'Processing...'
          : isProtect
          ? 'Encrypt & Download PDF'
          : isUnlock
          ? 'Unlock & Download PDF'
          : isCompress
          ? 'Compress & Download PDF'
          : isImagesToPdf
          ? 'Convert Images to PDF'
          : isPdfToImages
          ? 'Convert PDF to Images (ZIP)'
          : 'Extract & Download Text'}
      </button>

      {status && (
        <p className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 p-3 rounded-lg">
          {status}
        </p>
      )}
    </div>
  );
}
