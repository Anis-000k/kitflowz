import { PDFDocument, rgb } from 'pdf-lib';
import Drawing from 'dxf-writer';
import { clampNumber, sanitizeText } from '../utils/security.jsx';

export const BOARD_PRESETS = [
  { id: '300gsm', label: '300 GSM SBS Folding Carton (0.35 mm)', caliperMm: 0.35 },
  { id: '350gsm', label: '350 GSM SBS Folding Carton (0.42 mm)', caliperMm: 0.42 },
  { id: 'fflute', label: 'F-Flute Micro Corrugated (0.80 mm)', caliperMm: 0.8 },
  { id: 'eflute', label: 'E-Flute Corrugated Board (1.50 mm)', caliperMm: 1.5 },
];

export const BOX_STYLES = [
  { id: 'rte', label: 'Reverse Tuck-End (RTE)' },
  { id: 'ste', label: 'Straight Tuck-End (STE)' },
];

export function buildBoxDieline(rawParams) {
  const L = clampNumber(rawParams.lengthMm, 15, 2000, 80);
  const W = clampNumber(rawParams.widthMm, 15, 2000, 50);
  const H = clampNumber(rawParams.heightMm, 15, 2000, 130);
  const G = clampNumber(rawParams.glueFlapMm, 8, 200, 15);
  const T = clampNumber(rawParams.tuckFlapMm, 8, 200, 18);
  const caliper = clampNumber(rawParams.caliperMm, 0.1, 10, 0.35);
  const maxSafeBleed = Math.max(0, Math.min(25, Math.min(L, W, H) * 0.4));
  const bleed = clampNumber(rawParams.bleedMm, 0, maxSafeBleed, 3);
  const boxStyle = rawParams.boxStyle === 'ste' ? 'ste' : 'rte';

  // Caliper / board thickness fold allowance compensation
  const foldAllowance = Number((caliper * 1.5).toFixed(2));
  const panelL = L + foldAllowance;
  const panelW = W + foldAllowance;
  const tuckWidth = Math.max(10, W - caliper);
  const dustFlap = Math.min(W * 0.72, H * 0.45);

  const margin = 16;

  // Horizontal panel coordinates: [Glue] [Front L] [Side W] [Back L] [Side W]
  const x0 = margin;
  const x1 = x0 + G;
  const x2 = x1 + panelL;
  const x3 = x2 + panelW;
  const x4 = x3 + panelL;
  const x5 = x4 + panelW;

  // Vertical coordinates: [Top Tuck] [Top Flap] [Main Body H] [Bottom Flap] [Bottom Tuck]
  const y0 = margin;
  const y1 = y0 + T;
  const y2 = y1 + tuckWidth;
  const y3 = y2 + H;
  const y4 = y3 + tuckWidth;
  const y5 = y4 + T;

  const totalWidthMm = Number((x5 + margin).toFixed(2));
  const totalHeightMm = Number((y5 + margin).toFixed(2));
  const trimWidthMm = Number((x5 - x0).toFixed(1));
  const trimHeightMm = Number((y5 - y0).toFixed(1));
  const bleedSheetWidthMm = Number((trimWidthMm + bleed * 2).toFixed(1));
  const bleedSheetHeightMm = Number((trimHeightMm + bleed * 2).toFixed(1));

  const cutLines = [
    // Glue flap on left of Front panel
    [x1, y2, x0, y2 + 4],
    [x0, y2 + 4, x0, y3 - 4],
    [x0, y3 - 4, x1, y3],

    // Top Flap + Tuck on Front Panel (x1 -> x2)
    [x1, y2, x1, y1],
    [x1, y1, x1 + 2, y0],
    [x1 + 2, y0, x2 - 2, y0],
    [x2 - 2, y0, x2, y1],
    [x2, y1, x2, y2],

    // Top Dust Flap 1 (x2 -> x3)
    [x2, y2, x2 + 2, y2 - dustFlap],
    [x2 + 2, y2 - dustFlap, x3 - 2, y2 - dustFlap],
    [x3 - 2, y2 - dustFlap, x3, y2],

    // Back Panel Top Edge (x3 -> x4)
    [x3, y2, x4, y2],

    // Top Dust Flap 2 (x4 -> x5)
    [x4, y2, x4 + 2, y2 - dustFlap],
    [x4 + 2, y2 - dustFlap, x5 - 2, y2 - dustFlap],
    [x5 - 2, y2 - dustFlap, x5, y2],

    // Far Right Outer Edge
    [x5, y2, x5, y3],

    // Bottom Dust Flap 1 (x2 -> x3)
    [x2, y3, x2 + 2, y3 + dustFlap],
    [x2 + 2, y3 + dustFlap, x3 - 2, y3 + dustFlap],
    [x3 - 2, y3 + dustFlap, x3, y3],

    // Bottom Dust Flap 2 (x4 -> x5)
    [x4, y3, x4 + 2, y3 + dustFlap],
    [x4 + 2, y3 + dustFlap, x5 - 2, y3 + dustFlap],
    [x5 - 2, y3 + dustFlap, x5, y3],
  ];

  const creaseLines = [
    // Vertical body creases
    [x1, y2, x1, y3],
    [x2, y2, x2, y3],
    [x3, y2, x3, y3],
    [x4, y2, x4, y3],
    // Top creases
    [x1, y2, x2, y2],
    [x1, y1, x2, y1],
    [x2, y2, x3, y2],
    [x4, y2, x5, y2],
    // Bottom dust flap creases
    [x2, y3, x3, y3],
    [x4, y3, x5, y3],
  ];

  // Bottom Tuck placement depends on RTE (Back panel) vs STE (Front panel)
  if (boxStyle === 'ste') {
    // Straight Tuck-End: Bottom tuck also on Front panel (x1 -> x2)
    cutLines.push(
      [x1, y3, x1, y4],
      [x1, y4, x1 + 2, y5],
      [x1 + 2, y5, x2 - 2, y5],
      [x2 - 2, y5, x2, y4],
      [x2, y4, x2, y3],
      [x3, y3, x4, y3]
    );
    creaseLines.push([x1, y3, x2, y3], [x1, y4, x2, y4]);
  } else {
    // Reverse Tuck-End: Bottom tuck on Back panel (x3 -> x4)
    cutLines.push(
      [x1, y3, x2, y3],
      [x3, y3, x3, y4],
      [x3, y4, x3 + 2, y5],
      [x3 + 2, y5, x4 - 2, y5],
      [x4 - 2, y5, x4, y4],
      [x4, y4, x4, y3]
    );
    creaseLines.push([x3, y3, x4, y3], [x3, y4, x4, y4]);
  }

  const bleedBox = {
    x: Number((x0 - bleed).toFixed(2)),
    y: Number((y0 - bleed).toFixed(2)),
    width: Number((x5 - x0 + bleed * 2).toFixed(2)),
    height: Number((y5 - y0 + bleed * 2).toFixed(2)),
  };

  return {
    totalWidthMm,
    totalHeightMm,
    trimWidthMm,
    trimHeightMm,
    bleedSheetWidthMm,
    bleedSheetHeightMm,
    caliper,
    boxStyle,
    cutLines,
    creaseLines,
    bleedBox,
    panelGuides: { x1, x2, x3, x4, y2, y3, panelL, panelW, H },
  };
}

