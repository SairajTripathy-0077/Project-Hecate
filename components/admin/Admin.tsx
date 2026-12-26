'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Content, Stamps } from '@/lib/content';
import { partName } from '@/lib/draft';
import { Icon, type IconName } from '../Icon';
import { Art } from '../site/Art';
import { EditorContext, type Editor, type View } from './editor';
import { Preview, type Target } from './Preview';
import { BookingList, Home, PageParts, Password, SessionEditor, Sessions, ShowSection } from './screens';
import { Contact, EDITORS, Photos } from './sections';
import { keepSignedIn, signOut } from './session';
import { useBookings } from './useBookings';
import { useDraft } from './useDraft';
import { useMedia, useScreen } from './useScreen';

const PLACES: { view: View; name: string; short: string; icon: IconName }[] = [
  { view: 'home', name: 'Home', short: 'Home', icon: 'home' },
  { view: 'bookings', name: 'Bookings', short: 'Bookings', icon: 'bookings' },
  { view: 'sessions', name: 'Sessions and prices', short: 'Sessions', icon: 'cards' },
  { view: 'page', name: 'Page sections', short: 'Page', icon: 'page' },
  { view: 'photos', name: 'Photos', short: 'Photos', icon: 'photos' },
  { view: 'contact', name: 'Contact and links', short: 'Contact', icon: 'contact' },
];

/** Where the preview should be for each screen */
const aimFor = (view: View, id: string) =>
  ({ section: id === 'site' ? '.top' : `[data-sec="${id}"]`, session: `[data-svc="${id}"]`, sessions: '[data-sec="tarot"]', contact: '[data-sec="about"]', home: '', bookings: '', page: '', password: '', photos: '[data-pic="hero.photo"]' })[view];

