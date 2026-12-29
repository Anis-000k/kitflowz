import ProStudiosBatch from '../studios/ProStudiosBatch';

import { useParams, Link } from 'react-router-dom';
import { TOOLS, CATEGORIES } from '../data/toolsData';
import { getToolGuide } from '../data/toolGuides';
import { usePageSeo } from '../hooks/usePageSeo';
import AdBanner from '../components/AdBanner';
import TextToolsBatch from '../tools/TextToolsBatch';
import MathToolsBatch from '../tools/MathToolsBatch';
import CalculatorToolsBatch from '../tools/CalculatorToolsBatch';
import SeoToolsBatch from '../tools/SeoToolsBatch';
import TimeToolsBatch from '../tools/TimeToolsBatch';
import PdfToolsBatch from '../tools/PdfToolsBatch';
import ImageToolsBatch from '../tools/ImageToolsBatch';
import FileToolsBatch from '../tools/FileToolsBatch';
import DesignToolsBatch from '../tools/DesignToolsBatch';
import SecurityToolsBatch from '../tools/SecurityToolsBatch';
import DeveloperToolsBatch from '../tools/DeveloperToolsBatch';
import LanguageToolsBatch from '../tools/LanguageToolsBatch';
import BusinessToolsBatch from '../tools/BusinessToolsBatch';
import SocialToolsBatch from '../tools/SocialToolsBatch';
import StudentToolsBatch from '../tools/StudentToolsBatch';
import MarketingToolsBatch from '../tools/MarketingToolsBatch';

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = TOOLS.find((t) => t.id === toolId);

  const category = tool
    ? CATEGORIES.find((c) => c.slug === tool.category)
    : null;

  usePageSeo({
    title: tool
      ? `${tool.name} — Free Online Tool | KitFlowz`
      : 'Tool Not Found | KitFlowz',
    description: tool
      ? `${tool.description} Free, fast, and 100% private browser-based ${tool.name} with zero file storage.`
      : 'Requested utility could not be found.',
    path: tool ? `/tool/${tool.id}` : '/',
  });

  if (!tool) {
    return (
      <div className="text-center py-12">
        <h1 className="text-xl font-bold text-slate-900 mb-2">Tool Not Found</h1>
        <Link to="/" className="text-indigo-600 text-sm font-medium hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const guide = getToolGuide(tool, category?.name);

  const renderToolWorkspace = () => {
    switch (tool.category) {
      case 'text-tools':
        return <TextToolsBatch toolId={tool.id} />;
      case 'math-tools':
        return <MathToolsBatch toolId={tool.id} />;
      case 'calculator-tools':
        return <CalculatorToolsBatch toolId={tool.id} />;
      case 'seo-tools':
        return <SeoToolsBatch toolId={tool.id} />;
      case 'time-date-tools':
        return <TimeToolsBatch toolId={tool.id} />;
      case 'pdf-tools':
        return <PdfToolsBatch toolId={tool.id} />;
      case 'image-tools':
        return <ImageToolsBatch toolId={tool.id} />;
      case 'file-tools':
        return <FileToolsBatch toolId={tool.id} />;
      case 'design-tools':
        return <DesignToolsBatch toolId={tool.id} />;
      case 'security-tools':
        return <SecurityToolsBatch toolId={tool.id} />;
      case 'developer-tools':
        return <DeveloperToolsBatch toolId={tool.id} />;
      case 'text-language-tools':
        return <LanguageToolsBatch toolId={tool.id} />;
      case 'business-tools':
        return <BusinessToolsBatch toolId={tool.id} />;
      case 'social-media-tools':
        return <SocialToolsBatch toolId={tool.id} />;
      case 'student-tools':
        return <StudentToolsBatch toolId={tool.id} />;
      case 'marketing-tools':
        return <MarketingToolsBatch toolId={tool.id} />;
      default:
        return null;
      case 'pro-studios':
        return <ProStudiosBatch toolId={tool.id} />;
    }
  };

  return (
    <div className="space-y-6">
      {category && (
        <Link
          to={`/category/${category.slug}`}
          className="inline-block text-xs font-medium text-indigo-600 hover:underline"
        >
          ← Back to {category.name}
        </Link>
      )}

      {/* Main Tool Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">{tool.name}</h1>
        <p className="text-sm text-slate-600 mb-6">{tool.description}</p>
        {renderToolWorkspace()}
      </div>

      {/* AdSense Banner (renders once AdSense approves site) */}
      <AdBanner slotId="8041562843" />

      {/* SEO Content: How to Use + Key Features */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">
            How to Use {tool.name}
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
            {guide.howToUse.map((step, index) => (
              <li key={index} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h3 className="text-base font-semibold text-slate-900 mb-2">
            Why Use KitFlowz {tool.name}?
          </h3>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-600">
            {guide.features.map((feat, index) => (
              <li key={index}>{feat}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4 divide-y divide-slate-100">
          {guide.faqs.map((item, index) => (
            <div key={index} className={index > 0 ? 'pt-4' : ''}>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                {item.q}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
