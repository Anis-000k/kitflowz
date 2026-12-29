import { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Upload,
  Download,
  Box,
  Calculator,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Info,
} from 'lucide-react';
import FileParserWorker from '../workers/fileParser.worker.js?worker';
import {
  MATERIALS,
  QUOTE_CURRENCIES,
  buildGeometryFromWorkerMesh,
  calculatePrintQuote,
  generatePrintQuotePdf,
} from './engines/printEngine';
import { clampNumber, sanitizeText } from './utils/security.jsx';

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB
const LARGE_FILE_WARN_BYTES = 50 * 1024 * 1024; // 50 MB

export default function PrintStudio() {
  const mountRef = useRef(null);
  const workerRef = useRef(null);
  const jobIdRef = useRef(0);

  const [fileName, setFileName] = useState('');
  const [dataSource, setDataSource] = useState('Sample Geometry');
  const [isParsing, setIsParsing] = useState(false);
  const [largeFileNotice, setLargeFileNotice] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [webglLost, setWebglLost] = useState(false);

  const [dimensionsMm, setDimensionsMm] = useState({ x: 40, y: 40, z: 40 });
  const [solidVolumeCm3, setSolidVolumeCm3] = useState(25);
  const [infillPct, setInfillPct] = useState(20);

  // Material & Core Print Inputs
  const [materialId, setMaterialId] = useState('pla');
  const [filamentPricePerKg, setFilamentPricePerKg] = useState(1100);
  const [manualWeightGrams, setManualWeightGrams] = useState(18);
  const [useAutoWeight, setUseAutoWeight] = useState(true);

  const [printTimeHours, setPrintTimeHours] = useState(2.5);
  const [printerWattage, setPrinterWattage] = useState(150);
  const [electricityRatePerKwh, setElectricityRatePerKwh] = useState(8);
  const [machineHourlyRate, setMachineHourlyRate] = useState(25);
  const [laborMinutes, setLaborMinutes] = useState(10);
  const [laborHourlyRate, setLaborHourlyRate] = useState(300);
  const [wasteFactorPct, setWasteFactorPct] = useState(10);
  const [failureRiskPct, setFailureRiskPct] = useState(5);
  const [profitMarginPct, setProfitMarginPct] = useState(40);
  const [quantity, setQuantity] = useState(1);

  // Extra Maker Costs
  const [packagingPerUnit, setPackagingPerUnit] = useState(15);
  const [shippingTotal, setShippingTotal] = useState(0);
  const [marketplaceFeePct, setMarketplaceFeePct] = useState(0);
  const [gstPct, setGstPct] = useState(0);

  // Currency Conversion
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [customFxToInr, setCustomFxToInr] = useState(93.45);

  // Quote PDF Meta
  const [shopName, setShopName] = useState('');
  const [clientName, setClientName] = useState('');
  const [leadTime, setLeadTime] = useState('3–5 Business Days');
  const [validUntil] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [notes] = useState('Includes material, machine runtime, support removal, and quality check.');

  const sceneRef = useRef(null);
  const meshRef = useRef(null);

  // Initialize & Terminate Web Worker cleanly
  useEffect(() => {
    const worker = new FileParserWorker();
    workerRef.current = worker;

    worker.onerror = () => {
      setIsParsing(false);
      setLargeFileNotice('');
      setUploadError('Background parser encountered an unexpected error. Please try again.');
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  // Initialize Three.js 3D Preview
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 3000);
    camera.position.set(120, 120, 120);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.touchAction = 'none';

    const onContextLost = (e) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => setWebglLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const grid = new THREE.GridHelper(200, 20, 0xcbd5e1, 0xe2e8f0);
    scene.add(grid);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(100, 150, 100);
    scene.add(dirLight);

    const defaultGeo = new THREE.BoxGeometry(40, 40, 40);
    const mat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.4, metalness: 0.1 });
    const mesh = new THREE.Mesh(defaultGeo, mat);
    mesh.position.y = 20;
    scene.add(mesh);

    sceneRef.current = { scene, camera, controls, renderer };
    meshRef.current = mesh;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    observer.observe(container);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (meshRef.current) {
        meshRef.current.geometry?.dispose();
        meshRef.current.material?.dispose();
      }
      renderer.dispose();
    };
  }, []);

  const selectedMaterial = MATERIALS.find((m) => m.id === materialId) || MATERIALS[0];
  const effectiveFillRatio = Math.min(1, 0.25 + (clampNumber(infillPct, 0, 100, 20) / 100) * 0.75);
  const autoCalculatedGrams = Number(
    (solidVolumeCm3 * effectiveFillRatio * selectedMaterial.density).toFixed(1)
  );
  const activeWeightGrams = useAutoWeight
    ? autoCalculatedGrams
    : clampNumber(manualWeightGrams, 0, 100000, 0);

  const handleMaterialChange = (id) => {
    setMaterialId(id);
    const found = MATERIALS.find((m) => m.id === id);
    if (found) setFilamentPricePerKg(found.defaultPricePerKg);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so re-selecting the same file triggers onChange
    e.target.value = '';

    setUploadError('');
    setLargeFileNotice('');

    if (file.size === 0) {
      setUploadError('Uploaded file is empty.');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setUploadError(`File is ${sizeMb} MB, which exceeds the 100 MB maximum limit.`);
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.stl') && !lower.endsWith('.gcode')) {
      setUploadError('Unsupported file type. Please upload a .STL or .GCODE file.');
      return;
    }

    if (file.size > LARGE_FILE_WARN_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setLargeFileNotice(`Large file detected (${sizeMb} MB) — parsing in background...`);
    }

    if (!workerRef.current) {
      setUploadError('Background parser is not ready. Please reload the page.');
      return;
    }

    const currentJobId = ++jobIdRef.current;
    setIsParsing(true);

    workerRef.current.onmessage = (msgEvent) => {
      const res = msgEvent.data;
      // Ignore stale responses if user uploaded another file quickly
      if (!res || res.id !== jobIdRef.current) return;

      setIsParsing(false);
      setLargeFileNotice('');

      if (!res.ok) {
        setUploadError(res.error || 'Could not parse uploaded file.');
        return;
      }

      setFileName(sanitizeText(file.name, 100));

      if (res.kind === 'stl') {
        setDimensionsMm(res.dimensionsMm);
        setSolidVolumeCm3(res.volumeCm3);
        setUseAutoWeight(true);
        setDataSource('Estimated from STL Geometry');

        if (sceneRef.current && meshRef.current && res.meshData) {
          const { scene, camera, controls } = sceneRef.current;
          scene.remove(meshRef.current);
          meshRef.current.geometry?.dispose();
          meshRef.current.material?.dispose();

          const geometry = buildGeometryFromWorkerMesh(res.meshData);
          geometry.center();
          geometry.computeBoundingBox();

          const size = new THREE.Vector3();
          geometry.boundingBox.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z) || 50;
          const scale = 80 / maxDim;

          const mat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.35 });
          const newMesh = new THREE.Mesh(geometry, mat);
          newMesh.scale.set(scale, scale, scale);
          newMesh.rotation.x = -Math.PI / 2;
          newMesh.position.y = (size.z * scale) / 2;

          scene.add(newMesh);
          meshRef.current = newMesh;
          camera.position.set(110, 110, 110);
          controls.target.set(0, (size.z * scale) / 2, 0);
        }
      } else if (res.kind === 'gcode' && res.parsed) {
        setDataSource('Parsed from Slicer G-Code');
        if (res.parsed.estimatedHours > 0) {
          setPrintTimeHours(res.parsed.estimatedHours);
        }
        if (res.parsed.filamentGrams > 0) {
          setManualWeightGrams(res.parsed.filamentGrams);
          setUseAutoWeight(false);
        }
      }
    };

    workerRef.current.postMessage({ id: currentJobId, file });
  };

  const fxInr = clampNumber(customFxToInr, 1, 10000, 93.45);
  const conversionMultiplier =
    currencyCode === 'INR'
      ? 1
      : currencyCode === 'USD'
      ? 1 / fxInr
      : 1 / (fxInr * 1.08);
  const activeSymbol = QUOTE_CURRENCIES[currencyCode]?.symbol || '₹';

  const breakdown = calculatePrintQuote({
    weightGrams: activeWeightGrams,
    filamentPricePerKg,
    wasteFactorPct,
    printTimeHours,
    printerWattage,
    electricityRatePerKwh,
    machineHourlyRate,
    laborMinutes,
    laborHourlyRate,
    failureRiskPct,
    profitMarginPct,
    quantity,
    packagingPerUnit,
    shippingTotal,
    marketplaceFeePct,
    gstPct,
    conversionMultiplier,
  });

  return (
    <div className="space-y-6">
      {/* Error Banner (>100 MB or Corrupt File) */}
      {uploadError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Subtle Non-Blocking Notice (>50 MB up to 100 MB) */}
      {largeFileNotice && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2 text-xs text-amber-800">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{largeFileNotice}</span>
        </div>
      )}

      {/* Top Grid: 3D Preview + File Upload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col relative">
          {webglLost ? (
            <div className="w-full h-[260px] flex items-center justify-center p-4 text-xs text-slate-600">
              3D WebGL context paused by browser. Reload page to restore 3D preview.
            </div>
          ) : (
            <div ref={mountRef} className="w-full aspect-video min-h-[250px]" />
          )}

          {isParsing && (
            <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px] flex flex-col items-center justify-center gap-2 text-xs font-semibold text-indigo-700">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <span>Parsing 3D mesh / G-Code in background...</span>
            </div>
          )}

          <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
            <span className="flex items-center gap-1.5 font-medium truncate">
              <Box className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">{fileName || 'Sample Cube (40×40×40 mm)'}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" />
              {dataSource}
            </span>
          </div>
          {dimensionsMm && (
            <div className="px-4 py-1.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-600 flex justify-between">
              <span>Bounding Box: {dimensionsMm.x} × {dimensionsMm.y} × {dimensionsMm.z} mm</span>
              <span>Solid Vol: {solidVolumeCm3} cm³</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-4">
          <label
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 transition-colors min-h-[140px] ${
              isParsing
                ? 'border-slate-300 bg-slate-100 cursor-wait opacity-75'
                : 'border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 cursor-pointer'
            }`}
          >
            {isParsing ? (
              <>
                <Loader2 className="w-7 h-7 text-indigo-600 mb-2 animate-spin" />
                <span className="text-sm font-semibold text-slate-900">
                  Processing File in Background Worker...
                </span>
                <span className="text-xs text-slate-600 mt-1 text-center">
                  UI remains responsive • Inputs will update automatically
                </span>
              </>
            ) : (
              <>
                <Upload className="w-7 h-7 text-indigo-600 mb-2" />
                <span className="text-sm font-semibold text-slate-900">Upload .STL or .GCODE File</span>
                <span className="text-xs text-slate-600 mt-1 text-center">
                  Max 100 MB • 100% browser-side background parsing • Zero server uploads
                </span>
              </>
            )}
            <input
              type="file"
              disabled={isParsing}
              accept=".stl,.gcode,application/sla,application/octet-stream,text/plain"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Material ({selectedMaterial.density} g/cm³)
              </label>
              <select
                value={materialId}
                onChange={(e) => handleMaterialChange(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
              >
                {MATERIALS.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Infill Density (%)</label>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="100"
                value={infillPct}
                onChange={(e) => {
                  setInfillPct(clampNumber(e.target.value, 0, 100, 20));
                  setUseAutoWeight(true);
                }}
                className="w-full px-3 py-2 min-h-[44px] bg-white border border-slate-300 rounded-lg text-base sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Core Manufacturing Inputs */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          1. Material, Electricity & Machine Runtime (Base INR)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Part Weight (g) {useAutoWeight ? '• Auto' : '• Manual'}
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={activeWeightGrams}
              onChange={(e) => {
                setManualWeightGrams(e.target.value);
                setUseAutoWeight(false);
              }}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Filament Cost (₹/kg)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={filamentPricePerKg}
              onChange={(e) => setFilamentPricePerKg(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Print Time (Hours)</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={printTimeHours}
              onChange={(e) => setPrintTimeHours(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Order Quantity (Units)</label>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Printer Power (Watts)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={printerWattage}
              onChange={(e) => setPrinterWattage(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Electricity Rate (₹/kWh)</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={electricityRatePerKwh}
              onChange={(e) => setElectricityRatePerKwh(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Machine Wear (₹/hr)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={machineHourlyRate}
              onChange={(e) => setMachineHourlyRate(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Waste / Purge (%)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={wasteFactorPct}
              onChange={(e) => setWasteFactorPct(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Labor, Packaging, Shipping, Fees & Margin */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          2. Labor, Packaging, Shipping, Taxes & Profit Margin
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Post-Process Labor (mins)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={laborMinutes}
              onChange={(e) => setLaborMinutes(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Labor Rate (₹/hr)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={laborHourlyRate}
              onChange={(e) => setLaborHourlyRate(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Failure Risk Buffer (%)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={failureRiskPct}
              onChange={(e) => setFailureRiskPct(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Profit Markup (%)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={profitMarginPct}
              onChange={(e) => setProfitMarginPct(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Packaging / Unit (₹)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={packagingPerUnit}
              onChange={(e) => setPackagingPerUnit(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Total Shipping (₹)</label>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={shippingTotal}
              onChange={(e) => setShippingTotal(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Gateway / Platform Fee (%)</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              max="50"
              value={marketplaceFeePct}
              onChange={(e) => setMarketplaceFeePct(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GST / Sales Tax (%)</label>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max="40"
              value={gstPct}
              onChange={(e) => setGstPct(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] border border-slate-300 rounded-lg text-base sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Summary & Quote Download */}
      <div className="bg-slate-900 text-white rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-3">
          <span className="flex items-center gap-2 font-bold text-base">
            <Calculator className="w-5 h-5 text-indigo-400" />
            True-Cost & Quote Summary
          </span>
          <div className="flex items-center gap-2">
            {currencyCode !== 'INR' && (
              <div className="flex items-center gap-1 text-xs text-slate-300">
                <span>1 USD = ₹</span>
                <input
                  type="number"
                  step="0.1"
                  value={customFxToInr}
                  onChange={(e) => setCustomFxToInr(e.target.value)}
                  className="w-16 px-1.5 py-1 bg-slate-800 border border-slate-700 rounded text-white text-xs"
                />
              </div>
            )}
            <select
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
              aria-label="Quote Currency"
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 min-h-[38px] text-xs font-semibold"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="bg-slate-800/60 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">True Unit Cost</div>
            <div className="text-lg font-bold">{activeSymbol}{breakdown.trueUnitCost}</div>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Client Unit Price</div>
            <div className="text-lg font-bold text-indigo-400">{activeSymbol}{breakdown.unitSellPrice}</div>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Total Quote ({quantity} pcs)</div>
            <div className="text-xl font-bold text-emerald-400">{activeSymbol}{breakdown.totalSellPrice}</div>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-lg">
            <div className="text-slate-400 text-xs">Est. Net Profit</div>
            <div className="text-lg font-bold text-amber-300">{activeSymbol}{breakdown.totalProfit}</div>
          </div>
        </div>

        {/* Full Itemized Cost Reconciliation */}
        <div className="text-xs text-slate-300 bg-slate-800/40 px-3.5 py-2.5 rounded-lg flex flex-wrap gap-x-4 gap-y-1">
          <span>Material: <strong>{activeSymbol}{breakdown.filamentCost}</strong></span>
          <span>Electricity: <strong>{activeSymbol}{breakdown.electricityCost}</strong></span>
          <span>Machine Wear: <strong>{activeSymbol}{breakdown.machineWearCost}</strong></span>
          <span>Labor: <strong>{activeSymbol}{breakdown.laborCost}</strong></span>
          <span>Risk Buffer: <strong>{activeSymbol}{breakdown.riskBuffer}</strong></span>
          <span>Packaging: <strong>{activeSymbol}{breakdown.packagingCost}</strong></span>
          {breakdown.shippingTotal > 0 && <span>Shipping: <strong>{activeSymbol}{breakdown.shippingTotal}</strong></span>}
          {breakdown.marketplaceFee > 0 && <span>Gateway Fee: <strong>{activeSymbol}{breakdown.marketplaceFee}</strong></span>}
          {breakdown.gstAmount > 0 && <span>GST: <strong>{activeSymbol}{breakdown.gstAmount}</strong></span>}
        </div>

        {/* Quote PDF Metadata & Download */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <input
            type="text"
            maxLength={100}
            placeholder="Your Print Shop Name"
            value={shopName}
            onChange={(e) => setShopName(sanitizeText(e.target.value, 100))}
            className="px-3 py-2 min-h-[44px] bg-slate-800 border border-slate-700 rounded-lg text-base sm:text-sm text-white"
          />
          <input
            type="text"
            maxLength={100}
            placeholder="Client Name"
            value={clientName}
            onChange={(e) => setClientName(sanitizeText(e.target.value, 100))}
            className="px-3 py-2 min-h-[44px] bg-slate-800 border border-slate-700 rounded-lg text-base sm:text-sm text-white"
          />
          <input
            type="text"
            maxLength={40}
            placeholder="Lead Time (e.g., 3-5 Days)"
            value={leadTime}
            onChange={(e) => setLeadTime(sanitizeText(e.target.value, 40))}
            className="px-3 py-2 min-h-[44px] bg-slate-800 border border-slate-700 rounded-lg text-base sm:text-sm text-white"
          />
          <button
            type="button"
            onClick={() =>
              generatePrintQuotePdf({
                quoteNumber: `QT-${Date.now().toString().slice(-5)}`,
                validUntil,
                leadTime,
                shopName,
                clientName,
                partName: fileName || 'Custom 3D Printed Part',
                materialName: selectedMaterial.name,
                dimensionsMm,
                weightGrams: activeWeightGrams,
                printTimeHours,
                quantity,
                currencySymbol: `${currencyCode} `,
                notes,
                breakdown,
              })
            }
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 font-semibold px-4 py-2 min-h-[44px] rounded-lg text-sm transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            Download Quote PDF
          </button>
        </div>
      </div>
    </div>
  );
}
