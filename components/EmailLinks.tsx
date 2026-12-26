'use client';
import { useEffect } from 'react';

/** The invitation and new-password emails from Netlify open the home page. This passes them on to the sign-in page. */
export function EmailLinks() {
  useEffect(() => {
    if (/^#(invite|recovery|confirmation|email_change)_token=/.test(location.hash)) location.replace('/admin/login' + location.hash);
  }, []);
  return null;
}
