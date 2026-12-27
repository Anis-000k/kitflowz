import { useEffect, useRef } from 'react';

const ADS_ENABLED = true;

export default function AdBanner({ slotId = '8041562843', format = 'auto' }) {
  const adRef = useRef(null);

  useEffect(() => {
    if (!ADS_ENABLED || !adRef.current) return;
    if (adRef.current.getAttribute('data-adsbygoogle-status')) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error('AdSense push error:', e);
    }
  }, [slotId]);

  if (!ADS_ENABLED) return null;

  return (
    <div className="my-6 w-full min-h-[100px] flex items-center justify-center overflow-hidden">
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', width: '100%' }}
        data-ad-client="ca-pub-2875035426153208"
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
