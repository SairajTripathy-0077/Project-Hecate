import 'server-only';

/** A small place to keep files: "content", "bookings", "feedback" or "uploads". */
export interface Box {
  read(key: string): Promise<{ data: Uint8Array<ArrayBuffer>; version: string } | null>;
  /** onlyIf 'new': only when nothing is there yet. onlyIf a version: only when it is still that version. False means it was not written. */
  write(key: string, data: string | Uint8Array<ArrayBuffer>, onlyIf?: 'new' | { version: string }): Promise<boolean>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
}
export type BoxName = 'content' | 'bookings' | 'feedback' | 'uploads';

/** True on Vercel once a Blob store is connected to the project. "npm run dev" never touches the real data. */
export const inBlob = () => process.env.NODE_ENV === 'production' && Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

/** On Vercel everything is kept in Vercel Blob. On your computer it is kept in the data folder. */
export async function box(name: BoxName): Promise<Box> {
  if (inBlob()) return (await import('./vercel')).vercelBox(name);
  return (await import('./computer')).computerBox(name);
}

export const text = (data: Uint8Array) => new TextDecoder().decode(data);
