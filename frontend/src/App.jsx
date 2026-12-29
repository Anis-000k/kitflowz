import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import ToolPage from './pages/ToolPage';
import { PrivacyPolicyPage, TermsPage, ContactPage } from './pages/LegalPages';

function ScrollAndDrawerHandler({ closeSidebar }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    closeSidebar();
  }, [pathname]);
  return null;
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <BrowserRouter>
      <ScrollAndDrawerHandler closeSidebar={() => setSidebarOpen(false)} />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar onToggleSidebar={() => setSidebarOpen((o) => !o)} />
        {/* Changed from max-w-7xl to w-full so sidebar hugs the left edge and content fills wide screens */}
        <div className="flex-1 w-full flex">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
            <div className="max-w-[1520px] mx-auto">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/category/:slug" element={<CategoryPage />} />
                <Route path="/tool/:toolId" element={<ToolPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Routes>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
