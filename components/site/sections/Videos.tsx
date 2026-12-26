import type { SectionProps } from '../Site';
import { Art, Ornament } from '../Art';

export function Videos({ site, bg }: SectionProps) {
  const { watch, contact } = site.c;
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <h2 className="title middle">{watch.title}</h2>
        <Ornament middle />
        <p className="lead middle">{watch.text}</p>
        {watch.facts && <p className="watch-facts middle">{watch.facts}</p>}
        <div className="swipe videos">
          {watch.items.map((v, i) => (
            <a key={i} className="card" href={v.url || contact.youtube}>
              <span className="video-pic">
                <Art name="star-wheel" />
                <svg className="video-play" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#FFFFFF" /><path d="M26 21l18 11-18 11z" fill="#9A1250" /></svg>
                {v.len && <span className="video-length">{v.len}</span>}
              </span>
              <span className="video-title">{v.t}</span>
              <span className="video-line">{v.s}</span>
              {v.views && <span className="video-views">{v.views} views</span>}
            </a>
          ))}
        </div>
        {contact.youtube && <p className="all-videos"><a className="btn line" href={contact.youtube}>{watch.button}</a></p>}
      </div>
    </section>
  );
}
