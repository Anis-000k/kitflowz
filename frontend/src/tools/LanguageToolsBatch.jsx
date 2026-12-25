import { useState } from 'react';
import { Copy, Check, Sparkles, BookOpen, ArrowLeftRight } from 'lucide-react';

const COMMON_MISSPELLINGS = {
  teh: 'the',
  recieve: 'receive',
  definately: 'definitely',
  seperate: 'separate',
  occured: 'occurred',
  untill: 'until',
  wich: 'which',
  becuase: 'because',
  accomodate: 'accommodate',
  adress: 'address',
  goverment: 'government',
  enviroment: 'environment',
  tommorow: 'tomorrow',
  wierd: 'weird',
  alot: 'a lot',
};

const THESAURUS_DB = {
  fast: {
    meaning: 'Moving or capable of moving at high speed; quick.',
    synonyms: ['quick', 'rapid', 'swift', 'brisk', 'speedy', 'instant'],
    antonyms: ['slow', 'sluggish', 'gradual', 'delayed'],
    hindi: 'तेज़ (Tez)',
    assamese: 'দ্ৰুত (Druto)',
  },
  smart: {
    meaning: 'Having or showing a quick-witted intelligence; clever.',
    synonyms: ['intelligent', 'clever', 'bright', 'sharp', 'brilliant', 'wise'],
    antonyms: ['dull', 'unwise', 'slow-witted'],
    hindi: 'समझदार / होशियार (Samajhdar)',
    assamese: 'বুদ্ধিমান (Buddhiman)',
  },
  simple: {
    meaning: 'Easily understood or done; presenting no difficulty.',
    synonyms: ['easy', 'clear', 'straightforward', 'effortless', 'plain'],
    antonyms: ['complex', 'complicated', 'difficult', 'intricate'],
    hindi: 'सरल / आसान (Saral)',
    assamese: 'সহজ (Sohoj)',
  },
  build: {
    meaning: 'Construct something by putting parts or material together.',
    synonyms: ['construct', 'create', 'develop', 'assemble', 'craft', 'design'],
    antonyms: ['demolish', 'destroy', 'dismantle'],
    hindi: 'बनाना / निर्माण करना (Banana)',
    assamese: 'নিৰ্মাণ কৰা (Nirman kora)',
  },
  good: {
    meaning: 'To be desired or approved of; high quality or standard.',
    synonyms: ['excellent', 'great', 'fine', 'superb', 'valuable', 'beneficial'],
    antonyms: ['bad', 'poor', 'inferior', 'harmful'],
    hindi: 'अच्छा (Accha)',
    assamese: 'ভাল (Bhal)',
  },
};

const NATO_MAP = {
  A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot',
  G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima',
  M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray',
  Y: 'Yankee', Z: 'Zulu',
  '0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four',
  '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Nine',
};

const MORSE_MAP = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};

