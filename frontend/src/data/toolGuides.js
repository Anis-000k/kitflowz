export const CUSTOM_TOOL_GUIDES = {
  // ================= PDF TOOLS =================
  'pdf-merger': {
    howToUse: [
      'Click the upload box or drag and drop two or more PDF files from your device.',
      'Reorder the uploaded PDF files into the exact sequence you want them combined.',
      'Click the Merge PDF button to combine all documents directly in your browser using pdf-lib.',
      'Download your merged PDF file immediately with zero server uploads.',
    ],
    features: [
      '100% browser-based PDF merging powered by pdf-lib—files never leave your device',
      'No page limits, watermarks, or registration required',
      'Preserves original fonts, hyperlinks, and layout formatting',
    ],
    faqs: [
      {
        q: 'Is it safe to merge confidential PDFs using KitFlowz?',
        a: 'Yes. All PDF processing happens locally in your browser memory. Your files are never uploaded to any external server.',
      },
      {
        q: 'Can I merge PDFs on Android or iPhone?',
        a: 'Yes, the PDF Merger works directly in Chrome, Safari, and other mobile browsers without installing any app.',
      },
    ],
  },
  'pdf-splitter': {
    howToUse: [
      'Upload the PDF document you want to split or separate into individual files.',
      'Enter the specific page numbers or page ranges you want to extract.',
      'Click Split PDF to process the pages locally in your browser.',
      'Download the split PDF file directly to your device.',
    ],
    features: [
      'Extract single pages or custom page ranges in seconds',
      'Zero cloud uploads—complete document privacy',
      'Free unlimited splits with no watermarks',
    ],
    faqs: [
      {
        q: 'Does splitting a PDF reduce text or image quality?',
        a: 'No. Pages are extracted directly from the original PDF structure without re-compressing text or images.',
      },
      {
        q: 'Is there a file size limit for splitting PDFs?',
        a: 'There is no artificial server cap; performance depends only on your device memory.',
      },
    ],
  },
  'pdf-compressor-basic': {
    howToUse: [
      'Select or drag your PDF file into the compressor workspace.',
      'Choose your compression settings to optimize file size.',
      'Click Compress PDF to process the document locally in your browser.',
      'Check the reduced file size and download your compressed PDF.',
    ],
    features: [
      'Shrinks PDF file size for email attachments and online portals',
      'Processes files privately on your device with zero cloud storage',
      'Fast, free, and watermark-free output',
    ],
    faqs: [
      {
        q: 'Are my compressed PDFs stored on KitFlowz?',
        a: 'Never. Once you close or refresh the browser tab, all file data is immediately cleared from your device memory.',
      },
      {
        q: 'Does the compressor add watermarks to my document?',
        a: 'No. Every PDF downloaded from KitFlowz is 100% clean and watermark-free.',
      },
    ],
  },
  'pdf-to-jpg': {
    howToUse: [
      'Upload the PDF document you want to convert into JPG images.',
      'Wait a moment while pdf.js renders each PDF page inside your browser.',
      'Preview the converted JPG pages and choose individual pages or all pages.',
      'Download your high-resolution JPG images directly to your device.',
    ],
    features: [
      'Renders crisp page images locally using Mozilla pdf.js',
      'Zero file uploads—ideal for sensitive invoices, IDs, and reports',
      'Works on desktop, tablet, and mobile browsers',
    ],
    faqs: [
      {
        q: 'Can I convert a multi-page PDF into separate JPG images?',
        a: 'Yes. Each page of your PDF is rendered into its own downloadable JPG image.',
      },
      {
        q: 'Are my PDF pages sent to a remote server for rendering?',
        a: 'No. Rendering happens 100% inside your local browser canvas.',
      },
    ],
  },
  'jpg-to-pdf': {
    howToUse: [
      'Upload one or more JPG or PNG images from your device.',
      'Arrange the images in the order you want them to appear as PDF pages.',
      'Click Convert to PDF to package your images into a clean PDF document.',
      'Download your generated PDF file instantly.',
    ],
    features: [
      'Combines multiple photos or scans into a single shareable PDF',
      '100% client-side conversion with complete photo privacy',
      'No watermarks, sign-ups, or daily file caps',
    ],
    faqs: [
      {
        q: 'Can I combine multiple JPG images into one PDF?',
        a: 'Yes. Select multiple images at once and they will be combined into a multi-page PDF document.',
      },
      {
        q: 'Is my photo quality preserved?',
        a: 'Yes, images are embedded directly into the PDF pages without destructive downscaling.',
      },
    ],
  },

  // ================= IMAGE TOOLS =================
  'image-resizer-cropper-compressor': {
    howToUse: [
      'Upload a JPG, PNG, or WebP image into the browser workspace.',
      'Set your custom width/height, crop area, or compression quality slider.',
      'Preview the updated dimensions and file size savings in real time.',
      'Download your optimized image immediately.',
    ],
    features: [
      'All-in-one resizing, cropping, and compression in a single workspace',
      'Improves website speed and Core Web Vitals without quality loss',
      '100% browser-based Canvas processing—personal photos never leave your device',
    ],
    faqs: [
      {
        q: 'How do I resize an image without stretching it?',
        a: 'Enable the aspect ratio lock so adjusting the width automatically calculates the proportional height.',
      },
      {
        q: 'Does KitFlowz store my uploaded photos?',
        a: 'No. All resizing, cropping, and compression runs locally inside your browser Canvas.',
      },
    ],
  },
  'background-remover-white-background-maker': {
    howToUse: [
      'Upload the portrait, product photo, or graphic whose background you want to remove.',
      'Let the in-browser AI model (@imgly) detect the subject and isolate the background automatically.',
      'Choose either a transparent PNG cutout or a solid white background.',
      'Download your clean cutout image directly to your device.',
    ],
    features: [
      'Runs AI background removal locally in your browser via @imgly',
      'Switch between transparent PNG and clean white e-commerce backgrounds',
      'Zero cloud uploads—your photos remain completely private',
    ],
    faqs: [
      {
        q: 'Why does the first image take a few seconds to process?',
        a: 'Because the AI model runs directly in your browser rather than on a server, it downloads the model weights once on the first run and runs even faster afterward.',
      },
      {
        q: 'Is this tool good for e-commerce product photos?',
        a: 'Yes. You can export transparent PNGs or apply a pure white background suitable for Amazon, Flipkart, and Shopify listings.',
      },
    ],
  },

  // ================= TEXT & SEO TOOLS =================
  'word-character-sentence-paragraph-counter': {
    howToUse: [
      'Type or paste your article, essay, or social media post into the text box.',
      'Inspect live counts for words, characters (with and without spaces), sentences, and paragraphs.',
      'Check estimated reading time to pace your content.',
      'Edit your draft directly in the workspace until you hit your exact target count.',
    ],
    features: [
      'Real-time word, character, sentence, and paragraph analytics',
      'Helpful for essays, meta descriptions, tweets, and blog posts',
      'Zero text storage—your writing stays private in your browser',
    ],
    faqs: [
      {
        q: 'Is there a word or character limit?',
        a: 'No. You can paste full articles, scripts, or academic essays without any size restriction.',
      },
      {
        q: 'Does KitFlowz save the text I paste?',
        a: 'No. Everything is counted locally in JavaScript and cleared when you leave or refresh the page.',
      },
    ],
  },
  'meta-tag-meta-description-title-tag-generator': {
    howToUse: [
      'Enter your page title, meta description, target keywords, and canonical URL.',
      'Monitor the character counters to keep titles under 60 characters and descriptions under 160 characters.',
      'Review the generated HTML tags in the output box.',
      'Copy the clean meta tags and paste them into your webpage <head> section.',
    ],
    features: [
      'Generates clean SEO title, description, robots, and viewport tags',
      'Built-in character guidance to prevent Google snippet truncation',
      'Instant one-click HTML copy',
    ],
    faqs: [
      {
        q: 'What is the recommended length for an SEO title and description?',
        a: 'Keep page titles between 50 and 60 characters and meta descriptions between 140 and 160 characters for optimal display in Google Search.',
      },
      {
        q: 'Is this tool free for commercial websites?',
        a: 'Yes, you can generate unlimited meta tags for personal blogs, client sites, and commercial web apps.',
      },
    ],
  },

  // ================= DEVELOPER & CALCULATOR TOOLS =================
  'json-html-css-js-sql-formatter-minifier': {
    howToUse: [
      'Select your code language (JSON, HTML, CSS, JS, or SQL) and paste your raw snippet.',
      'Click Format / Beautify to indent your code cleanly, or Minify to strip extra whitespace.',
      'Inspect any syntax warnings if your JSON or markup contains errors.',
      'Copy the formatted or minified output with one click.',
    ],
    features: [
      'Supports JSON, HTML, CSS, JavaScript, and SQL in one tool',
      'Instant syntax validation and clean indentation',
      '100% browser-based—safe for proprietary code and API payloads',
    ],
    faqs: [
      {
        q: 'Is it safe to paste private API responses or SQL queries here?',
        a: 'Yes. All formatting and minification runs locally in your browser and is never sent over the internet.',
      },
      {
        q: 'When should I minify vs. beautify code?',
        a: 'Beautify code while debugging and reading; minify CSS, JS, or JSON in production to reduce payload size.',
      },
    ],
  },
  'emi-loan-interest-compound-interest-calculator': {
    howToUse: [
      'Select the calculation mode (EMI, Simple Interest, or Compound Interest).',
      'Enter your principal loan or investment amount, annual interest rate, and tenure.',
      'View the monthly EMI, total interest payable, and total maturity/repayment amount immediately.',
      'Adjust the tenure or interest rate to compare different repayment scenarios.',
    ],
    features: [
      'Instant monthly EMI and interest breakdown with zero page reloads',
      'Supports home loans, car loans, personal loans, and compound savings',
      '100% private—your financial numbers are never stored or tracked',
    ],
    faqs: [
      {
        q: 'How is monthly loan EMI calculated?',
        a: 'EMI is calculated using the standard reducing-balance formula: [P × r × (1 + r)^n] / [(1 + r)^n – 1], where P is principal, r is monthly interest rate, and n is number of months.',
      },
      {
        q: 'Does this calculator store my financial details?',
        a: 'No. All calculations happen locally in your browser without saving or transmitting any figures.',
      },
    ],
  },
    // ================= PRO WORKBENCHES & STUDIOS =================
  'freelancer-fx-export-invoice-workbench': {
    howToUse: [
      'Select your client’s billing currency (USD, EUR, GBP, AUD, CAD, or SGD) and enter your invoice amount to fetch the live mid-market INR exchange rate.',
      'Compare net INR payouts across Skydo, Wise Business, Indian Bank SWIFT Wire, Payoneer, and PayPal, and expand any row to inspect FX spread, platform fees, and 18% Indian GST.',
      'Click "Use in Export Invoice" to transfer the currency, amount, and exchange rate directly into the Export / GST LUT Invoice Builder tab.',
      'Enter your GSTIN and LUT ARN (for 0% IGST zero-rated export under Section 16 of the IGST Act), add line items with SAC codes, and download your PDF invoice.',
    ],
    features: [
      'Live ECB/Frankfurter mid-market exchange rate lookup with manual override and session caching',
      'Side-by-side Indian freelancer payout comparison accounting for FX markups, flat fees, 18% GST on fees, and FIRA/e-FIRC compliance',
      'Export Invoice PDF generator supporting 0% IGST under Letter of Undertaking (LUT) and 18% IGST with INR bookkeeping equivalents',
    ],
    faqs: [
      {
        q: 'Which platform gives the highest INR payout for Indian freelancers receiving USD or EUR?',
        a: 'Flat-fee platforms with zero FX markup (such as Skydo or Wise Business) typically yield higher net INR payouts than PayPal or Payoneer, which charge a 2% to 3.5% currency conversion spread.',
      },
      {
        q: 'Do Indian freelancers need to charge GST on export invoices to foreign clients?',
        a: 'Exports of services to clients outside India qualify as zero-rated supplies under GST if you hold a valid Letter of Undertaking (LUT), allowing you to issue a 0% IGST export invoice.',
      },
      {
        q: 'Is my GSTIN, LUT number, or client invoice data uploaded to KitFlowz servers?',
        a: 'No. All FX calculations and PDF invoice generation run 100% inside your browser with zero server uploads.',
      },
    ],
  },
  '3d-print-maker-true-cost-quote-studio': {
    howToUse: [
      'Upload an ASCII or binary .STL mesh (up to 100 MB) to inspect the interactive 3D preview, bounding dimensions (mm), and closed-mesh volume, or upload a .GCODE file from Bambu Studio, PrusaSlicer, OrcaSlicer, or Cura.',
      'Select your filament or resin preset (PLA, PETG, ABS, TPU, or UV Resin) and adjust infill density or override part weight and print hours.',
      'Enter electricity rate (₹/kWh), printer wattage, machine wear, post-processing labor, failure risk buffer, packaging, shipping, and profit margin.',
      'Switch between INR, USD, or EUR for international quotes and click "Download Quote PDF" to export a client-ready quotation.',
    ],
    features: [
      'Background Web Worker parsing for large .STL and .GCODE files up to 100 MB without freezing your browser',
      'Interactive Three.js 3D viewport with orbit controls and automatic bounding-box and volume calculation',
      'Complete true-cost reconciliation covering filament waste, electricity kWh, machine depreciation, labor, failure risk buffer, packaging, gateway fees, and GST',
    ],
    faqs: [
      {
        q: 'How is filament weight estimated from an .STL file?',
        a: 'The studio calculates exact closed-mesh volume in cubic centimeters (cm³), applies a shell and infill density ratio, and multiplies by material density (such as 1.24 g/cm³ for PLA).',
      },
      {
        q: 'Which slicers are supported for .GCODE time and weight parsing?',
        a: 'The parser reads standard slicer metadata headers generated by Bambu Studio, OrcaSlicer, PrusaSlicer, and UltiMaker Cura.',
      },
      {
        q: 'Are my uploaded .STL or .GCODE files stored on any server?',
        a: 'No. File parsing and 3D rendering happen locally inside a browser Web Worker with zero server uploads.',
      },
    ],
  },
  'parametric-packaging-dieline-generator': {
    howToUse: [
      'Choose your folding carton style (Reverse Tuck-End or Straight Tuck-End) and select paperboard thickness (300 GSM, 350 GSM, F-Flute, or E-Flute) for caliper fold compensation.',
      'Enter internal box dimensions (Length, Width, Height in mm) along with Glue Flap, Tuck Flap, and Bleed margins.',
      'Inspect the color-coded Cut (red), Crease (green dashed), and Bleed (cyan) layers, then export as a print-ready Vector PDF, CAD/Laser DXF, or Illustrator SVG.',
      'Generate matching retail barcodes (EAN-13, UPC-A, or Code128) and QR codes in vector SVG or high-DPI PNG format.',
    ],
    features: [
      'Millimeter-accurate parametric Reverse Tuck-End (RTE) and Straight Tuck-End (STE) carton geometry with board caliper allowance',
      'Separate CUT, CREASE, and BLEED layers in exported PDF, DXF, and SVG files for die-makers and laser cutters',
      'Built-in EAN-13, UPC-A, and Code128 barcode generator plus QR code generator with error-correction levels (L/M/Q/H)',
    ],
    faqs: [
      {
        q: 'What is the difference between Reverse Tuck-End (RTE) and Straight Tuck-End (STE) boxes?',
        a: 'In a Reverse Tuck-End box, the top tuck flap folds from the front panel while the bottom tuck folds from the back panel. In a Straight Tuck-End box, both tuck flaps fold from the same panel.',
      },
      {
        q: 'Why does paperboard thickness (caliper) matter in packaging dielines?',
        a: 'Thicker boards like 350 GSM SBS or E-flute corrugated require fold allowance so panels bend cleanly without buckling.',
      },
      {
        q: 'Can I open the exported DXF and PDF files in Adobe Illustrator or AutoCAD?',
        a: 'Yes. The exported DXF includes separate CUT, CREASE, and BLEED layers in millimeters for AutoCAD and laser cutters.',
      },
    ],
  },
  'timestamp-converter-unix-timestamp-generator': {
    howToUse: [
      'Enter a Unix epoch timestamp (in seconds or milliseconds) to convert it immediately into UTC and your local timezone date and time.',
      'Or pick a human-readable date and time to generate the corresponding Unix timestamp and ISO-8601 string.',
      'Copy the converted Unix seconds, milliseconds, or formatted date string with a single click for APIs, databases, and logs.',
    ],
    features: [
      'Supports both 10-digit Unix seconds and 13-digit JavaScript milliseconds automatically',
      'Displays live ticking Unix epoch clock, UTC time, local timezone output, and ISO-8601 format',
      '100% browser-based developer utility with zero server requests',
    ],
    faqs: [
      {
        q: 'What is the difference between 10-digit and 13-digit Unix timestamps?',
        a: 'A 10-digit Unix timestamp counts seconds since January 1, 1970 (UTC), while a 13-digit timestamp (used by JavaScript Date.now()) counts milliseconds.',
      },
      {
        q: 'Does this timestamp converter handle time zones automatically?',
        a: 'Yes. It shows both standard UTC time and your browser’s local timezone offset side by side.',
      },
    ],
  },
};

