import type { Shown } from '@/lib/view';

/** A booking button with the price next to it. Nothing is shown when the session is switched off. */
export function BookLine({ session, button, choose }: { session?: Shown; button: string; choose: (id: string) => void }) {
  if (!session) return null;
  return (
    <div className="btns">
      <a className="btn white" href="#s-book" onClick={() => choose(session.id)}>{button}</a>
      <span className="feature-price">{[session.price, session.time].filter(Boolean).join(', ')}</span>
    </div>
  );
}
