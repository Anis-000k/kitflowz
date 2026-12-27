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

function buildRouteHtml({ title, description, urlPath, innerHtml }) {
  const fullUrl = `${DOMAIN}${urlPath === '/' ? '' : urlPath}`;
  let html = baseHtml;

  html = html.replace(
  '<div id="root"></div>',
  `<div id="root"></div>\n    <noscript>${innerHtml}</noscript>`
);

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

  const canonicalTag = `  <link rel="canonical" href="${fullUrl}" />`;
  if (/<link\s+rel=["']canonical["']/i.test(html)) {
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
  } else {
    html = html.replace('</head>', `${canonicalTag}\n  </head>`);
  }

  html = html.replace('<div id="root"></div>', `<div id="root">${innerHtml}</div>`);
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
  innerHtml: `<main><h1>KitFlowz — Free Online PDF, Image, Developer &amp; SEO Tools</h1><p>16 categories of fast browser-based utilities with zero file storage.</p><ul>${CATEGORIES.map(
    (c) => `<li><a href="/category/${c.slug}">${escapeHtml(c.name)}</a></li>`
  ).join('')}</ul></main>`,
});

// 2. Category Pages
for (const cat of CATEGORIES) {
  const catTools = TOOLS.filter((t) => t.category === cat.slug);
  writeRoute(`/category/${cat.slug}`, {
    title: `${cat.name} — Free Online Tools | KitFlowz`,
    description: `${cat.description}. Fast, secure, and runs 100% in your browser.`,
    innerHtml: `<main><h1>${escapeHtml(cat.name)}</h1><p>${escapeHtml(cat.description)}</p><ul>${catTools
      .map((t) => `<li><a href="/tool/${t.id}">${escapeHtml(t.name)}</a></li>`)
      .join('')}</ul></main>`,
  });
}

// 3. All Tool Pages (with How to Use + FAQs)
for (const tool of TOOLS) {
  const desc = `${tool.name} online free by KitFlowz. Fast, secure, and 100% browser-based ${tool.categoryName.toLowerCase()} with zero file uploads or storage.`;
  const guide = getToolGuide(tool, tool.categoryName);

  const innerHtml = `<main>
    <h1>${escapeHtml(tool.name)}</h1>
    <p>${escapeHtml(desc)}</p>
    <h2>How to Use ${escapeHtml(tool.name)}</h2>
    <ol>${guide.howToUse.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
    <h2>Frequently Asked Questions</h2>
    ${guide.faqs.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
  </main>`;

  writeRoute(`/tool/${tool.id}`, {
    title: `${tool.name} — Free Online Tool | KitFlowz`,
    description: desc,
    innerHtml,
  });
}

console.log(`Pre-rendered SEO HTML for 1 home + ${CATEGORIES.length} categories + ${TOOLS.length} tools!`);
