import { useState } from 'react';
import JSZip from 'jszip';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { FolderArchive, Download, Copy, Check, FileSpreadsheet, SplitSquareVertical } from 'lucide-react';

export default function FileToolsBatch({ toolId }) {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');

  // 1. ZIP Compressor / Extractor states
  const [zipTab, setZipTab] = useState('compress'); // 'compress' | 'extract'
  const [zipSourceFiles, setZipSourceFiles] = useState([]);
  const [zipName, setZipName] = useState('kitflowz-archive.zip');
  const [extractedEntries, setExtractedEntries] = useState([]);

  // 2. File Merger / Splitter states
  const [mergeTab, setMergeTab] = useState('merge'); // 'merge' | 'split'
  const [mergeFiles, setMergeFiles] = useState([]);
  const [mergeSeparator, setMergeSeparator] = useState('\n\n--- NEXT FILE ---\n\n');
  const [splitFile, setSplitFile] = useState(null);
  const [linesPerChunk, setLinesPerChunk] = useState(100);

  // 3. Batch File Renamer & File Size Calculator states
  const [renameFiles, setRenameFiles] = useState([]);
  const [prefix, setPrefix] = useState('kitflowz_');
  const [suffix, setSuffix] = useState('');
  const [findStr, setFindStr] = useState(' ');
  const [replaceStr, setReplaceStr] = useState('-');
  const [addIndex, setAddIndex] = useState(true);
  const [calcSizeInput, setCalcSizeInput] = useState('25');
  const [calcSizeUnit, setCalcSizeUnit] = useState('MB');

  // 4. CSV <-> JSON states
  const [csvJsonData, setCsvJsonData] = useState('id,name,city\n1,Aarav,Guwahati\n2,Riya,Bilasipara\n3,Kabir,Mumbai');
  const [csvJsonOut, setCsvJsonOut] = useState('');
  const [delimiter, setDelimiter] = useState(',');

  // 5. CSV / TSV <-> Excel (.xlsx) states
  const [sheetPreview, setSheetPreview] = useState([]);
  const [sheetRawText, setSheetRawText] = useState('');
  const [sheetFileName, setSheetFileName] = useState('kitflowz-data');

  const triggerDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // =========================================================================
  // 1. ZIP COMPRESSOR / ZIP EXTRACTOR
  // =========================================================================
  if (toolId.includes('zip')) {
    const createZip = async () => {
      if (!zipSourceFiles.length) return;
      const zip = new JSZip();
      zipSourceFiles.forEach((f) => zip.file(f.name, f));
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });
      const outName = zipName.endsWith('.zip') ? zipName : `${zipName}.zip`;
      triggerDownload(blob, outName);
      setStatus(`Compressed ${zipSourceFiles.length} file(s) into ${outName} (${(blob.size / 1024).toFixed(1)} KB)!`);
    };

    const inspectZip = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const zip = await JSZip.loadAsync(file);
      const list = [];
      for (const [path, entry] of Object.entries(zip.files)) {
        if (!entry.dir) {
          const blob = await entry.async('blob');
          list.push({
            name: path,
            sizeKb: (blob.size / 1024).toFixed(2),
            url: URL.createObjectURL(blob),
          });
        }
      }
      setExtractedEntries(list);
      setStatus(`Found ${list.length} file(s) inside ${file.name}.`);
    };

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => { setZipTab('compress'); setStatus(''); }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg ${zipTab === 'compress' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            Create ZIP (Compress)
          </button>
          <button
            onClick={() => { setZipTab('extract'); setStatus(''); }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg ${zipTab === 'extract' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            Extract ZIP (Unzip)
          </button>
        </div>

        {zipTab === 'compress' ? (
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer">
              <FolderArchive className="w-8 h-8 text-indigo-600 mb-1" />
              <span className="text-sm font-semibold text-slate-700">
                {zipSourceFiles.length ? `${zipSourceFiles.length} file(s) ready to zip` : 'Select Multiple Files to Compress into ZIP'}
              </span>
              <input type="file" multiple onChange={(e) => setZipSourceFiles(Array.from(e.target.files || []))} className="hidden" />
            </label>

            {zipSourceFiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={zipName}
                  onChange={(e) => setZipName(e.target.value)}
                  className="p-2.5 border border-slate-300 rounded-lg text-sm font-mono"
                />
                <button onClick={createZip} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                  <Download className="w-4 h-4" /> Download .ZIP Archive
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer">
              <FolderArchive className="w-8 h-8 text-emerald-600 mb-1" />
              <span className="text-sm font-semibold text-slate-700">Upload a .ZIP File to View & Extract Contents</span>
              <input type="file" accept=".zip,application/zip" onChange={inspectZip} className="hidden" />
            </label>

            {extractedEntries.length > 0 && (
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white">
                {extractedEntries.map((item) => (
                  <div key={item.name} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-800">{item.name}</span>
                      <span className="text-slate-400 ml-2">({item.sizeKb} KB)</span>
                    </div>
                    <a href={item.url} download={item.name.split('/').pop()} className="text-indigo-600 font-semibold hover:underline">
                      Download File
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {status && <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-lg">{status}</p>}
      </div>
    );
  }

  // =========================================================================
  // 2. FILE MERGER / FILE SPLITTER (Text & CSV)
  // =========================================================================
  if (toolId.includes('file-converter')) {
    const runMerge = async () => {
      if (!mergeFiles.length) return;
      const parts = await Promise.all(mergeFiles.map((f) => f.text()));
      const combined = parts.join(mergeSeparator);
      const ext = mergeFiles[0].name.endsWith('.csv') ? 'csv' : 'txt';
      triggerDownload(new Blob([combined], { type: 'text/plain;charset=utf-8' }), `kitflowz-merged.${ext}`);
      setStatus(`Merged ${mergeFiles.length} file(s) and downloaded!`);
    };

    const runSplit = async () => {
      if (!splitFile) return;
      const content = await splitFile.text();
      const lines = content.split(/\r?\n/);
      const chunkSize = Math.max(1, Number(linesPerChunk) || 100);
      const zip = new JSZip();
      const ext = splitFile.name.split('.').pop() || 'txt';

      let partNum = 1;
      for (let i = 0; i < lines.length; i += chunkSize) {
        const slice = lines.slice(i, i + chunkSize).join('\n');
        zip.file(`part_${partNum}.${ext}`, slice);
        partNum++;
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(zipBlob, `split-${splitFile.name}.zip`);
      setStatus(`Split ${lines.length} lines into ${partNum - 1} files inside a ZIP!`);
    };

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button onClick={() => setMergeTab('merge')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${mergeTab === 'merge' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            Merge Multiple Text/CSV Files
          </button>
          <button onClick={() => setMergeTab('split')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${mergeTab === 'split' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            Split Large File by Lines
          </button>
        </div>

        {mergeTab === 'merge' ? (
          <div className="space-y-3">
            <input
              type="file"
              multiple
              accept=".txt,.csv,.md,.json,.log"
              onChange={(e) => setMergeFiles(Array.from(e.target.files || []))}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
            />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Separator Between Merged Files</label>
              <input type="text" value={mergeSeparator} onChange={(e) => setMergeSeparator(e.target.value)} className="w-full max-w-md p-2 border border-slate-300 rounded-lg text-xs font-mono" />
            </div>
            <button onClick={runMerge} disabled={!mergeFiles.length} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg">
              <Download className="w-4 h-4" /> Merge & Download ({mergeFiles.length} files)
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="file"
              accept=".txt,.csv,.md,.log"
              onChange={(e) => setSplitFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
            />
            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Lines Per Split File</label>
              <input type="number" min="1" value={linesPerChunk} onChange={(e) => setLinesPerChunk(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <button onClick={runSplit} disabled={!splitFile} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg">
              <SplitSquareVertical className="w-4 h-4" /> Split & Download ZIP
            </button>
          </div>
        )}

        {status && <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-lg">{status}</p>}
      </div>
    );
  }

  // =========================================================================
  // 3. BATCH FILE RENAMER & FILE SIZE CALCULATOR
  // =========================================================================
  if (toolId.includes('file-renamer')) {
    const getRenamedName = (origName, idx) => {
      const dotIdx = origName.lastIndexOf('.');
      const base = dotIdx > 0 ? origName.slice(0, dotIdx) : origName;
      const ext = dotIdx > 0 ? origName.slice(dotIdx) : '';
      const replaced = findStr ? base.split(findStr).join(replaceStr) : base;
      const numTag = addIndex ? `_${String(idx + 1).padStart(3, '0')}` : '';
      return `${prefix}${replaced}${suffix}${numTag}${ext}`;
    };

    const downloadRenamedZip = async () => {
      if (!renameFiles.length) return;
      const zip = new JSZip();
      renameFiles.forEach((f, idx) => {
        zip.file(getRenamedName(f.name, idx), f);
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(blob, 'kitflowz-renamed-files.zip');
    };

    const unitMultipliers = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };
    const totalBytes = (Number(calcSizeInput) || 0) * unitMultipliers[calcSizeUnit];

    return (
      <div className="space-y-6">
        {/* Batch File Renamer */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
          <span className="block text-xs font-bold uppercase text-slate-600">Bulk File Renamer (Exports ZIP)</span>
          <input
            type="file"
            multiple
            onChange={(e) => setRenameFiles(Array.from(e.target.files || []))}
            className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Prefix</label>
              <input type="text" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="w-full p-2 border rounded-lg text-xs bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Suffix</label>
              <input type="text" value={suffix} onChange={(e) => setSuffix(e.target.value)} className="w-full p-2 border rounded-lg text-xs bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Find Text</label>
              <input type="text" value={findStr} onChange={(e) => setFindStr(e.target.value)} className="w-full p-2 border rounded-lg text-xs bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Replace With</label>
              <input type="text" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} className="w-full p-2 border rounded-lg text-xs bg-white" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={addIndex} onChange={(e) => setAddIndex(e.target.checked)} />
            Append Sequential Numbering (_001, _002...)
          </label>

          {renameFiles.length > 0 && (
            <div className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs space-y-1 max-h-40 overflow-y-auto font-mono">
                {renameFiles.map((f, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="text-slate-400 truncate">{f.name}</span>
                    <span className="text-indigo-700 font-semibold truncate">→ {getRenamedName(f.name, idx)}</span>
                  </div>
                ))}
              </div>
              <button onClick={downloadRenamedZip} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                <Download className="w-4 h-4" /> Download Renamed Files (.ZIP)
              </button>
            </div>
          )}
        </div>

        {/* File Size Unit Calculator */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <span className="block text-xs font-bold uppercase text-slate-600">Exact File Size Calculator (Binary 1024)</span>
          <div className="flex gap-2 max-w-xs">
            <input type="number" value={calcSizeInput} onChange={(e) => setCalcSizeInput(e.target.value)} className="w-full p-2 border rounded-lg text-sm bg-white" />
            <select value={calcSizeUnit} onChange={(e) => setCalcSizeUnit(e.target.value)} className="p-2 border rounded-lg text-sm bg-white font-semibold">
              <option value="B">Bytes</option>
              <option value="KB">KB</option>
              <option value="MB">MB</option>
              <option value="GB">GB</option>
            </select>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="p-2.5 bg-white border rounded-lg"><strong>{totalBytes.toLocaleString()}</strong> B</div>
            <div className="p-2.5 bg-white border rounded-lg"><strong>{(totalBytes / 1024).toFixed(2)}</strong> KB</div>
            <div className="p-2.5 bg-white border rounded-lg"><strong>{(totalBytes / 1024 ** 2).toFixed(4)}</strong> MB</div>
            <div className="p-2.5 bg-white border rounded-lg"><strong>{(totalBytes / 1024 ** 3).toFixed(6)}</strong> GB</div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. CSV TO JSON / JSON TO CSV
  // =========================================================================
  if (toolId.includes('csv-to-json')) {
    const handleFileUpload = async (e) => {
      const f = e.target.files?.[0];
      if (f) setCsvJsonData(await f.text());
    };

    const convertCsvToJson = () => {
      const parsed = Papa.parse(csvJsonData.trim(), { header: true, delimiter, skipEmptyLines: true });
      setCsvJsonOut(JSON.stringify(parsed.data, null, 2));
    };

    const convertJsonToCsv = () => {
      try {
        const arr = JSON.parse(csvJsonData);
        setCsvJsonOut(Papa.unparse(arr, { delimiter }));
      } catch (e) {
        setCsvJsonOut(`JSON Error: ${e.message}`);
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input type="file" accept=".csv,.json,.txt" onChange={handleFileUpload} className="text-xs text-slate-600" />
          <label className="text-xs font-semibold text-slate-600">
            Delimiter:
            <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="ml-2 p-1.5 border rounded-lg bg-white">
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (\t)</option>
            </select>
          </label>
        </div>

        <textarea
          rows={6}
          value={csvJsonData}
          onChange={(e) => setCsvJsonData(e.target.value)}
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
        />

        <div className="flex flex-wrap gap-2">
          <button onClick={convertCsvToJson} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            CSV → JSON
          </button>
          <button onClick={convertJsonToCsv} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            JSON → CSV
          </button>
        </div>

        {csvJsonOut && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-500">Converted Result</span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(csvJsonOut);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={() =>
                    triggerDownload(
                      new Blob([csvJsonOut], { type: 'text/plain;charset=utf-8' }),
                      csvJsonOut.trim().startsWith('[') ? 'kitflowz-data.json' : 'kitflowz-data.csv'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"
                >
                  <Download className="w-3.5 h-3.5" /> Download File
                </button>
              </div>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono overflow-x-auto">
              {csvJsonOut}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 5. CSV TO EXCEL / EXCEL TO CSV / TSV TO CSV (SheetJS)
  // =========================================================================
  const handleSpreadsheetUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSheetFileName(file.name.replace(/\.[^.]+$/, ''));
    const buf = await file.arrayBuffer();
    const workbook = XLSX.read(buf, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    setSheetPreview(rows.slice(0, 10));
    setSheetRawText(XLSX.utils.sheet_to_csv(firstSheet));
  };

  const exportAsExcel = () => {
    const wb = XLSX.utils.book_new();
    const parsed = Papa.parse(sheetRawText.trim());
    const ws = XLSX.utils.aoa_to_sheet(parsed.data);
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, `${sheetFileName}.xlsx`);
  };

  const exportAsCsvOrTsv = (sep, ext) => {
    const parsed = Papa.parse(sheetRawText.trim());
    const out = Papa.unparse(parsed.data, { delimiter: sep });
    triggerDownload(new Blob([out], { type: 'text/csv;charset=utf-8' }), `${sheetFileName}.${ext}`);
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer">
        <FileSpreadsheet className="w-8 h-8 text-emerald-600 mb-1" />
        <span className="text-sm font-semibold text-slate-700">
          Upload Excel (.xlsx / .xls), CSV, or TSV File
        </span>
        <input type="file" accept=".xlsx,.xls,.csv,.tsv" onChange={handleSpreadsheetUpload} className="hidden" />
      </label>

      {sheetRawText && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button onClick={exportAsExcel} className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
              <Download className="w-3.5 h-3.5" /> Download Excel (.XLSX)
            </button>
            <button onClick={() => exportAsCsvOrTsv(',', 'csv')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
              <Download className="w-3.5 h-3.5" /> Download CSV (.CSV)
            </button>
            <button onClick={() => exportAsCsvOrTsv('\t', 'tsv')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
              <Download className="w-3.5 h-3.5" /> Download TSV (.TSV)
            </button>
          </div>

          {sheetPreview.length > 0 && (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-slate-200 bg-white">
                  {sheetPreview.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx === 0 ? 'bg-slate-100 font-bold' : ''}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2 px-3 border-r border-slate-100">
                          {String(cell ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
