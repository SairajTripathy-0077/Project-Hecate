import type { SectionProps } from '../Site';
import { Icon } from '../../Icon';
import { CardArt, Ornament } from '../Art';

export function Need({ site, bg, choose }: SectionProps) {
  const { need } = site.c;
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <h2 className="title middle">{need.title}</h2>
        <Ornament middle />
        <p className="lead middle">{need.text}</p>
        <div className="two asks">
          {site.asks.map(({ q, session }, i) => (
            <a key={i} className="ask" href="#s-book" onClick={() => choose(session.id)}>
              <CardArt name={session.art} />
              <span className="ask-words"><span className="ask-q">{q}</span><span className="ask-to">{session.label}, <span className="whole">{session.price}</span></span></span>
              <Icon name="arrow" size={20} width={1.8} />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
