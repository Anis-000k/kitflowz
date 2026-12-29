import { Link } from 'react-router-dom';
import { Menu, Wrench, ShieldCheck } from 'lucide-react';

export default function Navbar({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
            <Wrench className="w-5 h-5" />
          </div>
          <span>Kit<span className="text-indigo-600">Flowz</span></span>
        </Link>
      </div>
      <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 sm:px-3 py-1.5 rounded-full shrink-0">
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">100% Private • Zero File Storage</span>
        <span className="sm:hidden">Private • Local</span>
      </div>
    </header>
  );
}