export function Admin({ content, stamps, practice }: { content: Content; stamps: Stamps; practice: boolean }) {
  const work = useDraft({ content, stamps });
  const { draft, put, change } = work;
  const { view, id, see, go: open, back, openPreview } = useScreen();
  const wide = useMedia('(min-width: 1080px)');

  const [toast, setToast] = useState('');
  const hide = useRef(0);
  const say = useCallback((text: string) => {
    clearTimeout(hide.current);
    setToast(text);
    hide.current = window.setTimeout(() => setToast(''), 5000);
  }, []);
  const [newer, setNewer] = useState(false);
  const [item, openItem] = useState('');
  const [target, setTarget] = useState<Target>({ selector: '', n: 0 });
  const look = useCallback((selector: string) => setTarget((t) => ({ selector, n: t.n + 1 })), []);
  const pane = useRef<HTMLElement>(null);
  const bookings = useBookings(say);

  // a new screen starts at its top, and the preview moves to the same part of the website
  const tapped = useRef(false);
  useEffect(() => {
    if (pane.current) pane.current.scrollTop = 0;
    if (!tapped.current && aimFor(view, id)) look(aimFor(view, id));
    tapped.current = false;
  }, [view, id, look]);

  const go = useCallback((view: View, id = '') => { openItem(''); open(view, id); }, [open]);
  useEffect(() => { if (!practice) void keepSignedIn(); }, [practice]);
  useEffect(() => { if (work.restored) say('Your unsaved changes from last time are back.'); }, [work.restored, say]);

  async function publish(force = false) {
    const result = await work.save(force);
    if (!result) return;
    setNewer(!result.ok && result.why === 'newer');
    if (result.ok) say('Website updated');
    else if (result.why === 'signin') say('You have been signed out. Sign in again, your changes are kept on this device.');
    else if (result.why === 'check') say(result.text!);
    else if (result.why !== 'newer') say('This could not be saved. Check the internet, reload the page and try again. Your changes are kept.');
  }

  const editor = useMemo<Editor>(() => ({ draft, put, change, go, look, say, item, openItem }), [draft, put, change, go, look, say, item]);
  const session = view === 'session' ? draft.sessions.find((s) => s.id === id) : undefined;
  const Section = view === 'section' ? EDITORS[id as keyof typeof EDITORS] : undefined;
  const nested = view === 'section' || view === 'session';
  const title = nested ? (session ? session.name || 'New session' : partName(id, draft.year.year)) : view === 'home' ? 'Namaste, Ritashu' : view === 'password' ? 'Change password' : PLACES.find((p) => p.view === view)!.name;
  const here = view === 'section' ? 'page' : view === 'session' ? 'sessions' : view;
  const n = work.changes;
  const status = work.saving ? 'Updating the website…' : n ? `${n} ${n === 1 ? 'change' : 'changes'} not on the website yet` : 'Website is up to date';
  const count = bookings.fresh ? <span className="a-count" aria-label={bookings.fresh + ' new'}>{bookings.fresh}</span> : null;
  const update = <button type="button" className="a-btn" disabled={!n || work.saving} onClick={() => publish()}>Update website</button>;
  const website = <a className="a-link" href="/" target="_blank"><Icon name="out" size={18} />Open website</a>;

  return (
    <EditorContext value={editor}>
      <div className="adm">
        <div className="a-shell">
          <nav className="a-side" aria-label="Admin">
            <p className="a-brand"><Art name="lotus" />Ritashu</p>
            {PLACES.map((p) => (
              <button key={p.view} type="button" className="a-nav" aria-current={here === p.view ? 'page' : undefined} onClick={() => go(p.view)}>
                <Icon name={p.icon} size={22} /><span className="a-long">{p.name}</span><span className="a-abbr">{p.short}</span>{p.view === 'bookings' && count}
              </button>
            ))}
            <a className="a-nav a-first-low" href="/" target="_blank"><Icon name="out" size={22} /><span className="a-long">Open website</span><span className="a-abbr">Website</span></a>
            {!practice && <button type="button" className="a-nav" aria-current={here === 'password' ? 'page' : undefined} onClick={() => go('password')}><Icon name="lock" size={22} /><span className="a-long">Change password</span><span className="a-abbr">Password</span></button>}
            {!practice && <button type="button" className="a-nav" onClick={signOut}><Icon name="leave" size={22} /><span>Sign out</span></button>}
          </nav>

          <div className="a-work">
            {practice && <p className="a-practice"><b>Practice copy.</b> Changes here stay on this computer.</p>}
            <header className="a-top">
              {(nested || view === 'photos' || view === 'contact' || view === 'password') && <button type="button" className={nested ? 'a-ico' : 'a-ico a-only-phone'} aria-label="Back" onClick={back}><Icon name="back" width={1.8} /></button>}
              <div className="a-grow"><h1 className="a-h1">{title}</h1><p className="a-state" role="status">{status}</p></div>
              <div className="a-pub">
                {n > 0 && work.canUndo && <button type="button" className="a-btn2 a-undo" aria-label="Undo" onClick={work.undo}><Icon name="undo" size={18} width={1.8} /><span>Undo</span></button>}
                {update}
              </div>
              <button type="button" className="a-see" onClick={openPreview}><Icon name="eye" size={22} />Preview</button>
            </header>
            {newer && (
              <div className="a-newer" role="alert">
                <p>The website was changed on another phone or computer after you opened this page.</p>
                <button type="button" className="a-btn2" onClick={work.reload}>Load the newest version</button>
                <button type="button" className="a-link" onClick={() => publish(true)}>Use mine instead</button>
              </div>
            )}
            <main className="a-body" ref={pane}>
              {view === 'home' && <><Home bookings={bookings} /><div className="a-foot">{website}{!practice && <><button type="button" className="a-link" onClick={() => go('password')}><Icon name="lock" size={18} />Change password</button><button type="button" className="a-link" onClick={signOut}><Icon name="leave" size={18} />Sign out</button></>}</div></>}
              {view === 'bookings' && <BookingList bookings={bookings} />}
              {view === 'sessions' && <Sessions />}
              {view === 'page' && <PageParts />}
              {!['home', 'bookings', 'sessions', 'page'].includes(view) && (
                <div className="a-form">
                  {view === 'session' && <SessionEditor id={id} back={back} />}
                  {Section && <><ShowSection id={id} /><Section /></>}
                  {view === 'photos' && <Photos />}
                  {view === 'contact' && <Contact />}
                  {view === 'password' && <Password back={back} />}
                </div>
              )}
            </main>
            {n > 0 && (
              <div className="a-savebar"><p>{status}</p>{work.canUndo && <button type="button" className="a-ico" aria-label="Undo" onClick={work.undo}><Icon name="undo" size={22} width={1.8} /></button>}{update}</div>
            )}
            <nav className="a-tabs" aria-label="Admin">
              {PLACES.slice(0, 4).map((p) => (
                <button key={p.view} type="button" className="a-tab" aria-current={here === p.view ? 'page' : undefined} onClick={() => go(p.view)}>
                  <span className="a-pinned"><Icon name={p.icon} />{p.view === 'bookings' && count}</span>{p.short}
                </button>
              ))}
            </nav>
          </div>

          {(wide || see) && <Preview draft={draft} target={target} openId={view === 'session' ? id : ''} full={see && !wide} close={back} open={(v, i) => { tapped.current = v !== view || i !== id; go(v, i); }} />}
        </div>
        {toast && <p className="a-toast" role="status">{toast}</p>}
      </div>
    </EditorContext>
  );
}
