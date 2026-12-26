import { useEffect, useState, type FormEvent } from 'react';
import { replyLink, STATUSES, when, whenInIndia, type Booking } from '@/lib/booking';
import { BLANK, ORIGINAL, type Content, type Group, type Session } from '@/lib/content';
import { partName } from '@/lib/draft';
import { GROUP_NAMES, groupName, money } from '@/lib/view';
import { Icon, type IconName } from '../Icon';
import { CardArt } from '../site/Art';
import { Area, CardPicker, Pills, Price, Switch, Text, Toggle, useEditor } from './editor';
import { changePassword, myEmail } from './session';
import type { Bookings } from './useBookings';

// ---- Home

export function Home({ bookings }: { bookings: Bookings }) {
  const { draft, go, change, openItem } = useEditor();
  const addTo = (part: 'feedback' | 'watch') => () => {
    change((c) => ({ ...c, [part]: { ...c[part], items: [BLANK[part + '.items'], ...c[part].items] } }));
    go('section', part);
    openItem(part + '.items.0');
  };
  const tasks: [string, IconName, () => void][] = [
    ['Change a price', 'price', () => go('sessions')],
    ['Add client feedback', 'heart', addTo('feedback')],
    ['Add a YouTube video', 'play', addTo('watch')],
    ['Change a photo', 'photos', () => go('photos')],
    [`Update the ${draft.year.year} prediction`, 'moon', () => go('section', 'year')],
    ['Change words on the page', 'words', () => go('page')],
    ['Edit questions and answers', 'ask', () => go('section', 'questions')],
    ['Change phone or links', 'contact', () => go('contact')],
  ];
  return (
    <>
      <p className="a-intro">Change anything on the website here. Check it in the preview, then press Update website.</p>
      <div className="a-tasks">
        {tasks.map(([name, icon, act]) => <button key={icon} type="button" className="a-task" onClick={act}><span className="a-dot"><Icon name={icon} /></span><span className="a-grow">{name}</span><Icon name="next" size={18} width={2} /></button>)}
      </div>
      <div className="a-row a-requests"><h2 className="a-h2">Booking requests</h2>{bookings.list.length > 2 && <button type="button" className="a-link" onClick={() => go('bookings')}>See all</button>}</div>
      <BookingList bookings={bookings} show={2} />
    </>
  );
}

// ---- Bookings

const EXAMPLE: Booking = {
  id: '', name: 'Example request', phone: '', session: 'Tarot, 30 minutes', price: money(ORIGINAL.sessions[1]), date: '2027-01-02', time: '18:30',
  zone: '', lang: 'Hindi', birth: '', note: 'Should I change my job this year?', status: 'New',
};

export function BookingList({ bookings, show = Infinity }: { bookings: Bookings; show?: number }) {
  const { list, state, more, load } = bookings;
  if (state === 'loading') return <p className="a-intro">Loading the requests…</p>;
  if (state === 'failed') return <div><p className="a-intro">The requests could not be loaded.</p><button type="button" className="a-btn2" onClick={() => load()}>Try again</button></div>;
  if (!list.length) return <><p className="a-intro a-example">No requests yet. When someone fills the booking form, it comes to WhatsApp and is kept here too, like this:</p><Request booking={EXAMPLE} /></>;
  return (
    <>
      {list.slice(0, show).map((b) => <Request key={b.id} booking={b} bookings={bookings} />)}
      {more && list.length <= show && <button type="button" className="a-btn2 a-older" onClick={() => load(list[list.length - 1].id)}>Show older requests</button>}
    </>
  );
}

function Request({ booking: b, bookings }: { booking: Booking; bookings?: Bookings }) {
  const [sure, setSure] = useState(false);
  return (
    <article className="a-req">
      <div className="a-req-top">
        <div className="a-req-who"><h3>{b.name}</h3><span className="a-mute">{when(b)}</span></div>
        {bookings && <button type="button" className="a-ico" aria-label="Delete this request" onClick={() => setSure(!sure)}><Icon name="trash" size={22} /></button>}
      </div>
      {whenInIndia(b) && <p><b>In India:</b> {whenInIndia(b)}</p>}
      <p><b className="a-rose">{b.session}</b>, {b.price}</p>
      <p className="a-mute">{[b.phone, b.lang].filter(Boolean).join(', ')}</p>
      {b.birth && <p className="a-req-more"><b>Birth details:</b> {b.birth}</p>}
      {b.note && <p className="a-req-more">“{b.note}”</p>}
      {bookings && sure && (
        <div className="a-sure" role="alert"><p>Delete this request for good?</p><button type="button" className="a-btn" onClick={() => bookings.remove(b.id)}>Delete</button><button type="button" className="a-btn2" onClick={() => setSure(false)}>Keep it</button></div>
      )}
      {bookings && !sure && (
        <div className="a-req-acts">
          <a className="a-btn" href={replyLink(b)} target="_blank" rel="noopener"><Icon name="chat" size={20} />Reply on WhatsApp</a>
          <div className="a-pills" role="radiogroup" aria-label="Status">{STATUSES.map((s) => <button key={s} type="button" className="a-pill" role="radio" aria-checked={s === b.status} onClick={() => bookings.setStatus(b.id, s)}>{s}</button>)}</div>
        </div>
      )}
    </article>
  );
}

