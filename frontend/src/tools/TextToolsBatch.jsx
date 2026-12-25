import { useState } from 'react';
import { Copy, Check, Download, Trash2, Lock, Unlock } from 'lucide-react';

export default function TextToolsBatch({ toolId }) {
  const [text, setText] = useState('');
  const [secondText, setSecondText] = useState('');
  const [output, setOutput] = useState('');
  const [findVal, setFindVal] = useState('');
  const [replaceVal, setReplaceVal] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [countNum, setCountNum] = useState(3);
  const [wpm, setWpm] = useState(200);
  const [secretKey, setSecretKey] = useState('');
  const [copied, setCopied] = useState(false);

  const copyText = (val) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadTxt = (val, filename = 'kitflowz-text.txt') => {
    if (!val) return;
    const blob = new Blob([val], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Shared Output Bar for transformation tools
  const renderOutputBox = (filename) =>
    output && (
      <div className="space-y-2 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-slate-500">Output Result</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => copyText(output)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={() => downloadTxt(output, filename)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
            >
              <Download className="w-3.5 h-3.5" />
              Download .TXT
            </button>
          </div>
        </div>
        <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm whitespace-pre-wrap break-words font-mono">
          {output}
        </pre>
      </div>
    );

  // =========================================================================
  // 1. WORD / CHARACTER / SENTENCE / PARAGRAPH COUNTER
  // =========================================================================
  if (toolId.includes('counter')) {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const sentences = text.trim() ? text.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    const paragraphs = text.trim() ? text.split(/\n+/).filter((p) => p.trim()).length : 0;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Words', val: words },
            { label: 'Characters', val: chars },
            { label: 'No Spaces', val: charsNoSpace },
            { label: 'Sentences', val: sentences },
            { label: 'Paragraphs', val: paragraphs },
          ].map((s) => (
            <div key={s.label} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <div className="text-2xl font-bold text-indigo-600">{s.val}</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        <textarea
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          className="w-full p-3.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />

        <div className="flex justify-end gap-3">
          <button onClick={() => copyText(text)} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <button onClick={() => setText('')} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. CASE CONVERTER / TEXT REVERSER / TEXT SORTER
  // =========================================================================
  if (toolId.includes('case-converter')) {
    return (
      <div className="space-y-4">
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text or list of lines to convert, reverse, or sort..."
          className="w-full p-3.5 border border-slate-300 rounded-xl text-sm"
        />

        <div className="flex flex-wrap gap-2">
          <button onClick={() => setOutput(text.toUpperCase())} className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            UPPERCASE
          </button>
          <button onClick={() => setOutput(text.toLowerCase())} className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            lowercase
          </button>
          <button
            onClick={() => setOutput(text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()))}
            className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
          >
            Title Case
          </button>
          <button
            onClick={() =>
              setOutput(
                text
                  .toLowerCase()
                  .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase())
              )
            }
            className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
          >
            Sentence case
          </button>
          <button onClick={() => setOutput(text.split('').reverse().join(''))} className="px-3.5 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            Reverse Text
          </button>
          <button onClick={() => setOutput(text.split('\n').sort((a, b) => a.localeCompare(b)).join('\n'))} className="px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
            Sort Lines A → Z
          </button>
          <button onClick={() => setOutput(text.split('\n').sort((a, b) => b.localeCompare(a)).join('\n'))} className="px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
            Sort Lines Z → A
          </button>
        </div>

        {renderOutputBox('kitflowz-converted.txt')}
      </div>
    );
  }

  // =========================================================================
  // 3. DUPLICATE LINE REMOVER / EXTRA SPACE REMOVER
  // =========================================================================
  if (toolId.includes('duplicate-line')) {
    return (
      <div className="space-y-4">
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste messy text or list with duplicate lines and extra spaces..."
          className="w-full p-3.5 border border-slate-300 rounded-xl text-sm"
        />

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setOutput([...new Set(text.split('\n'))].join('\n'))}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
          >
            Remove Duplicate Lines
          </button>
          <button
            onClick={() => setOutput(text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim())}
            className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg"
          >
            Remove Extra Spaces
          </button>
          <button
            onClick={() =>
              setOutput(
                [...new Set(text.split('\n').map((l) => l.trim()).filter(Boolean))].join('\n')
              )
            }
            className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg"
          >
            Clean Both (Duplicates + Empty Lines)
          </button>
        </div>

        {renderOutputBox('kitflowz-cleaned.txt')}
      </div>
    );
  }

  // =========================================================================
  // 4. TEXT TO SLUG / SLUG TO TEXT
  // =========================================================================
  if (toolId.includes('slug')) {
    return (
      <div className="space-y-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter article title or URL slug (e.g., How to Build KitFlowz 2026)..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm"
        />

        <div className="flex gap-2">
          <button
            onClick={() =>
              setOutput(
                text
                  .toLowerCase()
                  .trim()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/(^-|-$)/g, '')
              )
            }
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
          >
            Text → URL Slug
          </button>
          <button
            onClick={() =>
              setOutput(
                text
                  .replace(/[-_]+/g, ' ')
                  .trim()
                  .replace(/\b\w/g, (c) => c.toUpperCase())
              )
            }
            className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg"
          >
            Slug → Readable Text
          </button>
        </div>

        {renderOutputBox('kitflowz-slug.txt')}
      </div>
    );
  }

  // =========================================================================
  // 5. FIND AND REPLACE / TEXT DIFF CHECKER
  // =========================================================================
  if (toolId.includes('find-and-replace')) {
    const runReplace = () => {
      if (!findVal) return setOutput(text);
      const flags = matchCase ? 'g' : 'gi';
      const escaped = findVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      setOutput(text.replace(new RegExp(escaped, flags), replaceVal));
    };

    const runDiff = () => {
      const linesA = text.split('\n');
      const linesB = secondText.split('\n');
      const maxLen = Math.max(linesA.length, linesB.length);
      const diffs = [];
      for (let i = 0; i < maxLen; i++) {
        if ((linesA[i] || '') !== (linesB[i] || '')) {
          diffs.push(
            `Line ${i + 1} differs:\n  - Text 1: ${linesA[i] ?? '(empty)'}\n  + Text 2: ${linesB[i] ?? '(empty)'}`
          );
        }
      }
      setOutput(diffs.length ? diffs.join('\n\n') : 'Both texts are 100% identical!');
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <input
            type="text"
            value={findVal}
            onChange={(e) => setFindVal(e.target.value)}
            placeholder="Find text..."
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            value={replaceVal}
            onChange={(e) => setReplaceVal(e.target.value)}
            placeholder="Replace with..."
            className="p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={matchCase} onChange={(e) => setMatchCase(e.target.checked)} />
            Match Case
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Text 1 (Primary text)..."
            className="p-3 border border-slate-300 rounded-xl text-sm"
          />
          <textarea
            rows={6}
            value={secondText}
            onChange={(e) => setSecondText(e.target.value)}
            placeholder="Text 2 (Only required for Diff comparison)..."
            className="p-3 border border-slate-300 rounded-xl text-sm"
          />
        </div>

        <div className="flex gap-2">
          <button onClick={runReplace} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            Find & Replace All
          </button>
          <button onClick={runDiff} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            Compare Text Diff
          </button>
        </div>

        {renderOutputBox('kitflowz-diff-replace.txt')}
      </div>
    );
  }

  // =========================================================================
  // 6. LOREM IPSUM / RANDOM TEXT / TEXT REPEATER
  // =========================================================================
  if (toolId.includes('lorem-ipsum')) {
    const loremPool = [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam.',
      'Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta.',
      'Mauris massa. Vestibulum lacinia arcu eget nulla. Class aptent taciti sociosqu ad litora torquent per conubia nostra.',
      'Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam.',
    ];

    const generateLorem = () => {
      const n = Math.min(50, Math.max(1, Number(countNum) || 3));
      const out = Array.from({ length: n }, (_, i) => loremPool[i % loremPool.length]).join('\n\n');
      setOutput(out);
    };

    const generateRandom = () => {
      const words = ['cloud', 'pixel', 'matrix', 'vector', 'stream', 'flow', 'signal', 'cipher', 'engine', 'spark', 'orbit', 'nova'];
      const n = Math.min(200, Math.max(5, Number(countNum) * 10 || 20));
      const out = Array.from({ length: n }, () => words[Math.floor(Math.random() * words.length)]).join(' ');
      setOutput(out + '.');
    };

    const repeatCustom = () => {
      const n = Math.min(500, Math.max(1, Number(countNum) || 5));
      setOutput(Array(n).fill(text || 'KitFlowz').join('\n'));
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-700">
            Count:
            <input
              type="number"
              min={1}
              max={500}
              value={countNum}
              onChange={(e) => setCountNum(e.target.value)}
              className="ml-2 w-24 p-2 border border-slate-300 rounded-lg text-sm"
            />
          </label>
          <button onClick={generateLorem} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            Lorem Ipsum Paragraphs
          </button>
          <button onClick={generateRandom} className="px-4 py-2 bg-violet-600 text-white text-xs font-semibold rounded-lg">
            Random Words
          </button>
          <button onClick={repeatCustom} className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
            Repeat Custom Text
          </button>
        </div>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Custom text to repeat (optional)..."
          className="w-full p-2.5 border border-slate-300 rounded-lg text-sm"
        />

        {renderOutputBox('kitflowz-generated.txt')}
      </div>
    );
  }

  // =========================================================================
  // 7. TEXT ENCRYPTOR / DECRYPTOR (Web Crypto AES-GCM)
  // =========================================================================
  if (toolId.includes('encryptor')) {
    const getKey = async (pass) => {
      const enc = new TextEncoder();
      const baseKey = await crypto.subtle.importKey('raw', enc.encode(pass || 'kitflowz'), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: enc.encode('kitflowz-salt'), iterations: 100000, hash: 'SHA-256' },
        baseKey,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    };

    const handleEncrypt = async () => {
      if (!text) return;
      const key = await getKey(secretKey);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
      const combined = new Uint8Array(iv.length + cipher.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(cipher), iv.length);
      setOutput(btoa(String.fromCharCode(...combined)));
    };

    const handleDecrypt = async () => {
      try {
        const raw = Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0));
        const iv = raw.slice(0, 12);
        const data = raw.slice(12);
        const key = await getKey(secretKey);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
        setOutput(new TextDecoder().decode(plain));
      } catch {
        setOutput('Decryption failed: Invalid ciphertext or wrong password.');
      }
    };

    return (
      <div className="space-y-4">
        <input
          type="password"
          value={secretKey}
          onChange={(e) => setSecretKey(e.target.value)}
          placeholder="Enter secret password..."
          className="w-full max-w-md p-2.5 border border-slate-300 rounded-lg text-sm"
        />

        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste plain text to encrypt or encrypted Base64 text to decrypt..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono"
        />

        <div className="flex gap-2">
          <button onClick={handleEncrypt} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <Lock className="w-3.5 h-3.5" /> Encrypt (AES-256)
          </button>
          <button onClick={handleDecrypt} className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
            <Unlock className="w-3.5 h-3.5" /> Decrypt
          </button>
        </div>

        {renderOutputBox('kitflowz-encrypted.txt')}
      </div>
    );
  }

  // =========================================================================
  // 8. READING TIME CALCULATOR / KEYWORD DENSITY CHECKER
  // =========================================================================
  const wordTokens = text.trim() ? text.trim().split(/\s+/) : [];
  const totalWords = wordTokens.length;
  const totalSeconds = Math.round((totalWords / (Number(wpm) || 200)) * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;

  const stopWords = new Set(['the', 'and', 'for', 'that', 'this', 'with', 'you', 'are', 'from', 'have', 'was', 'were']);
  const freqMap = {};
  wordTokens.forEach((w) => {
    const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (clean.length > 2 && !stopWords.has(clean)) {
      freqMap[clean] = (freqMap[clean] || 0) + 1;
    }
  });
  const topKeywords = Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
          <div className="text-xs font-semibold text-indigo-700">Estimated Reading Time</div>
          <div className="text-2xl font-bold text-indigo-900 mt-1">
            {totalWords === 0 ? '0 sec' : `${mins}m ${secs}s`}
          </div>
        </div>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="text-xs font-semibold text-slate-500">Total Words</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{totalWords}</div>
        </div>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <label className="block text-xs font-semibold text-slate-500 mb-1">Reading Speed (WPM)</label>
          <input
            type="number"
            min={60}
            max={600}
            value={wpm}
            onChange={(e) => setWpm(e.target.value)}
            className="w-24 p-1.5 border border-slate-300 rounded-lg text-sm font-bold bg-white"
          />
        </div>
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your article or blog post to calculate reading time and keyword density..."
        className="w-full p-3.5 border border-slate-300 rounded-xl text-sm"
      />

      {topKeywords.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
          <span className="text-xs font-bold uppercase text-slate-500">Keyword Density Breakdown</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {topKeywords.map(([word, count]) => (
              <div key={word} className="flex items-center justify-between bg-white border border-slate-200 px-3 py-2 rounded-lg text-xs">
                <span className="font-semibold text-slate-800">{word}</span>
                <span className="font-mono text-indigo-600">
                  {count} ({((count / totalWords) * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
