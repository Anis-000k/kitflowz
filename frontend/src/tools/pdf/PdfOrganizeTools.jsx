import { useState } from 'react';
import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import { GripVertical, RotateCcw, RotateCw, Trash2, Download, Plus, Check } from 'lucide-react';
import { renderPdfPages, triggerDownload } from './pdfHelper';

export default function PdfOrganizeTools({ toolId }) {
  const [items, setItems] = useState([]); // Files (for Merger / JPG-to-PDF) or rendered pages
  const [pdfBuffer, setPdfBuffer] = useState(null);
  const [selectedPages, setSelectedPages] = useState([]);
  const [rotations, setRotations] = useState({});
  const [dragIdx, setDragIdx] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  // Watermark states (Text + Image)
  const [wmType, setWmType] = useState('text'); // 'text' | 'image'
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmColor, setWmColor] = useState('#4f46e5');
  const [wmSize, setWmSize] = useState(44);
  const [wmOpacity, setWmOpacity] = useState(0.35);
  const [wmAngle, setWmAngle] = useState(35);
  const [wmPosition, setWmPosition] = useState('center');
  const [wmImageFile, setWmImageFile] = useState(null);
  const [wmImagePreview, setWmImagePreview] = useState('');

  // Drag-and-drop reorder handlers
  const handleDrop = (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const updated = [...items];
    const [moved] = updated.splice(dragIdx, 1);
    updated.splice(targetIdx, 0, moved);
    setItems(updated);
    setDragIdx(null);
  };

  // Load multiple PDFs (Merger) or multiple Images (JPG to PDF)
  const handleMultiFileUpload = async (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    const mapped = await Promise.all(
      picked.map(async (file, idx) => ({
        id: `${Date.now()}-${idx}-${file.name}`,
        file,
        name: file.name,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      }))
    );
    setItems((prev) => [...prev, ...mapped]);
  };

  // Load single PDF and render all pages 1..N (Splitter, Rotator, Remover, Extractor, Watermark)
  const handleSinglePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setStatus('Rendering all PDF pages...');
    try {
      const buf = await file.arrayBuffer();
      setPdfBuffer(buf);
      const rendered = await renderPdfPages(buf, 0.45);
      setItems(rendered);
      setSelectedPages([]);
      setRotations({});
      setStatus(`Loaded ${rendered.length} pages in ascending order (1 to ${rendered.length}).`);
    } catch (err) {
      setStatus(`Failed to load PDF: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const togglePage = (pageNum) => {
    setSelectedPages((prev) =>
      prev.includes(pageNum) ? prev.filter((p) => p !== pageNum) : [...prev, pageNum]
    );
  };

  const rotateSinglePage = (pageNum, delta) => {
    setRotations((prev) => ({
      ...prev,
      [pageNum]: ((prev[pageNum] || 0) + delta + 360) % 360,
    }));
  };

  // Execute action per tool
  const handleDownload = async () => {
    try {
      setLoading(true);

      // 1. PDF Merger (in user's dragged order)
      if (toolId === 'pdf-merger') {
        const merged = await PDFDocument.create();
        for (const item of items) {
          const src = await PDFDocument.load(await item.file.arrayBuffer(), { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        triggerDownload(await merged.save(), 'kitflowz-merged.pdf');
        setStatus('Merged PDFs in your exact custom order!');
      }

      // 5. JPG to PDF (in user's dragged image order)
      else if (toolId === 'jpg-to-pdf') {
        const pdfDoc = await PDFDocument.create();
        for (const item of items) {
          const bytes = await item.file.arrayBuffer();
          const img = item.file.type === 'image/png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
          const page = pdfDoc.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        }
        triggerDownload(await pdfDoc.save(), 'kitflowz-images.pdf');
        setStatus('Created PDF in your custom image order!');
      }

      // 2. PDF Splitter (splits at selected page boundaries into separate PDFs)
      else if (toolId === 'pdf-splitter') {
        const src = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
        const splitPoints = [...new Set([...selectedPages].sort((a, b) => a - b), src.getPageCount())];
        let start = 0;
        let part = 1;
        for (const endPage of splitPoints) {
          if (endPage <= start) continue;
          const sub = await PDFDocument.create();
          const indices = Array.from({ length: endPage - start }, (_, k) => start + k);
          const copied = await sub.copyPages(src, indices);
          copied.forEach((p) => sub.addPage(p));
          triggerDownload(await sub.save(), `kitflowz-split-part-${part}.pdf`);
          start = endPage;
          part++;
        }
        setStatus(`Split into ${part - 1} separate PDF file(s)!`);
      }

      // 7. PDF Rotator (rotates specific pages left/right)
      else if (toolId === 'pdf-rotator') {
        const src = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
        src.getPages().forEach((page, idx) => {
          const addDeg = rotations[idx + 1] || 0;
          if (addDeg) page.setRotation(degrees((page.getRotation().angle + addDeg) % 360));
        });
        triggerDownload(await src.save(), 'kitflowz-rotated.pdf');
        setStatus('Saved PDF with your custom page rotations!');
      }

      // 10. PDF Page Remover (deletes selected pages)
      else if (toolId === 'pdf-page-remover') {
        const src = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
        const out = await PDFDocument.create();
        const keepIndices = src.getPageIndices().filter((i) => !selectedPages.includes(i + 1));
        const copied = await out.copyPages(src, keepIndices);
        copied.forEach((p) => out.addPage(p));
        triggerDownload(await out.save(), 'kitflowz-pages-removed.pdf');
        setStatus(`Removed ${selectedPages.length} page(s) and downloaded!`);
      }

      // 11. PDF Page Extractor (extracts selected pages)
      else if (toolId === 'pdf-page-extractor') {
        const src = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
        const out = await PDFDocument.create();
        const indices = [...selectedPages].sort((a, b) => a - b).map((p) => p - 1);
        const copied = await out.copyPages(src, indices);
        copied.forEach((p) => out.addPage(p));
        triggerDownload(await out.save(), 'kitflowz-extracted-pages.pdf');
        setStatus(`Extracted ${indices.length} selected page(s)!`);
      }

      // 12. PDF Watermark (Text or Image Watermark)
      else if (toolId.includes('watermark')) {
        const src = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
        const font = await src.embedFont(StandardFonts.HelveticaBold);

        let embeddedImg = null;
        if (wmType === 'image' && wmImageFile) {
          const imgBytes = await wmImageFile.arrayBuffer();
          embeddedImg =
            wmImageFile.type === 'image/png'
              ? await src.embedPng(imgBytes)
              : await src.embedJpg(imgBytes);
        }

        const hex = wmColor.replace('#', '').padEnd(6, '0');
        const textColor = rgb(
          parseInt(hex.slice(0, 2), 16) / 255,
          parseInt(hex.slice(2, 4), 16) / 255,
          parseInt(hex.slice(4, 6), 16) / 255
        );

        src.getPages().forEach((page) => {
          const { width, height } = page.getSize();

          if (wmType === 'image' && embeddedImg) {
            const drawW = Math.min(width * 0.6, Number(wmSize) * 3.5);
            const drawH = (embeddedImg.height / embeddedImg.width) * drawW;
            const posMap = {
              center: { x: (width - drawW) / 2, y: (height - drawH) / 2 },
              'top-left': { x: 35, y: height - drawH - 35 },
              'top-right': { x: width - drawW - 35, y: height - drawH - 35 },
              'bottom-left': { x: 35, y: 35 },
              'bottom-right': { x: width - drawW - 35, y: 35 },
            };
            const pt = posMap[wmPosition] || posMap.center;

            page.drawImage(embeddedImg, {
              x: pt.x,
              y: pt.y,
              width: drawW,
              height: drawH,
              opacity: Number(wmOpacity),
              rotate: degrees(Number(wmAngle)),
            });
          } else if (wmType === 'text' && wmText.trim()) {
            const fontSizeNum = Number(wmSize) || 44;
            const textW = font.widthOfTextAtSize(wmText.trim(), fontSizeNum);
            const posMap = {
              center: { x: Math.max(20, (width - textW * 0.7) / 2), y: height / 2 },
              'top-left': { x: 40, y: height - 60 },
              'top-right': { x: Math.max(40, width - textW - 40), y: height - 60 },
              'bottom-left': { x: 40, y: 45 },
              'bottom-right': { x: Math.max(40, width - textW - 40), y: 45 },
            };
            const pt = posMap[wmPosition] || posMap.center;

            page.drawText(wmText.trim(), {
              x: pt.x,
              y: pt.y,
              size: fontSizeNum,
              font,
              color: textColor,
              opacity: Number(wmOpacity),
              rotate: degrees(Number(wmAngle)),
            });
          }
        });

        triggerDownload(await src.save(), 'kitflowz-watermarked.pdf');
        setStatus('Applied watermark and downloaded PDF!');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const isMultiFile = toolId === 'pdf-merger' || toolId === 'jpg-to-pdf';
  const isWatermark = toolId.includes('watermark');

  return (
    <div className="space-y-5">
      {/* Upload Box */}
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer">
        <Plus className="w-7 h-7 text-indigo-600 mb-1" />
        <span className="text-sm font-semibold text-slate-700">
          {isMultiFile
            ? toolId === 'pdf-merger'
              ? 'Add PDF Files (Drag cards below to reorder)'
              : 'Add JPG/PNG Images (Drag cards below to reorder)'
            : 'Upload PDF to View All Pages'}
        </span>
        <input
          type="file"
          multiple={isMultiFile}
          accept={toolId === 'jpg-to-pdf' ? 'image/jpeg,image/png' : 'application/pdf'}
          onChange={isMultiFile ? handleMultiFileUpload : handleSinglePdfUpload}
          className="hidden"
        />
      </label>

      {/* Draggable List for #1 PDF Merger & #5 JPG to PDF */}
      {isMultiFile && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className="flex items-center justify-between p-3 bg-white border border-slate-300 rounded-xl shadow-sm cursor-grab active:cursor-grabbing hover:border-indigo-500"
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                  #{idx + 1}
                </span>
                {item.preview && (
                  <img src={item.preview} alt="" className="w-10 h-10 object-cover rounded border" />
                )}
                <span className="text-xs font-medium text-slate-800 truncate">{item.name}</span>
              </div>
              <button
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-rose-500 hover:text-rose-700 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Watermark Controls (Text OR Image Watermark) */}
      {isWatermark && items.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setWmType('text')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg ${
                wmType === 'text' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
              }`}
            >
              Text Watermark
            </button>
            <button
              type="button"
              onClick={() => setWmType('image')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg ${
                wmType === 'image' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
              }`}
            >
              Image / Logo Watermark
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {wmType === 'text' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Watermark Text</label>
                  <input
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Text Color</label>
                  <input
                    type="color"
                    value={wmColor}
                    onChange={(e) => setWmColor(e.target.value)}
                    className="w-12 h-9 rounded cursor-pointer"
                  />
                </div>
              </>
            ) : (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Upload Watermark Image (PNG / JPG)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    const imgF = e.target.files?.[0];
                    if (imgF) {
                      setWmImageFile(imgF);
                      setWmImagePreview(URL.createObjectURL(imgF));
                    }
                  }}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-indigo-100 file:text-indigo-700"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Position</label>
              <select
                value={wmPosition}
                onChange={(e) => setWmPosition(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="center">Center</option>
                <option value="top-left">Top Left</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Size ({wmSize})</label>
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
                Opacity ({Math.round(wmOpacity * 100)}%)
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">Rotation ({wmAngle}°)</label>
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

          {wmType === 'image' && wmImagePreview && (
            <img src={wmImagePreview} alt="Watermark Preview" className="h-16 object-contain border rounded-lg p-1 bg-white" />
          )}
        </div>
      )}

      {/* Visual Page Grid (1 to N) for #2 Splitter, #7 Rotator, #10 Remover, #11 Extractor, #12 Watermark */}
      {!isMultiFile && items.length > 0 && (
        <>
          {!isWatermark && (
            <p className="text-xs text-slate-600">
              {toolId === 'pdf-splitter' && 'Click the page number(s) where you want to split the PDF:'}
              {toolId === 'pdf-rotator' && 'Use the Rotate Left / Right buttons on any specific page:'}
              {toolId === 'pdf-page-remover' && 'Click pages to mark them for removal:'}
              {toolId === 'pdf-page-extractor' && 'Click one or multiple pages to extract:'}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {items.map((page) => {
              const isSelected = selectedPages.includes(page.pageNumber);
              const deg = rotations[page.pageNumber] || 0;
              return (
                <div
                  key={page.pageNumber}
                  onClick={() => toolId !== 'pdf-rotator' && !isWatermark && togglePage(page.pageNumber)}
                  className={`relative border-2 rounded-xl p-2 bg-white transition-all ${
                    !isWatermark && toolId !== 'pdf-rotator' ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? toolId === 'pdf-page-remover'
                        ? 'border-rose-500 bg-rose-50'
                        : 'border-indigo-600 bg-indigo-50'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="aspect-[3/4] flex items-center justify-center overflow-hidden bg-slate-100 rounded-lg">
                    <img
                      src={page.previewUrl}
                      alt={`Page ${page.pageNumber}`}
                      style={{ transform: `rotate(${deg}deg)` }}
                      className="max-h-full max-w-full object-contain transition-transform"
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                    <span>Page {page.pageNumber}</span>
                    {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                  </div>

                  {toolId === 'pdf-rotator' && (
                    <div className="mt-2 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => rotateSinglePage(page.pageNumber, -90)}
                        className="p-1.5 bg-slate-100 hover:bg-indigo-100 rounded text-slate-700"
                        title="Rotate Left 90°"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateSinglePage(page.pageNumber, 90)}
                        className="p-1.5 bg-slate-100 hover:bg-indigo-100 rounded text-slate-700"
                        title="Rotate Right 90°"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {items.length > 0 && (
        <button
          onClick={handleDownload}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700"
        >
          <Download className="w-4 h-4" />
          {loading ? 'Working...' : 'Process & Download'}
        </button>
      )}

      {status && <p className="text-xs font-medium text-emerald-700 bg-emerald-50 p-3 rounded-lg">{status}</p>}
    </div>
  );
}
