import { useEffect } from 'react';

export function usePageSeo({ title, description, path = '' }) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    canonical.href = `https://kitflowz.online${cleanPath === '/' ? '' : cleanPath}`;
  }, [title, description, path]);
}
