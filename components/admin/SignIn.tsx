'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { Art } from '../site/Art';

type Step = 'wait' | 'signin' | 'forgot' | 'sent' | 'invite' | 'recovery' | 'closed';
const WORDS: Record<Step, string> = {
  wait: 'One moment…',
  signin: 'Sign in to change your website',
  forgot: 'We will email you a link to choose a new password',
  sent: 'Check your email. The link in it lets you choose a new password.',
  invite: 'Welcome! Choose a password for your website',
  recovery: 'Choose a new password',
  closed: 'The admin opens on the live website. On your own computer, start the website with “npm run dev”.',
};
const identity = () => import('@netlify/identity');
/** The answer of the sign-in service, or undefined when it could not be reached */
const statusOf = (e: any): number | undefined => e?.status ?? e?.cause?.status;

/** Sign in, accept an invitation, or choose a new password. Netlify Identity keeps the accounts. */
export function SignIn({ message = '', closed = false }: { message?: string; closed?: boolean }) {
  const [step, setStep] = useState<Step>(closed ? 'closed' : 'wait');
  const [invite, setInvite] = useState('');
  const [wrong, setWrong] = useState(message);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (closed) return;
    (async () => {
      const { handleAuthCallback, refreshSession, getUser } = await identity();
      try {
        const link = await handleAuthCallback(); // opened from an email
        if (link?.type === 'invite') {
          setInvite(link.token!);
          return setStep('invite');
        }
        if (link?.type === 'recovery') return setStep('recovery');
        if (link) return open();
      } catch {
        setWrong('This link has already been used or is too old. Ask for a new one below.');
        return setStep('forgot');
      }
      // Still signed in from last time? Try it once, so that a refused sign-in cannot send the page round in circles.
      const tried = Number(sessionStorage.getItem('ritashu.tried') ?? 0);
      if (!message && Date.now() - tried > 20_000) {
        await refreshSession().catch(() => null);
        if (await getUser()) return open();
      }
      setStep('signin');
    })().catch(() => setStep('signin'));
  }, [message, closed]);

  /** A full page load, so that the server sees the new sign-in */
  function open() {
    sessionStorage.setItem('ritashu.tried', String(Date.now()));
    location.replace('/admin');
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') ?? '').trim(), password = String(data.get('password') ?? '');
    setBusy(true);
    setWrong('');
    try {
      const { acceptInvite, login, requestPasswordRecovery, updateUser } = await identity();
      if (step === 'forgot') {
        // the same words for every address, so nobody can find out which ones exist
        await requestPasswordRecovery(email).catch((e) => { if (!statusOf(e)) throw e; });
        return setStep('sent');
      }
      if (step === 'invite') {
        // accepting an invitation alone does not sign the person in on the server
        const user = await acceptInvite(invite, password);
        await login(user.email!, password);
      } else if (step === 'recovery') await updateUser({ password });
      else await login(email, password);
      open();
    } catch (e) {
      const status = statusOf(e);
      if (status === 404 && step !== 'invite') setWrong('Sign-in is not switched on yet. In Netlify, enable Identity for this project.');
      else if (step === 'signin' && status) setWrong('The email or password is not right.');
      else if (status) setWrong('This link has already been used or is too old. Ask for a new one.');
      else setWrong('This did not work. Check the internet and try again.');
    } finally {
      setBusy(false);
    }
  }

  const asksEmail = step === 'signin' || step === 'forgot', isNew = step === 'invite' || step === 'recovery';
  return (
    <div className="adm">
      <div className="a-login">
        <div className="a-login-wheel" aria-hidden="true"><Art name="star-wheel" /></div>
        <form className="a-card" onSubmit={submit}>
          <div className="a-card-top"><Art name="lotus" /><h1>Ritashu</h1><p role="status">{WORDS[step]}</p></div>
          {asksEmail && <label className="a-f"><span className="a-lab">Email</span><input className="a-in" type="email" name="email" required autoComplete="username" /></label>}
          {(step === 'signin' || isNew) && (
            <label className="a-f"><span className="a-lab">{isNew ? 'New password' : 'Password'}</span>
              <input className="a-in" type="password" name="password" required minLength={isNew ? 10 : undefined} autoComplete={isNew ? 'new-password' : 'current-password'} />
              {isNew && <span className="a-help">At least 10 characters. A short sentence works well.</span>}
            </label>
          )}
          {wrong && <p className="a-wrong" role="alert">{wrong}</p>}
          {(asksEmail || isNew) && <button type="submit" className="a-btn" disabled={busy}>{busy ? 'One moment…' : step === 'forgot' ? 'Email me a link' : isNew ? 'Save and open the admin' : 'Sign in'}</button>}
          {step === 'signin' && <button type="button" className="a-link" onClick={() => { setWrong(''); setStep('forgot'); }}>Forgot the password?</button>}
          {(step === 'forgot' || step === 'sent') && <button type="button" className="a-link" onClick={() => { setWrong(''); setStep('signin'); }}>Back to sign in</button>}
        </form>
      </div>
    </div>
  );
}
