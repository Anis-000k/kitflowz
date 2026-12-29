export const CATEGORIES = [
  { id: 'studios', name: 'Pro Workbenches & Studios', slug: 'pro-studios', featured: true, tech: 'Three.js / jsPDF / CAD', description: 'Freelancer FX & GST invoice workbench, 3D-print cost studio & packaging dieline generator' }, 
  { id: 'pdf', name: 'PDF Tools', slug: 'pdf-tools', tech: 'pdf-lib & pdf.js', description: 'Merge, split, compress, sign, watermark & convert PDFs' },
  { id: 'image', name: 'Image Tools', slug: 'image-tools', tech: 'Canvas & @imgly', description: 'Compress, resize, crop, convert, remove backgrounds & edit images' },
  { id: 'text', name: 'Text Tools', slug: 'text-tools', tech: 'Pure JavaScript', description: 'Word counter, case converter, diff checker, encryptor & text utilities' },
  { id: 'seo', name: 'SEO Tools', slug: 'seo-tools', tech: 'Generators & Calculators', description: 'Meta tags, robots.txt, XML sitemap, schema & Open Graph generators' },
  { id: 'dev', name: 'Developer Tools', slug: 'developer-tools', tech: 'Pure JavaScript', description: 'Formatters, JSON/XML/Markdown converters, JWT, regex, QR & hashes' },
  { id: 'calculator', name: 'Calculator Tools', slug: 'calculator-tools', tech: 'Pure JS / math.js', description: 'Age, scientific, BMI, EMI, GST/VAT, discount & unit converters' },
  { id: 'business', name: 'Business Tools', slug: 'business-tools', tech: 'Pure JS / Canvas', description: 'Invoices, quotations, profit/margin calculators, payslips & barcodes' },
  { id: 'security', name: 'Security Tools', slug: 'security-tools', tech: 'Web Crypto / crypto-js', description: 'Password generator, strength checker, hashes, tokens & file checksums' },
  { id: 'student', name: 'Student Tools', slug: 'student-tools', tech: 'Pure JavaScript', description: 'GPA/CGPA, Pomodoro timer, citations, flashcards, equations & periodic table' },
  { id: 'design', name: 'Design Tools', slug: 'design-tools', tech: 'CSS / Canvas / Fonts', description: 'Color pickers, CSS gradients/shadows, font pairing, contrast & SVG tools' },
  { id: 'social', name: 'Social Media Tools', slug: 'social-media-tools', tech: 'Templates & Canvas', description: 'Captions, hashtags, YouTube titles/thumbnails, banners & bio generators' },
  { id: 'file', name: 'File Tools', slug: 'file-tools', tech: 'JSZip / PapaParse / SheetJS', description: 'ZIP compressor/extractor, file merger/splitter & CSV/JSON/Excel converters' },
  { id: 'time', name: 'Time & Date Tools', slug: 'time-date-tools', tech: 'date-fns', description: 'World clock, timezone converter, business days, timers & Unix timestamps' },
  { id: 'math', name: 'Math Tools', slug: 'math-tools', tech: 'Pure JS / math.js', description: 'Primes, factorial, GCD/LCM, quadratic, matrix, statistics & number to words' },
  { id: 'language', name: 'Text & Language Tools', slug: 'text-language-tools', tech: 'Pure JS / franc.js', description: 'Spell checker, language detector, phonetic, Roman numerals & binary' },
  { id: 'marketing', name: 'Marketing Tools', slug: 'marketing-tools', tech: 'Templates & Calculators', description: 'Email subjects/signatures, UTM builder, ad copy, CTAs & ROAS calculator' },
];

