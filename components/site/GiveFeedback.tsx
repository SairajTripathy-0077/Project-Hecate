import { useState, type FormEvent } from 'react';
import { sendFeedback } from '@/app/feedback';
import type { Content } from '@/lib/content';

/** A button that opens a short form, where every visitor can leave feedback */
export function GiveFeedback({ words }: { words: Content['feedback'] }) {
  const [state, setState] = useState<'' | 'sending' | 'sent' | 'failed'>('');

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setState('sending');
    setState((await sendFeedback(form).catch(() => false)) ? 'sent' : 'failed');
  }

  if (state === 'sent') return <p className="give give-thanks" role="status">{words.giveThanks}</p>;
  return (
    <details className="give">
      <summary className="btn">{words.give}</summary>
      <form className="form" onSubmit={send}>
        <div className="wide"><label htmlFor="g-name">{words.giveName}</label><input className="box" id="g-name" name="name" required maxLength={60} autoComplete="name" /></div>
        <div className="wide"><label htmlFor="g-words">{words.giveText}</label><textarea className="box" id="g-words" name="words" required rows={4} maxLength={1000} /></div>
        <p className="trap" aria-hidden="true"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></p>
        <p className="wide privacy-line">{words.giveNote}</p>
        {state === 'failed' && <p className="wide warn" role="alert">{words.giveFailed}</p>}
        <button type="submit" className="wide btn" disabled={state === 'sending'}>{words.giveButton}</button>
      </form>
    </details>
  );
}
