import { useParams, Link } from 'react-router-dom';
import { TOOLS, CATEGORIES } from '../data/toolsData';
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
import {
  AdsterraNativeBanner,
  AdsterraDisplay300x250,
  AdsterraSmartlinkCard,
} from '../components/AdsterraUnits';

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = TOOLS.find((t) => t.id === toolId);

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

  const category = CATEGORIES.find((c) => c.slug === tool.category);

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

      {/* Sponsored Smartlink CTA */}
      <AdsterraSmartlinkCard />

      {/* Native Banner Below Workspace */}
      <AdsterraNativeBanner />

      {/* 300x250 Display Banner */}
      <AdsterraDisplay300x250 />
    </div>
  );
}
