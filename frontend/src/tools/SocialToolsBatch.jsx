import { useState } from 'react';
import { Copy, Check, Download, RefreshCw, Image as ImageIcon } from 'lucide-react';

export default function SocialToolsBatch({ toolId }) {
  const [copied, setCopied] = useState('');

  // Shared Topic / Niche states
  const [topic, setTopic] = useState('Web Development');
  const [audience, setAudience] = useState('Beginners & Creators');
  const [vibe, setVibe] = useState('educational');
  const [seed, setSeed] = useState(0);

  // Canvas Maker states (#3 YouTube Thumbnail/Banner & #4 Facebook Cover)
  const [canvasMode, setCanvasMode] = useState('thumbnail'); // 'thumbnail' | 'banner'
  const [headline, setHeadline] = useState('BUILD APPS 10X FASTER');
  const [subHeadline, setSubHeadline] = useState('Complete Step-by-Step Guide 2026');
  const [badgeTag, setBadgeTag] = useState('NEW VIDEO');
  const [bgTheme, setBgTheme] = useState('indigo');
  const [overlayPhoto, setOverlayPhoto] = useState(null);

  // Bio & Profile states (#5, #6, #7)
  const [roleTitle, setRoleTitle] = useState('Full-Stack Developer & Creator');
  const [achievement, setAchievement] = useState('Building KitFlowz • 100+ Free Tools');
  const [ctaText, setCtaText] = useState('Try all tools free below 👇');
  const [customTweet, setCustomTweet] = useState('');

  const copyVal = (val) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1500);
  };

  const cleanTag = (str) => str.replace(/[^a-zA-Z0-9]/g, '') || 'Creator';

  const renderCopyCard = (label, content) => (
    <div key={label} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold uppercase text-indigo-700">{label}</span>
        <button
          onClick={() => copyVal(content)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600"
        >
          {copied === content ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          {copied === content ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="text-xs text-slate-800 whitespace-pre-wrap font-sans leading-relaxed">{content}</pre>
    </div>
  );

  // =========================================================================
  // 1. INSTAGRAM / TIKTOK CAPTION & HASHTAG GENERATOR
  // =========================================================================
  if (toolId.includes('instagram')) {
    const tag = cleanTag(topic);
    const captions = {
      educational: [
        `Save this before your next ${topic} project! 📌\n\nMost ${audience} overcomplicate the basics. Focus on consistency first, tools second.\n\nWhich tip helped you the most? Comment below! 👇`,
        `3 quick ${topic} lessons I wish I knew earlier:\n\n1️⃣ Start simple before scaling\n2️⃣ Automate repetitive tasks\n3️⃣ Share your progress daily\n\nFollow for daily ${topic} tips! ✨`,
      ],
      viral: [
        `Stop scrolling if you want to level up in ${topic}! 👀🔥\n\nHere is the exact shortcut ${audience} are using right now 👇`,
        `POV: You finally cracked the ${topic} workflow 🚀💯\n\nTag someone who needs to see this today!`,
      ],
      storytelling: [
        `6 months ago I knew zero about ${topic}. Today it powers everything I build.\n\nKeep showing up—small daily wins compound fast. 💪✨`,
        `Behind the scenes of working on ${topic} today ☕💻\n\nWhat are you currently building? Drop it in the comments!`,
      ],
    };

    const hashtags = `#${tag} #${tag}Tips #${tag}Community #ContentCreator #LearnOnInstagram #TikTokTips #ViralReels #GrowthMindset #DailyMotivation #CreatorEconomy #ProductivityHacks #DigitalCreator #TrendingNow #ExplorePage #SkillBuilding`;

    const activeCaps = captions[vibe] || captions.educational;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Topic / Niche</label>
            <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Audience</label>
            <input type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Caption Vibe</label>
            <select value={vibe} onChange={(e) => setVibe(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="educational">Educational / Save-Worthy</option>
              <option value="viral">Viral Hook / High Reach</option>
              <option value="storytelling">Personal / Storytelling</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {renderCopyCard('Caption Option 1', activeCaps[0])}
          {renderCopyCard('Caption Option 2', activeCaps[1])}
          {renderCopyCard('15 Niche + Reach Hashtags', hashtags)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. YOUTUBE TITLE / DESCRIPTION / TAG GENERATOR
  // =========================================================================
  if (toolId.includes('youtube-title')) {
    const titles = [
      `How to Master ${topic} in 2026 (Complete Beginner's Guide)`,
      `7 ${topic} Mistakes Almost Every ${audience} Makes!`,
      `I Tried ${topic} for 30 Days — Here's What Happened`,
      `${topic} Full Tutorial: From Zero to Pro Step-by-Step`,
      `Stop Doing ${topic} Wrong! Do This Instead 🔥`,
    ];

    const ytDescription = `In this video, we break down everything you need to know about ${topic} for ${audience}.\n\n⏱️ TIMESTAMPS:\n00:00 Introduction to ${topic}\n01:45 Core Setup & Basics\n05:20 Pro Tips & Common Mistakes\n08:40 Final Summary\n\n🔗 Helpful Resources:\n👉 Try free online tools: https://kitflowz.com{cleanTag(topic)} #Tutorial #YouTubeCreator`;

    const ytTags = `${topic}, ${topic} tutorial, ${topic} for beginners, learn ${topic}, ${topic} 2026, ${topic} tips and tricks, how to ${topic}, ${audience}`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Video Topic / Main Keyword</label>
            <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Audience</label>
            <input type="text" value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <div className="space-y-3">
          {renderCopyCard('5 High-CTR Title Ideas', titles.map((t, i) => `${i + 1}. ${t}`).join('\n'))}
          {renderCopyCard('SEO Video Description with Chapters', ytDescription)}
          {renderCopyCard('Comma-Separated YouTube Tags', ytTags)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. YOUTUBE THUMBNAIL / CHANNEL BANNER MAKER & 4. FACEBOOK POST / COVER MAKER
  // =========================================================================
  if (toolId.includes('thumbnail') || toolId.includes('facebook')) {
    const isFb = toolId.includes('facebook');
    const dims = isFb
      ? { w: 820, h: 312, label: 'Facebook Cover (820×312 PNG)', file: 'kitflowz-fb-cover.png' }
      : canvasMode === 'banner'
      ? { w: 2560, h: 1440, label: 'YouTube Channel Banner (2560×1440 PNG)', file: 'kitflowz-yt-banner.png' }
      : { w: 1280, h: 720, label: 'YouTube Thumbnail (1280×720 PNG)', file: 'kitflowz-yt-thumbnail.png' };

    const palettes = {
      indigo: ['#1e1b4b', '#4f46e5', '#facc15'],
      crimson: ['#450a0a', '#dc2626', '#fde047'],
      emerald: ['#022c22', '#059669', '#a7f3d0'],
      midnight: ['#09090b', '#27272a', '#38bdf8'],
    };
    const [c1, c2, accent] = palettes[bgTheme] || palettes.indigo;

    const handlePhotoUpload = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const img = new Image();
      img.onload = () => setOverlayPhoto(img);
      img.src = URL.createObjectURL(f);
    };

    const exportGraphicPng = () => {
      const canvas = document.createElement('canvas');
      canvas.width = dims.w;
      canvas.height = dims.h;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, dims.w, dims.h);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, dims.w, dims.h);

      if (overlayPhoto) {
        const photoSize = dims.h * 0.72;
        ctx.drawImage(
          overlayPhoto,
          dims.w - photoSize - dims.w * 0.06,
          (dims.h - photoSize) / 2,
          photoSize,
          photoSize
        );
      }

      const scale = dims.w / 1280;
      const padX = 80 * scale;

      if (badgeTag) {
        ctx.fillStyle = accent;
        ctx.fillRect(padX, dims.h * 0.22, 220 * scale, 44 * scale);
        ctx.fillStyle = '#0f172a';
        ctx.font = `bold ${Math.round(22 * scale)}px sans-serif`;
        ctx.fillText(badgeTag.toUpperCase(), padX + 18 * scale, dims.h * 0.22 + 30 * scale);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(68 * scale)}px sans-serif`;
      ctx.fillText(headline.toUpperCase().slice(0, 26), padX, dims.h * 0.54);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = `${Math.round(30 * scale)}px sans-serif`;
      ctx.fillText(subHeadline.slice(0, 48), padX, dims.h * 0.68);

      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = dims.file;
      a.click();
    };

    const fbPostTemplate = `🚀 Big update on ${topic}!\n\nWe just put together a practical resource for ${audience}. Check it out and let us know what you think in the comments below! 👇\n\n#${cleanTag(topic)} #Community`;

    return (
      <div className="space-y-5">
        {!isFb && (
          <div className="flex gap-2">
            <button
              onClick={() => setCanvasMode('thumbnail')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${canvasMode === 'thumbnail' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
            >
              YouTube Thumbnail (1280×720)
            </button>
            <button
              onClick={() => setCanvasMode('banner')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${canvasMode === 'banner' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}
            >
              Channel Banner (2560×1440)
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <input type="text" value={badgeTag} onChange={(e) => setBadgeTag(e.target.value)} placeholder="Top Badge (e.g. NEW VIDEO)" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            <input type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Main Bold Headline" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white font-bold" />
            <input type="text" value={subHeadline} onChange={(e) => setSubHeadline(e.target.value)} placeholder="Subtitle / Channel Tagline" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-600">Theme:</span>
              {Object.keys(palettes).map((t) => (
                <button
                  key={t}
                  onClick={() => setBgTheme(t)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded capitalize border ${bgTheme === t ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 cursor-pointer pt-1">
              <ImageIcon className="w-4 h-4" /> Optional: Add Right-Side Photo / Logo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          {/* Live Preview Card */}
          <div className="space-y-3">
            <div
              style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
              className="p-6 rounded-xl text-white shadow-md space-y-2 min-h-[180px] flex flex-col justify-center"
            >
              {badgeTag && (
                <span style={{ backgroundColor: accent }} className="self-start text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded">
                  {badgeTag.toUpperCase()}
                </span>
              )}
              <div className="text-xl sm:text-2xl font-extrabold tracking-tight">{headline.toUpperCase()}</div>
              <div className="text-xs text-slate-200">{subHeadline}</div>
            </div>

            <button
              onClick={exportGraphicPng}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
            >
              <Download className="w-4 h-4" /> Download {dims.label}
            </button>
          </div>
        </div>

        {isFb && renderCopyCard('Facebook Post Copy Template', fbPostTemplate)}
      </div>
    );
  }

  // =========================================================================
  // 5. TWITTER / X BIO & POST GENERATOR (280-Character Live Counter)
  // =========================================================================
  if (toolId.includes('twitter')) {
    const sampleTweet =
      customTweet ||
      `Unpopular opinion about ${topic}:\n\nYou don't need 20 complicated tools to get started. Master the fundamentals, ship daily, and iterate fast. 🚀\n\n#${cleanTag(topic)}`;
    const charCount = sampleTweet.length;

    const xBio = `${roleTitle} | Helping ${audience} master ${topic} ⚡ | ${achievement} | ${ctaText}`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
          <input type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Your Role / Title" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-600">Draft / Edit X Post</span>
            <span className={`font-mono font-bold ${charCount > 280 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {charCount} / 280 chars
            </span>
          </div>
          <textarea
            rows={4}
            value={sampleTweet}
            onChange={(e) => setCustomTweet(e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-xl text-sm"
          />
        </div>

        {renderCopyCard('Ready-to-Post X / Tweet', sampleTweet)}
        {renderCopyCard(`X / Twitter Profile Bio (${xBio.length}/160 chars)`, xBio)}
      </div>
    );
  }

  // =========================================================================
  // 6. LINKEDIN POST & HEADLINE GENERATOR
  // =========================================================================
  if (toolId.includes('linkedin')) {
    const headlineLi = `${roleTitle} | Helping ${audience} Scale With ${topic} | ${achievement}`;
    const liPost = `Most people overcomplicate ${topic}.\n\nAfter working closely with ${audience}, here are 3 simple shifts that drive real results:\n\n→ Focus on clarity over complexity\n→ Build repeatable systems\n→ Measure outcomes every week\n\nWhat would you add to this list? Drop your thoughts in the comments. 👇\n\n#${cleanTag(topic)} #CareerGrowth #Leadership #Productivity`;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Your Role" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
          <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Core Expertise" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
          <input type="text" value={achievement} onChange={(e) => setAchievement(e.target.value)} placeholder="Key Achievement / Brand" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        </div>

        {renderCopyCard('SEO LinkedIn Profile Headline', headlineLi)}
        {renderCopyCard('High-Engagement LinkedIn Post', liPost)}
      </div>
    );
  }

  // =========================================================================
  // 7. UNIVERSAL SOCIAL MEDIA BIO GENERATOR
  // =========================================================================
  const bios = [
    {
      platform: 'Instagram / Threads Bio',
      text: `${roleTitle} ✨\nHelping ${audience} with ${topic}\n🚀 ${achievement}\n${ctaText}`,
    },
    {
      platform: 'YouTube Channel About Bio',
      text: `Welcome! I'm a ${roleTitle} sharing practical tutorials and guides on ${topic} for ${audience}.\n\n${achievement}.\nSubscribe for new videos every week!`,
    },
    {
      platform: 'Short Minimalist Bio (X / TikTok)',
      text: `${roleTitle} • ${topic} • ${achievement} • ${ctaText}`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Your Role (e.g. Designer, Educator)" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Main Niche / Topic" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        <input type="text" value={achievement} onChange={(e) => setAchievement(e.target.value)} placeholder="Highlight / Social Proof" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
        <input type="text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="Call to Action" className="p-2.5 border border-slate-300 rounded-lg text-sm" />
      </div>

      <div className="space-y-3">
        {bios.map((b) => renderCopyCard(b.platform, b.text))}
      </div>
    </div>
  );
}
