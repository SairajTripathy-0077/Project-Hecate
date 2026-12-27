import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { Arch } from '../Arch';
import { Ornament } from '../Art';
import { HelpLine } from '../HelpLine';
import { SessionList } from '../SessionList';

export function Care({ site, bg, choose, openId }: SectionProps) {
  const { care } = site.c;
  return (
    <section className="care" style={{ background: bg }}>
      <div className="wrap care-row">
        <div className="care-photo"><Arch photo={care.photo} at="care.photo" tall /></div>
        <div className="care-words">
          <h2 className="title center">{care.title}</h2>
          <Ornament />
          {paragraphs(care.text).map((p, i) => <p key={i} className="lead">{p}</p>)}
          <SessionList items={site.care} words={site.c.words} choose={choose} openId={openId} />
          <HelpLine text={care.note} />
        </div>
      </div>
    </section>
  );
}
