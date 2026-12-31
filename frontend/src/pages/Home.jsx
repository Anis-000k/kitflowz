import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, TOOLS } from '../data/toolsData';
import SearchBar from '../components/SearchBar';
import ToolCard from '../components/ToolCard';
import { usePageSeo } from '../hooks/usePageSeo';
import AdBanner from '../components/AdBanner';

const FEATURED_TOOL_IDS = [
  'freelancer-fx-export-invoice-workbench',
  '3d-print-maker-true-cost-quote-studio',
  'parametric-packaging-dieline-generator',
  'pdf-merger',
  'pdf-splitter',
  'pdf-compressor-basic',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'pdf-editor',
  'pdf-rotator',
  'pdf-unlocker',
  'pdf-protector',
  'background-remover-white-background-maker',
  'image-resizer-cropper-compressor',
  'image-format-converter',
  'image-to-base64-base64-to-image',
  'color-picker-color-palette-generator-gradient-generator',
  'css-gradient-shadow-border-radius-box-shadow-generator',
  'logo-maker-favicon-generator',
  'svg-generator-svg-optimizer',
];

export default function Home() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const featuredTools = FEATURED_TOOL_IDS
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter(Boolean);

  const matchingTools = q
    ? TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q)
      )
    : featuredTools;

  const filteredCategories = CATEGORIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
  );

  usePageSeo({
    title: 'KitFlowz — Free Online PDF, Image, Developer & SEO Tools',
    description:
      'Fast, 100% private browser-based utilities for PDFs, images, text, calculators, SEO, and developers with zero file storage.',
    path: '/',
  });

  return (
    <div className="space-y-8">
      {/* Hero + Search */}
      <section className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 sm:p-10 text-white">
        <h1 className="text-2xl sm:text-4xl font-bold mb-3">
          {TOOLS.length}+ Free Online Tools in One Workspace
        </h1>
        <p className="text-indigo-100 text-sm sm:text-base max-w-2xl mb-6">
          {CATEGORIES.length} categories of fast browser-based utilities. No sign-ups, no file storage, instant results.
        </p>
        <SearchBar value={query} onChange={setQuery} />
      </section>

      {/* Search Results or Featured Tools */}
      <section>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          {q ? `Matching Tools (${matchingTools.length})` : 'Featured & Popular Tools'}
        </h2>
        {matchingTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {matchingTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No tools matched "{query}".</p>
        )}
      </section>

      {/* Existing Google AdSense Banner */}
      <AdBanner slotId="8041562843" />

      {/* All Categories Grid */}
      <section>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          {q
            ? `Matching Categories (${filteredCategories.length})`
            : `Browse All ${CATEGORIES.length} Categories`}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCategories.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.slug).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="font-semibold text-slate-900">{cat.name}</h3>
                    <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full shrink-0">
                      {count} tools
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
