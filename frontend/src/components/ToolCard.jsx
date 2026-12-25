import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ToolCard({ tool }) {
  return (
    <Link
      to={`/tool/${tool.id}`}
      className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between"
    >
      <div>
        <span className="inline-block text-[11px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md mb-2">
          {tool.categoryName}
        </span>
        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors mb-1.5">
          {tool.name}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">{tool.description}</p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs font-semibold text-indigo-600">
        <span>Open Tool</span>
        <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}
