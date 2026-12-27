import 'server-only';
import { headers } from 'next/headers';

/**
 * True when one address asks more than "most" times in 10 minutes.
 * This is counted in memory, so it is a brake on spam and guessing, not a lock.
 */
export function brake(most: number): () => Promise<boolean> {
  const recent = new Map<string, number[]>();
  return async () => {
    const from = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? '';
    const now = Date.now();
    const times = (recent.get(from) ?? []).filter((t) => now - t < 600_000);
    if (times.length >= most) return true;
    if (recent.size > 5000) recent.clear();
    recent.set(from, [...times, now]);
    return false;
  };
}
