import type { SectionProps } from '../Site';
import { Icon } from '../../Icon';
import { Art, Ornament } from '../Art';

export function Videos({ site, bg }: SectionProps) {
  const { watch, contact, words } = site.c;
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
                <Play />
                {v.len && <span className="video-length">{v.len}</span>}
              </span>
              <span className="video-title">{v.t}</span>
              <span className="video-line">{v.s}</span>
              {v.views && <span className="video-views">{v.views} {words.views}</span>}
            </a>
          ))}
        </div>
        {contact.youtube && <p className="all-videos"><a className="btn line" href={contact.youtube}>{watch.button}</a></p>}
        {watch.reels.length > 0 && (
          <div className="reels">
            <h3 className="reels-title">{watch.reelsTitle}</h3>
            <div className="two reel-list">
              {watch.reels.map((r, i) => (
                <a key={i} className="reel" href={r.url || contact.instagram}>
                  <span className="video-pic reel-pic"><Art name="star-wheel" /><Play /></span>
                  <span className="reel-words">
                    {r.tag && <span className="reel-tag">{r.tag}</span>}
                    <span className="video-title">{r.t}</span>
                    <span className="video-line">{r.s}</span>
                    <span className="reel-go"><Icon name="instagram" size={19} />{words.reel}</span>
                  </span>
                </a>
              ))}
            </div>
            {contact.instagram && <p className="all-videos"><a className="btn line" href={contact.instagram}>{watch.reelsButton}</a></p>}
          </div>
        )}
      </div>
    </section>
  );
}

const Play = () => <svg className="video-play" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#FFFFFF" /><path d="M26 21l18 11-18 11z" fill="#9A1250" /></svg>;
