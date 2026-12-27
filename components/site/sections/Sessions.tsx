import { useState } from 'react';
import type { Group } from '@/lib/content';
import type { SectionProps } from '../Site';
import { Ornament } from '../Art';
import { SessionList } from '../SessionList';

export function Sessions({ site, bg, choose, openId }: SectionProps) {
  const [kind, setKind] = useState<Group | 'all'>('all');
  const { words } = site.c;
  const all: [Group | 'all', string][] = [['all', words.all], ['read', words.read], ['chart', words.chart], ['heal', words.healTab], ['care', words.careTab], ['pets', words.pets]];
  const kinds = all.filter(([k]) => k === 'all' || site.others.some((s) => s.group === k));
  const now = kinds.some(([k]) => k === kind) ? kind : 'all';
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <h2 className="title middle">{site.c.svc.title}</h2>
        <Ornament middle />
        <div className="tabs" role="group" aria-label="Kinds of session">
          {kinds.map(([k, name]) => <button key={k} type="button" className="tab" aria-pressed={now === k} onClick={() => setKind(k)}>{name}</button>)}
        </div>
        <SessionList items={site.others.filter((s) => now === 'all' || s.group === now)} words={words} two choose={choose} openId={openId} />
      </div>
    </section>
  );
}
