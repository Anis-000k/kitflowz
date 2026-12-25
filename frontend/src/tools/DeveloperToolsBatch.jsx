import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, Download, RefreshCw, QrCode, ScanLine } from 'lucide-react';

export default function DeveloperToolsBatch({ toolId }) {
  const [input, setInput] = useState('');
  const [secondInput, setSecondInput] = useState('');
  const [output, setOutput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // 1. Formatter states
  const [lang, setLang] = useState('json');
  const [indentSize, setIndentSize] = useState(2);

  // 2. JSON <-> XML states
  const [rootTag, setRootTag] = useState('root');

  // 3. Markdown states
  const [mdText, setMdText] = useState('# KitFlowz Markdown Editor\n\nWrite **bold**, *italic*, `inline code`, or lists:\n\n- Fast browser execution\n- Zero server storage\n\n[Visit KitFlowz](https://kitflowz.com)');
  const [mdTab, setMdTab] = useState('preview'); // 'preview' | 'html'

  // 6. UUID states
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuidNoHyphen, setUuidNoHyphen] = useState(false);
  const [uuidList, setUuidList] = useState([]);

  // 7. Regex states
  const [regexPattern, setRegexPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [regexFlags, setRegexFlags] = useState('gi');

  // 8. Hash states
  const [hashes, setHashes] = useState({});

  // 9. Timestamp states
  const [nowSec, setNowSec] = useState(Math.floor(Date.now() / 1000));
  const [tsInput, setTsInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(new Date().toISOString().slice(0, 16));

  // 10. QR Generator / Scanner states
  const [qrMode, setQrMode] = useState('generate'); // 'generate' | 'scan'
  const [qrText, setQrText] = useState('https://kitflowz.com');
  const [qrDark, setQrDark] = useState('#0f172a');
  const [qrLight, setQrLight] = useState('#ffffff');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [scannedText, setScannedText] = useState('');

  // 11. Color Converter & Code Diff states
  const [hexColor, setHexColor] = useState('#4f46e5');
  const [subMode, setSubMode] = useState('color'); // 'color' | 'diff'

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const copyVal = (val) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const renderResultBox = (label = 'Output') =>
    (output || errorMsg) && (
      <div className="space-y-1.5 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-slate-500">{label}</span>
          {output && (
            <button
              onClick={() => copyVal(output)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>
        {errorMsg ? (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-mono">
            {errorMsg}
          </div>
        ) : (
          <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono whitespace-pre-wrap break-all overflow-x-auto">
            {output}
          </pre>
        )}
      </div>
    );

  // =========================================================================
  // 1. JSON / HTML / CSS / JS / SQL FORMATTER, VALIDATOR & MINIFIER
  // =========================================================================
  if (toolId.includes('formatter')) {
    const handleFormat = (minify = false) => {
      setErrorMsg('');
      const src = input.trim();
      if (!src) return;

      if (lang === 'json') {
        try {
          const parsed = JSON.parse(src);
          setOutput(minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, Number(indentSize)));
        } catch (err) {
          setOutput('');
          setErrorMsg(`JSON Syntax Error: ${err.message}`);
        }
      } else if (lang === 'sql') {
        if (minify) {
          setOutput(src.replace(/\s+/g, ' ').trim());
        } else {
          const keywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'LEFT JOIN', 'INNER JOIN', 'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET'];
          let formatted = src.replace(/\s+/g, ' ');
          keywords.forEach((kw) => {
            formatted = formatted.replace(new RegExp(`\\b${kw}\\b`, 'gi'), `\n${kw}`);
          });
          setOutput(formatted.trim());
        }
      } else if (lang === 'css') {
        if (minify) {
          setOutput(src.replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').trim());
        } else {
          const pad = ' '.repeat(Number(indentSize));
          setOutput(
            src
              .replace(/\s*{\s*/g, ` {\n${pad}`)
              .replace(/;\s*/g, `;\n${pad}`)
              .replace(/\s*}\s*/g, '\n}\n')
              .trim()
          );
        }
      } else {
        // HTML / JS lightweight formatter & minifier
        if (minify) {
          setOutput(src.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim());
        } else {
          const pad = ' '.repeat(Number(indentSize));
          let level = 0;
          const lines = src
            .replace(/>\s*</g, '>\n<')
            .split('\n')
            .map((line) => {
              const trimmed = line.trim();
              if (trimmed.startsWith('</')) level = Math.max(0, level - 1);
              const out = pad.repeat(level) + trimmed;
              if (trimmed.startsWith('<') && !trimmed.startsWith('</') && !trimmed.endsWith('/>') && !trimmed.includes('</')) {
                level++;
              }
              return out;
            });
          setOutput(lines.join('\n'));
        }
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <select value={lang} onChange={(e) => setLang(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white">
            <option value="json">JSON</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="js">JavaScript</option>
            <option value="sql">SQL</option>
          </select>

          <select value={indentSize} onChange={(e) => setIndentSize(e.target.value)} className="p-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white">
            <option value={2}>2 Spaces Indent</option>
            <option value={4}>4 Spaces Indent</option>
          </select>

          <button onClick={() => handleFormat(false)} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            Beautify / Validate
          </button>
          <button onClick={() => handleFormat(true)} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            Minify
          </button>
        </div>

        <textarea
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Paste raw ${lang.toUpperCase()} code here...`}
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
        />

        {renderResultBox(`${lang.toUpperCase()} Result`)}
      </div>
    );
  }

  // =========================================================================
  // 2. JSON TO XML / XML TO JSON
  // =========================================================================
  if (toolId.includes('json-to-xml')) {
    const jsonToXml = () => {
      setErrorMsg('');
      try {
        const obj = JSON.parse(input);
        const convert = (val, tag) => {
          if (Array.isArray(val)) return val.map((item) => convert(item, tag)).join('');
          if (val !== null && typeof val === 'object') {
            const inner = Object.entries(val)
              .map(([k, v]) => convert(v, k))
              .join('');
            return `<${tag}>${inner}</${tag}>`;
          }
          return `<${tag}>${String(val)}</${tag}>`;
        };
        setOutput(`<?xml version="1.0" encoding="UTF-8"?>\n${convert(obj, rootTag || 'root')}`);
      } catch (e) {
        setErrorMsg(`Invalid JSON: ${e.message}`);
      }
    };

    const xmlToJson = () => {
      setErrorMsg('');
      try {
        const doc = new DOMParser().parseFromString(input, 'text/xml');
        const errNode = doc.querySelector('parsererror');
        if (errNode) throw new Error('Malformed XML document');

        const parseNode = (node) => {
          const children = Array.from(node.children);
          if (!children.length) return node.textContent;
          const res = {};
          children.forEach((child) => {
            const val = parseNode(child);
            if (res[child.nodeName] !== undefined) {
              res[child.nodeName] = Array.isArray(res[child.nodeName])
                ? [...res[child.nodeName], val]
                : [res[child.nodeName], val];
            } else {
              res[child.nodeName] = val;
            }
          });
          return res;
        };

        setOutput(JSON.stringify({ [doc.documentElement.nodeName]: parseNode(doc.documentElement) }, null, 2));
      } catch (e) {
        setErrorMsg(`XML Error: ${e.message}`);
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-600">
            Root XML Tag:
            <input type="text" value={rootTag} onChange={(e) => setRootTag(e.target.value)} className="ml-2 w-28 p-1.5 border border-slate-300 rounded-lg text-xs font-mono" />
          </label>
          <button onClick={jsonToXml} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            JSON → XML
          </button>
          <button onClick={xmlToJson} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            XML → JSON
          </button>
        </div>

        <textarea
          rows={6}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Paste JSON (e.g. {"user":"Aarav","role":"Dev"}) or XML...'
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
        />

        {renderResultBox('Converted Data')}
      </div>
    );
  }

  // =========================================================================
  // 3. MARKDOWN EDITOR / MARKDOWN TO HTML / HTML TO MARKDOWN
  // =========================================================================
  if (toolId.includes('markdown')) {
    const mdToHtml = (md) =>
      md
        .replace(/^### (.*$)/gim, '<h3 class="text-base font-bold mt-2">$1</h3>')
        .replace(/^## (.*$)/gim, '<h2 class="text-lg font-bold mt-3">$1</h2>')
        .replace(/^# (.*$)/gim, '<h1 class="text-xl font-bold mt-3">$1</h1>')
        .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/gim, '<em>$1</em>')
        .replace(/`(.*?)`/gim, '<code class="bg-slate-200 px-1 rounded text-xs">$1</code>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noreferrer" class="text-indigo-600 underline">$1</a>')
        .replace(/^\- (.*$)/gim, '<li class="ml-4 list-disc">$1</li>')
        .replace(/\n/g, '<br />');

    const htmlToMd = () => {
      const converted = mdText
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n')
        .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
        .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
        .replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
        .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '');
      setMdText(converted.trim());
    };

    const rawHtml = mdToHtml(mdText);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button onClick={() => setMdTab('preview')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${mdTab === 'preview' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
              Live HTML Preview
            </button>
            <button onClick={() => setMdTab('html')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${mdTab === 'html' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
              Raw HTML Code
            </button>
          </div>
          <button onClick={htmlToMd} className="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            Convert HTML Input → Markdown
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={10}
            value={mdText}
            onChange={(e) => setMdText(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
          />

          {mdTab === 'preview' ? (
            <div
              dangerouslySetInnerHTML={{ __html: rawHtml }}
              className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm leading-relaxed overflow-auto"
            />
          ) : (
            <pre className="p-4 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono whitespace-pre-wrap overflow-auto">
              {rawHtml}
            </pre>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. BASE64 / URL ENCODER & DECODER
  // =========================================================================
  if (toolId.includes('base64')) {
    return (
      <div className="space-y-4">
        <textarea
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter plain text, Base64 string, or URL query..."
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
        />

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setErrorMsg('');
              setOutput(btoa(unescape(encodeURIComponent(input))));
            }}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
          >
            Base64 Encode
          </button>
          <button
            onClick={() => {
              setErrorMsg('');
              try {
                setOutput(decodeURIComponent(escape(atob(input.trim()))));
              } catch {
                setErrorMsg('Invalid Base64 string.');
              }
            }}
            className="px-4 py-2 bg-indigo-800 text-white text-xs font-semibold rounded-lg"
          >
            Base64 Decode
          </button>
          <button
            onClick={() => {
              setErrorMsg('');
              setOutput(encodeURIComponent(input));
            }}
            className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg"
          >
            URL Encode (Component)
          </button>
          <button
            onClick={() => {
              setErrorMsg('');
              try {
                setOutput(decodeURIComponent(input));
              } catch {
                setErrorMsg('Invalid URL-encoded string.');
              }
            }}
            className="px-4 py-2 bg-emerald-800 text-white text-xs font-semibold rounded-lg"
          >
            URL Decode
          </button>
        </div>

        {renderResultBox('Encoded / Decoded Output')}
      </div>
    );
  }

  // =========================================================================
  // 5. JWT DECODER
  // =========================================================================
  if (toolId.includes('jwt')) {
    const parseJwt = () => {
      try {
        const parts = input.trim().split('.');
        if (parts.length < 2) return null;
        const decodePart = (str) =>
          JSON.parse(decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/')))));
        return { header: decodePart(parts[0]), payload: decodePart(parts[1]), sig: parts[2] || '' };
      } catch {
        return null;
      }
    };

    const decoded = parseJwt();
    const expDate = decoded?.payload?.exp ? new Date(decoded.payload.exp * 1000) : null;
    const isExpired = expDate ? expDate.getTime() < Date.now() : false;

    return (
      <div className="space-y-4">
        <textarea
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste JWT token (eyJhbGciOi...) here to decode header, payload & expiry..."
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
        />

        {decoded ? (
          <div className="space-y-3">
            {expDate && (
              <div className={`p-3 rounded-xl text-xs font-semibold ${isExpired ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                Status: {isExpired ? 'EXPIRED' : 'ACTIVE'} • Expires: {expDate.toUTCString()}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-bold text-slate-500 mb-1">HEADER (Algorithm & Type)</div>
                <pre className="p-3.5 bg-slate-900 text-rose-300 rounded-xl text-xs font-mono overflow-auto">
                  {JSON.stringify(decoded.header, null, 2)}
                </pre>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500 mb-1">PAYLOAD (Claims & Data)</div>
                <pre className="p-3.5 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono overflow-auto">
                  {JSON.stringify(decoded.payload, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        ) : (
          input.trim() && <p className="text-xs text-rose-600 font-medium">Enter a valid 3-part JWT string.</p>
        )}
      </div>
    );
  }

  // =========================================================================
  // 6. UUID GENERATOR (Bulk v4)
  // =========================================================================
  if (toolId.includes('uuid')) {
    const generateUuids = () => {
      const n = Math.min(50, Math.max(1, Number(uuidCount) || 5));
      const items = Array.from({ length: n }, () => {
        let id = crypto.randomUUID();
        if (uuidNoHyphen) id = id.replace(/-/g, '');
        if (uuidUpper) id = id.toUpperCase();
        return id;
      });
      setUuidList(items);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <label className="text-xs font-semibold text-slate-700">
            Quantity (1–50):
            <input type="number" min="1" max="50" value={uuidCount} onChange={(e) => setUuidCount(e.target.value)} className="ml-2 w-20 p-2 border border-slate-300 rounded-lg text-sm" />
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium">
            <input type="checkbox" checked={uuidUpper} onChange={(e) => setUuidUpper(e.target.checked)} />
            UPPERCASE
          </label>
          <label className="flex items-center gap-1.5 text-xs font-medium">
            <input type="checkbox" checked={uuidNoHyphen} onChange={(e) => setUuidNoHyphen(e.target.checked)} />
            Remove Hyphens
          </label>
          <button onClick={generateUuids} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <RefreshCw className="w-3.5 h-3.5" /> Generate UUID v4
          </button>
        </div>

        {uuidList.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500">{uuidList.length} UUIDs Generated</span>
              <button onClick={() => copyVal(uuidList.join('\n'))} className="text-xs font-semibold text-indigo-600 hover:underline">
                {copied ? 'Copied All!' : 'Copy All'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono">
              {uuidList.join('\n')}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 7. REGEX TESTER
  // =========================================================================
  if (toolId.includes('regex')) {
    let matches = [];
    let regexErr = '';
    try {
      if (regexPattern) {
        const flags = regexFlags.includes('g') ? regexFlags : regexFlags + 'g';
        const re = new RegExp(regexPattern, flags);
        matches = [...input.matchAll(re)];
      }
    } catch (e) {
      regexErr = e.message;
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Regular Expression Pattern</label>
            <input type="text" value={regexPattern} onChange={(e) => setRegexPattern(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Flags (g, i, m, s)</label>
            <input type="text" value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono" />
          </div>
        </div>

        <textarea
          rows={5}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste test string (e.g. Contact support@kitflowz.com or admin@example.org)..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono"
        />

        {regexErr ? (
          <div className="p-3 bg-rose-50 text-rose-700 rounded-lg text-xs font-mono">{regexErr}</div>
        ) : (
          <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono space-y-1">
            <div className="text-slate-400">Matches Found: {matches.length}</div>
            {matches.map((m, idx) => (
              <div key={idx}>
                [{idx + 1}] "{m[0]}" (index {m.index})
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 8. HASH GENERATOR (SHA-1, SHA-256, SHA-384, SHA-512)
  // =========================================================================
  if (toolId.includes('hash')) {
    const updateHashes = async (val) => {
      setInput(val);
      if (!val) return setHashes({});
      const bytes = new TextEncoder().encode(val);
      const res = {};
      for (const algo of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) {
        const digest = await crypto.subtle.digest(algo, bytes);
        res[algo] = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
      setHashes(res);
    };

    return (
      <div className="space-y-4">
        <textarea
          rows={4}
          value={input}
          onChange={(e) => updateHashes(e.target.value)}
          placeholder="Type or paste any text to compute live cryptographic digests..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono"
        />

        <div className="space-y-2.5">
          {['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'].map((algo) => (
            <div key={algo} className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-700">{algo}</span>
                {hashes[algo] && (
                  <button onClick={() => copyVal(hashes[algo])} className="text-xs font-semibold text-indigo-600 hover:underline">
                    Copy
                  </button>
                )}
              </div>
              <div className="text-xs font-mono text-slate-600 break-all">
                {hashes[algo] || 'Waiting for input...'}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 9. TIMESTAMP CONVERTER / UNIX TIMESTAMP GENERATOR
  // =========================================================================
  if (toolId.includes('timestamp')) {
    const rawNum = Number(tsInput);
    const msVal = tsInput.trim().length >= 13 ? rawNum : rawNum * 1000;
    const parsedFromEpoch = new Date(msVal);
    const parsedFromDate = new Date(dateInput);

    return (
      <div className="space-y-5">
        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-indigo-700">Live Unix Epoch (Seconds)</div>
            <div className="text-2xl font-mono font-bold text-indigo-950">{nowSec}</div>
          </div>
          <button onClick={() => copyVal(String(nowSec))} className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            {copied ? 'Copied!' : 'Copy Current Epoch'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <span className="text-xs font-bold uppercase text-slate-500">Unix Timestamp → Human Date</span>
            <input
              type="number"
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              placeholder="Seconds or Milliseconds"
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm font-mono bg-white"
            />
            {!isNaN(parsedFromEpoch.getTime()) && (
              <div className="p-3 bg-slate-900 text-emerald-300 rounded-lg text-xs font-mono space-y-1">
                <div>UTC: {parsedFromEpoch.toUTCString()}</div>
                <div>Local: {parsedFromEpoch.toLocaleString()}</div>
                <div>ISO 8601: {parsedFromEpoch.toISOString()}</div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <span className="text-xs font-bold uppercase text-slate-500">Date & Time → Unix Timestamp</span>
            <input
              type="datetime-local"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
            />
            {!isNaN(parsedFromDate.getTime()) && (
              <div className="p-3 bg-slate-900 text-sky-300 rounded-lg text-xs font-mono space-y-1">
                <div>Seconds: {Math.floor(parsedFromDate.getTime() / 1000)}</div>
                <div>Milliseconds: {parsedFromDate.getTime()}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 10. QR CODE GENERATOR / QR CODE SCANNER
  // =========================================================================
  if (toolId.includes('qr-code')) {
    const generateQr = async () => {
      if (!qrText.trim()) return;
      const url = await QRCode.toDataURL(qrText, {
        width: 320,
        margin: 2,
        color: { dark: qrDark, light: qrLight },
      });
      setQrDataUrl(url);
    };

    const scanQrImage = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const bitmap = await createImageBitmap(file);
          const codes = await detector.detect(bitmap);
          setScannedText(codes.length ? codes[0].rawValue : 'No QR code detected in this image.');
        } else {
          setScannedText('Your current browser does not support native BarcodeDetector. Try Chrome or Edge.');
        }
      } catch (err) {
        setScannedText(`Scan error: ${err.message}`);
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => setQrMode('generate')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg ${qrMode === 'generate' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            <QrCode className="w-4 h-4" /> QR Generator
          </button>
          <button
            onClick={() => setQrMode('scan')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg ${qrMode === 'scan' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            <ScanLine className="w-4 h-4" /> QR Scanner
          </button>
        </div>

        {qrMode === 'generate' ? (
          <div className="space-y-4">
            <input
              type="text"
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              placeholder="Enter URL, Wi-Fi text, UPI link, or message..."
              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5">
                Foreground: <input type="color" value={qrDark} onChange={(e) => setQrDark(e.target.value)} />
              </label>
              <label className="flex items-center gap-1.5">
                Background: <input type="color" value={qrLight} onChange={(e) => setQrLight(e.target.value)} />
              </label>
              <button onClick={generateQr} className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg">
                Generate QR Code
              </button>
            </div>

            {qrDataUrl && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl inline-block text-center">
                <img src={qrDataUrl} alt="QR Code" className="w-48 h-48 mx-auto mb-2" />
                <a href={qrDataUrl} download="kitflowz-qr.png" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                  <Download className="w-3.5 h-3.5" /> Download PNG
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3 max-w-md">
            <input
              type="file"
              accept="image/*"
              onChange={scanQrImage}
              className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700"
            />
            {scannedText && (
              <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono break-all">
                Decoded Result: {scannedText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 11. COLOR CODE CONVERTER / CODE DIFF CHECKER
  // =========================================================================
  const cleanHex = hexColor.replace('#', '');
  const num = parseInt(cleanHex.length === 6 ? cleanHex : '4f46e5', 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const rNorm = r / 255, gNorm = g / 255, bNorm = b / 255;
  const max = Math.max(rNorm, gNorm, bNorm), min = Math.min(rNorm, gNorm, bNorm);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === rNorm ? (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0) : max === gNorm ? (bNorm - rNorm) / d + 2 : (rNorm - gNorm) / d + 4;
    h /= 6;
  }

  const compareCode = () => {
    const a = input.split('\n');
    const bLines = secondInput.split('\n');
    const len = Math.max(a.length, bLines.length);
    const changes = [];
    for (let i = 0; i < len; i++) {
      if ((a[i] || '') !== (bLines[i] || '')) {
        changes.push(`Line ${i + 1}:\n  - ${a[i] ?? ''}\n  + ${bLines[i] ?? ''}`);
      }
    }
    setOutput(changes.length ? changes.join('\n\n') : 'No differences found between both code blocks.');
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setSubMode('color')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${subMode === 'color' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
          Color Code Converter
        </button>
        <button onClick={() => setSubMode('diff')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${subMode === 'diff' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
          Code Diff Checker
        </button>
      </div>

      {subMode === 'color' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center max-w-xl">
          <div className="flex items-center gap-3">
            <input type="color" value={hexColor} onChange={(e) => setHexColor(e.target.value)} className="w-16 h-16 rounded-xl cursor-pointer" />
            <input type="text" value={hexColor} onChange={(e) => setHexColor(e.target.value)} className="p-2.5 border border-slate-300 rounded-lg text-sm font-mono uppercase w-32" />
          </div>
          <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono space-y-1.5">
            <div>HEX: {hexColor.toUpperCase()}</div>
            <div>RGB: rgb({r}, {g}, {b})</div>
            <div>HSL: hsl({Math.round(h * 360)}, {Math.round(s * 100)}%, {Math.round(l * 100)}%)</div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Original code..." className="p-3 border border-slate-300 rounded-xl text-xs font-mono" />
            <textarea rows={6} value={secondInput} onChange={(e) => setSecondInput(e.target.value)} placeholder="Modified code..." className="p-3 border border-slate-300 rounded-xl text-xs font-mono" />
          </div>
          <button onClick={compareCode} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            Compare Code Diff
          </button>
          {renderResultBox('Diff Output')}
        </div>
      )}
    </div>
  );
}
