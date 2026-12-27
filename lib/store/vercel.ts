import 'server-only';
import { BlobPreconditionFailedError, del, get, head, list, put } from '@vercel/blob';
import type { Box, BoxName } from './index';

// Do not remove the signal. Next.js hands out copies of an answer when a request has none. The time limit is welcome too.
const limit = () => ({ abortSignal: AbortSignal.timeout(8000) });

export function vercelBox(name: BoxName): Box {
  // Test versions of the website (previews) keep their own data, away from the real website.
  const folder = `${process.env.VERCEL_ENV === 'production' ? '' : 'test-'}${name}/`;
  return {
    async read(key) {
      const found = await get(folder + key, { access: 'private', useCache: false, ...limit() });
      if (found?.statusCode !== 200) return null;
      // a compressed answer marks its version with W/, which a later write would not accept
      return { data: new Uint8Array(await new Response(found.stream).arrayBuffer()), version: found.blob.etag.replace(/^W\//, '') };
    },
    async write(key, data, onlyIf) {
      const body = typeof data === 'string' ? data : new Blob([data]);
      const rule = onlyIf === 'new' ? {} : onlyIf ? { ifMatch: onlyIf.version } : { allowOverwrite: true };
      try {
        await put(folder + key, body, { access: 'private', ...rule, ...limit() });
        return true;
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError) return false;
        // Vercel has no special error for "already there", so look
        if (onlyIf === 'new' && (await head(folder + key, limit()).catch(() => null))) return false;
        throw e;
      }
    },
    remove: (key) => del(folder + key, limit()),
    async keys() {
      const all: string[] = [];
      let cursor: string | undefined;
      do {
        const page = await list({ prefix: folder, cursor, ...limit() });
        all.push(...page.blobs.map((b) => b.pathname.slice(folder.length)));
        cursor = page.cursor;
      } while (cursor);
      return all;
    },
  };
}
