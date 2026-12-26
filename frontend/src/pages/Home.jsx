import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, TOOLS } from '../data/toolsData';
import SearchBar from '../components/SearchBar';
import ToolCard from '../components/ToolCard';
import { usePageSeo } from '../hooks/usePageSeo';
import AdBanner from '../components/AdBanner';
import {
  AdsterraNativeBanner,
  AdsterraDisplay300x250,
} from '../components/AdsterraUnits';

export default function Home() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const matchingTools = q
    ? TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q)
      )
    : TOOLS.slice(0, 9);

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
          16 categories of fast browser-based utilities. No sign-ups, no file storage, instant results.
        </p>
        <SearchBar value={query} onChange={setQuery} />
      </section>

      {/* Search Results or Featured Tools */}
      <section>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          {q ? `Matching Tools (${matchingTools.length})` : 'Popular Tools'}
        </h2>
        {matchingTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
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

      {/* 16 Categories Grid */}
      <section>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          {q ? `Matching Categories (${filteredCategories.length})` : 'Browse All 16 Categories'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.slug).length;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-slate-900">{cat.name}</h3>
                    <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {count} tools
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Adsterra Native & 300x250 Banners Below Categories */}
      <AdsterraNativeBanner />
      <AdsterraDisplay300x250 />
    </div>
  );
}
