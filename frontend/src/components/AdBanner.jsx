import { useEffect } from 'react';

const ADS_ENABLED = false; // Flip to true once Google AdSense approves your domain

export default function AdBanner({ slotId = '1234567890', format = 'auto' }) {
  useEffect(() => {
    if (!ADS_ENABLED) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, []);

  if (!ADS_ENABLED) return null;

  return (
    <div className="my-6 w-full min-h-[100px] flex items-center justify-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width: '100%' }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
