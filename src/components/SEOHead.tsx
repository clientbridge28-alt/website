import { useEffect } from 'react';

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://alfajrscents.pk').replace(/\/$/, '');

const DEFAULT_KEYWORDS =
  "Al Fajr Scents, luxury perfumes in Pakistan, long lasting Eau de Parfum Pakistan, 50ml Eau de Parfum Pakistan, best men's perfume in Pakistan, best women's perfume in Pakistan, oud perfume Pakistan, unisex fragrances Pakistan, buy perfumes online Pakistan cash on delivery";

const DEFAULT_OG_IMAGE = '/assets/aistudio/Edit_perfume_images_background_a__a725130c_2K_647de7df.jpg';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'product' | 'article';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function SEOHead({
  title,
  description,
  keywords,
  canonicalPath,
  ogImage,
  ogType = 'website',
  noIndex = false,
  jsonLd,
}: SEOHeadProps) {
  useEffect(() => {
    document.title = title;

    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    const resolvedPath = canonicalPath ?? window.location.pathname;
    const normalizedPath = resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const imgSource = ogImage || DEFAULT_OG_IMAGE;
    const fullImg = imgSource.startsWith('http')
      ? imgSource
      : `${SITE_URL}${imgSource.startsWith('/') ? imgSource : `/${imgSource}`}`;

    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords || DEFAULT_KEYWORDS);
    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:site_name', 'Al Fajr Scents');
    setMeta('property', 'og:locale', 'en_PK');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', fullImg);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', fullImg);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const existingScript = document.getElementById('af-dynamic-jsonld');
    if (existingScript) existingScript.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = 'af-dynamic-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById('af-dynamic-jsonld');
      if (s) s.remove();
    };
  }, [title, description, keywords, canonicalPath, ogImage, ogType, noIndex, jsonLd]);

  return null;
}