// ---- Sessions and prices

export function Sessions() {
  const { draft, put, change, go, look } = useEditor();
  const shelves = GROUP_NAMES.map(([group]) => ({ group, items: draft.sessions.map((s, i) => ({ s, i })).filter(({ s }) => s.group === group) })).filter((g) => g.items.length);
  const add = () => {
    const id = 'n' + Date.now().toString(36);
    change((c) => ({ ...c, sessions: [...c.sessions, { ...(BLANK.sessions as Session), id }] }));
    go('session', id);
  };
  return (
    <>
      <p className="a-intro">Change a price once and it changes everywhere on the website. Leave both prices empty to show “Price on WhatsApp”.</p>
      {shelves.map(({ group, items }) => (
        <section key={group} className="a-shelf">
          <h2 className="a-h2">{groupName(group, draft.year.year)}</h2>
          {items.map(({ s, i }) => {
            const name = s.name || 'New session', show = () => look(`[data-svc="${s.id}"]`);
            return (
              <div key={s.id} className={s.on ? 'a-ses' : 'a-ses a-off'}>
                <CardArt name={s.art} className="a-thumb" />
                <button type="button" className="a-edit" aria-label={'Edit ' + name} onClick={() => go('session', s.id)}>
                  <span className="a-grow"><span className="a-name">{name}</span><span className="a-small">{s.on ? s.time || s.about : 'Hidden from the website'}</span></span><span className="a-ed">Edit</span>
                </button>
                <div className="a-inr"><Price at={`sessions.${i}.inr`} sign="₹" label={name + ', price in rupees'} onFocus={show} /></div>
                <div className="a-usd"><Price at={`sessions.${i}.usd`} sign="$" label={name + ', price in dollars'} onFocus={show} /></div>
                <Switch on={s.on} label={`Show ${name} on the website`} flip={() => put(`sessions.${i}.on`, !s.on)} />
              </div>
            );
          })}
        </section>
      ))}
      <button type="button" className="a-btn2 a-add" onClick={add}><Icon name="plus" size={18} width={2} />Add a session</button>
    </>
  );
}

export function SessionEditor({ id, back }: { id: string; back: () => void }) {
  const { draft, change, say } = useEditor();
  const i = draft.sessions.findIndex((s) => s.id === id), s = draft.sessions[i];
  if (!s) return <p className="a-intro">This session is no longer in the list.</p>;
  const at = 'sessions.' + i, short = s.group === 'tarot' || s.group === 'year';
  // moving up or down stays inside its own group
  const mates = draft.sessions.flatMap((x, n) => (x.group === s.group ? [n] : [])), here = mates.indexOf(i);
  const swap = (j: number) => change((c) => ({ ...c, sessions: c.sessions.map((x, n) => (n === i ? c.sessions[j] : n === j ? c.sessions[i] : x)) }));
  const groups = GROUP_NAMES.map(([g, name]): [Group, string] => [g, g === 'year' ? draft.year.year : name]);
  return (
    <>
      <Toggle at={at + '.on'} label="Show on the website" />
      <Text at={at + '.name'} label="Name" />
      <div className="a-two"><Price at={at + '.inr'} sign="₹" label="Price in rupees" small="Price in rupees" /><Price at={at + '.usd'} sign="$" label="Price in dollars" small="Price in dollars" /></div>
      {!short && <Text at={at + '.time'} label="Length" hint="40 minutes" />}
      <Area at={at + '.about'} label={short ? 'Short line' : 'What it is'} />
      {!short && <><Text at={at + '.good'} label="Good for" /><Text at={at + '.ready'} label="Keep ready" /></>}
      <Pills at={at + '.group'} label="Shown under" options={groups} />
      {s.group !== 'year' && <CardPicker at={at + '.art'} />}
      <Toggle at={at + '.birth'} label="Ask for birth date, time and place" />
      <Toggle at={at + '.adult'} label="Mark as 18+" />
      <div className="a-acts a-acts-line">
        {here > 0 && <button type="button" className="a-link" onClick={() => swap(mates[here - 1])}><Icon name="up" size={18} />Move up</button>}
        {here < mates.length - 1 && <button type="button" className="a-link" onClick={() => swap(mates[here + 1])}><Icon name="lower" size={18} />Move down</button>}
        <button type="button" className="a-link" onClick={() => { back(); change((c) => ({ ...c, sessions: c.sessions.filter((x) => x.id !== id) })); say('Session deleted. Undo brings it back.'); }}><Icon name="trash" size={18} />Delete this session</button>
      </div>
    </>
  );
}

// ---- Page sections

