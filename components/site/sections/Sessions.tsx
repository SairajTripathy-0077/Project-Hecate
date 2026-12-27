import { useState } from 'react';
import type { Group } from '@/lib/content';
import type { SectionProps } from '../Site';
import { Ornament } from '../Art';
import { SessionList } from '../SessionList';

const KINDS: [Group | 'all', string][] = [['all', 'All'], ['read', 'Readings'], ['chart', 'Charts'], ['heal', 'Healing'], ['care', 'Counselling'], ['pets', 'Pets']];

export function Sessions({ site, bg, choose, openId }: SectionProps) {
  const [kind, setKind] = useState<Group | 'all'>('all');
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
        <SessionList items={site.others.filter((s) => now === 'all' || s.group === now)} two choose={choose} openId={openId} />
      </div>
    </section>
  );
}
