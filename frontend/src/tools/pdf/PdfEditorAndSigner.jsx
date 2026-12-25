import { useState, useRef } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import {
  Type, Square, Circle, Minus, Highlighter, Pen, Image as ImageIcon,
  Undo2, ZoomIn, ZoomOut, Trash2, FilePlus, Download, Eraser
} from 'lucide-react';
import { renderPdfPages, triggerDownload } from './pdfHelper';

export default function PdfEditorAndSigner({ toolId }) {
  const [pdfBuffer, setPdfBuffer] = useState(null);
  const [pages, setPages] = useState([]);
  const [activePage, setActivePage] = useState(0);
  const [zoom, setZoom] = useState(1);

  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTool, setActiveTool] = useState(toolId === 'pdf-signer' ? 'signature' : 'text');

  const [textVal, setTextVal] = useState('Double-click or edit text');
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState('Helvetica');
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [color, setColor] = useState('#1e1b4b');

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState([]);

  // Ref-based drag state for zero lag on mobile touch
  const dragStateRef = useRef({ id: null, dx: 0, dy: 0 });
  const stageRef = useRef(null);

  const handleUploadPdf = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    setPdfBuffer(buf);
    const rendered = await renderPdfPages(buf, 1.1);
    setPages(rendered);
    setActivePage(0);
    setElements([]);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const id = Date.now();
      setElements((prev) => [
        ...prev,
        {
          id,
          pageIdx: activePage,
          type: 'image',
          x: 60,
          y: 100,
          w: 160,
          h: 72,
          imgUrl: String(reader.result),
        },
      ]);
      setSelectedId(id);
    };
    reader.readAsDataURL(file);
  };

  const addElement = (type) => {
    const id = Date.now();
    const defaults = {
      text: { w: 200, h: 32, text: textVal },
      link: { w: 200, h: 28, text: 'https://kitflowz.com', color: '#2563eb' },
      whiteout: { w: 180, h: 36, color: '#ffffff' },
      rect: { w: 150, h: 90, color },
      circle: { w: 110, h: 110, color },
      line: { w: 160, h: 4, color },
      highlight: { w: 200, h: 22, color: '#fef08a' },
    };
    setElements((prev) => [
      ...prev,
      {
        id,
        pageIdx: activePage,
        type,
        x: 50,
        y: 80,
        fontSize,
        fontFamily,
        bold,
        italic,
        color,
        ...defaults[type],
      },
    ]);
    setSelectedId(id);
  };

  // Extract clientX/clientY from either Touch or Mouse event
  const getCoords = (e) => {
    if (e.touches && e.touches.length > 0) {
      return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
    }
    if (e.changedTouches && e.changedTouches.length > 0) {
      return { clientX: e.changedTouches[0].clientX, clientY: e.changedTouches[0].clientY };
    }
    return { clientX: e.clientX, clientY: e.clientY };
  };

  const startElementDrag = (e, el) => {
    e.stopPropagation();
    if (e.cancelable) e.preventDefault();
    setSelectedId(el.id);
    if (!stageRef.current) return;
    const { clientX, clientY } = getCoords(e);
    const rect = stageRef.current.getBoundingClientRect();
    dragStateRef.current = {
      id: el.id,
      dx: (clientX - rect.left) / zoom - el.x,
      dy: (clientY - rect.top) / zoom - el.y,
    };
  };

  const onStageStart = (e) => {
    if (activeTool !== 'draw' || !stageRef.current) return;
    if (e.cancelable) e.preventDefault();
    const { clientX, clientY } = getCoords(e);
    const rect = stageRef.current.getBoundingClientRect();
    setIsDrawing(true);
    setCurrentStroke([{ x: (clientX - rect.left) / zoom, y: (clientY - rect.top) / zoom }]);
  };

  const onStageMove = (e) => {
    if (!stageRef.current) return;
    const draggingId = dragStateRef.current.id;
    if (!draggingId && !(isDrawing && activeTool === 'draw')) return;
    if (e.cancelable) e.preventDefault();

    const { clientX, clientY } = getCoords(e);
    const rect = stageRef.current.getBoundingClientRect();
    const mx = (clientX - rect.left) / zoom;
    const my = (clientY - rect.top) / zoom;

    if (isDrawing && activeTool === 'draw') {
      setCurrentStroke((prev) => [...prev, { x: mx, y: my }]);
    } else if (draggingId) {
      const { dx, dy } = dragStateRef.current;
      setElements((prev) =>
        prev.map((el) => (el.id === draggingId ? { ...el, x: mx - dx, y: my - dy } : el))
      );
    }
  };

  const onStageEnd = () => {
    if (isDrawing && currentStroke.length > 1) {
      setElements((prev) => [
        ...prev,
        { id: Date.now(), pageIdx: activePage, type: 'draw', points: currentStroke, color },
      ]);
    }
    setIsDrawing(false);
    setCurrentStroke([]);
    dragStateRef.current = { id: null, dx: 0, dy: 0 };
  };

  const insertBlankPage = () => {
    const blank = document.createElement('canvas');
    blank.width = 612;
    blank.height = 792;
    const ctx = blank.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 612, 792);
    setPages((prev) => [
      ...prev,
      { pageNumber: prev.length + 1, previewUrl: blank.toDataURL(), width: 612, height: 792, isBlank: true },
    ]);
  };

  const deleteCurrentPage = () => {
    if (pages.length <= 1) return;
    setPages((prev) => prev.filter((_, idx) => idx !== activePage));
    setActivePage(0);
  };

  const exportPdf = async () => {
    if (!pdfBuffer) return;
    const doc = await PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);

    for (const el of elements) {
      const page = doc.getPages()[el.pageIdx];
      if (!page) continue;
      const { width: pdfW, height: pdfH } = page.getSize();
      const stagePage = pages[el.pageIdx];
      const scaleX = pdfW / (stagePage?.width || pdfW);
      const scaleY = pdfH / (stagePage?.height || pdfH);

      const px = el.x * scaleX;
      const py = pdfH - el.y * scaleY - (el.h || 20) * scaleY;

      if (el.type === 'text' || el.type === 'link') {
        page.drawText(el.text || '', {
          x: px,
          y: py + 6,
          size: (el.fontSize || 16) * scaleX,
          font,
          color: el.type === 'link' ? rgb(0.15, 0.39, 0.92) : rgb(0.1, 0.1, 0.15),
        });
      } else if (el.type === 'whiteout') {
        page.drawRectangle({ x: px, y: py, width: el.w * scaleX, height: el.h * scaleY, color: rgb(1, 1, 1) });
      } else if (el.type === 'rect') {
        page.drawRectangle({
          x: px,
          y: py,
          width: el.w * scaleX,
          height: el.h * scaleY,
          borderColor: rgb(0.3, 0.27, 0.9),
          borderWidth: 2,
        });
      } else if (el.type === 'highlight') {
        page.drawRectangle({
          x: px,
          y: py,
          width: el.w * scaleX,
          height: el.h * scaleY,
          color: rgb(0.99, 0.94, 0.54),
          opacity: 0.45,
        });
      } else if (el.type === 'image' && el.imgUrl) {
        const imgBytes = await fetch(el.imgUrl).then((r) => r.arrayBuffer());
        const embedded = el.imgUrl.startsWith('data:image/png')
          ? await doc.embedPng(imgBytes)
          : await doc.embedJpg(imgBytes);
        page.drawImage(embedded, {
          x: px,
          y: py,
          width: el.w * scaleX,
          height: el.h * scaleY,
        });
      }
    }

    triggerDownload(await doc.save(), toolId === 'pdf-signer' ? 'kitflowz-signed.pdf' : 'kitflowz-edited.pdf');
  };

  const selectedEl = elements.find((e) => e.id === selectedId);
  const currentPageObj = pages[activePage];

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept="application/pdf"
        onChange={handleUploadPdf}
        className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
      />

      {currentPageObj && (
        <>
          {/* Full Editor & Signer Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5 p-2.5 bg-slate-100 border border-slate-300 rounded-xl text-xs">
            <button onClick={() => addElement('text')} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1 font-medium hover:bg-indigo-50">
              <Type className="w-3.5 h-3.5" /> Add Text
            </button>
            <label className="px-2.5 py-1.5 bg-indigo-600 text-white rounded-lg inline-flex items-center gap-1 font-semibold cursor-pointer">
              <ImageIcon className="w-3.5 h-3.5" /> {toolId === 'pdf-signer' ? 'Upload Signature' : 'Add Image / Sign'}
              <input type="file" accept="image/png,image/jpeg" onChange={handleImageUpload} className="hidden" />
            </label>
            <button onClick={() => addElement('whiteout')} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <Eraser className="w-3.5 h-3.5" /> Whiteout
            </button>
            <button onClick={() => addElement('highlight')} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <Highlighter className="w-3.5 h-3.5" /> Highlight
            </button>
            <button onClick={() => addElement('rect')} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <Square className="w-3.5 h-3.5" /> Rectangle
            </button>
            <button onClick={() => addElement('circle')} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <Circle className="w-3.5 h-3.5" /> Circle
            </button>
            <button onClick={() => addElement('line')} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <Minus className="w-3.5 h-3.5" /> Line
            </button>
            <button onClick={() => addElement('link')} className="px-2.5 py-1.5 bg-white border rounded-lg font-medium text-blue-600">
              + Link
            </button>
            <button
              onClick={() => setActiveTool(activeTool === 'draw' ? 'select' : 'draw')}
              className={`px-2.5 py-1.5 border rounded-lg inline-flex items-center gap-1 ${activeTool === 'draw' ? 'bg-amber-200 border-amber-500' : 'bg-white'}`}
            >
              <Pen className="w-3.5 h-3.5" /> Freehand
            </button>
            <button onClick={() => setElements((p) => p.slice(0, -1))} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <Undo2 className="w-3.5 h-3.5" /> Undo
            </button>
            <button onClick={() => setZoom((z) => Math.min(2, z + 0.15))} className="p-1.5 bg-white border rounded-lg" title="Zoom In">
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))} className="p-1.5 bg-white border rounded-lg" title="Zoom Out">
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button onClick={insertBlankPage} className="px-2.5 py-1.5 bg-white border rounded-lg inline-flex items-center gap-1">
              <FilePlus className="w-3.5 h-3.5" /> + Page
            </button>
            <button onClick={deleteCurrentPage} className="px-2.5 py-1.5 bg-white border rounded-lg text-rose-600 inline-flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5" /> Del Page
            </button>
          </div>

          {/* Formatting Bar for Selected Element */}
          {selectedEl && (
            <div className="flex flex-wrap items-center gap-2 p-2.5 bg-indigo-50 border border-indigo-200 rounded-xl text-xs">
              {(selectedEl.type === 'text' || selectedEl.type === 'link') && (
                <>
                  <input
                    type="text"
                    value={selectedEl.text}
                    onChange={(e) =>
                      setElements((prev) =>
                        prev.map((el) => (el.id === selectedId ? { ...el, text: e.target.value } : el))
                      )
                    }
                    className="p-1.5 border rounded bg-white w-52"
                  />
                  <input
                    type="number"
                    value={selectedEl.fontSize}
                    onChange={(e) =>
                      setElements((prev) =>
                        prev.map((el) => (el.id === selectedId ? { ...el, fontSize: Number(e.target.value) } : el))
                      )
                    }
                    className="w-16 p-1.5 border rounded bg-white"
                  />
                  <button
                    onClick={() =>
                      setElements((prev) =>
                        prev.map((el) => (el.id === selectedId ? { ...el, bold: !el.bold } : el))
                      )
                    }
                    className={`px-2 py-1 border rounded font-bold ${selectedEl.bold ? 'bg-indigo-600 text-white' : 'bg-white'}`}
                  >
                    B
                  </button>
                  <button
                    onClick={() =>
                      setElements((prev) =>
                        prev.map((el) => (el.id === selectedId ? { ...el, italic: !el.italic } : el))
                      )
                    }
                    className={`px-2 py-1 border rounded italic ${selectedEl.italic ? 'bg-indigo-600 text-white' : 'bg-white'}`}
                  >
                    I
                  </button>
                </>
              )}

              {selectedEl.type === 'image' && (
                <label className="flex items-center gap-1">
                  Resize Width:
                  <input
                    type="range"
                    min="50"
                    max="450"
                    value={selectedEl.w}
                    onChange={(e) => {
                      const newW = Number(e.target.value);
                      setElements((prev) =>
                        prev.map((el) => (el.id === selectedId ? { ...el, w: newW, h: Math.round(newW * 0.45) } : el))
                      );
                    }}
                  />
                </label>
              )}

              <input
                type="color"
                value={selectedEl.color || '#000000'}
                onChange={(e) =>
                  setElements((prev) =>
                    prev.map((el) => (el.id === selectedId ? { ...el, color: e.target.value } : el))
                  )
                }
              />

              <button
                onClick={() => setElements((prev) => prev.filter((el) => el.id !== selectedId))}
                className="px-2.5 py-1 bg-rose-600 text-white rounded font-semibold ml-auto"
              >
                Delete Item
              </button>
            </div>
          )}

          {/* Page Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {pages.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setActivePage(idx)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  activePage === idx ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                Page {idx + 1}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-500">
            Touch & drag any text, shape, or signature inside the PDF box to move it.
          </p>

          {/* Interactive PDF Canvas Stage (Explicit Touch + Mouse) */}
          <div className="bg-slate-200 p-2 sm:p-4 rounded-xl border border-slate-300 flex justify-center overflow-x-auto">
            <div
              ref={stageRef}
              onMouseDown={onStageStart}
              onMouseMove={onStageMove}
              onMouseUp={onStageEnd}
              onMouseLeave={onStageEnd}
              onTouchStart={onStageStart}
              onTouchMove={onStageMove}
              onTouchEnd={onStageEnd}
              style={{
                width: currentPageObj.width * zoom,
                height: currentPageObj.height * zoom,
                touchAction: 'none',
              }}
              className="relative bg-white shadow-lg select-none shrink-0"
            >
              <img src={currentPageObj.previewUrl} alt="PDF Page" className="w-full h-full pointer-events-none" />

              {isDrawing && currentStroke.length > 1 && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth="2.5"
                    points={currentStroke.map((pt) => `${pt.x * zoom},${pt.y * zoom}`).join(' ')}
                  />
                </svg>
              )}

              {elements
                .filter((el) => el.pageIdx === activePage)
                .map((el) => {
                  if (el.type === 'draw') {
                    const pts = el.points.map((pt) => `${pt.x * zoom},${pt.y * zoom}`).join(' ');
                    return (
                      <svg key={el.id} className="absolute inset-0 w-full h-full pointer-events-none">
                        <polyline fill="none" stroke={el.color} strokeWidth="2.5" points={pts} />
                      </svg>
                    );
                  }
                  return (
                    <div
                      key={el.id}
                      onMouseDown={(e) => startElementDrag(e, el)}
                      onTouchStart={(e) => startElementDrag(e, el)}
                      style={{
                        left: el.x * zoom,
                        top: el.y * zoom,
                        width: (el.w || 150) * zoom,
                        height: (el.h || 30) * zoom,
                        color: el.color,
                        fontSize: (el.fontSize || 16) * zoom,
                        fontWeight: el.bold ? 'bold' : 'normal',
                        fontStyle: el.italic ? 'italic' : 'normal',
                        backgroundColor:
                          el.type === 'whiteout'
                            ? '#ffffff'
                            : el.type === 'highlight'
                            ? 'rgba(254, 240, 138, 0.55)'
                            : 'transparent',
                        border:
                          selectedId === el.id
                            ? '2px dashed #4f46e5'
                            : el.type === 'rect' || el.type === 'circle'
                            ? `2px solid ${el.color}`
                            : '1px dashed #94a3b8',
                        borderRadius: el.type === 'circle' ? '9999px' : '0px',
                        touchAction: 'none',
                      }}
                      className="absolute cursor-move flex items-center"
                    >
                      {(el.type === 'text' || el.type === 'link') && (
                        <span className={el.type === 'link' ? 'underline text-blue-600' : ''}>{el.text}</span>
                      )}
                      {el.type === 'image' && (
                        <img src={el.imgUrl} alt="Overlay" className="w-full h-full object-contain pointer-events-none" />
                      )}
                      {el.type === 'line' && <div style={{ backgroundColor: el.color }} className="w-full h-1" />}
                    </div>
                  );
                })}
            </div>
          </div>

          <button
            onClick={exportPdf}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700"
          >
            <Download className="w-4 h-4" />
            {toolId === 'pdf-signer' ? 'Save & Download Signed PDF' : 'Save & Download Edited PDF'}
          </button>
        </>
      )}
    </div>
  );
}
