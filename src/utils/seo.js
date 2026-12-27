import { useEffect } from 'react';

export const SITE_URL = 'https://arisehometuitions.vercel.app';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/arise-logo.jpg`;

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url) {
  if (typeof document === 'undefined' || !url) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function upsertJsonLd(id, data) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = id;
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
}

/**
 * Updates document title, meta description, canonical URL, Open Graph tags,
 * Twitter Card metadata, and route-specific JSON-LD structured data cleanly.
 */
export function usePageSeo({
  title,
  description,
  keywords,
  canonicalPath = '/',
  ogTitle,
  ogDescription,
  structuredData = null
}) {
  useEffect(() => {
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = cleanPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`;
    const resolvedTitle = title || 'Home Tuition in Andhra Pradesh | Arise Home Tuitions';
    const resolvedDesc =
      description ||
      'Arise Home Tuitions provides personalized 1-on-1 offline home tuition in Visakhapatnam & Vizianagaram plus online and enquiry-based home tuition across Andhra Pradesh.';

    document.title = resolvedTitle;
    upsertMeta('name', 'description', resolvedDesc);
    if (keywords) {
      upsertMeta('name', 'keywords', keywords);
    }
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:title', ogTitle || resolvedTitle);
    upsertMeta('property', 'og:description', ogDescription || resolvedDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', DEFAULT_OG_IMAGE);
    upsertMeta('property', 'og:site_name', 'Arise Home Tuitions');
    upsertMeta('property', 'og:type', 'website');

    upsertMeta('name', 'twitter:title', ogTitle || resolvedTitle);
    upsertMeta('name', 'twitter:description', ogDescription || resolvedDesc);
    upsertMeta('name', 'twitter:image', DEFAULT_OG_IMAGE);

    upsertJsonLd('arise-route-jsonld', structuredData);

    return () => {
      upsertJsonLd('arise-route-jsonld', null);
    };
  }, [title, description, keywords, canonicalPath, ogTitle, ogDescription, structuredData]);
}
