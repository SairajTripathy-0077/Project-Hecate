import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { Arch } from '../Arch';
import { Art, CardArt, Ornament } from '../Art';
import { BookLine } from '../BookLine';
import { StarList } from '../StarList';

export function Moon({ site, choose }: SectionProps) {
  const { moon } = site.c;
  return (
    <section className="feature moon on-rose">
      <div className="wrap split">
        {moon.photo.src ? <div className="feature-photo"><Arch photo={moon.photo} at="moon.photo" /></div> : <Moons />}
        <div className="half">
          <h2 className="title smaller center">{moon.title}</h2>
          <Ornament />
          {paragraphs(moon.text).map((p, i) => <p key={i} className="lead">{p}</p>)}
          <StarList items={moon.items} />
          <BookLine session={site.byId('moon')} button={moon.button} choose={choose} />
        </div>
      </div>
    </section>
  );
}

/** The new moon and the full moon as two cards, until there is a photo */
function Moons() {
  return (
    <div className="moons" aria-hidden="true">
      <div className="moons-halo"><Art name="star-wheel" /></div>
      <div className="moons-cards"><CardArt name="new-moon" /><CardArt name="full-moon" /></div>
      <div className="moons-lamps"><Art name="diya" /><Art name="diya" /><Art name="diya" /></div>
    </div>
  );
}
