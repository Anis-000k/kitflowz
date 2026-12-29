import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_VERTICES = 6000000; // Up to 2 million triangles

function clampFinite(value, min, max, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function computeGeometryVolumeCm3(geometry) {
  const pos = geometry.attributes.position;
  if (!pos) return 0;

  let totalVolumeMm3 = 0;
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const p3 = new THREE.Vector3();
  const cross = new THREE.Vector3();

  if (geometry.index) {
    const idx = geometry.index;
    for (let i = 0; i < idx.count; i += 3) {
      p1.fromBufferAttribute(pos, idx.getX(i));
      p2.fromBufferAttribute(pos, idx.getX(i + 1));
      p3.fromBufferAttribute(pos, idx.getX(i + 2));
      cross.crossVectors(p2, p3);
      totalVolumeMm3 += p1.dot(cross) / 6.0;
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      p1.fromBufferAttribute(pos, i);
      p2.fromBufferAttribute(pos, i + 1);
      p3.fromBufferAttribute(pos, i + 2);
      cross.crossVectors(p2, p3);
      totalVolumeMm3 += p1.dot(cross) / 6.0;
    }
  }

  return Math.abs(totalVolumeMm3) / 1000.0;
}

function parseGcodeContent(text) {
  if (!text) {
    throw new Error('Uploaded G-Code file is empty.');
  }

  // Validate header/beginning of file for G-code commands or comments
  if (!/(?:^|\n)\s*(?:;|G0|G1|M104|M140)/i.test(text.slice(0, 15000))) {
    throw new Error('File does not appear to be valid G-Code.');
  }

  let hours = 0;
  let grams = 0;

  // Check both top and bottom 30KB of G-code (slicers like Orca/Bambu/Prusa often put metadata at the end)
  const headChunk = text.slice(0, 30000);
  const tailChunk = text.length > 30000 ? text.slice(-30000) : '';
  const searchArea = `${headChunk}\n${tailChunk}`;

  const curaTimeMatch = searchArea.match(/;TIME:(\d+)/i);
  const humanTimeMatch = searchArea.match(
    /(?:estimated printing time|total estimated time|model printing time)[^=\n]*=\s*([^\n]+)/i
  );

  if (curaTimeMatch) {
    hours = Number(curaTimeMatch[1]) / 3600;
  } else if (humanTimeMatch) {
    const str = humanTimeMatch[1];
    const d = str.match(/(\d+)\s*d/);
    const h = str.match(/(\d+)\s*h/);
    const m = str.match(/(\d+)\s*m/);
    const s = str.match(/(\d+)\s*s/);
    hours =
      (d ? Number(d[1]) * 24 : 0) +
      (h ? Number(h[1]) : 0) +
      (m ? Number(m[1]) / 60 : 0) +
      (s ? Number(s[1]) / 3600 : 0);
  }

  const weightMatch = searchArea.match(
    /(?:filament used \[g\]|total filament weight \[g\]|filament weight)[^:=\n]*[:=]\s*([\d.]+)/i
  );
  if (weightMatch) {
    grams = Number(weightMatch[1]);
  }

  return {
    estimatedHours: Number(clampFinite(hours, 0, 10000, 0).toFixed(2)),
    filamentGrams: Number(clampFinite(grams, 0, 100000, 0).toFixed(1)),
  };
}

self.onmessage = async (event) => {
  const { id, file } = event.data || {};
  if (!file) {
    self.postMessage({ id, ok: false, error: 'No file received by worker.' });
    return;
  }

  try {
    if (file.size === 0) {
      throw new Error('Uploaded file is empty.');
    }
    if (file.size > MAX_FILE_BYTES) {
      throw new Error('File exceeds the 100 MB upload limit. Please upload a smaller file.');
    }

    const lowerName = file.name.toLowerCase();

    if (lowerName.endsWith('.stl')) {
      const arrayBuffer = await file.arrayBuffer();
      if (arrayBuffer.byteLength < 84) {
        throw new Error('Invalid STL file: file header is too short.');
      }

      const loader = new STLLoader();
      const geometry = loader.parse(arrayBuffer);
      const posAttr = geometry.attributes.position;

      if (!posAttr || posAttr.count === 0) {
        geometry.dispose();
        throw new Error('No 3D triangles found inside this STL file.');
      }
      if (posAttr.count > MAX_VERTICES) {
        geometry.dispose();
        throw new Error('Mesh exceeds 2 million triangles. Please simplify/decimate the STL first.');
      }

      geometry.computeBoundingBox();
      geometry.computeVertexNormals();

      const bbox = geometry.boundingBox;
      const dimensionsMm = {
        x: Number((bbox.max.x - bbox.min.x).toFixed(1)),
        y: Number((bbox.max.y - bbox.min.y).toFixed(1)),
        z: Number((bbox.max.z - bbox.min.z).toFixed(1)),
      };

      const volumeCm3 = Number(computeGeometryVolumeCm3(geometry).toFixed(2));

      // Extract TypedArrays for zero-copy transfer back to main thread Three.js scene
      const positions = new Float32Array(geometry.attributes.position.array);
      const normals = geometry.attributes.normal
        ? new Float32Array(geometry.attributes.normal.array)
        : null;
      const indices = geometry.index
        ? new Uint32Array(geometry.index.array)
        : null;

      geometry.dispose();

      const transferables = [positions.buffer];
      if (normals) transferables.push(normals.buffer);
      if (indices) transferables.push(indices.buffer);

      self.postMessage(
        {
          id,
          ok: true,
          kind: 'stl',
          dimensionsMm,
          volumeCm3,
          meshData: { positions, normals, indices },
        },
        transferables
      );
    } else if (lowerName.endsWith('.gcode')) {
      const text = await file.text();
      const parsed = parseGcodeContent(text);
      self.postMessage({
        id,
        ok: true,
        kind: 'gcode',
        parsed,
      });
    } else {
      throw new Error('Unsupported file format. Please upload a .STL or .GCODE file.');
    }
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err?.message || 'Failed to parse file in background worker.',
    });
  }
};
