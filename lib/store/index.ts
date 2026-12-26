import 'server-only';

/** A small place to keep files: "content", "bookings" or "uploads". */
export interface Box {
  read(key: string): Promise<{ data: Uint8Array<ArrayBuffer>; version: string } | null>;
  /** onlyIf 'new': only when nothing is there yet. onlyIf a version: only when it is still that version. False means it was not written. */
  write(key: string, data: string | Uint8Array<ArrayBuffer>, onlyIf?: 'new' | { version: string }): Promise<boolean>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
}
export type BoxName = 'content' | 'bookings' | 'uploads';

/** True on Netlify's servers. "npm run dev" and "npm start" on your computer give false. */
export const onNetlify = () => process.env.NODE_ENV === 'production' && 'Netlify' in globalThis;

/** On Netlify everything is kept in Netlify Blobs. On your computer it is kept in the data folder. */
export async function box(name: BoxName): Promise<Box> {
  if (onNetlify()) return (await import('./netlify')).netlifyBox(name);
  return (await import('./computer')).computerBox(name);
}

export const text = (data: Uint8Array) => new TextDecoder().decode(data);
