'use client';
import { useEffect, useMemo, useState, type ComponentType } from 'react';
import type { Content, SectionId } from '@/lib/content';
import { buildSite, type SiteView } from '@/lib/view';
import { Header } from './Header';
import { Hero } from './Hero';
import { Facts } from './Facts';
import { Footer } from './Footer';
import { Need } from './sections/Need';
import { Year } from './sections/Year';
import { Tarot } from './sections/Tarot';
import { Sessions } from './sections/Sessions';
import { Care } from './sections/Care';
import { Akashic } from './sections/Akashic';
import { Chakras } from './sections/Chakras';
import { Feedback } from './sections/Feedback';
import { Moon } from './sections/Moon';
import { About } from './sections/About';
import { Videos } from './sections/Videos';
import { Pets } from './sections/Pets';
import { Steps } from './sections/Steps';
import { Questions } from './sections/Questions';
import { Booking } from './sections/Booking';

export type SectionProps = {
  site: SiteView;
  /** Background of a light section, worked out from the order of the sections */
  bg: string;
  /** Puts a session into the booking form */
  choose: (id: string) => void;
  /** The session in the booking form */
  chosen: string;
  /** Admin preview: the session to keep open */
  openId: string;
};

// A new section needs a line here, a place in content/site.json, a type in lib/content.ts and an editor in components/admin/sections.tsx.
const SECTIONS: Record<SectionId, ComponentType<SectionProps>> = {
  need: Need, year: Year, tarot: Tarot, svc: Sessions, care: Care, akashic: Akashic, chakra: Chakras, feedback: Feedback,
  moon: Moon, about: About, watch: Videos, pets: Pets, steps: Steps, questions: Questions, book: Booking,
};

/** The whole website. The admin shows the same component as its live preview. */
export function Site({ content, preview = false, openId = '' }: { content: Content; preview?: boolean; openId?: string }) {
  const site = useMemo(() => buildSite(content), [content]);
  const [chosen, choose] = useState('');
  // a service page leads here with its session already chosen, as in /#book-twin
  useEffect(() => {
    const id = !preview && location.hash.match(/^#book-(.+)/)?.[1];
    if (!id) return;
    choose(id);
    document.getElementById('s-book')?.scrollIntoView();
  }, [preview]);
  return (
    <div id="top" className={preview ? 'site still' : 'site'}>
      <Header site={site} />
      <Hero site={site} />
      {content.facts.on && <Facts site={site} />}
      <main>
        {site.places.map((place) => {
          const Section = SECTIONS[place.id];
          return (
            <div key={place.id} id={'s-' + place.id} data-sec={place.id}>
              {place.curve && <div className="curve" style={{ background: place.from }} aria-hidden="true" />}
              <Section site={site} bg={place.bg} choose={choose} chosen={chosen} openId={openId} />
            </div>
          );
        })}
      </main>
      <Footer site={site} />
    </div>
  );
}
