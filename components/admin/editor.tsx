import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { uploadPhoto } from '@/app/admin/actions';
import { BLANK, CARDS, digits, link, type Content, type Photo } from '@/lib/content';
import { changeYear, getAt, setAt } from '@/lib/draft';
import type { Message } from '@/lib/feedback';
import { Icon } from '../Icon';
import { CardArt } from '../site/Art';
import { shrink } from './shrink';

export type View = 'home' | 'bookings' | 'sessions' | 'page' | 'photos' | 'contact' | 'section' | 'session';

/** What every box in the admin can use. "at" is a place in the content, like "hero.title" or "facts.items.0.a". */
export type Editor = {
  draft: Content;
  /** Changes one value */
  put: (at: string, value: unknown) => void;
  /** Changes anything in one step */
  change: (make: (c: Content) => Content) => void;
  go: (view: View, id?: string) => void;
  /** Scrolls the preview to a part of the website, by CSS selector */
  look: (selector: string) => void;
  /** A short message at the bottom of the screen */
  say: (text: string) => void;
  /** The open item of a list, like "facts.items.0" */
  item: string;
  openItem: (id: string) => void;
  /** Feedback from visitors that is not on the website */
  messages: Message[];
  removeMessage: (id: string) => void;
};

/** Asks once more before something is deleted for good */
export function Sure({ ask, yes, no }: { ask: string; yes: () => void; no: () => void }) {
  return <div className="a-sure" role="alert"><p>{ask}</p><button type="button" className="a-btn" onClick={yes}>Delete</button><button type="button" className="a-btn2" onClick={no}>Keep it</button></div>;
}
export const EditorContext = createContext<Editor | null>(null);
export const useEditor = () => useContext(EditorContext)!;

type Box = { at: string; label: string; help?: string; hint?: string };

const Label = ({ children }: { children: ReactNode }) => <span className="a-lab">{children}</span>;
const Help = ({ children }: { children?: ReactNode }) => (children ? <span className="a-help">{children}</span> : null);

export function Text({ at, label, help, hint }: Box) {
  const { draft, put } = useEditor();
  return (
    <label className="a-f"><Label>{label}</Label>
      <input className="a-in" type="text" value={getAt(draft, at)} placeholder={hint} onChange={(e) => put(at, e.target.value)} />
      <Help>{help}</Help>
    </label>
  );
}

export function Area({ at, label, help, hint }: Box) {
  const { draft, put } = useEditor();
  const value: string = getAt(draft, at);
  const rows = value.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 74)), 1);
  return (
    <label className="a-f"><Label>{label}</Label>
      <textarea className="a-in" rows={Math.min(14, rows)} value={value} placeholder={hint} onChange={(e) => put(at, e.target.value)} />
      <Help>{help}</Help>
    </label>
  );
}

/** A web address. It must be a real https link, because visitors press it. */
export function Link({ at, label, hint }: Box) {
  const { draft, put } = useEditor();
  const value: string = getAt(draft, at);
  const wrong = value.trim() !== '' && !link(value);
  return (
    <label className="a-f"><Label>{label}</Label>
      <input className="a-in" type="url" inputMode="url" value={value} placeholder={hint} aria-invalid={wrong}
        onChange={(e) => put(at, e.target.value)} onBlur={() => link(value) && link(value) !== value && put(at, link(value))} />
      {wrong && <span className="a-wrong">This is not a full web address yet. Copy the whole link from the app or the address bar.</span>}
    </label>
  );
}

export function Phone({ at, label, help }: Box) {
  const { draft, put } = useEditor();
  return (
    <label className="a-f"><Label>{label}</Label>
      <input className="a-in" type="tel" value={getAt(draft, at)} onChange={(e) => put(at, digits(e.target.value).slice(0, 15))} />
      <Help>{help}</Help>
    </label>
  );
}

/** The end of a page's address: small letters, numbers and hyphens */
export function Address({ at, label, help, hint }: Box) {
  const { draft, put } = useEditor();
  return (
    <label className="a-f"><Label>{label}</Label>
      <input className="a-in" type="text" autoCapitalize="none" spellCheck={false} value={getAt(draft, at)} placeholder={hint}
        onChange={(e) => put(at, e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 40))} />
      <Help>{help}</Help>
    </label>
  );
}

