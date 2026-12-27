import { Link } from 'react-router-dom';
import { usePageSeo } from '../hooks/usePageSeo';

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Privacy Policy — KitFlowz',
    description: 'Learn how KitFlowz protects your privacy with 100% browser-based file processing and zero permanent file storage.',
    path: '/privacy-policy',
  });

  return (
    <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
      <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="text-xs text-slate-500">Last Updated: December 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">1. Zero-Storage Client-Side Processing</h2>
        <p>
          KitFlowz is designed with privacy first. Almost all PDF, image, developer, text, and calculator utilities execute directly inside your web browser using JavaScript and WebAssembly. Your files and inputs are never uploaded to or stored on our servers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">2. Temporary Server Processing (When Applicable)</h2>
        <p>
          For specific server-assisted operations (such as PDF password encryption), files are processed in isolated temporary memory and deleted automatically immediately after the download response completes.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">3. Cookies & Third-Party Advertising</h2>
        <p>
          We may use third-party advertising partners such as Google AdSense to serve ads when you visit KitFlowz. These partners may use cookies or web beacons to display relevant advertisements based on your visits to this and other websites. You can opt out of personalized advertising through Google Ads Settings.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">4. Contact</h2>
        <p>
          If you have any questions regarding this Privacy Policy, please reach out via our{' '}
          <Link to="/contact" className="text-indigo-600 font-semibold hover:underline">
            Contact Page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

export function TermsPage() {
  usePageSeo({
    title: 'Terms of Service — KitFlowz',
    description: 'Terms and conditions for using KitFlowz free online tools.',
    path: '/terms',
  });

  return (
    <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 text-sm text-slate-700 leading-relaxed">
      <h1 className="text-2xl font-bold text-slate-900">Terms of Service</h1>
      <p className="text-xs text-slate-500">Last Updated: December 2026</p>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">1. Acceptance of Terms</h2>
        <p>
          By accessing and using KitFlowz, you agree to comply with these Terms of Service. All utilities are provided free of charge for personal, educational, and commercial productivity.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">2. User Responsibility</h2>
        <p>
          You retain full ownership and responsibility for any files, text, or data you process using KitFlowz. Do not use any tool to process unlawful or infringing material.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-slate-900">3. Disclaimer of Warranties</h2>
        <p>
          KitFlowz tools are provided "as is" without warranties of any kind. Always keep backups of important documents before modifying or compressing them.
        </p>
      </section>
    </div>
  );
}

export function ContactPage() {
  usePageSeo({
    title: 'Contact & Support — KitFlowz',
    description: 'Contact the KitFlowz team for feedback, bug reports, or new tool requests.',
    path: '/contact',
  });

  return (
    <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700">
      <h1 className="text-2xl font-bold text-slate-900">Contact Us</h1>
      <p>
        Have a suggestion for a new tool, spotted a bug, or want to get in touch? Send us an email anytime:
      </p>
      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl font-mono text-indigo-900 font-semibold">
        support@kitflowz.online
      </div>
      <p className="text-xs text-slate-500">
        We typically respond within 24–48 hours.
      </p>
    </div>
  );
}