const RAW_TOOLS_BY_CATEGORY = {
  'pdf-tools': [
    'PDF Merger', 'PDF Splitter', 'PDF Compressor (Basic)', 'PDF to JPG', 'JPG to PDF',
    'PDF Editor', 'PDF Rotator', 'PDF Unlocker', 'PDF Protector', 'PDF Page Remover',
    'PDF Page Extractor', 'PDF Watermark', 'PDF Signer'
  ],
  'image-tools': [
    'Image Resizer, Cropper & Compressor',
    'Image Format Converter',
    'Background Remover & White Background Maker',
    'Image to Base64 & Base64 to Image',
  ],
  'text-tools': [
    'Word / Character / Sentence / Paragraph Counter', 'Case Converter / Text Reverser / Text Sorter',
    'Duplicate Line Remover / Extra Space Remover', 'Text to Slug / Slug to Text',
    'Find and Replace / Text Diff Checker', 'Lorem Ipsum / Random Text / Text Repeater',
    'Text Encryptor / Decryptor', 'Reading Time Calculator / Keyword Density Checker'
  ],
  'seo-tools': [
    'Meta Tag / Meta Description / Title Tag Generator', 'Robots.txt Generator',
    'Sitemap Generator (XML)', 'Schema Markup Generator', 'Open Graph Generator',
    'Keyword Density Checker (SEO)'
  ],
  'developer-tools': [
    'JSON / HTML / CSS / JS / SQL Formatter & Minifier', 'JSON to XML / XML to JSON',
    'Markdown Editor / Markdown to HTML / HTML to Markdown', 'Base64 / URL Encoder & Decoder',
    'JWT Decoder', 'UUID Generator', 'Regex Tester', 'Hash Generator',
    'Timestamp Converter / Unix Timestamp Generator', 'QR Code Generator / QR Code Scanner',
    'Color Code Converter / Code Diff Checker'
  ],
  'calculator-tools': [
    'Age / Date / Time / Percentage / Fraction / Ratio / Average Calculator',
    'Scientific Calculator', 'BMI / BMR / Calorie Calculator',
    'EMI / Loan / Interest / Compound Interest Calculator',
    'GST / VAT / Tax / Discount / Profit Margin / Salary Calculator',
    'Unit / Length / Weight Converter'
  ],
  'business-tools': [
    'Invoice / Receipt / Quotation / Purchase Order Generator', 'Business Name Generator',
    'Profit / Loss / Break-Even / Markup / Margin / Commission Calculator',
    'Salary Slip / Payslip Generator', 'Barcode Generator', 'Business Card Maker'
  ],
  'security-tools': [
    'Password Generator / Strength Checker / Entropy Checker',
    'Hash Generator (MD5, SHA256, SHA512)', 'UUID / Random Number / String / Token Generator',
    'Secure Text Encryptor / Decryptor', 'File Checksum Calculator'
  ],
  'student-tools': [
    'GPA / CGPA / Grade / Marks Percentage Calculator',
    'Exam Countdown / Study Timer / Pomodoro Timer', 'Citation / Bibliography Generator',
    'Flashcard / Quiz Generator', 'Equation Solver / Math Problem Solver',
    'Periodic Table', 'Student Scientific Calculator'
  ],
  'design-tools': [
    'Color Picker / Color Palette Generator / Gradient Generator',
    'CSS Gradient / Shadow / Border Radius / Box Shadow Generator',
    'Font Pairing / Font Preview Tool', 'Color Contrast Checker',
    'Image Palette Extractor', 'SVG Generator / SVG Optimizer',
    'Logo Maker & Favicon Generator'
  ],
  'social-media-tools': [
    'Instagram / TikTok Caption & Hashtag Generator',
    'YouTube Title / Description / Tag Generator', 'YouTube Thumbnail / Channel Banner Maker',
    'Facebook Post / Cover Maker', 'Twitter/X Bio / Post Generator',
    'LinkedIn Post / Headline Generator', 'Social Media Bio Generator'
  ],
  'file-tools': [
    'ZIP Compressor / ZIP Extractor', 'File Converter (Text/CSV) / File Merger / File Splitter',
    'File Renamer / File Size Calculator', 'CSV to JSON / JSON to CSV',
    'CSV to Excel / Excel to CSV / TSV to CSV'
  ],
  'time-date-tools': [
    'World Clock / Time Zone Converter', 'Date Difference / Business Days / Working Days Calculator',
    'Countdown Timer / Stopwatch / Alarm Clock', 'Calendar Generator / Leap Year Checker',
    'Week Number / Age in Days Calculator', 'Unix Timestamp / Date Format Converter',
    'Meeting Time Planner'
  ],
  'math-tools': [
    'Prime Number Checker / Generator', 'Factorial / GCD / LCM / Square Root Calculator',
    'Percentage Difference / Exponent / Logarithm Calculator',
    'Quadratic Equation / Matrix / Statistics / Probability Calculator',
    'Random Number Generator / Number to Words Converter'
  ],
  'text-language-tools': [
    'Spell Checker', 'Language Detector', 'Phonetic Converter',
    'Roman Numeral Converter / Number to Roman Converter', 'Text to Binary / Binary to Text'
  ],
  'marketing-tools': [
    'Email Subject / Signature Generator', 'Email Validator',
    'UTM Builder / UTM Link Generator', 'Ad Copy / Slogan / CTA / Landing Page Headline Generator',
    'Product Description / Hashtag / Campaign Name Generator',
    'Affiliate Commission / ROAS Calculator'
  ],
  'pro-studios': [
  'Freelancer FX & Export Invoice Workbench',
  '3D-Print & Maker True-Cost Quote Studio',
  'Parametric Packaging Dieline Generator',
  ],
};

const toSlug = (str) =>
  str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const TOOLS = Object.entries(RAW_TOOLS_BY_CATEGORY).flatMap(
  ([categorySlug, names]) => {
    const cat = CATEGORIES.find((c) => c.slug === categorySlug);
    return names.map((name) => ({
      id: toSlug(name),
      name,
      category: categorySlug,
      categoryName: cat ? cat.name : '',
    }));
  }
);
