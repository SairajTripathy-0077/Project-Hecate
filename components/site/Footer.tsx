import type { SiteView } from '@/lib/view';
import { Icon } from '../Icon';

/** "home" is "/" on the other pages, so that the links lead back to the main one */
export function Footer({ site, home = '' }: { site: SiteView; home?: string }) {
  const { c } = site, { words } = c;
  const year = site.places.some((p) => p.id === 'year');
  return (
    <>
      <footer className="footer on-rose" data-sec="footer">
        <div className="footer-row">
          <p className="footer-name center">{c.hero.title}<br />{c.hero.by}</p>
          <div className="footer-words center">
            <nav className="footer-menu" aria-label="Footer">
              {site.menu.map((m) => <a key={m.href} href={home + m.href}>{m.name}</a>)}
              <a href={home + '#s-book'}>{c.site.book}</a>
              <a href="/privacy">{words.privacy}</a>
            </nav>
            {site.pages.length > 0 && (
              <nav className="footer-menu footer-pages" aria-label={words.more}>
                <b>{words.more}</b>
                {site.pages.map((p) => <a key={p.id} href={'/' + p.id}>{p.name}</a>)}
              </nav>
            )}
            <p>{c.footer.text}</p>
          </div>
        </div>
      </footer>
      <nav className="quick" aria-label="Quick actions">
        <a href={site.hello}><Icon name="chat" />{words.chat}</a>
        <a href={home + site.servicesHref}><Icon name="cards" />{words.services}</a>
        {year && <a href={home + '#s-year'}><Icon name="moon" />{c.year.year}</a>}
        <a className="quick-book" href={home + '#s-book'}>{words.now}</a>
      </nav>
    </>
  );
}
