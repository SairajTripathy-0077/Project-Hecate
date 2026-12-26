import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { Arch } from '../Arch';
import { Art, Ornament } from '../Art';
import { BookLine } from '../BookLine';

// Drawn over the first photo, from the crown to the root: [left, top, size]
const DOTS = [[206, 78, 36], [212, 117, 22], [218, 279, 26], [222, 349, 30], [228, 409, 30], [232, 467, 30], [233, 515, 34]];

export function Chakras({ site, choose }: SectionProps) {
  const { chakra } = site.c;
  return (
    <section className="feature flip on-rose">
      <div className="wrap split">
        <div className="feature-photo">
          <Arch photo={chakra.photo} at="chakra.photo">
            {chakra.dots && (
              <svg viewBox="0 0 400 560" role="img" aria-label="Seven chakras drawn along the spine">
                <g fill="none" stroke="#FFFFFF"><circle cx="222" cy="200" r="80" strokeWidth="1.6" /><circle cx="222" cy="200" r="88" /><path d="M231 292L237 364L243 424L247 482L250 532" strokeWidth="1.4" /></g>
                {DOTS.map(([x, y, size]) => <use key={y} href="#art-chakra" x={x} y={y} width={size} height={size} />)}
              </svg>
            )}
          </Arch>
        </div>
        <div className="half">
          <h2 className="title smaller center">{chakra.title}</h2>
          <Ornament />
          {paragraphs(chakra.text).map((p, i) => <p key={i} className="lead">{p}</p>)}
          <ul className="chakras">{chakra.items.map((it, i) => <li key={i}><Art name="chakra" /><span><b>{it.a}:</b> {it.b}</span></li>)}</ul>
          <BookLine session={site.byId('meditation')} button={chakra.button} choose={choose} />
        </div>
      </div>
    </section>
  );
}
