import { useState, useRef } from 'react';
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import {
  Upload, Download, ArrowUp, ArrowDown, Trash2, GripVertical,
  RotateCw, RotateCcw, Scissors, Stamp, Hash
} from 'lucide-react';
import { renderPdfPages, triggerDownload } from './pdfHelper';

export default function PdfOrganizeTools({ toolId }) {
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  // Split & Page Number states
  const [splitRange, setSplitRange] = useState('1-2');
  const [pageNumPos, setPageNumPos] = useState('bottom-center');

  // All 6 Watermark Options
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [wmColor, setWmColor] = useState('#6366f1');
  const [wmSize, setWmSize] = useState(44);
  const [wmOpacity, setWmOpacity] = useState(0.35);
  const [wmAngle, setWmAngle] = useState(35);
  const [wmPosition, setWmPosition] = useState('center'); // 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

  // Desktop & Mobile Touch Drag indices
  const dragIndexRef = useRef(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const handleUpload = async (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setStatus('');

    if (toolId.includes('merge')) {
      setFiles((prev) => [...prev, ...selected]);
    } else {
      const first = selected[0];
      setFiles([first]);
      const buf = await first.arrayBuffer();
      const rendered = await renderPdfPages(buf, 0.9);
      setPages(rendered.map((p) => ({ ...p, rotation: 0, deleted: false })));
    }
  };

  const moveItem = (list, fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return list;
    const updated = [...list];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    return updated;
  };

  const handleTouchStart = (idx) => {
    dragIndexRef.current = idx;
    setDragOverIdx(idx);
  };

  const handleTouchMove = (e) => {
    if (dragIndexRef.current === null) return;
    const touch = e.touches[0];
    const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
    const rowEl = targetEl?.closest('[data-merge-idx]');
    if (rowEl) {
      const overIdx = Number(rowEl.getAttribute('data-merge-idx'));
      if (!isNaN(overIdx) && overIdx !== dragIndexRef.current) {
        setFiles((prev) => moveItem(prev, dragIndexRef.current, overIdx));
        dragIndexRef.current = overIdx;
        setDragOverIdx(overIdx);
      }
    }
  };

  const handleTouchEnd = () => {
    dragIndexRef.current = null;
    setDragOverIdx(null);
  };

  const hexToRgbPdf = (hex) => {
    const clean = hex.replace('#', '').padEnd(6, '0');
    return rgb(
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255
    );
  };

  // =========================================================================
  // 1. PDF MERGER
  // =========================================================================
  if (toolId.includes('merge')) {
    const mergePdfs = async () => {
      if (files.length < 2) return setStatus('Please upload at least 2 PDF files to merge.');
      setBusy(true);
      setStatus('Merging PDFs...');
      try {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const doc = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
          const copiedPages = await merged.copyPages(doc, doc.getPageIndices());
          copiedPages.forEach((p) => merged.addPage(p));
        }
        triggerDownload(await merged.save(), 'kitflowz-merged.pdf');
        setStatus(`Merged ${files.length} PDF files successfully!`);
      } catch (err) {
        setStatus(`Merge Error: ${err.message}`);
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="space-y-4">
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer text-center">
          <Upload className="w-7 h-7 text-indigo-600 mb-1" />
          <span className="text-sm font-semibold text-slate-700">
            Select Multiple PDF Files to Merge ({files.length} added)
          </span>
          <input type="file" multiple accept="application/pdf" onChange={handleUpload} className="hidden" />
        </label>

        {files.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-slate-500">
              Drag rows up/down or tap <strong>↑ / ↓</strong> to set merge order:
            </p>

            <div
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white select-none"
            >
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  data-merge-idx={idx}
                  draggable
                  onDragStart={() => {
                    dragIndexRef.current = idx;
                    setDragOverIdx(idx);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragIndexRef.current !== null && dragIndexRef.current !== idx) {
                      setFiles((prev) => moveItem(prev, dragIndexRef.current, idx));
                      dragIndexRef.current = idx;
                      setDragOverIdx(idx);
                    }
                  }}
                  onDragEnd={() => {
                    dragIndexRef.current = null;
                    setDragOverIdx(null);
                  }}
                  className={`p-3 flex items-center justify-between gap-2 text-xs transition-colors ${
                    dragOverIdx === idx ? 'bg-indigo-50' : 'bg-white'
                  }`}
                >
                  <div
                    onTouchStart={() => handleTouchStart(idx)}
                    style={{ touchAction: 'none' }}
                    className="flex items-center gap-2 min-w-0 flex-1 cursor-grab active:cursor-grabbing py-1"
                  >
                    <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-bold text-indigo-600 shrink-0">#{idx + 1}</span>
                    <span className="font-medium text-slate-800 truncate">{f.name}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => setFiles((prev) => moveItem(prev, idx, idx - 1))}
                      className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === files.length - 1}
                      onClick={() => setFiles((prev) => moveItem(prev, idx, idx + 1))}
                      className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              disabled={busy}
              onClick={mergePdfs}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
            >
              <Download className="w-4 h-4" />
              {busy ? 'Merging...' : `Merge ${files.length} PDFs & Download`}
            </button>
          </div>
        )}

        {status && (
          <p className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 p-3 rounded-lg">
            {status}
          </p>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. SPLIT / EXTRACT PAGES / ROTATE / REORDER / WATERMARK / PAGE NUMBERS
  // =========================================================================
  const isSplit = toolId.includes('split') || toolId.includes('extract');
  const isWatermark = toolId.includes('watermark');
  const isPageNumbers = toolId.includes('number');

  const processSinglePdf = async () => {
    const file = files[0];
    if (!file) return setStatus('Please upload a PDF file first.');
    setBusy(true);
    setStatus('Processing PDF...');
    try {
      const srcDoc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      const total = srcDoc.getPageCount();

      if (isSplit) {
        const selectedIndices = new Set();
        splitRange.split(',').forEach((part) => {
          const [a, b] = part.trim().split('-').map(Number);
          if (!isNaN(a) && !isNaN(b)) {
            for (let p = Math.max(1, a); p <= Math.min(total, b); p++) selectedIndices.add(p - 1);
          } else if (!isNaN(a) && a >= 1 && a <= total) {
            selectedIndices.add(a - 1);
          }
        });

        const indices = selectedIndices.size ? Array.from(selectedIndices) : [0];
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, indices);
        copied.forEach((p) => outDoc.addPage(p));
        triggerDownload(await outDoc.save(), `extracted-${file.name}`);
        setStatus(`Extracted ${indices.length} page(s)!`);
      } else {
        const outDoc = await PDFDocument.create();
        const font = await outDoc.embedFont(StandardFonts.HelveticaBold);
        const activePages = pages.filter((p) => !p.deleted);

        for (let i = 0; i < activePages.length; i++) {
          const item = activePages[i];
          const [copiedPage] = await outDoc.copyPages(srcDoc, [item.pageNumber - 1]);
          if (item.rotation) {
            const existing = copiedPage.getRotation().angle;
            copiedPage.setRotation(degrees((existing + item.rotation) % 360));
          }
          const { width, height } = copiedPage.getSize();

          if (isWatermark && watermarkText.trim()) {
            const posCoords = {
              center: { x: width * 0.22, y: height * 0.48 },
              'top-left': { x: 45, y: height - 70 },
              'top-right': { x: Math.max(45, width - 220), y: height - 70 },
              'bottom-left': { x: 45, y: 55 },
              'bottom-right': { x: Math.max(45, width - 220), y: 55 },
            };
            const coords = posCoords[wmPosition] || posCoords.center;

            copiedPage.drawText(watermarkText.trim(), {
              x: coords.x,
              y: coords.y,
              size: Number(wmSize) || 44,
              font,
              color: hexToRgbPdf(wmColor),
              opacity: Number(wmOpacity) || 0.35,
              rotate: degrees(Number(wmAngle) || 0),
            });
          }

          if (isPageNumbers) {
            const label = `Page ${i + 1} of ${activePages.length}`;
            const xPos =
              pageNumPos === 'bottom-left' ? 40 : pageNumPos === 'bottom-right' ? width - 110 : width / 2 - 35;
            copiedPage.drawText(label, {
              x: xPos,
              y: 24,
              size: 11,
              font,
              color: rgb(0.2, 0.2, 0.25),
            });
          }

          outDoc.addPage(copiedPage);
        }

        triggerDownload(await outDoc.save(), `updated-${file.name}`);
        setStatus('Updated PDF downloaded!');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer text-center">
        <Upload className="w-7 h-7 text-indigo-600 mb-1" />
        <span className="text-sm font-semibold text-slate-700">
          {files[0] ? `${files[0].name} (${pages.length} pages)` : 'Upload PDF File'}
        </span>
        <input type="file" accept="application/pdf" onChange={handleUpload} className="hidden" />
      </label>

      {isSplit && (
        <div className="max-w-xs space-y-1">
          <label className="block text-xs font-semibold text-slate-600">Pages to Extract (e.g. 1-3, 5)</label>
          <input
            type="text"
            value={splitRange}
            onChange={(e) => setSplitRange(e.target.value)}
            className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
          />
        </div>
      )}

      {/* All 6 PDF Watermark Options */}
      {isWatermark && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-600 mb-1">1. Watermark Text</label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">2. Position</label>
            <select
              value={wmPosition}
              onChange={(e) => setWmPosition(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="center">Center / Diagonal</option>
              <option value="top-left">Top Left</option>
              <option value="top-right">Top Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="bottom-right">Bottom Right</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">3. Text Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={wmColor}
                onChange={(e) => setWmColor(e.target.value)}
                className="w-10 h-9 rounded cursor-pointer"
              />
              <span className="text-xs font-mono text-slate-600 uppercase">{wmColor}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              4. Font Size ({wmSize}px)
            </label>
            <input
              type="range"
              min="16"
              max="90"
              value={wmSize}
              onChange={(e) => setWmSize(e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              5. Opacity ({Math.round(wmOpacity * 100)}%)
            </label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={wmOpacity}
              onChange={(e) => setWmOpacity(e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              6. Rotation Angle ({wmAngle}°)
            </label>
            <input
              type="range"
              min="-90"
              max="90"
              step="5"
              value={wmAngle}
              onChange={(e) => setWmAngle(e.target.value)}
              className="w-full"
            />
          </div>
        </div>
      )}

      {isPageNumbers && (
        <div className="max-w-xs space-y-1">
          <label className="block text-xs font-semibold text-slate-600">Page Number Position</label>
          <select
            value={pageNumPos}
            onChange={(e) => setPageNumPos(e.target.value)}
            className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
          </select>
        </div>
      )}

      {pages.length > 0 && !isSplit && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {pages.map((p, idx) =>
            p.deleted ? null : (
              <div key={p.pageNumber} className="border border-slate-200 rounded-xl p-2 bg-white space-y-2 text-center">
                <img
                  src={p.previewUrl}
                  alt={`Page ${p.pageNumber}`}
                  style={{ transform: `rotate(${p.rotation}deg)` }}
                  className="h-36 mx-auto object-contain transition-transform"
                />
                <div className="text-[11px] font-bold text-slate-600">Page {p.pageNumber}</div>
                <div className="flex justify-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, rotation: (x.rotation + 90) % 360 } : x))
                      )
                    }
                    className="p-1.5 bg-slate-100 rounded hover:bg-indigo-50"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setPages((prev) => moveItem(prev, idx, idx - 1))}
                    className="p-1.5 bg-slate-100 rounded disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === pages.length - 1}
                    onClick={() => setPages((prev) => moveItem(prev, idx, idx + 1))}
                    className="p-1.5 bg-slate-100 rounded disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) => prev.map((x, i) => (i === idx ? { ...x, deleted: true } : x)))
                    }
                    className="p-1.5 bg-rose-50 text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {files.length > 0 && (
        <button
          disabled={busy}
          onClick={processSinglePdf}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg"
        >
          {isSplit ? (
            <Scissors className="w-4 h-4" />
          ) : isWatermark ? (
            <Stamp className="w-4 h-4" />
          ) : isPageNumbers ? (
            <Hash className="w-4 h-4" />
          ) : (
            <RotateCcw className="w-4 h-4" />
          )}
          {busy ? 'Processing...' : 'Save & Download PDF'}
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
