import fs from 'fs';
import { CATEGORIES, TOOLS } from './src/data/toolsData.js';

const DOMAIN = 'https://kitflowz.online';
const today = new Date().toISOString().split('T')[0];

const urls = [
  { loc: `${DOMAIN}/`, priority: '1.0', freq: 'daily' },
  { loc: `${DOMAIN}/privacy-policy`, priority: '0.4', freq: 'monthly' },
  { loc: `${DOMAIN}/terms`, priority: '0.4', freq: 'monthly' },
  { loc: `${DOMAIN}/contact`, priority: '0.4', freq: 'monthly' },
  ...CATEGORIES.map((c) => ({
    loc: `${DOMAIN}/category/${c.slug}`,
    priority: '0.8',
    freq: 'weekly',
  })),
  ...TOOLS.map((t) => ({
    loc: `${DOMAIN}/tool/${t.id}`,
    priority: '0.7',
    freq: 'weekly',
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.freq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

fs.writeFileSync('./public/sitemap.xml', xml, 'utf-8');
console.log(`Generated sitemap.xml with ${urls.length} URLs!`);