// Tailored templates for all 16 categories
const CATEGORY_TEMPLATES = {
  'pdf-tools': {
    step2: 'Upload one or more PDF files from your device into the browser workspace.',
    step3: 'Configure your page selection, order, or security options and run the PDF processor.',
    extraFaqQ: 'Are my PDF files uploaded to a server?',
    extraFaqA: 'No. All PDF operations run locally in your browser using pdf-lib and pdf.js, keeping your documents 100% private.',
  },
  'image-tools': {
    step2: 'Upload your JPG, PNG, WebP, or SVG image into the workspace.',
    step3: 'Adjust dimensions, format, background, or quality settings and preview the output.',
    extraFaqQ: 'Does this image tool add watermarks?',
    extraFaqA: 'Never. KitFlowz produces clean, watermark-free images directly in your browser.',
  },
  'text-tools': {
    step2: 'Type or paste your text content into the input box.',
    step3: 'Select your formatting, cleaning, or analysis option to see instant results.',
    extraFaqQ: 'Is the text I paste saved anywhere?',
    extraFaqA: 'No. All text processing runs locally in JavaScript and disappears as soon as you close or refresh the tab.',
  },
  'seo-tools': {
    step2: 'Enter your page title, URL, keywords, or website parameters into the fields.',
    step3: 'Generate or analyze your SEO tags and review the recommendations.',
    extraFaqQ: 'How does this tool help with search engine optimization?',
    extraFaqA: 'It creates valid, search-engine-friendly tags and files that help crawlers index your site accurately.',
  },
  'developer-tools': {
    step2: 'Paste your code, JSON, token, regex, or string into the input editor.',
    step3: 'Run the formatter, converter, encoder, or validator to process your input immediately.',
    extraFaqQ: 'Is my source code or token logged on a server?',
    extraFaqA: 'No. Every developer utility runs 100% client-side in your browser with zero network requests.',
  },
  'calculator-tools': {
    step2: 'Enter your numbers, rates, dates, or measurements into the labeled input fields.',
    step3: 'View the instant calculation breakdown and adjust inputs to compare results.',
    extraFaqQ: 'Are my numbers stored or shared?',
    extraFaqA: 'No. All calculations execute locally in your browser and are never saved.',
  },
  'business-tools': {
    step2: 'Fill in your business details, line items, costs, or pricing figures.',
    step3: 'Generate your formatted document or financial calculation and export/print it.',
    extraFaqQ: 'Can I use these business documents for commercial work?',
    extraFaqA: 'Yes. All invoices, quotations, barcodes, and calculations are free for commercial and freelance use.',
  },
  'security-tools': {
    step2: 'Configure your desired length, character set, algorithm, or input text/file.',
    step3: 'Generate your cryptographic hash, password, or encrypted output locally.',
    extraFaqQ: 'Is it safe to generate passwords or hashes here?',
    extraFaqA: 'Yes. KitFlowz uses your browser’s built-in Web Crypto API locally—nothing is ever transmitted over the network.',
  },
  'student-tools': {
    step2: 'Enter your grades, credits, study intervals, or equation values into the workspace.',
    step3: 'Run the tool to calculate your score, timer, citation, or step-by-step result.',
    extraFaqQ: 'Is this tool free for students and teachers?',
    extraFaqA: 'Yes, all student calculators, timers, and study utilities are 100% free with no sign-up required.',
  },
  'design-tools': {
    step2: 'Pick your colors, upload an image, or adjust the visual sliders in the editor.',
    step3: 'Preview the live visual output and copy the generated CSS, HEX/RGB, or SVG code.',
    extraFaqQ: 'Can I use the generated CSS and graphics in commercial projects?',
    extraFaqA: 'Yes. Everything you design or generate is royalty-free and ready for personal or client websites.',
  },
  'social-media-tools': {
    step2: 'Enter your topic, niche, keywords, or profile details into the generator.',
    step3: 'Customize the generated captions, tags, titles, or graphics to match your brand voice.',
    extraFaqQ: 'Which platforms are supported?',
    extraFaqA: 'Our tools support formatting and sizing tailored for Instagram, YouTube, TikTok, X (Twitter), LinkedIn, and Facebook.',
  },
  'file-tools': {
    step2: 'Select or drag and drop your ZIP, CSV, JSON, Excel, or text files into the workspace.',
    step3: 'Choose your target format or archive action and run the browser-based processor.',
    extraFaqQ: 'Are my files uploaded to convert or extract them?',
    extraFaqA: 'No. Libraries like JSZip, PapaParse, and SheetJS process your files entirely inside your browser.',
  },
  'time-date-tools': {
    step2: 'Select your dates, time zones, or timer duration using the controls above.',
    step3: 'View the exact time difference, converted timestamp, or live countdown immediately.',
    extraFaqQ: 'Does the converter account for leap years and time zones?',
    extraFaqA: 'Yes, calculations use standard date-fns logic and your browser’s Intl timezone database.',
  },
  'math-tools': {
    step2: 'Enter your numbers, equations, matrices, or dataset values into the input fields.',
    step3: 'Click calculate to compute exact results and inspect the breakdown.',
    extraFaqQ: 'Can I enter decimals and negative numbers?',
    extraFaqA: 'Yes, the math engine supports integers, decimals, and negative values where mathematically valid.',
  },
  'text-language-tools': {
    step2: 'Type or paste the text, numerals, or binary string you want to analyze or convert.',
    step3: 'View the detected language, spelling suggestions, or converted output right away.',
    extraFaqQ: 'Does this tool work offline once loaded?',
    extraFaqA: 'Yes. Language detection and text conversions run locally in JavaScript inside your browser.',
  },
  'marketing-tools': {
    step2: 'Enter your campaign URL, product details, ad spend, or audience information.',
    step3: 'Generate tracked UTM links, ad copy variations, or ROI/ROAS metrics instantly.',
    extraFaqQ: 'Is my campaign or ad spend data tracked?',
    extraFaqA: 'No. Your marketing inputs stay strictly on your own device and are never logged.',
  },
    'pro-studios': {
    step2: 'Configure your parameters or upload your local file directly inside the browser studio.',
    step3: 'Review the real-time visual preview and itemized calculation breakdown.',
    extraFaqQ: 'Are my files or business figures uploaded to KitFlowz servers?',
    extraFaqA: 'No. Every workbench and studio runs 100% client-side in your browser with zero file storage.',
  },
};

