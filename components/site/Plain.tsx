import type { ReactNode } from 'react';
import { ArtSheet, Art, Ornament } from './Art';

/** A simple page of text in the look of the website */
export function Plain({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="site plain">
      <header className="top"><div className="top-row"><a className="brand" href="/"><Art name="lotus" />Ritashu</a></div></header>
      <main className="wrap"><h1 className="title">{title}</h1><Ornament />{children}</main>
      <ArtSheet />
    </div>
  );
}