export function PageParts() {
  const { draft, change, go, look, say } = useEditor();
  const { order, facts } = draft;
  const name = (id: string) => partName(id, draft.year.year);
  const move = (i: number, j: number) => {
    change((c) => ({ ...c, order: c.order.map((o, n) => (n === i ? c.order[j] : n === j ? c.order[i] : o)) }));
    look(`[data-sec="${order[i].id}"]`);
  };
  const setOn = (i: number) => change((c) => ({ ...c, order: c.order.map((o, n) => (n === i ? { ...o, on: !o.on } : o)) }));
  const row = (id: string, small: string, on = true, extra: { i?: number; flip?: () => void } = {}) => (
    <div key={id} className={on ? 'a-part' : 'a-part a-off'}>
      <button type="button" className="a-edit" onClick={() => go('section', id)}><span className="a-grow"><span className="a-name">{name(id)}</span><span className="a-small">{on ? small : 'Hidden from the website'}</span></span><span className="a-ed">Edit</span></button>
      <span className="a-move">{extra.i !== undefined && extra.i > 0 && <button type="button" className="a-ico" aria-label={`Move ${name(id)} up`} onClick={() => move(extra.i!, extra.i! - 1)}><Icon name="up" size={20} width={1.8} /></button>}</span>
      <span className="a-move">{extra.i !== undefined && extra.i < order.length - 1 && <button type="button" className="a-ico" aria-label={`Move ${name(id)} down`} onClick={() => move(extra.i!, extra.i! + 1)}><Icon name="lower" size={20} width={1.8} /></button>}</span>
      <span className="a-swbox">{extra.flip && <Switch on={on} label={'Show ' + name(id)} flip={extra.flip} />}</span>
    </div>
  );
  return (
    <>
      <p className="a-intro">These are the parts of the website, from top to bottom. Open one to change its words and photos, move it, or switch it off.</p>
      <div className="a-parts">
        {row('site', draft.site.short)}
        {row('hero', draft.hero.title)}
        {row('facts', facts.items.map((f) => f.a).join(', '), facts.on, { flip: () => change((c) => ({ ...c, facts: { ...c.facts, on: !c.facts.on } })) })}
        {order.map((o, i) => row(o.id, draft[o.id].title, o.on, { i, flip: o.id === 'book' ? undefined : () => setOn(i) }))}
        {row('footer', draft.footer.text)}
      </div>
      <button type="button" className="a-link a-original" onClick={() => { change((): Content => ORIGINAL); say('Everything is back to the original. Update the website to keep it, or press Undo.'); }}><Icon name="undo" size={18} width={1.8} />Put everything back to the original</button>
    </>
  );
}

/** The switch at the top of a section's editor */
export function ShowSection({ id }: { id: string }) {
  const { draft } = useEditor();
  if (id === 'facts') return <Toggle at="facts.on" label="Show on the website" />;
  const i = draft.order.findIndex((o) => o.id === id);
  return i < 0 || id === 'book' ? null : <Toggle at={`order.${i}.on`} label="Show on the website" />;
}

// ---- Password

const NOT_CHANGED = {
  wrong: 'The password you use now is not right. Try again.',
  signin: 'You have been signed out. Sign in again, then change the password.',
  failed: 'This did not work. Check the internet, wait a minute and try again.',
};

export function Password({ back }: { back: () => void }) {
  const { say } = useEditor();
  const [email, setEmail] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState('');
  useEffect(() => { myEmail().then(setEmail, () => {}); }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = new FormData(e.currentTarget);
    setBusy(true);
    setWrong('');
    const result = await changePassword(String(typed.get('now')), String(typed.get('next')));
    setBusy(false);
    if (result !== 'changed') return setWrong(NOT_CHANGED[result]);
    say('Password changed. Use the new one the next time you sign in.');
    back();
  }

  const box = { className: 'a-in', type: show ? 'text' : 'password', required: true, autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false };
  return (
    <form className="a-form" onSubmit={submit}>
      <p className="a-intro">Choose a new password for your admin. You need it the next time you sign in{email && ' as ' + email}.</p>
      {/* tells the phone which saved password to update */}
      <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
      <label className="a-f"><span className="a-lab">Password you use now</span>
        <input {...box} name="now" autoComplete="current-password" />
        <span className="a-help">Forgot it? Sign out, then press “Forgot the password?”</span>
      </label>
      <label className="a-f"><span className="a-lab">New password</span>
        <input {...box} name="next" autoComplete="new-password" minLength={10} />
        <span className="a-help">At least 10 characters. A short sentence works well.</span>
      </label>
      <div className="a-tog"><span className="a-lab a-grow">Show what I type</span><Switch on={show} label="Show what I type" flip={() => setShow(!show)} /></div>
      {wrong && <p className="a-wrong" role="alert">{wrong}</p>}
      <div><button type="submit" className="a-btn" disabled={busy}>{busy ? 'One moment…' : 'Save new password'}</button></div>
    </form>
  );
}
