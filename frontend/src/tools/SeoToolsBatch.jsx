import { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';

export default function SeoToolsBatch({ toolId }) {
  const [copied, setCopied] = useState(false);

  // 1. Meta Tag & 5. Open Graph states
  const [title, setTitle] = useState('KitFlowz — Free Online PDF, Image & Developer Tools');
  const [description, setDescription] = useState('Fast, privacy-first browser utilities. Merge PDFs, resize images, generate SEO tags, and format code with zero file storage.');
  const [keywords, setKeywords] = useState('online tools, pdf merger, image resizer, seo generator');
  const [canonicalUrl, setCanonicalUrl] = useState('https://kitflowz.com');
  const [author, setAuthor] = useState('KitFlowz');
  const [robotsIndex, setRobotsIndex] = useState('index, follow');
  const [ogImage, setOgImage] = useState('https://kitflowz.com');
  const [ogType, setOgType] = useState('website');
  const [twitterCard, setTwitterCard] = useState('summary_large_image');

  // 2. Robots.txt states
  const [userAgent, setUserAgent] = useState('*');
  const [allowPaths, setAllowPaths] = useState('/');
  const [disallowPaths, setDisallowPaths] = useState('/admin/\n/private/\n/api/');
  const [crawlDelay, setCrawlDelay] = useState('');
  const [sitemapUrl, setSitemapUrl] = useState('https://kitflowz.com');

  // 3. XML Sitemap states
  const [urlsInput, setUrlsInput] = useState(
    'https://kitflowz.com'
  );
  const [changeFreq, setChangeFreq] = useState('weekly');
  const [priority, setPriority] = useState('0.8');

  // 4. Schema Markup (JSON-LD) states
  const [schemaType, setSchemaType] = useState('WebSite');
  const [faqQ1, setFaqQ1] = useState('Is KitFlowz free to use?');
  const [faqA1, setFaqA1] = useState('Yes, all browser-based tools on KitFlowz are 100% free with zero file storage.');
  const [price, setPrice] = useState('0');
  const [currency, setCurrency] = useState('INR');

  // 6. SEO Keyword Density states
  const [seoText, setSeoText] = useState('');
  const [ngramSize, setNgramSize] = useState(1);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const downloadFile = (content, filename, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderCodeOutput = (code, filename, mime) => (
    <div className="space-y-2 pt-3 border-t border-slate-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-slate-500">Generated Output</span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => copyCode(code)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
          {filename && (
            <button
              onClick={() => downloadFile(code, filename, mime)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline"
            >
              <Download className="w-3.5 h-3.5" />
              Download {filename}
            </button>
          )}
        </div>
      </div>
      <pre className="p-4 bg-slate-900 text-sky-300 rounded-xl text-xs font-mono whitespace-pre-wrap overflow-x-auto">
        {code}
      </pre>
    </div>
  );

  // =========================================================================
  // 1. META TAG / META DESCRIPTION / TITLE TAG GENERATOR
  // =========================================================================
  if (toolId.includes('meta-tag')) {
    const metaCode = `<meta charset="UTF-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n<title>${title}</title>\n<meta name="description" content="${description}" />\n<meta name="keywords" content="${keywords}" />\n<meta name="author" content="${author}" />\n<meta name="robots" content="${robotsIndex}" />\n<link rel="canonical" href="${canonicalUrl}" />`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Title Tag ({title.length} / 60 chars)
            </label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Canonical URL</label>
            <input type="text" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Meta Description ({description.length} / 160 chars)
          </label>
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Keywords</label>
            <input type="text" value={keywords} onChange={(e) => setKeywords(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Author</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Search Indexing</label>
            <select value={robotsIndex} onChange={(e) => setRobotsIndex(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm">
              <option value="index, follow">Index, Follow</option>
              <option value="noindex, follow">NoIndex, Follow</option>
              <option value="index, nofollow">Index, NoFollow</option>
              <option value="noindex, nofollow">NoIndex, NoFollow</option>
            </select>
          </div>
        </div>

        {/* Google Search Result Preview */}
        <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-1">
          <div className="text-[11px] font-bold uppercase text-slate-400">Google Search Snippet Preview</div>
          <div className="text-xs text-slate-600 truncate">{canonicalUrl}</div>
          <div className="text-base font-medium text-blue-700 truncate">{title || 'Page Title'}</div>
          <div className="text-xs text-slate-600 line-clamp-2">{description || 'Meta description snippet...'}</div>
        </div>

        {renderCodeOutput(metaCode, 'meta-tags.html', 'text/html')}
      </div>
    );
  }

  // =========================================================================
  // 2. ROBOTS.TXT GENERATOR
  // =========================================================================
  if (toolId.includes('robots')) {
    const allows = allowPaths
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((p) => `Allow: ${p}`)
      .join('\n');

    const disallows = disallowPaths
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((p) => `Disallow: ${p}`)
      .join('\n');

    const robotsCode = [
      `User-agent: ${userAgent}`,
      allows,
      disallows,
      crawlDelay ? `Crawl-delay: ${crawlDelay}` : '',
      sitemapUrl ? `\nSitemap: ${sitemapUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Bot / User-Agent</label>
            <select value={userAgent} onChange={(e) => setUserAgent(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="*">All Search Bots (*)</option>
              <option value="Googlebot">Googlebot</option>
              <option value="Bingbot">Bingbot</option>
              <option value="GPTBot">GPTBot</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Crawl Delay (seconds)</label>
            <input type="number" min="0" max="60" value={crawlDelay} onChange={(e) => setCrawlDelay(e.target.value)} placeholder="Optional (e.g. 5)" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Sitemap URL</label>
            <input type="text" value={sitemapUrl} onChange={(e) => setSitemapUrl(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Allowed Paths (one per line)</label>
            <textarea rows={4} value={allowPaths} onChange={(e) => setAllowPaths(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-xs font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Disallowed Paths (one per line)</label>
            <textarea rows={4} value={disallowPaths} onChange={(e) => setDisallowPaths(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-xs font-mono" />
          </div>
        </div>

        {renderCodeOutput(robotsCode, 'robots.txt', 'text/plain')}
      </div>
    );
  }

  // =========================================================================
  // 3. SITEMAP GENERATOR (XML)
  // =========================================================================
  if (toolId.includes('sitemap')) {
    const today = new Date().toISOString().split('T')[0];
    const urlNodes = urlsInput
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean)
      .map(
        (loc) =>
          `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changeFreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
      )
      .join('\n');

    const xmlCode = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://sitemaps.org">\n${urlNodes}\n</urlset>`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Change Frequency</label>
            <select value={changeFreq} onChange={(e) => setChangeFreq(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Default Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="1.0">1.0 (Homepage)</option>
              <option value="0.8">0.8 (Main Pages)</option>
              <option value="0.6">0.6 (Subpages)</option>
              <option value="0.4">0.4 (Archives)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Website URLs (one full URL per line)</label>
          <textarea rows={6} value={urlsInput} onChange={(e) => setUrlsInput(e.target.value)} className="w-full p-3 border border-slate-300 rounded-xl text-xs font-mono" />
        </div>

        {renderCodeOutput(xmlCode, 'sitemap.xml', 'application/xml')}
      </div>
    );
  }

  // =========================================================================
  // 4. SCHEMA MARKUP GENERATOR (JSON-LD)
  // =========================================================================
  if (toolId.includes('schema')) {
    const buildSchemaObj = () => {
      if (schemaType === 'FAQPage') {
        return {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: faqQ1,
              acceptedAnswer: { '@type': 'Answer', text: faqA1 },
            },
          ],
        };
      }
      if (schemaType === 'Article') {
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description,
          author: { '@type': 'Person', name: author },
          datePublished: new Date().toISOString().split('T')[0],
        };
      }
      if (schemaType === 'Product') {
        return {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: title,
          description,
          offers: {
            '@type': 'Offer',
            priceCurrency: currency,
            price,
            availability: 'https://schema.org',
          },
        };
      }
      return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: title,
        description,
        url: canonicalUrl,
      };
    };

    const schemaScript = `<script type="application/ld+json">\n${JSON.stringify(buildSchemaObj(), null, 2)}\n</script>`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Schema Type</label>
            <select value={schemaType} onChange={(e) => setSchemaType(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="WebSite">WebSite</option>
              <option value="Article">Article / Blog Post</option>
              <option value="FAQPage">FAQ Page</option>
              <option value="Product">Product / Offer</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Name / Headline</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        {schemaType === 'FAQPage' ? (
          <div className="space-y-2">
            <input type="text" value={faqQ1} onChange={(e) => setFaqQ1(e.target.value)} placeholder="Question" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            <textarea rows={2} value={faqA1} onChange={(e) => setFaqA1(e.target.value)} placeholder="Answer" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        ) : (
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
        )}

        {schemaType === 'Product' && (
          <div className="grid grid-cols-2 gap-3 max-w-xs">
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" className="p-2 border border-slate-300 rounded-lg text-sm" />
            <input type="text" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Currency (INR/USD)" className="p-2 border border-slate-300 rounded-lg text-sm" />
          </div>
        )}

        {renderCodeOutput(schemaScript)}
      </div>
    );
  }

  // =========================================================================
  // 5. OPEN GRAPH GENERATOR (Social Meta Tags)
  // =========================================================================
  if (toolId.includes('open-graph')) {
    const ogCode = `<meta property="og:type" content="${ogType}" />\n<meta property="og:site_name" content="${author}" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${description}" />\n<meta property="og:url" content="${canonicalUrl}" />\n<meta property="og:image" content="${ogImage}" />\n<meta name="twitter:card" content="${twitterCard}" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${description}" />\n<meta name="twitter:image" content="${ogImage}" />`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">OG Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Page URL</label>
            <input type="text" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">OG Image URL</label>
            <input type="text" value={ogImage} onChange={(e) => setOgImage(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">OG Type</label>
              <select value={ogType} onChange={(e) => setOgType(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
                <option value="website">website</option>
                <option value="article">article</option>
                <option value="product">product</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Twitter Card</label>
              <select value={twitterCard} onChange={(e) => setTwitterCard(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
                <option value="summary_large_image">Large Image</option>
                <option value="summary">Summary</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">OG Description</label>
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>

        {renderCodeOutput(ogCode)}
      </div>
    );
  }

  // =========================================================================
  // 6. KEYWORD DENSITY CHECKER (SEO — 1-Word, 2-Word & 3-Word Phrases)
  // =========================================================================
  const cleanTokens = seoText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const ngrams = {};
  for (let i = 0; i <= cleanTokens.length - ngramSize; i++) {
    const phrase = cleanTokens.slice(i, i + ngramSize).join(' ');
    ngrams[phrase] = (ngrams[phrase] || 0) + 1;
  }

  const rankedPhrases = Object.entries(ngrams)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              onClick={() => setNgramSize(n)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                ngramSize === n ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300'
              }`}
            >
              {n === 1 ? 'Single Keywords' : `${n}-Word Phrases`}
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-slate-500">
          Analyzed Words: <strong>{cleanTokens.length}</strong>
        </span>
      </div>

      <textarea
        rows={7}
        value={seoText}
        onChange={(e) => setSeoText(e.target.value)}
        placeholder="Paste your webpage copy or SEO article here to inspect keyword density..."
        className="w-full p-3.5 border border-slate-300 rounded-xl text-sm"
      />

      {rankedPhrases.length > 0 && (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 uppercase">
              <tr>
                <th className="py-2.5 px-4">Keyword / Phrase</th>
                <th className="py-2.5 px-4">Count</th>
                <th className="py-2.5 px-4">Density %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {rankedPhrases.map(([phrase, count]) => (
                <tr key={phrase}>
                  <td className="py-2 px-4 font-semibold text-slate-800">{phrase}</td>
                  <td className="py-2 px-4 font-mono">{count}</td>
                  <td className="py-2 px-4 font-mono text-indigo-600">
                    {((count / Math.max(1, cleanTokens.length)) * 100).toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
