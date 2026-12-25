import PdfOrganizeTools from './pdf/PdfOrganizeTools';
import PdfConvertCompressProtect from './pdf/PdfConvertCompressProtect';
import PdfEditorAndSigner from './pdf/PdfEditorAndSigner';

export default function PdfToolsBatch({ toolId }) {
  // #6 PDF Editor & #13 PDF Signer
  if (toolId === 'pdf-editor' || toolId === 'pdf-signer') {
    return <PdfEditorAndSigner toolId={toolId} />;
  }

  // #3 Compressor, #4 PDF to JPG, #8 Unlocker, #9 Protector, #12 Watermark
  if (
    toolId.includes('compressor') ||
    toolId === 'pdf-to-jpg' ||
    toolId === 'pdf-unlocker' ||
    toolId === 'pdf-protector' ||
    toolId === 'pdf-watermark'
  ) {
    return <PdfConvertCompressProtect toolId={toolId} />;
  }

  // #1 Merger, #2 Splitter, #5 JPG to PDF, #7 Rotator, #10 Page Remover, #11 Page Extractor
  return <PdfOrganizeTools toolId={toolId} />;
}
