import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { CardArt, Ornament } from '../Art';
import { Photo } from '../Photo';

export function Tarot({ site, bg, choose }: SectionProps) {
  const { tarot, words } = site.c;
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <div className="split tarot-top">
          <div className="round"><Photo photo={tarot.photo} at="tarot.photo" /></div>
          <div className="half center">
            <h2 className="title">{tarot.title}</h2>
            <Ornament />
            {paragraphs(tarot.text).map((p, i) => <p key={i} className="lead">{p}</p>)}
          </div>
        </div>
        <div className="swipe tarot-cards">
          {site.tarot.map((s) => (
            <a key={s.id} className="card tarot-card" data-svc={s.id} href="#s-book" aria-label={`${words.book} ${s.label}, ${s.price}`} onClick={() => choose(s.id)}>
              <CardArt name={s.art} />
              <span className="tarot-name">{s.name}</span>
              <span className="tarot-price">{s.price}</span>
              <span className="tarot-about">{s.about}</span>
              <span className="btn line">{words.book}</span>
            </a>
          ))}
        </div>
        {site.tarot.length > 1 && <p className="hint">{words.swipe}</p>}
      </div>
    </section>
  );
}
