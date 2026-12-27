import type { Content } from '@/lib/content';
import type { Shown } from '@/lib/view';

/** What a session is, what it is good for, what to keep ready, and the button to book it */
export function SessionBody({ s, words, href, onBook }: { s: Shown; words: Content['words']; href: string; onBook?: () => void }) {
  return (
    <div className="svc-body">
      <p className="svc-about">{s.about}</p>
      {s.good && <p className="svc-more"><b>{words.good}</b> {s.good}</p>}
      {s.ready && <p className="svc-more"><b>{words.ready}</b> {s.ready}</p>}
      <a className="btn" href={href} aria-label={`${words.book} ${s.label}`} onClick={onBook}>{words.bookThis}</a>
    </div>
  );
}
