import 'server-only';
import { getStore } from '@netlify/blobs';
import type { Box, BoxName } from './index';

type Netlify = { context?: { deploy?: { context?: string } } | null };

/** Test versions of the website (deploy previews and branches) keep their own data, away from the real website. */
function isTestVersion() {
  const { Netlify } = globalThis as unknown as { Netlify?: Netlify };
  return ['deploy-preview', 'branch-deploy', 'dev'].includes(Netlify?.context?.deploy?.context ?? '');
}

// Do not remove the signal. Next.js hands out copies of an answer when a request has none, and the Blobs package
// then waits forever for the other copy as soon as a file does not exist yet. The time limit is welcome too.
const request: typeof fetch = (url, init) => fetch(url, { ...init, cache: 'no-store', signal: AbortSignal.timeout(8000) });

export function netlifyBox(name: BoxName): Box {
  const store = getStore({ name: isTestVersion() ? 'test-' + name : name, consistency: 'strong', fetch: request });
  return {
    async read(key) {
      const found = await store.getWithMetadata(key, { type: 'arrayBuffer' });
      return found && { data: new Uint8Array(found.data), version: found.etag ?? '' };
    },
    async write(key, data, onlyIf) {
      const body = typeof data === 'string' ? data : data.buffer;
      const { modified } = await store.set(key, body, onlyIf === 'new' ? { onlyIfNew: true } : onlyIf ? { onlyIfMatch: onlyIf.version } : {});
      return modified;
    },
    remove: (key) => store.delete(key),
    keys: async () => (await store.list()).blobs.map((b) => b.key),
  };
}
