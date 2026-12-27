'use client';
import { useActionState } from 'react';
import { signIn } from '@/app/admin/actions';
import { Art } from '../site/Art';

/** One password opens the admin. After a good one the server sends the admin itself in place of this form. */
export function SignIn({ closed = false }: { closed?: boolean }) {
  const [wrong, act, busy] = useActionState(signIn, '');
  return (
    <div className="adm">
      <div className="a-login">
        <div className="a-login-wheel" aria-hidden="true"><Art name="star-wheel" /></div>
        <form className="a-card" action={act}>
          <div className="a-card-top"><Art name="lotus" /><h1>Ritashu</h1><p role="status">{closed ? 'The admin is not set up yet. In Vercel, add a Blob store and ADMIN_PASSWORD, then deploy again.' : 'Sign in to change your website'}</p></div>
          {!closed && (
            <>
              {/* lets the phone remember the password */}
              <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
              <label className="a-f"><span className="a-lab">Password</span><input className="a-in" type="password" name="password" required autoComplete="current-password" /></label>
              {wrong && <p className="a-wrong" role="alert">{wrong}</p>}
              <button type="submit" className="a-btn" disabled={busy}>{busy ? 'One moment…' : 'Sign in'}</button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
