import fs from 'fs';
import path from 'path';
import { CATEGORIES, TOOLS } from './src/data/toolsData.js';
import { getToolGuide } from './src/data/toolGuides.js';

const DOMAIN = 'https://kitflowz.online';
const distDir = path.resolve('./dist');
const baseHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(baseHtmlPath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, 'utf-8');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteHtml({ title, description, urlPath, jsonLd }) {
  const fullUrl = `${DOMAIN}${urlPath === '/' ? '' : urlPath}`;
  let html = baseHtml;

  // 1. Update <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  // 2. Update <meta name="description">
  if (/<meta\s+name=["']description["']/i.test(html)) {
    html = html.replace(
      /<meta\s+name=["']description["'][^>]*>/i,
      `<meta name="description" content="${escapeHtml(description)}" />`
    );
  } else {
    html = html.replace(
      '</head>',
      `  <meta name="description" content="${escapeHtml(description)}" />\n  </head>`
    );
  }

  // 3. Inject <link rel="canonical">
  const canonicalTag = `  <link rel="canonical" href="${fullUrl}" />`;
  if (/<link\s+rel=["']canonical["']/i.test(html)) {
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    html = html.replace('</head>', `${canonicalTag}\n  </head>`);
  }

  // 4. Inject JSON-LD Structured Data in <head> (Zero visual flash on refresh, 100% readable by Google)
  if (jsonLd) {
    const ldScript = `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
    html = html.replace('</head>', `${ldScript}\n  </head>`);
  }

  return html;
}

function writeRoute(urlPath, meta) {
  const cleanDir = urlPath.replace(/^\/+/, '');
  const targetDir = cleanDir ? path.join(distDir, cleanDir) : distDir;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), buildRouteHtml({ urlPath, ...meta }), 'utf-8');
}

// 1. Homepage
writeRoute('/', {
  title: 'KitFlowz — Free Online PDF, Image, Developer & SEO Tools',
  description:
    'Fast, 100% private browser-based utilities for PDFs, images, text, calculators, SEO, and developers with zero file storage.',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'KitFlowz',
    url: DOMAIN,
    description:
      'Fast, 100% private browser-based utilities for PDFs, images, text, calculators, SEO, and developers.',
  },
});

// 2. Category Pages
for (const cat of CATEGORIES) {
  writeRoute(`/category/${cat.slug}`, {
    title: `${cat.name} — Free Online Tools | KitFlowz`,
    description: `${cat.description}. Fast, secure, and runs 100% in your browser.`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${cat.name} — Free Online Tools`,
      description: cat.description,
      url: `${DOMAIN}/category/${cat.slug}`,
    },
  });
}

// 3. All Tool Pages (with FAQPage Schema for Google Rich Results)
for (const tool of TOOLS) {
  const desc = `${tool.name} online free by KitFlowz. Fast, secure, and 100% browser-based ${tool.categoryName.toLowerCase()} with zero file uploads or storage.`;
  const guide = getToolGuide(tool, tool.categoryName);

  writeRoute(`/tool/${tool.id}`, {
    title: `${tool.name} — Free Online Tool | KitFlowz`,
    description: desc,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: tool.name,
          url: `${DOMAIN}/tool/${tool.id}`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description: desc,
        },
        {
          '@type': 'FAQPage',
          mainEntity: guide.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    },
  });
}

console.log(`Pre-rendered clean SEO + JSON-LD for 1 home + ${CATEGORIES.length} categories + ${TOOLS.length} tools!`);
