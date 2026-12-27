import type { SiteView } from '@/lib/view';
import { Icon } from '../Icon';
import { Arch } from './Arch';
import { Art, CardArt } from './Art';
import { Stars } from './Stars';
import { TOP_STARS } from './star-places';

const FAN = ['rising-energy', 'angel-wings', 'birth-chart', 'growing-moon'];

export function Hero({ site }: { site: SiteView }) {
  const { hero, words } = site.c;
  return (
    <section className="hero on-rose" data-sec="hero">
      <Stars at={TOP_STARS} />
      <div className="hero-grid">
        <div className="hero-title rise center">
          <h1>{hero.title}</h1>
          <p>{hero.by}</p>
        </div>
        <div className="hero-photo">
          <div className="stage">
            <div className="halo"><div className="spin"><Art name="star-wheel" /></div></div>
            {FAN.map((card, i) => <CardArt key={card} name={card} className={`fan fan-${i + 1}`} now />)}
            <div className="shrine"><Arch photo={hero.photo} at="hero.photo" now /></div>
            <div className="lamps">{[1, 2, 3, 4, 5].map((n) => <Art key={n} name="diya" />)}</div>
          </div>
        </div>
        <div className="hero-text center">
          <p className="hindi" lang="hi">{hero.hindi}</p>
          <p className="hero-lead">{hero.text}</p>
          <div className="btns">
            <a className="btn white" href="#s-book">{hero.button}</a>
            <a className="btn line" href={site.hello}><Icon name="chat" />{words.chat}</a>
          </div>
          {site.lowest && <p className="from">{hero.note} {site.lowest}</p>}
        </div>
      </div>
    </section>
  );
}
