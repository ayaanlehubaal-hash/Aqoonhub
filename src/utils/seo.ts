import { useEffect } from 'react';

interface SeoOptions {
  title: string;
  description: string;
  path?: string;
  jsonLd?: Record<string, unknown> | null;
}

function setMetaTag(selector: string, attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

export function usePageSeo({ title, description, path = '/', jsonLd = null }: SeoOptions) {
  useEffect(() => {
    const fullTitle = title.includes('AqoonHub') ? title : `${title} — AqoonHub`;
    document.title = fullTitle;

    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const origin =
      typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://aqoonhub.so/';
    const canonicalUrl = path.startsWith('http') ? path : `${origin}${path.startsWith('#') ? path : `#${path}`}`;
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    let canonicalEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    // Dynamic route-level JSON-LD (Course / Article / FAQPage)
    const scriptId = 'aqoonhub-page-jsonld';
    const existing = document.getElementById(scriptId);
    if (jsonLd) {
      const script = existing || document.createElement('script');
      script.id = scriptId;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existing) document.head.appendChild(script);
    } else if (existing) {
      existing.remove();
    }
  }, [title, description, path, jsonLd]);
}
