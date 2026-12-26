import { useState } from 'react';
import type { Group } from '@/lib/content';
import type { SectionProps } from '../Site';
import { CardArt, Ornament } from '../Art';

const KINDS: [Group | 'all', string][] = [['all', 'All'], ['read', 'Readings'], ['chart', 'Charts'], ['heal', 'Healing'], ['pets', 'Pets']];

export function Sessions({ site, bg, choose, openId }: SectionProps) {
  const [kind, setKind] = useState<Group | 'all'>('all');
  // On a phone one session is open at a time. On larger screens all of them are.
  const [opened, setOpened] = useState(site.others[0]?.id ?? '');
  const open = openId || opened;
  const kinds = KINDS.filter(([k]) => k === 'all' || site.others.some((s) => s.group === k));
  const now = kinds.some(([k]) => k === kind) ? kind : 'all';
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <h2 className="title middle">{site.c.svc.title}</h2>
        <Ornament middle />
        <div className="tabs" role="group" aria-label="Kinds of session">
          {kinds.map(([k, name]) => <button key={k} type="button" className="tab" aria-pressed={now === k} onClick={() => setKind(k)}>{name}</button>)}
        </div>
        <div className="two svc-list">
          {site.others.filter((s) => now === 'all' || s.group === now).map((s) => (
            <article key={s.id} className={open === s.id ? 'svc open' : 'svc'} data-svc={s.id}>
              <CardArt name={s.art} />
              <div className="svc-head">
                <h3>
                  <button type="button" className="svc-name" aria-expanded={open === s.id} onClick={() => setOpened(open === s.id ? '' : s.id)}>{s.name}</button>
                  {s.adult && <> <span className="adult">18+</span></>}
                </h3>
                <p className="svc-price">{s.price}</p>
                <p className="svc-time">{s.time}</p>
              </div>
              <svg className="plus" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 3V19M3 11H19" stroke="#A8265F" strokeWidth="1.6" strokeLinecap="round" /></svg>
              <div className="svc-body">
                <p className="svc-about">{s.about}</p>
                {s.good && <p className="svc-more"><b>Good for:</b> {s.good}</p>}
                {s.ready && <p className="svc-more"><b>Keep ready:</b> {s.ready}</p>}
                <a className="btn" href="#s-book" aria-label={'Book ' + s.label} onClick={() => choose(s.id)}>Book this</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
