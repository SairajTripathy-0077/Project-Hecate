import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { Arch } from '../Arch';
import { Ornament } from '../Art';
import { BookLine } from '../BookLine';

export function Akashic({ site, choose }: SectionProps) {
  const { akashic } = site.c;
  return (
    <section className="feature on-rose">
      <div className="wrap split">
        <div className="feature-photo"><Arch photo={akashic.photo} at="akashic.photo" /></div>
        <div className="half">
          <h2 className="title smaller center">{akashic.title}</h2>
          <Ornament />
          {paragraphs(akashic.text).map((p, i) => <p key={i} className="lead">{p}</p>)}
          <BookLine session={site.byId('akashic')} button={akashic.button} choose={choose} />
        </div>
      </div>
    </section>
  );
}
