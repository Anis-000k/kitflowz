import { useState } from 'react';
import { Copy, Check, Link2, MailCheck, ShieldAlert } from 'lucide-react';

export default function MarketingToolsBatch({ toolId }) {
  const [copied, setCopied] = useState('');

  // 1. UTM Link Builder states
  const [baseUrl, setBaseUrl] = useState('https://kitflowz.com');
  const [utmSource, setUtmSource] = useState('instagram');
  const [utmMedium, setUtmMedium] = useState('social');
  const [utmCampaign, setUtmCampaign] = useState('launch_2026');
  const [utmTerm, setUtmTerm] = useState('');
  const [utmContent, setUtmContent] = useState('bio_link');

  // 2. Email Validator states
  const [bulkEmails, setBulkEmails] = useState(
    'aarav@kitflowz.com\ninvalid-email@\nriya.sharma@gmail.com\ntest@tempmail.com\nsupport@assamtech.in'
  );

  // 3. Email Subject Line & Signature Generator states
  const [emailTab, setEmailTab] = useState('subject'); // 'subject' | 'signature'
  const [offerTopic, setOfferTopic] = useState('Free Online PDF & Image Tools');
  const [sigName, setSigName] = useState('Aarav Sharma');
  const [sigRole, setSigRole] = useState('Founder, KitFlowz');
  const [sigPhone, setSigPhone] = useState('+91 98765 43210');
  const [sigWebsite, setSigWebsite] = useState('https://kitflowz.com');
  const [sigAccent, setSigAccent] = useState('#4f46e5');

  // 4 & 5. Ad Copy / Product Description states
  const [brandOrProduct, setBrandOrProduct] = useState('KitFlowz Pro');
  const [targetBuyer, setTargetBuyer] = useState('Students, Creators & Freelancers');
  const [keyBenefit, setKeyBenefit] = useState('Compress PDFs, resize exam photos & format code in seconds');
  const [prodFeatures, setProdFeatures] = useState(
    '100% browser-based privacy\nZero file uploads to external servers\nWorks on mobile and desktop\nFree instant downloads'
  );

  // 6. ROAS & Affiliate Commission Calculator states
  const [calcTab, setCalcTab] = useState('roas'); // 'roas' | 'affiliate'
  const [adSpend, setAdSpend] = useState('10000');
  const [adRevenue, setAdRevenue] = useState('45000');
  const [clicks, setClicks] = useState('800');
  const [conversions, setConversions] = useState('32');
  const [productPrice, setProductPrice] = useState('1499');
  const [commRate, setCommRate] = useState('20');
  const [monthlyReferrals, setMonthlyReferrals] = useState('25');

  const copyVal = (val) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1500);
  };

  const renderCopyBlock = (title, text) => (
    <div key={title} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold uppercase text-indigo-700">{title}</span>
        <button
          onClick={() => copyVal(text)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600"
        >
          {copied === text ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          {copied === text ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">{text}</pre>
    </div>
  );

  // =========================================================================
  // 1. UTM LINK BUILDER
  // =========================================================================
  if (toolId.includes('utm')) {
    const buildUtmUrl = () => {
      try {
        const cleanBase = baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`;
        const url = new URL(cleanBase);
        if (utmSource) url.searchParams.set('utm_source', utmSource.trim());
        if (utmMedium) url.searchParams.set('utm_medium', utmMedium.trim());
        if (utmCampaign) url.searchParams.set('utm_campaign', utmCampaign.trim());
        if (utmTerm) url.searchParams.set('utm_term', utmTerm.trim());
        if (utmContent) url.searchParams.set('utm_content', utmContent.trim());
        return url.toString();
      } catch {
        return 'Enter a valid destination URL (e.g., https://kitflowz.com)';
      }
    };

    const finalUtm = buildUtmUrl();

    const applyPreset = (src, med, camp) => {
      setUtmSource(src);
      setUtmMedium(med);
      setUtmCampaign(camp);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">Quick Presets:</span>
          <button onClick={() => applyPreset('google', 'cpc', 'search_brand')} className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 rounded font-medium">
            Google Ads CPC
          </button>
          <button onClick={() => applyPreset('instagram', 'social', 'profile_bio')} className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 rounded font-medium">
            Instagram Bio
          </button>
          <button onClick={() => applyPreset('newsletter', 'email', 'weekly_digest')} className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 rounded font-medium">
            Email Newsletter
          </button>
          <button onClick={() => applyPreset('whatsapp', 'messaging', 'direct_share')} className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 rounded font-medium">
            WhatsApp Share
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Destination Website URL *</label>
            <input type="text" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Campaign Source (utm_source) *</label>
            <input type="text" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} placeholder="google, instagram, newsletter" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Campaign Medium (utm_medium) *</label>
            <input type="text" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} placeholder="cpc, social, email" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Campaign Name (utm_campaign) *</label>
            <input type="text" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="summer_sale" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Campaign Term (utm_term)</label>
            <input type="text" value={utmTerm} onChange={(e) => setUtmTerm(e.target.value)} placeholder="Optional keyword" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Campaign Content (utm_content)</label>
            <input type="text" value={utmContent} onChange={(e) => setUtmContent(e.target.value)} placeholder="Optional banner_a, cta_top" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-xs font-mono flex items-center justify-between gap-3">
          <span className="break-all flex items-center gap-2">
            <Link2 className="w-4 h-4 shrink-0 text-indigo-400" />
            {finalUtm}
          </span>
          <button onClick={() => copyVal(finalUtm)} className="shrink-0 px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-sans font-semibold">
            {copied === finalUtm ? 'Copied!' : 'Copy URL'}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. EMAIL VALIDATOR (Single + Bulk Syntax & Disposable Domain Check)
  // =========================================================================
  if (toolId.includes('email-validator')) {
    const disposableDomains = new Set(['tempmail.com', 'mailinator.com', '10minutemail.com', 'guerrillamail.com', 'yopmail.com']);
    const lines = bulkEmails
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const audited = lines.map((email) => {
      const syntaxOk = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email);
      const domain = email.split('@')[1]?.toLowerCase() || '';
      const isDisposable = disposableDomains.has(domain);
      return {
        email,
        valid: syntaxOk && !isDisposable,
        reason: !syntaxOk ? 'Invalid format' : isDisposable ? 'Disposable domain' : 'Valid syntax',
      };
    });

    const validList = audited.filter((a) => a.valid).map((a) => a.email);

    return (
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Enter One or Multiple Emails (separated by new lines or commas)
          </label>
          <textarea
            rows={5}
            value={bulkEmails}
            onChange={(e) => setBulkEmails(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-xl text-sm font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            Valid: <strong className="text-emerald-600">{validList.length}</strong> • Invalid/Disposable:{' '}
            <strong className="text-rose-600">{audited.length - validList.length}</strong>
          </div>
          {validList.length > 0 && (
            <button onClick={() => copyVal(validList.join('\n'))} className="text-indigo-600 font-semibold hover:underline">
              {copied === validList.join('\n') ? 'Copied Valid Emails!' : 'Copy All Valid Emails'}
            </button>
          )}
        </div>

        <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white max-h-60 overflow-y-auto">
          {audited.map((row, idx) => (
            <div key={idx} className="p-2.5 px-4 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-800">{row.email}</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold px-2.5 py-0.5 rounded-full ${
                  row.valid ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                {row.valid ? <MailCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                {row.reason}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. EMAIL SUBJECT LINE GENERATOR & EMAIL SIGNATURE GENERATOR
  // =========================================================================
  if (toolId.includes('email-subject')) {
    const subjects = [
      `Quick question about ${offerTopic}`,
      `[New] How to get started with ${offerTopic} in 2 minutes`,
      `3 mistakes people make with ${offerTopic} (and how to fix them)`,
      `You're invited: Exclusive access to ${offerTopic}`,
      `Don't miss this: Your ${offerTopic} checklist inside`,
    ];

    const signatureHtml = `<table cellpadding="0" cellspacing="0" style="font-family: Arial, sans-serif; font-size: 14px; color: #1e293b; border-left: 4px solid ${sigAccent}; padding-left: 12px;">
  <tr><td style="font-weight: bold; font-size: 16px; color: #0f172a;">${sigName}</td></tr>
  <tr><td style="color: ${sigAccent}; font-weight: 600; padding-bottom: 6px;">${sigRole}</td></tr>
  <tr><td style="font-size: 12px; color: #475569;">📞 ${sigPhone} &nbsp;|&nbsp; 🌐 <a href="${sigWebsite}" style="color: ${sigAccent}; text-decoration: none;">${sigWebsite}</a></td></tr>
</table>`;

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button onClick={() => setEmailTab('subject')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${emailTab === 'subject' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            Subject Line Generator
          </button>
          <button onClick={() => setEmailTab('signature')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${emailTab === 'signature' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            HTML Email Signature Maker
          </button>
        </div>

        {emailTab === 'subject' ? (
          <div className="space-y-4">
            <input
              type="text"
              value={offerTopic}
              onChange={(e) => setOfferTopic(e.target.value)}
              placeholder="Enter email topic, product, or offer..."
              className="w-full max-w-lg p-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <div className="space-y-2">
              {subjects.map((sub) => (
                <div key={sub} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{sub}</span>
                  <button onClick={() => copyVal(sub)} className="text-indigo-600 font-semibold hover:underline">
                    {copied === sub ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
              <input type="text" value={sigName} onChange={(e) => setSigName(e.target.value)} placeholder="Full Name" className="w-full p-2 border rounded-lg text-sm bg-white" />
              <input type="text" value={sigRole} onChange={(e) => setSigRole(e.target.value)} placeholder="Title & Company" className="w-full p-2 border rounded-lg text-sm bg-white" />
              <input type="text" value={sigPhone} onChange={(e) => setSigPhone(e.target.value)} placeholder="Phone" className="w-full p-2 border rounded-lg text-sm bg-white" />
              <input type="text" value={sigWebsite} onChange={(e) => setSigWebsite(e.target.value)} placeholder="Website URL" className="w-full p-2 border rounded-lg text-sm bg-white" />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                Accent Color: <input type="color" value={sigAccent} onChange={(e) => setSigAccent(e.target.value)} />
              </label>
            </div>

            <div className="space-y-3">
              <div className="p-5 bg-white border border-slate-200 rounded-xl" dangerouslySetInnerHTML={{ __html: signatureHtml }} />
              <button onClick={() => copyVal(signatureHtml)} className="w-full py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                {copied === signatureHtml ? 'Copied Signature HTML!' : 'Copy Signature HTML Code'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. AD COPY / CTA / HEADLINE / SLOGAN GENERATOR
  // =========================================================================
  if (toolId.includes('ad-copy')) {
    const adCopyText = `Headline 1: ${brandOrProduct} — Built for ${targetBuyer}\nHeadline 2: ${keyBenefit}\nDescription: Stop wasting hours on manual work. Switch to ${brandOrProduct} today and get instant results with zero setup.`;

    const headlinesAndSlogans = `HEADLINES:\n• The Smarter Way to ${keyBenefit}\n• Why ${targetBuyer} Are Switching to ${brandOrProduct}\n\nSLOGANS:\n• ${brandOrProduct}: Work Smarter, Finish Faster.\n• Powering Modern ${targetBuyer}.\n\nHIGH-CONVERTING CTAs:\n• Start Free Now →\n• Get Instant Access\n• Try ${brandOrProduct} Today`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" value={brandOrProduct} onChange={(e) => setBrandOrProduct(e.target.value)} placeholder="Brand / Product Name" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
          <input type="text" value={targetBuyer} onChange={(e) => setTargetBuyer(e.target.value)} placeholder="Target Audience" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
          <input type="text" value={keyBenefit} onChange={(e) => setKeyBenefit(e.target.value)} placeholder="Core Benefit / Outcome" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>

        <div className="space-y-3">
          {renderCopyBlock('Google & Meta Ad Copy', adCopyText)}
          {renderCopyBlock('Landing Page Headlines, Slogans & CTAs', headlinesAndSlogans)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. PRODUCT DESCRIPTION GENERATOR
  // =========================================================================
  if (toolId.includes('product-description')) {
    const bullets = prodFeatures
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((f) => `✅ ${f}`)
      .join('\n');

    const fullListing = `Meet ${brandOrProduct} — designed specifically for ${targetBuyer} who want to ${keyBenefit.toLowerCase()}.\n\nKey Highlights:\n${bullets}\n\nUpgrade your daily workflow with ${brandOrProduct} and experience reliable performance from day one.`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={brandOrProduct} onChange={(e) => setBrandOrProduct(e.target.value)} placeholder="Product Name" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
          <input type="text" value={targetBuyer} onChange={(e) => setTargetBuyer(e.target.value)} placeholder="Ideal Customer" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>
        <textarea
          rows={4}
          value={prodFeatures}
          onChange={(e) => setProdFeatures(e.target.value)}
          placeholder="List key features (one per line)..."
          className="w-full p-3 border border-slate-300 rounded-xl text-sm"
        />

        {renderCopyBlock('SEO E-Commerce Product Description', fullListing)}
      </div>
    );
  }

  // =========================================================================
  // 6. AFFILIATE COMMISSION & ROAS CALCULATOR
  // =========================================================================
  const spend = Number(adSpend) || 0;
  const rev = Number(adRevenue) || 0;
  const roas = spend > 0 ? (rev / spend).toFixed(2) : '0.00';
  const netAdProfit = rev - spend;
  const cpa = Number(conversions) > 0 ? (spend / Number(conversions)).toFixed(2) : '0.00';
  const convRate = Number(clicks) > 0 ? ((Number(conversions) / Number(clicks)) * 100).toFixed(2) : '0.00';

  const perSaleEarn = ((Number(productPrice) || 0) * (Number(commRate) || 0)) / 100;
  const monthlyAffiliateEarn = perSaleEarn * (Number(monthlyReferrals) || 0);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setCalcTab('roas')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${calcTab === 'roas' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
          ROAS & Ad Campaign ROI
        </button>
        <button onClick={() => setCalcTab('affiliate')} className={`px-4 py-2 text-xs font-semibold rounded-lg ${calcTab === 'affiliate' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
          Affiliate Commission Estimator
        </button>
      </div>

      {calcTab === 'roas' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Total Ad Spend (₹)</label>
              <input type="number" value={adSpend} onChange={(e) => setAdSpend(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Ad Revenue (₹)</label>
              <input type="number" value={adRevenue} onChange={(e) => setAdRevenue(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Total Clicks</label>
              <input type="number" value={clicks} onChange={(e) => setClicks(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Conversions / Sales</label>
              <input type="number" value={conversions} onChange={(e) => setConversions(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
              <div className="text-xs font-semibold text-indigo-700">ROAS</div>
              <div className="text-2xl font-bold text-indigo-950 mt-1">{roas}x ({(Number(roas) * 100).toFixed(0)}%)</div>
            </div>
            <div className={`p-4 rounded-xl border ${netAdProfit >= 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'}`}>
              <div className="text-xs font-semibold opacity-75">Net Ad Profit</div>
              <div className="text-2xl font-bold mt-1">₹{netAdProfit.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="text-xs font-semibold text-slate-500">Cost Per Acquisition (CPA)</div>
              <div className="text-xl font-bold text-slate-900 mt-1">₹{cpa}</div>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="text-xs font-semibold text-slate-500">Conversion Rate</div>
              <div className="text-xl font-bold text-slate-900 mt-1">{convRate}%</div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Product Price (₹)</label>
              <input type="number" value={productPrice} onChange={(e) => setProductPrice(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Commission Rate (%)</label>
              <input type="number" value={commRate} onChange={(e) => setCommRate(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Monthly Referrals</label>
              <input type="number" value={monthlyReferrals} onChange={(e) => setMonthlyReferrals(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <div className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm space-y-1">
            <div>Commission Per Sale: <strong>₹{perSaleEarn.toFixed(2)}</strong></div>
            <div>Est. Monthly Affiliate Payout: <strong className="text-lg">₹{monthlyAffiliateEarn.toLocaleString()}</strong></div>
            <div>Est. Yearly Affiliate Income: <strong>₹{(monthlyAffiliateEarn * 12).toLocaleString()}</strong></div>
          </div>
        </div>
      )}
    </div>
  );
}