/** Rupees or dollars. An empty box means no price in that currency. */
export function Price({ at, sign, label, small, onFocus }: { at: string; sign: '₹' | '$'; label: string; small?: string; onFocus?: () => void }) {
  const { draft, put } = useEditor();
  const box = (
    <span className="a-money"><span aria-hidden="true">{sign}</span>
      <input className="a-in" type="text" inputMode="numeric" aria-label={small ? undefined : label} value={getAt(draft, at)} onFocus={onFocus}
        onChange={(e) => { const n = digits(e.target.value).slice(0, 7); put(at, n ? Number(n) : ''); }} />
    </span>
  );
  return small ? <label className="a-f"><Label>{small}</Label>{box}</label> : box;
}

export function Switch({ on, label, flip }: { on: boolean; label: string; flip: () => void }) {
  return <button type="button" className="a-sw" role="switch" aria-checked={on} aria-label={label} onClick={flip}><span /></button>;
}

export function Toggle({ at, label, help }: Box) {
  const { draft, put } = useEditor();
  const on: boolean = getAt(draft, at);
  return <div className="a-tog"><span className="a-grow"><span className="a-lab">{label}</span><Help>{help}</Help></span><Switch on={on} label={label} flip={() => put(at, !on)} /></div>;
}

/** A few choices, all in view */
export function Pills({ at, label, options }: Box & { options: [string, string][] }) {
  const { draft, put } = useEditor();
  const now = getAt(draft, at);
  return (
    <div className="a-f" role="radiogroup" aria-label={label}><Label>{label}</Label>
      <div className="a-pills">{options.map(([id, name]) => <button key={id} type="button" className="a-pill" role="radio" aria-checked={id === now} onClick={() => put(at, id)}>{name}</button>)}</div>
    </div>
  );
}

/** Any number of choices, kept as ids with spaces between them */
export function Several({ at, label, options }: Box & { options: [string, string][] }) {
  const { draft, put } = useEditor();
  const now: string[] = getAt(draft, at).split(' ');
  const flip = (id: string) => options.map(([o]) => o).filter((o) => now.includes(o) !== (o === id)).join(' ');
  return (
    <div className="a-f" role="group" aria-label={label}><Label>{label}</Label>
      <div className="a-pills">{options.map(([id, name]) => <button key={id} type="button" className="a-pill" role="checkbox" aria-checked={now.includes(id)} onClick={() => put(at, flip(id))}>{name}</button>)}</div>
    </div>
  );
}

