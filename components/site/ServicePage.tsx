import type { Page } from '@/lib/content';
import { paragraphs, type SiteView } from '@/lib/view';
import { Icon } from '../Icon';
import { Arch } from './Arch';
import { CardArt, Ornament } from './Art';
import { HelpLine } from './HelpLine';
import { Frame } from './Plain';
import { SessionBody } from './SessionBody';
import { Steps } from './sections/Steps';

/** A page of its own for one service. Prices and sessions come from the same list as on the main page. */
export function ServicePage({ site, page }: { site: SiteView; page: Page }) {
  const { c } = site, { words } = c, sessions = site.sessionsOf(page);
  const book = (id?: string) => (id ? '/#book-' + id : '/#s-book');
  return (
    <Frame site={site} look="service">
      <main>
        <section className="feature on-rose">
          <div className="wrap split">
            <div className="feature-photo"><Arch photo={page.photo} at={`pages.${c.pages.indexOf(page)}.photo`} now /></div>
            <div className="half center">
              <p className="crumbs"><a href="/">{c.site.short}</a> / {page.name}</p>
              <h1 className="title smaller">{page.title}</h1>
              <Ornament />
              {page.hindi && <p className="hindi" lang="hi">{page.hindi}</p>}
              {paragraphs(page.about).map((p, i) => <p key={i} className="lead">{p}</p>)}
              <div className="btns">
                <a className="btn white" href={book(sessions[0]?.id)}>{words.now}</a>
                <a className="btn line" href={site.whatsapp(`${c.contact.hello} (${page.name})`)}><Icon name="chat" />{words.ask}</a>
              </div>
            </div>
          </div>
        </section>
        {sessions.length > 0 && (
          <section>
            <div className="wrap">
              <h2 className="title middle">{words.prices}</h2>
              <Ornament middle />
              <div className={sessions.length > 1 ? 'two svc-list' : 'svc-list'}>
                {sessions.map((s) => (
                  <article key={s.id} className="svc open" data-svc={s.id}>
                    <CardArt name={s.art} />
                    <div className="svc-head"><h3>{s.label}</h3><p className="svc-price">{s.price}</p><p className="svc-time">{s.time}</p></div>
                    <SessionBody s={s} words={words} href={book(s.id)} />
                  </article>
                ))}
              </div>
              {sessions.some((s) => s.group === 'care') && <HelpLine text={c.care.note} />}
            </div>
          </section>
        )}
        {page.asks.trim() && (
          <section style={{ background: '#FDEFF4' }}>
            <div className="wrap">
              <h2 className="title middle">{words.asks}</h2>
              <Ornament middle />
              <div className="two asks">
                {paragraphs(page.asks).map((q, i) => <a key={i} className="ask" href={book(sessions[0]?.id)}><span className="ask-words"><span className="ask-q">{q}</span></span><Icon name="arrow" size={20} width={1.8} /></a>)}
              </div>
            </div>
          </section>
        )}
        {site.places.some((p) => p.id === 'steps') && <Steps site={site} bg="#FFFFFF" />}
      </main>
    </Frame>
  );
}
