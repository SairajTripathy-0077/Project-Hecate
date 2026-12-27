import { useState } from 'react';
import type { Shown } from '@/lib/view';
import { CardArt } from './Art';

/** Sessions with their picture, price and details. On a phone one is open at a time, on larger screens all of them are. */
export function SessionList({ items, two = false, choose, openId }: {
  items: Shown[];
  /** In two columns, where there is room */
  two?: boolean;
  choose: (id: string) => void;
  /** Admin preview: the session to keep open */
  openId: string;
}) {
  const [opened, setOpened] = useState(items[0]?.id ?? '');
  const open = openId || opened;
  return (
    <div className={two ? 'two svc-list' : 'svc-list'}>
      {items.map((s) => (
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
  );
}
