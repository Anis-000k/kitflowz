import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { X, LayoutGrid } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../data/toolsData';

export default function Sidebar({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const linkClass = ({ isActive }) =>
    `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 lg:top-16 left-0 z-40 h-screen lg:h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 lg:hidden">
          <span className="font-bold text-slate-900">Categories</span>
          <button
            onClick={onClose}
            aria-label="Close Menu"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <NavLink to="/" end onClick={onClose} className={linkClass}>
            <span className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" />
              All Categories ({CATEGORIES.length})
            </span>
          </NavLink>
          <div className="pt-3 pb-1 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Tool Categories
          </div>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.slug).length;
            return (
              <NavLink
                key={cat.id}
                to={`/category/${cat.slug}`}
                onClick={onClose}
                className={linkClass}
              >
                <span className="truncate flex items-center gap-1.5">
                  <span className="truncate">{cat.name}</span>
                  {cat.featured && (
                    <span className="text-[10px] font-bold uppercase bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">
                      Pro
                    </span>
                  )}
                </span>
                <span className="text-xs text-slate-400 ml-2">{count}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
