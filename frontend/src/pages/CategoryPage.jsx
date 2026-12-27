import { useParams, Link } from 'react-router-dom';
import { CATEGORIES, TOOLS } from '../data/toolsData';
import ToolCard from '../components/ToolCard';
import { usePageSeo } from '../hooks/usePageSeo';
import AdBanner from '../components/AdBanner';

export default function CategoryPage() {
  const { slug } = useParams();
  const category = CATEGORIES.find((c) => c.slug === slug);

  usePageSeo({
    title: category
      ? `${category.name} — Free Online Tools | KitFlowz`
      : 'Category Not Found | KitFlowz',
    description: category
      ? `${category.description}. Fast, secure, and runs 100% in your browser.`
      : '',
    path: `/category/${slug}`,
  });

  if (!category) {
    return (
      <div className="text-center py-12">
        <h1 className="text-xl font-bold text-slate-900 mb-2">Category Not Found</h1>
        <Link to="/" className="text-indigo-600 text-sm font-medium hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const categoryTools = TOOLS.filter((t) => t.category === category.slug);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">{category.name}</h1>
          <p className="text-sm text-slate-600">{category.description}</p>
        </div>
        <span className="self-start sm:self-center text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full">
          {categoryTools.length} Tools
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {categoryTools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>

      <AdBanner slotId="8041562843" />
    </div>
  );
}
