import type { Metadata } from 'next';
import { connection } from 'next/server';
import { contentForVisitors } from '@/lib/site-data';
import { buildSite } from '@/lib/view';
import { Plain } from '@/components/site/Plain';

export const metadata: Metadata = { title: 'Privacy' };

export default async function Privacy() {
  await connection();
  const site = buildSite(await contentForVisitors());
  return (
    <Plain title="Privacy">
      <h2>What you share</h2>
      <p>The booking form asks for your name, phone number, the session you want, a date and time, and your language. Some sessions also need your birth date, time and place. You can add a question if you like.</p>
      <h2>What it is used for</h2>
      <p>Your details are used to arrange and prepare your session, and for nothing else. They are not sold, and they are not used for advertising.</p>
      <h2>Where it is kept</h2>
      <p>Your request is kept in the private booking list of this website, which is stored by Netlify, the company that hosts the website. Only people who look after the bookings can open it. The message you send on WhatsApp is handled by WhatsApp under its own privacy policy.</p>
      <h2>Seeing or deleting it</h2>
      <p>You can ask to see your details, correct them or have them deleted at any time. Send a message on WhatsApp: <a href={site.hello}>{site.phone}</a>.</p>
      <h2>Photos on this website</h2>
      <p>The photos come from Cloudinary, a company that stores and sends pictures for websites. When your browser loads a photo, Cloudinary receives technical details such as your IP address. Nothing you write in the booking form goes there.</p>
      <h2>On your device</h2>
      <p>This website does not use advertising or tracking cookies.</p>
    </Plain>
  );
}