export default function LanguageToolsBatch({ toolId }) {
  const [copied, setCopied] = useState(false);

  // 1. Grammar / Spell Checker states
  const [draftText, setDraftText] = useState(
    'teh quick brown fox jumps over the the lazy dog. we will definately recieve the report tommorow.'
  );

  // 2. Dictionary / Thesaurus / Translator states
  const [lookupWord, setLookupWord] = useState('smart');

  // 3. Phonetic Converter states
  const [phoneticInput, setPhoneticInput] = useState('KITFLOWZ 2026');
  const [phoneticMode, setPhoneticMode] = useState('nato'); // 'nato' | 'morse'

  // 4. Roman Numeral states
  const [romanInput, setRomanInput] = useState('2026');

  // 5. Text <-> Binary states
  const [binText, setBinText] = useState('KitFlowz');
  const [binOutput, setBinOutput] = useState('');

  const copyVal = (val) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // =========================================================================
  // 1. GRAMMAR / SPELL CHECKER
  // =========================================================================
  if (toolId.includes('grammar')) {
    const issues = [];
    const words = draftText.split(/\b/);

    words.forEach((token) => {
      const lower = token.toLowerCase();
      if (COMMON_MISSPELLINGS[lower]) {
        issues.push(`Spelling: "${token}" → "${COMMON_MISSPELLINGS[lower]}"`);
      }
    });

    const dupMatches = draftText.match(/\b(\w+)\s+\1\b/gi);
    if (dupMatches) {
      dupMatches.forEach((dup) => issues.push(`Repeated word: "${dup}"`));
    }
    if (/\s{2,}/.test(draftText)) {
      issues.push('Formatting: Multiple consecutive spaces detected.');
    }
    if (draftText.trim() && /^[a-z]/.test(draftText.trim())) {
      issues.push('Capitalization: First letter of the text should be uppercase.');
    }

    const autoFixAll = () => {
      let fixed = draftText
        .replace(/\b([a-zA-Z]+)\b/g, (m) => {
          const replacement = COMMON_MISSPELLINGS[m.toLowerCase()];
          if (!replacement) return m;
          return m[0] === m[0].toUpperCase()
            ? replacement[0].toUpperCase() + replacement.slice(1)
            : replacement;
        })
        .replace(/\b(\w+)\s+\1\b/gi, '$1')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();

      if (fixed.length > 0) {
        fixed = fixed[0].toUpperCase() + fixed.slice(1);
      }
      setDraftText(fixed);
    };

    return (
      <div className="space-y-4">
        <textarea
          rows={6}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          placeholder="Type or paste text to check spelling, repeated words & grammar..."
          className="w-full p-3.5 border border-slate-300 rounded-xl text-sm"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={autoFixAll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Fix All Issues
          </button>
          <button
            onClick={() => copyVal(draftText)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 text-white text-xs font-semibold rounded-lg"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Corrected Text'}
          </button>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
          <div className="text-xs font-bold uppercase text-slate-500">
            Audit Report ({issues.length} {issues.length === 1 ? 'issue' : 'issues'} found)
          </div>
          {issues.length === 0 ? (
            <div className="text-xs font-semibold text-emerald-700">No spelling or spacing issues detected!</div>
          ) : (
            <ul className="list-disc pl-5 text-xs text-rose-700 space-y-1">
              {issues.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. TRANSLATOR / DICTIONARY / THESAURUS
  // =========================================================================
  if (toolId.includes('translator')) {
    const key = lookupWord.trim().toLowerCase();
    const entry = THESAURUS_DB[key];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={lookupWord}
            onChange={(e) => setLookupWord(e.target.value)}
            placeholder="Search word (e.g. fast, smart, simple, build, good)..."
            className="w-full max-w-sm p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(THESAURUS_DB).map((sample) => (
              <button
                key={sample}
                onClick={() => setLookupWord(sample)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg capitalize border ${
                  key === sample ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 border-slate-200'
                }`}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {entry ? (
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            <div>
              <div className="flex items-center gap-2 text-lg font-bold text-slate-900 capitalize">
                <BookOpen className="w-5 h-5 text-indigo-600" /> {key}
              </div>
              <p className="text-sm text-slate-600 mt-1">{entry.meaning}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white border rounded-xl">
                <span className="font-bold text-slate-500 block mb-1">Hindi Translation</span>
                <span className="text-sm font-semibold text-slate-900">{entry.hindi}</span>
              </div>
              <div className="p-3 bg-white border rounded-xl">
                <span className="font-bold text-slate-500 block mb-1">Assamese Translation</span>
                <span className="text-sm font-semibold text-slate-900">{entry.assamese}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="font-bold text-emerald-700">Synonyms: </span>
                {entry.synonyms.map((s) => (
                  <span key={s} className="inline-block bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded mr-1.5 mb-1">
                    {s}
                  </span>
                ))}
              </div>
              <div>
                <span className="font-bold text-rose-700">Antonyms: </span>
                {entry.antonyms.map((a) => (
                  <span key={a} className="inline-block bg-rose-50 border border-rose-200 text-rose-800 px-2 py-0.5 rounded mr-1.5 mb-1">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
            Click one of the quick-lookup words above (<strong>fast, smart, simple, build, good</strong>) to view definitions, synonyms, antonyms, and Hindi/Assamese translations.
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 3. PHONETIC CONVERTER (NATO Alphabet & Morse Code)
  // =========================================================================
  if (toolId.includes('phonetic')) {
    const convertedPhonetic = phoneticInput
      .toUpperCase()
      .split('')
      .map((ch) => {
        if (ch === ' ') return phoneticMode === 'nato' ? '[SPACE]' : '/';
        return phoneticMode === 'nato' ? NATO_MAP[ch] || ch : MORSE_MAP[ch] || ch;
      })
      .join(' ');

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button
            onClick={() => setPhoneticMode('nato')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg ${phoneticMode === 'nato' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            NATO Phonetic Alphabet
          </button>
          <button
            onClick={() => setPhoneticMode('morse')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg ${phoneticMode === 'morse' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
          >
            International Morse Code
          </button>
        </div>

        <input
          type="text"
          value={phoneticInput}
          onChange={(e) => setPhoneticInput(e.target.value)}
          placeholder="Type callsign, code, or text..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm"
        />

        <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm font-mono flex items-start justify-between gap-3">
          <span className="leading-relaxed">{convertedPhonetic || 'Waiting for input...'}</span>
          <button onClick={() => copyVal(convertedPhonetic)} className="shrink-0 text-white">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. ROMAN NUMERAL CONVERTER (Bidirectional 1–3999)
  // =========================================================================
  if (toolId.includes('roman')) {
    const intToRoman = (num) => {
      let n = Math.floor(Number(num));
      if (!n || n < 1 || n > 3999) return 'Enter an integer between 1 and 3999';
      const pairs = [
        [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
        [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
        [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
      ];
      let out = '';
      for (const [val, sym] of pairs) {
        while (n >= val) {
          out += sym;
          n -= val;
        }
      }
      return out;
    };

    const romanToInt = (str) => {
      const clean = str.trim().toUpperCase();
      if (!/^[IVXLCDM]+$/.test(clean)) return 'Invalid Roman numeral characters';
      const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      let total = 0;
      for (let i = 0; i < clean.length; i++) {
        const curr = map[clean[i]];
        const next = map[clean[i + 1]] || 0;
        total += curr < next ? -curr : curr;
      }
      return total <= 3999 ? String(total) : 'Exceeds 3999';
    };

    const trimmed = romanInput.trim();
    const isNumeric = /^\d+$/.test(trimmed);
    const convertedRoman = trimmed ? (isNumeric ? intToRoman(trimmed) : romanToInt(trimmed)) : '';

    return (
      <div className="space-y-4 max-w-lg">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Enter Standard Number (1–3999) OR Roman Numeral (e.g., MMXXVI)
          </label>
          <input
            type="text"
            value={romanInput}
            onChange={(e) => setRomanInput(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-xl text-base font-mono uppercase"
          />
        </div>

        <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase text-slate-400">
              {isNumeric ? 'Roman Numeral Output' : 'Standard Integer Output'}
            </div>
            <div className="text-2xl font-mono font-bold mt-0.5">{convertedRoman}</div>
          </div>
          <button onClick={() => copyVal(convertedRoman)} className="text-white">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. TEXT TO BINARY / BINARY TO TEXT
  // =========================================================================
  const encodeBinary = () => {
    const bytes = new TextEncoder().encode(binText);
    setBinOutput(Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' '));
  };

  const decodeBinary = () => {
    try {
      const groups = binText.trim().split(/\s+/).filter(Boolean);
      const bytes = new Uint8Array(
        groups.map((g) => {
          if (!/^[01]{1,8}$/.test(g)) throw new Error('Invalid binary byte');
          return parseInt(g, 2);
        })
      );
      setBinOutput(new TextDecoder().decode(bytes));
    } catch {
      setBinOutput('Error: Enter space-separated 8-bit binary groups (e.g., 01001000 01101001).');
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        rows={4}
        value={binText}
        onChange={(e) => setBinText(e.target.value)}
        placeholder="Enter plain text (e.g. Hello) or binary digits (01001000 01101001)..."
        className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono"
      />

      <div className="flex flex-wrap gap-2">
        <button onClick={encodeBinary} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
          <ArrowLeftRight className="w-3.5 h-3.5" /> Text → Binary (8-bit)
        </button>
        <button onClick={decodeBinary} className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg">
          <ArrowLeftRight className="w-3.5 h-3.5" /> Binary → Text
        </button>
      </div>

      {binOutput && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-500">Converted Result</span>
            <button onClick={() => copyVal(binOutput)} className="text-xs font-semibold text-indigo-600 hover:underline">
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono whitespace-pre-wrap break-all">
            {binOutput}
          </pre>
        </div>
      )}
    </div>
  );
}
