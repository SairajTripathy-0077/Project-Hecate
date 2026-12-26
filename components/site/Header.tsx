import { useState } from 'react';
import type { SiteView } from '@/lib/view';
import { Icon } from '../Icon';
import { Art } from './Art';

export function Header({ site }: { site: SiteView }) {
  const [open, setOpen] = useState(false);
  const links = site.menu.map((m) => <a key={m.href} href={m.href} onClick={() => setOpen(false)}>{m.name}</a>);
  return (
    <header className="top">
      <div className="top-row">
        <a className="brand" href="#top"><Art name="lotus" />{site.c.site.short}</a>
        <nav className="menu" aria-label="Main">{links}</nav>
        <a className="btn white top-book" href="#s-book">{site.c.site.book}</a>
        <button type="button" className="burger" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} size={30} /></button>
      </div>
      {open && <nav className="drawer" aria-label="Menu">{links}</nav>}
    </header>
  );
}
