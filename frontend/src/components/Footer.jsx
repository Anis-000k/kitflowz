export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 py-6 px-6 text-center text-sm text-slate-500">
      <p>© {new Date().getFullYear()} KitFlowz. Fast, free, privacy-first online utilities. By Anis.</p>
    </footer>
  );
}
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12 py-6 px-4 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} KitFlowz. Fast, private, browser-based utilities.</p>
        <div className="flex items-center gap-5 font-medium text-slate-600">
          <Link to="/privacy-policy" className="hover:text-indigo-600">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-indigo-600">Terms of Service</Link>
          <Link to="/contact" className="hover:text-indigo-600">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
