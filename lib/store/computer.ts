import 'server-only';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Box, BoxName } from './index';

// Practice data for your own computer. Delete the data folder to start again.
const HOME = path.join(/*turbopackIgnore: true*/ process.cwd(), 'data');
const versionOf = (data: Uint8Array) => createHash('sha256').update(data).digest('hex');
let last: Promise<unknown> = Promise.resolve();

export function computerBox(name: BoxName): Box {
  const folder = path.join(HOME, name);
  const file = (key: string) => {
    if (!/^[\w-][\w.-]*$/.test(key)) throw new Error('Not a file name: ' + key);
    return path.join(folder, key);
  };
  const read: Box['read'] = async (key) => {
    try {
      const data = new Uint8Array(await readFile(file(key)));
      return { data, version: versionOf(data) };
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
  };
  return {
    read,
    write(key, data, onlyIf) {
      // one after the other, so two saves at the same moment cannot mix
      const turn = last.then(async () => {
        if (onlyIf) {
          const now = await read(key);
          if (onlyIf === 'new' ? now : now?.version !== onlyIf.version) return false;
        }
        await mkdir(folder, { recursive: true });
        await writeFile(file(key) + '.part', data);
        await rename(file(key) + '.part', file(key));
        return true;
      });
      last = turn.catch(() => {});
      return turn;
    },
    remove: (key) => rm(file(key), { force: true }),
    async keys() {
      const names = await readdir(folder).catch(() => []);
      return names.filter((n) => !n.endsWith('.part'));
    },
  };
}
