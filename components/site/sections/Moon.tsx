import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { Arch } from '../Arch';
import { Ornament } from '../Art';
import { BookLine } from '../BookLine';
import { StarList } from '../StarList';

export function Moon({ site, choose }: SectionProps) {
  const { moon } = site.c;
  return (
    <section className="feature moon on-rose">
      <div className="wrap split">
        <div className="feature-photo"><Arch photo={moon.photo} at="moon.photo" /></div>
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
