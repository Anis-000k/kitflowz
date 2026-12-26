import { useEffect, useRef } from 'react';

// 4. Native Banner
export function AdsterraNativeBanner() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || containerRef.current.querySelector('script')) return;

    const script = document.createElement('script');
    script.src = 'https://bauval.org/21/fe3de009971070cf34e944b59939b6cd';
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('fetchpriority', 'high');
    containerRef.current.appendChild(script);
  }, []);

  return (
    <div ref={containerRef} className="my-4">
      <div id="container-fe3de009971070cf34e944b59939b6cd"></div>
    </div>
  );
}

// 5. Banner 300x250
export function AdsterraDisplay300x250() {
  const bannerRef = useRef(null);

  useEffect(() => {
    if (!bannerRef.current || bannerRef.current.querySelector('script')) return;

    const configScript = document.createElement('script');
    configScript.innerHTML = `
      atOptions = {
        'key' : '9aa433d54a51b89ad0f739dcc5662d99',
        'format' : 'iframe',
        'height' : 250,
        'width' : 300,
        'params' : {}
      };
    `;

    const invokeScript = document.createElement('script');
    invokeScript.src = 'https://bauval.org/22/9aa433d54a51b89ad0f739dcc5662d99';
    invokeScript.setAttribute('data-cfasync', 'false');

    bannerRef.current.appendChild(configScript);
    bannerRef.current.appendChild(invokeScript);
  }, []);

  return (
    <div className="my-4 flex justify-center items-center min-h-[250px]">
      <div ref={bannerRef}></div>
    </div>
  );
}

// 2. Smartlink
export function AdsterraSmartlinkCard() {
  return (
    <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
          Sponsored Partner
        </span>
        <p className="text-sm font-medium text-slate-800">
          Explore recommended cloud & productivity deals
        </p>
      </div>
      <a
        href="https://araplhn.org/4/1b21c90f59f9f119cd2332a4e8e9a1e4"
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
      >
        Visit Partner →
      </a>
    </div>
  );
}