/** A long list of choices */
export function Choose({ at, label, options }: Box & { options: [string, string][] }) {
  const { draft, put } = useEditor();
  const now: string = getAt(draft, at);
  return (
    <label className="a-f"><Label>{label}</Label>
      <select className="a-in" value={now} onChange={(e) => put(at, e.target.value)}>
        {!options.some(([id]) => id === now) && <option value={now}>Choose one</option>}
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

/** The next year replaces the old one everywhere it is written */
export function Year() {
  const { draft, change } = useEditor();
  const [typing, setTyping] = useState<string | null>(null);
  return (
    <label className="a-f"><Label>Year</Label>
      <input className="a-in" type="text" inputMode="numeric" value={typing ?? draft.year.year} onBlur={() => setTyping(null)}
        onChange={(e) => {
          const to = digits(e.target.value).slice(0, 4);
          setTyping(to.length === 4 ? null : to);
          if (to.length === 4 && to !== draft.year.year) change((c) => changeYear(c, c.year.year, to));
        }} />
      <Help>Type the next year and it changes everywhere on the website.</Help>
    </label>
  );
}

export function PhotoBox({ at, label }: { at: string; label: string }) {
  const { draft, put, change, look, say } = useEditor();
  const [sending, setSending] = useState(false);
  const photo: Photo = getAt(draft, at);
  const show = () => look(`[data-pic="${at}"]`);

  async function choose(file?: File) {
    if (!file) return;
    setSending(true);
    try {
      const form = new FormData();
      form.set('photo', await shrink(file), 'photo');
      const result = await uploadPhoto(form);
      if (!result.ok) return say(result.why === 'signin' ? 'You have been signed out. Sign in again, then add the photo.' : 'That photo could not be used. Please choose another one.');
      const next: Photo = { src: result.src, alt: '', y: 50 };
      // the drawn chakras were placed for the first photo only
      if (at === 'chakra.photo') change((c) => ({ ...c, chakra: { ...c.chakra, dots: false, photo: next } }));
      else change((c) => setAt(c, at, next));
      show();
      say('Photo changed. Say what it shows, then update the website.');
    } catch (e) {
      say(e instanceof Error && e.name === 'NotAPhoto' ? 'That file could not be opened. Please choose a JPG or PNG photo.' : 'The photo could not be sent. Check the internet and try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="a-ph">
      <img src={photo.src} alt="" style={{ objectPosition: `50% ${photo.y}%` }} />
      <div className="a-ph-side">
        <div className="a-ph-top"><Label>{label}</Label>
          <label className="a-btn2 a-file">{sending ? 'Sending…' : 'Change photo'}<input type="file" accept="image/*" disabled={sending} aria-label={'Change photo: ' + label} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ''; }} /></label>
        </div>
        <label className="a-f"><Label>What the photo shows</Label><input className="a-in" type="text" value={photo.alt} placeholder="Ritashu holding tarot cards" onFocus={show} onChange={(e) => put(at + '.alt', e.target.value)} /></label>
        <label className="a-f"><Label>Move the photo up or down</Label><input className="a-range" type="range" min="0" max="100" value={photo.y} onFocus={show} onChange={(e) => put(at + '.y', Number(e.target.value))} /></label>
      </div>
    </div>
  );
}

/** Picture for a session card */
export function CardPicker({ at }: { at: string }) {
  const { draft, put } = useEditor();
  const now = getAt(draft, at);
  return (
    <div className="a-f" role="radiogroup" aria-label="Card picture"><Label>Card picture</Label>
      <div className="a-arts">{CARDS.map(([id, name]) => <button key={id} type="button" className="a-art" role="radio" aria-checked={id === now} aria-label={name} onClick={() => put(at, id)}><CardArt name={id} /></button>)}</div>
    </div>
  );
}

/** A button that leads to another screen */
export function Go({ to, id, children }: { to: View; id?: string; children: ReactNode }) {
  const { go } = useEditor();
  return <button type="button" className="a-go" onClick={() => go(to, id)}><span className="a-grow">{children}</span><Icon name="next" size={18} width={2} /></button>;
}

type ListProps<T> = {
  /** A list in the content that has an empty item in BLANK (lib/content.ts) */
  at: string;
  label: string;
  add: string;
  name: (item: T) => string;
  small: (item: T) => string;
  /** New items go first: for feedback and videos */
  newestFirst?: boolean;
  /** The boxes of one item. "at" is that item's place in the content. */
  children: (at: string, item: T) => ReactNode;
};

/** A list whose items open, move, and can be added or deleted */
export function List<T>({ at, label, add, name, small, newestFirst = false, children }: ListProps<T>) {
  const { draft, change, item, openItem } = useEditor();
  const id = useId();
  const items: T[] = getAt(draft, at);
  const set = (make: (items: T[]) => T[]) => change((c) => setAt(c, at, make(getAt(c, at))));
  const swap = (i: number, j: number) => {
    set((all) => all.map((x, n) => (n === i ? all[j] : n === j ? all[i] : x)));
    openItem(`${at}.${j}`);
  };
  const addOne = () => {
    set((all) => (newestFirst ? [BLANK[at] as T, ...all] : [...all, BLANK[at] as T]));
    openItem(`${at}.${newestFirst ? 0 : items.length}`);
  };
  const addButton = <button type="button" className="a-btn2" onClick={addOne}><Icon name="plus" size={18} width={2} />{add}</button>;
  return (
    <section className="a-list" aria-labelledby={id}>
      <div className="a-list-top"><h2 className="a-h2" id={id}>{label}</h2>{newestFirst && addButton}</div>
      {items.map((it, i) => {
        const place = `${at}.${i}`, open = item === place;
        return (
          <div key={i} className="a-item">
            <button type="button" className="a-open" aria-expanded={open} onClick={() => openItem(open ? '' : place)}>
              <span className="a-grow"><span className="a-name">{name(it) || 'New'}</span>{!open && <span className="a-small">{small(it)}</span>}</span>
              <span className="a-chev"><Icon name="fold" size={20} width={1.8} /></span>
            </button>
            {open && (
              <div className="a-inner">
                {children(place, it)}
                <div className="a-acts">
                  {i > 0 && <button type="button" className="a-link" onClick={() => swap(i, i - 1)}><Icon name="up" size={18} width={1.8} />Move up</button>}
                  {i < items.length - 1 && <button type="button" className="a-link" onClick={() => swap(i, i + 1)}><Icon name="lower" size={18} width={1.8} />Move down</button>}
                  <button type="button" className="a-link a-right" onClick={() => { set((all) => all.filter((_, n) => n !== i)); openItem(''); }}><Icon name="trash" size={18} />Delete</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
      {!newestFirst && <div className="a-list-end">{addButton}</div>}
    </section>
  );
}
