import { useEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { sendBooking } from '@/app/booking';
import { LANGUAGES, whatsappMessage, type BookingForm } from '@/lib/booking';
import type { SectionProps } from '../Site';
import { Icon } from '../../Icon';
import { Art, Ornament } from '../Art';
import { Stars } from '../Stars';
import { BOOK_STARS } from '../star-places';

export function Booking(props: SectionProps) {
  const { site } = props;
  const { book } = site.c;
  return (
    <section className="book on-rose">
      <Stars at={BOOK_STARS} />
      <div className="wrap split">
        <div className="book-words center">
          <h2 className="title">{book.title}</h2>
          <Ornament />
          <p className="lead">{book.text}</p>
          <a className="btn line" href={site.hello}><Icon name="chat" />{site.phone}</a>
          <div className="book-lamps" aria-hidden="true"><Art name="diya" /><Art name="diya" /><Art name="diya" /></div>
        </div>
        <Form {...props} />
      </div>
    </section>
  );
}

function Form({ site, chosen, choose }: SectionProps) {
  const session = site.byId(chosen);
  // Both are remembered for one session, so choosing another one closes the list and clears the old message.
  const [pickingFor, setPickingFor] = useState<string | null>(null);
  const [written, setWritten] = useState({ session: '', text: '' });
  const [warn, setWarn] = useState(false);
  const [today, setToday] = useState('');
  const sessionBox = useRef<HTMLDivElement>(null);
  const readyBox = useRef<HTMLDivElement>(null);
  useEffect(() => setToday(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)), []);

  const picking = pickingFor === chosen;
  const message = session && written.session === session.id ? written.text : '';

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session) {
      // The message and the list are far above the button, so on a phone nobody would see them.
      // They are put on the page first: on a tall screen there is no room to scroll before that.
      flushSync(() => { setWarn(true); setPickingFor(chosen); });
      sessionBox.current?.scrollIntoView();
      return;
    }
    const data = new FormData(e.currentTarget);
    const get = (name: string) => String(data.get(name) ?? '').trim();
    const form: BookingForm = {
      session: session.id, name: get('name'), phone: get('phone'), birth: get('birth'), date: get('date'), time: get('time'),
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone, lang: get('lang'), note: get('note'), website: get('website'),
    };
    const text = whatsappMessage(form, session.label, session.price);
    // The box with the WhatsApp button opens below this one. The page moves only when the box is not fully on the screen.
    flushSync(() => setWritten({ session: session.id, text }));
    readyBox.current?.scrollIntoView({ block: 'nearest' });
    if (text === message) return;
    // The request is also kept for the admin. If that fails, the WhatsApp message still works.
    sendBooking(form).catch(() => {});
  }

  return (
    <form className="form" onSubmit={send}>
      <div><label htmlFor="f-name">Your name</label><input className="box" id="f-name" name="name" required maxLength={100} autoComplete="name" /></div>
      <div>
        <label htmlFor="f-phone">Phone, with country code</label>
        <input className="box" id="f-phone" name="phone" type="tel" required maxLength={24} pattern="[\d\s+\-\(\)]{8,24}" title="Numbers only, starting with the country code" autoComplete="tel" placeholder="+91" />
      </div>
      <div className="wide pick-box" ref={sessionBox}>
        <p className="form-label" id="f-session">Session</p>
        <button type="button" className="box pick" aria-expanded={picking} aria-describedby="f-session" onClick={() => { setPickingFor(picking ? null : chosen); setWarn(false); }}>
          <span>{session ? <>{session.label}, <span className="whole">{session.price}</span></> : 'Choose a session'}</span><Icon name="down" size={16} width={2} />
        </button>
        {warn && !session && <p className="warn" role="alert">Please choose a session.</p>}
        {picking && (
          <div className="pick-list" role="radiogroup" aria-labelledby="f-session">
            {site.groups.map((g) => (
              <div key={g.id}>
                <p className="pick-group">{g.name}</p>
                {g.items.map((s) => (
                  <label key={s.id} className="pick-row">
                    <input type="radio" name="session" value={s.id} checked={s.id === chosen} onChange={() => choose(s.id)} onClick={() => s.id === chosen && setPickingFor(null)} />
                    <span>{s.label}</span><b>{s.price}</b>
                  </label>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      {session?.birth && (
        <div className="wide"><label htmlFor="f-birth">Birth date, time and place</label><input className="box" id="f-birth" name="birth" maxLength={200} placeholder="e.g. 14 March 1992, 6:40 am, Jaipur" /></div>
      )}
      <div><label htmlFor="f-date">Preferred date</label><input className="box" id="f-date" name="date" type="date" required min={today || undefined} /></div>
      <div><label htmlFor="f-time">Preferred local time</label><input className="box" id="f-time" name="time" type="time" /></div>
      <div className="wide"><label htmlFor="f-lang">Language</label><select className="box" id="f-lang" name="lang">{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select></div>
      <div className="wide"><label htmlFor="f-note">What would you like to ask? (optional)</label><textarea className="box" id="f-note" name="note" rows={3} maxLength={1500} /></div>
      <p className="trap" aria-hidden="true"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></p>
      <label className="wide agree"><input type="checkbox" required />I am 18 or older</label>
      <button type="submit" className="wide btn">Write my WhatsApp message</button>
      <p className="wide privacy-line">Your details are used only to arrange your session. <a href="/privacy">Privacy</a></p>
      {message && (
        <div className="wide ready" role="status" ref={readyBox}>
          <p className="ready-title">Your message is ready</p>
          <p className="ready-text">{message}</p>
          <a className="btn" href={site.whatsapp(message)}>Open WhatsApp and send</a>
        </div>
      )}
    </form>
  );
}
