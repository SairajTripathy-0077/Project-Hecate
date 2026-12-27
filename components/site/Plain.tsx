import type { ReactNode } from 'react';
import type { SiteView } from '@/lib/view';
import { ArtSheet, Art, Ornament } from './Art';
import { Footer } from './Footer';

/** The frame of every page next to the main one: the top bar and the bottom */
export function Frame({ site, look, children }: { site: SiteView; look: string; children: ReactNode }) {
  const { site: bar } = site.c;
  return (
    <div className={'site ' + look}>
      <header className="top"><div className="top-row"><a className="brand" href="/"><Art name="lotus" />{bar.short}</a><a className="btn white top-book" href="/#s-book">{bar.book}</a></div></header>
      {children}
      <Footer site={site} home="/" />
      <ArtSheet />
    </div>
  );
}

/** A simple page of text in the look of the website */
export function Plain({ site, title, children }: { site: SiteView; title: string; children: ReactNode }) {
  return <Frame site={site} look="plain"><main className="wrap"><h1 className="title">{title}</h1><Ornament />{children}</main></Frame>;
}
