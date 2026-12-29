import FxWorkbench from './FxWorkbench';
import PrintStudio from './PrintStudio';
import DielineStudio from './DielineStudio';
import { StudioErrorBoundary } from './utils/security.jsx';

export default function ProStudiosBatch({ toolId }) {
  switch (toolId) {
    case 'freelancer-fx-export-invoice-workbench':
      return (
        <StudioErrorBoundary title="Freelancer FX Workbench Error">
          <FxWorkbench />
        </StudioErrorBoundary>
      );
    case '3d-print-maker-true-cost-quote-studio':
      return (
        <StudioErrorBoundary title="3D-Print Quote Studio Error">
          <PrintStudio />
        </StudioErrorBoundary>
      );
    case 'parametric-packaging-dieline-generator':
      return (
        <StudioErrorBoundary title="Packaging Dieline Generator Error">
          <DielineStudio />
        </StudioErrorBoundary>
      );
    default:
      return null;
  }
}