export function getToolGuide(tool, categoryName) {
  if (CUSTOM_TOOL_GUIDES[tool.id]) {
    return CUSTOM_TOOL_GUIDES[tool.id];
  }

  const catTemplate = CATEGORY_TEMPLATES[tool.category];

  return {
    howToUse: [
      `Open the ${tool.name} workspace above on any desktop or mobile browser.`,
      catTemplate
        ? catTemplate.step2
        : `Enter your text, numbers, or file into the ${tool.name} input area.`,
      catTemplate
        ? catTemplate.step3
        : `Adjust any available options and run ${tool.name} to generate instant output.`,
      'Copy the result to your clipboard or download the output file directly to your device.',
    ],
    features: [
      `100% browser-based ${tool.name} with zero server uploads or file storage`,
      `Completely free access across all ${categoryName || 'KitFlowz'} utilities with no registration`,
      'Fast, mobile-friendly interface built for phones, tablets, and desktops',
    ],
    faqs: [
      {
        q: catTemplate
          ? catTemplate.extraFaqQ
          : `Does ${tool.name} store or upload my data?`,
        a: catTemplate
          ? catTemplate.extraFaqA
          : `No. ${tool.name} runs 100% locally in your web browser. Your inputs never leave your device.`,
      },
      {
        q: `Is ${tool.name} free for unlimited use?`,
        a: `Yes. You can use ${tool.name} as often as you need with zero daily caps, paywalls, or watermarks.`,
      },
      {
        q: `Can I use ${tool.name} on my smartphone?`,
        a: `Yes. Every tool in our ${categoryName || 'online'} collection works smoothly on Android, iOS, Windows, and macOS browsers.`,
      },
    ],
  };
}
