import { useCallback, useDeferredValue, useEffect, useRef, useState, type MouseEvent } from 'react';
import type { Content } from '@/lib/content';
import { getAt, partName } from '@/lib/draft';
import { buildSite } from '@/lib/view';
import { Icon } from '../Icon';
import { PrivacyPage } from '../site/PrivacyPage';
import { ServicePage } from '../site/ServicePage';
import { Site } from '../site/Site';

export type Target = { selector: string; n: number };
type Mark = { id: string; name: string; top: number; left: number; width: number; height: number };

/** The website on a phone, drawn from the draft. Tapping a part opens its editor. */
export function Preview({ draft, page: at, target, openId, full, close, open }: {
  draft: Content;
  /** Another page to show in place of the main one: "privacy", or a service page like "pages.3" */
  page: string;
  /** What to scroll to. A higher n asks again for the same place. */
  target: Target;
  /** A session to keep open */
  openId: string;
  /** Covers the screen, on phones and small tablets */
  full: boolean;
  close: () => void;
  open: (view: 'section' | 'session', id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<Mark | null>(null);
  const shown = useDeferredValue(draft); // typing stays quick, the preview follows
  const service = at.startsWith('pages.') ? getAt(shown, at) : undefined;
  const opened = useRef(false); // the first jump is instant, later ones glide

  useEffect(() => {
    if (!target.selector) return;
    let tries = 0, timer = 0;
    const aim = () => {
      const view = box.current, el = view?.querySelector(target.selector);
      if (!view || !el || !el.getBoundingClientRect().height) {
        if (tries++ < 25) timer = window.setTimeout(aim, 120);
        return;
      }
      const r = el.getBoundingClientRect(), b = view.getBoundingClientRect(), y = r.top - b.top + view.scrollTop;
      // a tarot card is taller than the preview, so its lower half is shown, where the price is
      const top = target.selector.includes('data-svc') && r.height > b.height - 130 ? y + r.height - b.height + 84 : y - 72;
      const behavior = opened.current && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto';
      opened.current = true;
      view.scrollTo({ top, behavior });
      const row = el.closest('.swipe');
      if (row && row !== el && row.scrollWidth > row.clientWidth) row.scrollTo({ left: row.scrollLeft + r.left - row.getBoundingClientRect().left - (row.clientWidth - r.width) / 2, behavior });
    };
    timer = window.setTimeout(aim, 40);
    return () => clearTimeout(timer);
  }, [target, full]);

  /** The part of the website under the pointer */
  const under = useCallback((e: MouseEvent) => {
    const inside = (el: Element) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
    const head = box.current!.querySelector('.site > .top')!;
    const el = inside(head) ? head : [...box.current!.querySelectorAll('[data-sec],[data-svc]')].filter(inside).pop();
    if (!el) return null;
    const session = el.getAttribute('data-svc'), id = session ?? el.getAttribute('data-sec') ?? 'site';
    return { el, id, session: !!session, name: session ? draft.sessions.find((s) => s.id === session)?.name ?? '' : partName(id, draft.year.year) };
  }, [draft]);

  function hover(e: MouseEvent) {
    const hit = under(e);
    if (!hit) return setMark(null);
    if (hit.id === mark?.id) return;
    const r = hit.el.getBoundingClientRect(), p = page.current!.getBoundingClientRect();
    setMark({ id: hit.id, name: hit.name, top: r.top - p.top, left: Math.max(0, r.left - p.left), width: Math.min(r.width, p.width), height: r.height });
  }

  return (
    <aside className={full ? 'a-prev a-full' : 'a-prev'} aria-label="Preview of the website">
      <div className="a-prev-top"><p><b>Live preview.</b> Tap any part to change it.</p><button type="button" className="a-btn2 a-shut" onClick={close}><Icon name="close" size={18} width={2} />Close</button></div>
      <div className="a-shape">
        <div className="a-phone" ref={box} key={at}>
          <div className="a-page" ref={page} onMouseMove={hover} onMouseLeave={() => setMark(null)} onClick={(e) => { const hit = under(e); if (hit) open(hit.session ? 'session' : 'section', hit.id); }}>
            <div inert>
              {at === 'privacy' ? <PrivacyPage site={buildSite(shown)} /> : service ? <ServicePage site={buildSite(shown)} page={service} /> : <Site content={shown} preview openId={openId} />}
            </div>
            {mark && <div className="a-mark" style={{ top: mark.top, left: mark.left, width: mark.width, height: mark.height }} aria-hidden="true"><span>{mark.name}</span></div>}
          </div>
        </div>
      </div>
    </aside>
  );
}
