import { useState } from 'react';
import { RefreshCw, Copy, Check, Lock, Unlock, ShieldCheck, ShieldAlert, FileCheck } from 'lucide-react';

// Pure JS MD5 helper (since Web Crypto API only natively includes SHA-1/256/384/512)
function computeMd5(inputBytes) {
  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000);

  const origLen = inputBytes.length;
  const bitLen = origLen * 8;
  const padLen = (((origLen + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(padLen);
  buf.set(inputBytes);
  buf[origLen] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, bitLen >>> 0, true);
  view.setUint32(padLen - 4, Math.floor(bitLen / 0x100000000), true);

  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let offset = 0; offset < padLen; offset += 64) {
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      const M = view.getUint32(offset + g * 4, true);
      const temp = D;
      D = C;
      C = B;
      const sum = (A + F + K[i] + M) >>> 0;
      B = (B + ((sum << s[i]) | (sum >>> (32 - s[i])))) >>> 0;
      A = temp;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }
  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);
  return Array.from(out).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function SecurityToolsBatch({ toolId }) {
  const [copied, setCopied] = useState('');

  // 1. Password Generator & Strength/Entropy Checker states
  const [pwdLength, setPwdLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNums, setUseNums] = useState(true);
  const [useSyms, setUseSyms] = useState(true);
  const [passwordInput, setPasswordInput] = useState('K!tFl0wz#2026$Secure');

  // 2. Hash Generator states
  const [hashText, setHashText] = useState('');
  const [hashUpper, setHashUpper] = useState(false);
  const [hashResults, setHashResults] = useState({});

  // 3. UUID / Token / Random String / Number states
  const [genType, setGenType] = useState('token-hex');
  const [genCount, setGenCount] = useState(5);
  const [minNum, setMinNum] = useState(100000);
  const [maxNum, setMaxNum] = useState(999999);
  const [strLen, setStrLen] = useState(24);
  const [genList, setGenList] = useState([]);

  // 4. AES-256 Encryptor / Decryptor states
  const [secretPass, setSecretPass] = useState('');
  const [cipherInput, setCipherInput] = useState('');
  const [cipherOutput, setCipherOutput] = useState('');

  // 5. File Checksum states
  const [fileInfo, setFileInfo] = useState(null);
  const [expectedHash, setExpectedHash] = useState('');

  const copyVal = (val) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1500);
  };

  // =========================================================================
  // 1. PASSWORD GENERATOR / STRENGTH CHECKER / ENTROPY CHECKER
  // =========================================================================
  if (toolId.includes('password')) {
    const generateNewPassword = () => {
      let pool = '';
      if (useUpper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (useLower) pool += 'abcdefghijklmnopqrstuvwxyz';
      if (useNums) pool += '0123456789';
      if (useSyms) pool += '!@#$%^&*()_+-=[]{}|;:,.<>?';
      if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';

      const arr = new Uint32Array(Number(pwdLength));
      crypto.getRandomValues(arr);
      const pwd = Array.from(arr, (n) => pool[n % pool.length]).join('');
      setPasswordInput(pwd);
    };

    // Entropy & Strength Audit for whatever is inside passwordInput
    let charPoolSize = 0;
    if (/[a-z]/.test(passwordInput)) charPoolSize += 26;
    if (/[A-Z]/.test(passwordInput)) charPoolSize += 26;
    if (/[0-9]/.test(passwordInput)) charPoolSize += 10;
    if (/[^a-zA-Z0-9]/.test(passwordInput)) charPoolSize += 32;

    const entropyBits = passwordInput.length
      ? Math.round(passwordInput.length * Math.log2(Math.max(1, charPoolSize)))
      : 0;

    const strengthLabel =
      entropyBits < 40
        ? { text: 'Weak', color: 'text-rose-600 bg-rose-50 border-rose-200' }
        : entropyBits < 65
        ? { text: 'Moderate', color: 'text-amber-700 bg-amber-50 border-amber-200' }
        : entropyBits < 90
        ? { text: 'Strong', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
        : { text: 'Very Strong (Military Grade)', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' };

    return (
      <div className="space-y-5">
        {/* Password Input / Output Box */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="Generate or type any password to test strength & entropy..."
            className="flex-1 p-3 border border-slate-300 rounded-xl text-base font-mono bg-slate-50"
          />
          <button
            onClick={() => copyVal(passwordInput)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 bg-slate-900 text-white text-xs font-semibold rounded-xl"
          >
            {copied === passwordInput ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied === passwordInput ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={generateNewPassword}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl"
          >
            <RefreshCw className="w-4 h-4" /> Generate
          </button>
        </div>

        {/* Strength & Entropy Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className={`p-3.5 rounded-xl border ${strengthLabel.color}`}>
            <div className="text-xs font-semibold opacity-75">Strength Rating</div>
            <div className="text-lg font-bold mt-0.5">{strengthLabel.text}</div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-xs font-semibold text-slate-500">Shannon Entropy</div>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{entropyBits} bits</div>
          </div>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-xs font-semibold text-slate-500">Length & Character Pool</div>
            <div className="text-lg font-bold text-slate-900 mt-0.5">
              {passwordInput.length} chars ({charPoolSize} pool)
            </div>
          </div>
        </div>

        {/* Generator Settings */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Password Length: {pwdLength} characters</span>
            <input
              type="range"
              min="8"
              max="64"
              value={pwdLength}
              onChange={(e) => setPwdLength(e.target.value)}
              className="w-48"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={useUpper} onChange={(e) => setUseUpper(e.target.checked)} /> Uppercase (A–Z)
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={useLower} onChange={(e) => setUseLower(e.target.checked)} /> Lowercase (a–z)
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={useNums} onChange={(e) => setUseNums(e.target.checked)} /> Numbers (0–9)
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={useSyms} onChange={(e) => setUseSyms(e.target.checked)} /> Symbols (!@#$%)
            </label>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. HASH GENERATOR (MD5, SHA-1, SHA-256, SHA-512)
  // =========================================================================
  if (toolId.includes('hash')) {
    const handleHashInput = async (val) => {
      setHashText(val);
      if (!val) return setHashResults({});
      const bytes = new TextEncoder().encode(val);
      const md5Hex = computeMd5(bytes);

      const out = { MD5: md5Hex };
      for (const algo of ['SHA-1', 'SHA-256', 'SHA-512']) {
        const digest = await crypto.subtle.digest(algo, bytes);
        out[algo] = Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
      setHashResults(out);
    };

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-xs font-semibold text-slate-600">Enter text to hash instantly</span>
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={hashUpper} onChange={(e) => setHashUpper(e.target.checked)} />
            UPPERCASE Hex
          </label>
        </div>

        <textarea
          rows={4}
          value={hashText}
          onChange={(e) => handleHashInput(e.target.value)}
          placeholder="Type or paste any text..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono"
        />

        <div className="space-y-2.5">
          {['MD5', 'SHA-1', 'SHA-256', 'SHA-512'].map((algo) => {
            const raw = hashResults[algo] || '';
            const formatted = hashUpper ? raw.toUpperCase() : raw;
            return (
              <div key={algo} className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-700">{algo}</span>
                  {formatted && (
                    <button onClick={() => copyVal(formatted)} className="text-xs font-semibold text-indigo-600 hover:underline">
                      {copied === formatted ? 'Copied!' : 'Copy'}
                    </button>
                  )}
                </div>
                <div className="text-xs font-mono text-slate-600 break-all">
                  {formatted || 'Waiting for input...'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. UUID / RANDOM NUMBER / RANDOM STRING / TOKEN GENERATOR
  // =========================================================================
  if (toolId.includes('uuid')) {
    const generateBatch = () => {
      const count = Math.min(50, Math.max(1, Number(genCount) || 5));
      const list = [];

      for (let i = 0; i < count; i++) {
        if (genType === 'uuid') {
          list.push(crypto.randomUUID());
        } else if (genType === 'token-hex') {
          const bytes = new Uint8Array(Math.ceil((Number(strLen) || 24) / 2));
          crypto.getRandomValues(bytes);
          list.push(Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').slice(0, Number(strLen) || 24));
        } else if (genType === 'alphanumeric') {
          const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
          const arr = new Uint32Array(Number(strLen) || 24);
          crypto.getRandomValues(arr);
          list.push(Array.from(arr, (n) => chars[n % chars.length]).join(''));
        } else {
          const lo = Math.min(Number(minNum), Number(maxNum));
          const hi = Math.max(Number(minNum), Number(maxNum));
          const range = hi - lo + 1;
          const randArr = new Uint32Array(1);
          crypto.getRandomValues(randArr);
          list.push(String(lo + (randArr[0] % range)));
        }
      }
      setGenList(list);
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Generator Type</label>
            <select value={genType} onChange={(e) => setGenType(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="token-hex">API Secret Token (Hex)</option>
              <option value="uuid">UUID v4</option>
              <option value="alphanumeric">Random Alphanumeric String</option>
              <option value="number">Cryptographic Random Number</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity (1–50)</label>
            <input type="number" min="1" max="50" value={genCount} onChange={(e) => setGenCount(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>

          {genType === 'number' ? (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Min</label>
                <input type="number" value={minNum} onChange={(e) => setMinNum(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Max</label>
                <input type="number" value={maxNum} onChange={(e) => setMaxNum(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            </div>
          ) : (
            genType !== 'uuid' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Character Length</label>
                <input type="number" min="6" max="128" value={strLen} onChange={(e) => setStrLen(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
              </div>
            )
          )}
        </div>

        <button onClick={generateBatch} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
          <RefreshCw className="w-3.5 h-3.5" /> Generate Now
        </button>

        {genList.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500">Generated Results</span>
              <button onClick={() => copyVal(genList.join('\n'))} className="text-xs font-semibold text-indigo-600 hover:underline">
                {copied === genList.join('\n') ? 'Copied All!' : 'Copy All'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono">
              {genList.join('\n')}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. SECURE TEXT ENCRYPTOR / DECRYPTOR (AES-256-GCM)
  // =========================================================================
  if (toolId.includes('encryptor')) {
    const deriveAesKey = async (passphrase) => {
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(passphrase || 'kitflowz-default'), 'PBKDF2', false, ['deriveKey']);
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: enc.encode('kitflowz-v1-salt'), iterations: 120000, hash: 'SHA-256' },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    };

    const encryptMessage = async () => {
      if (!cipherInput) return;
      const key = await deriveAesKey(secretPass);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(cipherInput));
      const payload = new Uint8Array(iv.length + encrypted.byteLength);
      payload.set(iv);
      payload.set(new Uint8Array(encrypted), iv.length);
      setCipherOutput(btoa(String.fromCharCode(...payload)));
    };

    const decryptMessage = async () => {
      try {
        const raw = Uint8Array.from(atob(cipherInput.trim()), (c) => c.charCodeAt(0));
        const iv = raw.slice(0, 12);
        const data = raw.slice(12);
        const key = await deriveAesKey(secretPass);
        const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
        setCipherOutput(new TextDecoder().decode(decrypted));
      } catch {
        setCipherOutput('Decryption Error: Wrong passphrase or corrupted ciphertext.');
      }
    };

    return (
      <div className="space-y-4">
        <input
          type="password"
          value={secretPass}
          onChange={(e) => setSecretPass(e.target.value)}
          placeholder="Enter encryption secret key / password..."
          className="w-full max-w-md p-2.5 border border-slate-300 rounded-lg text-sm"
        />

        <textarea
          rows={5}
          value={cipherInput}
          onChange={(e) => setCipherInput(e.target.value)}
          placeholder="Paste plain message to encrypt, or encrypted Base64 string to decrypt..."
          className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono"
        />

        <div className="flex gap-2">
          <button onClick={encryptMessage} className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
            <Lock className="w-3.5 h-3.5" /> Encrypt (AES-256-GCM)
          </button>
          <button onClick={decryptMessage} className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
            <Unlock className="w-3.5 h-3.5" /> Decrypt Message
          </button>
        </div>

        {cipherOutput && (
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase text-slate-500">Output</span>
              <button onClick={() => copyVal(cipherOutput)} className="text-xs font-semibold text-indigo-600 hover:underline">
                {copied === cipherOutput ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono whitespace-pre-wrap break-all">
              {cipherOutput}
            </pre>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 5. FILE CHECKSUM CALCULATOR & INTEGRITY VERIFIER
  // =========================================================================
  const handleFileChecksum = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const md5 = computeMd5(bytes);

    const sha256Buf = await crypto.subtle.digest('SHA-256', buf);
    const sha256 = Array.from(new Uint8Array(sha256Buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    setFileInfo({
      name: file.name,
      size: `${(file.size / 1024).toFixed(2)} KB (${file.size.toLocaleString()} bytes)`,
      md5,
      sha256,
    });
  };

  const cleanExpected = expectedHash.trim().toLowerCase();
  const isMatch =
    fileInfo && cleanExpected && (fileInfo.md5 === cleanExpected || fileInfo.sha256 === cleanExpected);

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:border-indigo-500 cursor-pointer">
        <FileCheck className="w-8 h-8 text-indigo-600 mb-1.5" />
        <span className="text-sm font-semibold text-slate-700">
          {fileInfo ? `${fileInfo.name} (${fileInfo.size})` : 'Upload Any File to Calculate MD5 & SHA-256 Checksum'}
        </span>
        <input type="file" onChange={handleFileChecksum} className="hidden" />
      </label>

      {fileInfo && (
        <div className="space-y-3">
          {[
            { label: 'MD5 Checksum', val: fileInfo.md5 },
            { label: 'SHA-256 Checksum', val: fileInfo.sha256 },
          ].map((row) => (
            <div key={row.label} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-700">{row.label}</span>
                <button onClick={() => copyVal(row.val)} className="text-xs font-semibold text-indigo-600 hover:underline">
                  {copied === row.val ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="text-xs font-mono text-slate-800 break-all">{row.val}</div>
            </div>
          ))}

          <div className="pt-2 space-y-2">
            <label className="block text-xs font-semibold text-slate-600">
              Verify Against Expected Hash (Optional — paste official MD5 or SHA-256)
            </label>
            <input
              type="text"
              value={expectedHash}
              onChange={(e) => setExpectedHash(e.target.value)}
              placeholder="Paste expected checksum here to verify file integrity..."
              className="w-full p-2.5 border border-slate-300 rounded-lg text-xs font-mono"
            />

            {cleanExpected && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  isMatch
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {isMatch ? (
                  <>
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    Match Confirmed! The file checksum is 100% authentic.
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    Mismatch! The file hash does not match the expected checksum.
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
