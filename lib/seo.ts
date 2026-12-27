// What search engines read about the website: the title and text of each page, the list of pages, and the hidden data
// (schema.org) that tells them who offers what.
// No React in here, so it can be tested on its own (see tests/).
import type { Metadata } from 'next';
import type { Page } from './content.ts';
import { photoLink } from './photos.ts';
import type { Shown, SiteView } from './view.ts';

const full = (path: string) => process.env.SITE_URL + path;
/** The picture that WhatsApp, Instagram and others show for a shared link */
export const SHARE_PICTURE = '/opengraph-image.jpg';

/** The head of one page: what Google and a shared link show, and the one address the page counts under */
export function headOf(site: SiteView, path: string, title: string, description: string): Metadata {
  return {
    title: { absolute: title }, description, alternates: { canonical: path },
    openGraph: { type: 'website', siteName: `${site.c.hero.title} ${site.c.hero.by}`, locale: 'en_IN', url: path, title, description, images: SHARE_PICTURE },
  };
}

const owner = () => ({ '@id': full('/#ritashu') });

const offers = (sessions: Shown[], url: string) =>
  sessions.flatMap((s) => ([['INR', s.inr], ['USD', s.usd]] as const).flatMap(([priceCurrency, price]) => (price ? [{ '@type': 'Offer', name: s.label, price, priceCurrency, url }] : [])));

/** The main page: the website, who is behind it, and the questions with their answers */
export function homeData(site: SiteView): object {
  const { c } = site, { contact: to } = c, name = `${c.hero.title} ${c.hero.by}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': full('/#website'), url: full('/'), name, alternateName: c.hero.title, inLanguage: 'en-IN', publisher: owner() },
      {
        '@type': 'Organization', '@id': full('/#ritashu'), name, url: full('/'), description: c.seo.text, logo: full('/apple-icon.png'), image: full(SHARE_PICTURE),
        founder: { '@type': 'Person', name: c.site.short, image: full(c.about.photo1.src), knowsLanguage: site.languages },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: site.phone, availableLanguage: site.languages },
        sameAs: [to.instagram, to.youtube, to.page, to.facebook].filter(Boolean),
        makesOffer: site.pages.map((p) => ({ '@type': 'Offer', url: full('/' + p.id), itemOffered: { '@type': 'Service', name: p.name } })),
      },
      ...(site.places.some((p) => p.id === 'questions') && c.questions.items.length
        ? [{ '@type': 'FAQPage', '@id': full('/#questions'), mainEntity: c.questions.items.map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })) }]
        : []),
    ],
  };
}

/** A service page: the service with its prices, and where the page belongs */
export function pageData(site: SiteView, page: Page): object {
  const url = full('/' + page.id);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service', '@id': url + '#service', name: page.title, serviceType: page.name, description: page.text, url, image: full(page.photo.src),
        provider: { '@type': 'Organization', ...owner(), name: `${site.c.hero.title} ${site.c.hero.by}`, url: full('/') },
        offers: offers(site.sessionsOf(page), url),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [{ '@type': 'ListItem', position: 1, name: site.c.site.short, item: full('/') }, { '@type': 'ListItem', position: 2, name: page.name, item: url }],
      },
    ],
  };
}

/** Every page for the sitemap, with its photos */
export function sitemapOf(site: SiteView): { url: string; images?: string[] }[] {
  const { hero, about, tarot, akashic, chakra, moon } = site.c;
  // the same addresses the page itself uses, so that a photo is not counted as two
  const link = (src: string) => { const to = photoLink(src); return to.startsWith('/') ? full(to) : to; };
  return [
    { url: full('/'), images: [...new Set([hero.photo, about.photo1, about.photo2, about.photo3, tarot.photo, akashic.photo, chakra.photo, moon.photo].map((p) => link(p.src)))] },
    ...site.pages.map((p) => ({ url: full('/' + p.id), images: [link(p.photo.src)] })),
    { url: full('/privacy') },
  ];
}
