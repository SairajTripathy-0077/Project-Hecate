import type { ReactNode } from 'react';
import { paragraphs } from '@/lib/view';
import type { SectionProps } from '../Site';
import { Ornament } from '../Art';
import { Photo } from '../Photo';

const FACEBOOK = <><circle cx="12" cy="12" r="10" /><path d="M15 7h-1c-1.5 0-2 1-2 2v12M9.5 13h5" strokeWidth="2.2" /></>;

export function About({ site, bg }: SectionProps) {
  const { about, contact: to } = site.c;
  return (
    <section className="about" style={{ background: bg }}>
      <div className="wrap split">
        <div className="album">
          <Photo photo={about.photo1} at="about.photo1" />
          <Photo photo={about.photo2} at="about.photo2" />
          <Photo photo={about.photo3} at="about.photo3" />
        </div>
        <div className="half">
          <h2 className="title center">{about.title}</h2>
          <Ornament />
          {paragraphs(about.text).map((p, i) => <p key={i} className="lead">{p}</p>)}
          <div className="socials">
            <Social href={to.instagram} name="Instagram" line={to.instagramName}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" strokeWidth="2.6" /></Social>
            <Social href={to.youtube} name="YouTube" line={to.youtubeName}><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></Social>
            <Social href={to.page} name="Facebook page" line={to.pageName}>{FACEBOOK}</Social>
            <Social href={to.facebook} name="Facebook" line={to.facebookName}>{FACEBOOK}</Social>
          </div>
        </div>
      </div>
    </section>
  );
}

function Social({ href, name, line, children }: { href: string; name: string; line: string; children: ReactNode }) {
  if (!href) return null;
  return (
    <a className="social" href={href}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
      <span><b>{name}</b><small>{line}</small></span>
    </a>
  );
}