export async function exportDielinePdf(dieline, meta) {
  const MM_TO_PT = 2.83465;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([
    dieline.totalWidthMm * MM_TO_PT,
    dieline.totalHeightMm * MM_TO_PT,
  ]);

  const toPdfY = (yMm) => (dieline.totalHeightMm - yMm) * MM_TO_PT;
  const safeLabel = sanitizeText(meta.boxName || 'Folding Carton', 80);

  // Bleed Layer (Cyan)
  page.drawRectangle({
    x: dieline.bleedBox.x * MM_TO_PT,
    y: (dieline.totalHeightMm - (dieline.bleedBox.y + dieline.bleedBox.height)) * MM_TO_PT,
    width: dieline.bleedBox.width * MM_TO_PT,
    height: dieline.bleedBox.height * MM_TO_PT,
    borderColor: rgb(0.02, 0.71, 0.83),
    borderWidth: 0.6,
  });

  // Cut Layer (Red)
  for (const [x1, y1, x2, y2] of dieline.cutLines) {
    page.drawLine({
      start: { x: x1 * MM_TO_PT, y: toPdfY(y1) },
      end: { x: x2 * MM_TO_PT, y: toPdfY(y2) },
      color: rgb(0.88, 0.11, 0.28),
      thickness: 0.9,
    });
  }

  // Crease Layer (Green Dashed)
  for (const [x1, y1, x2, y2] of dieline.creaseLines) {
    page.drawLine({
      start: { x: x1 * MM_TO_PT, y: toPdfY(y1) },
      end: { x: x2 * MM_TO_PT, y: toPdfY(y2) },
      color: rgb(0.06, 0.72, 0.5),
      thickness: 0.75,
      dashArray: [4, 3],
    });
  }

  page.drawText(
    `KitFlowz CAD Dieline | ${safeLabel} (${dieline.boxStyle.toUpperCase()}) | Inner: ${meta.lengthMm}x${meta.widthMm}x${meta.heightMm}mm | Board: ${dieline.caliper}mm | Trim: ${dieline.trimWidthMm}x${dieline.trimHeightMm}mm`,
    {
      x: 15 * MM_TO_PT,
      y: 6 * MM_TO_PT,
      size: 6.5,
      color: rgb(0.3, 0.35, 0.45),
    }
  );

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dieline-${dieline.boxStyle}-${meta.lengthMm}x${meta.widthMm}x${meta.heightMm}mm.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportDielineDxf(dieline, meta) {
  const d = new Drawing();
  d.setUnits('Millimeters');
  d.addLayer('CUT', Drawing.ACI.RED, 'CONTINUOUS');
  d.addLayer('CREASE', Drawing.ACI.GREEN, 'DASHED');
  d.addLayer('BLEED', Drawing.ACI.CYAN, 'CONTINUOUS');

  d.setActiveLayer('CUT');
  for (const [x1, y1, x2, y2] of dieline.cutLines) {
    d.drawLine(x1, dieline.totalHeightMm - y1, x2, dieline.totalHeightMm - y2);
  }

  d.setActiveLayer('CREASE');
  for (const [x1, y1, x2, y2] of dieline.creaseLines) {
    d.drawLine(x1, dieline.totalHeightMm - y1, x2, dieline.totalHeightMm - y2);
  }

  d.setActiveLayer('BLEED');
  const bx1 = dieline.bleedBox.x;
  const by1 = dieline.totalHeightMm - dieline.bleedBox.y;
  const bx2 = bx1 + dieline.bleedBox.width;
  const by2 = by1 - dieline.bleedBox.height;
  d.drawLine(bx1, by1, bx2, by1);
  d.drawLine(bx2, by1, bx2, by2);
  d.drawLine(bx2, by2, bx1, by2);
  d.drawLine(bx1, by2, bx1, by1);

  const dxfString = d.toDxfString();
  const blob = new Blob([dxfString], { type: 'application/dxf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dieline-${dieline.boxStyle}-${meta.lengthMm}x${meta.widthMm}x${meta.heightMm}mm.dxf`;
  a.click();
  URL.revokeObjectURL(url);
}
