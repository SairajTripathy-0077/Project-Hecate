import type { SiteView } from '@/lib/view';
import { Icon } from '../Icon';

export function Footer({ site }: { site: SiteView }) {
  const { c } = site;
  const year = site.places.some((p) => p.id === 'year');
  return (
    <>
      <footer className="footer on-rose" data-sec="footer">
        <div className="footer-row">
          <p className="footer-name center">{c.hero.title}<br />{c.hero.by}</p>
          <div className="footer-words center">
            <nav className="footer-menu" aria-label="Footer">
              {site.menu.map((m) => <a key={m.href} href={m.href}>{m.name}</a>)}
              <a href="#s-book">{c.site.book}</a>
              <a href="/privacy">Privacy</a>
            </nav>
            <p>{c.footer.text}</p>
          </div>
        </div>
      </footer>
      <nav className="quick" aria-label="Quick actions">
        <a href={site.hello}><Icon name="chat" />WhatsApp</a>
        <a href={site.servicesHref}><Icon name="cards" />Services</a>
        {year && <a href="#s-year"><Icon name="moon" />{c.year.year}</a>}
        <a className="quick-book" href="#s-book">Book now</a>
      </nav>
    </>
  );
}
