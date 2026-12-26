import { useCallback, useEffect, useRef, useState } from 'react';
import { changeBooking, deleteBooking, getBookings } from '@/app/admin/actions';
import type { Booking, Status } from '@/lib/booking';
import { withSession } from './session';

/** The booking requests, newest first. They load when the admin opens and again when you come back to it. */
export function useBookings(say: (text: string) => void) {
  const [list, setList] = useState<Booking[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [more, setMore] = useState(false);
  const last = useRef(0);

  const load = useCallback(async (after = '') => {
    last.current = Date.now();
    try {
      const got = await withSession(() => getBookings(after));
      if (!got.ok) return setState('failed');
      setList((old) => (after ? [...old, ...got.bookings] : got.bookings));
      setMore(got.more);
      setState('ready');
    } catch {
      setState('failed');
    }
  }, []);

  useEffect(() => {
    void load();
    const back = () => { if (document.visibilityState === 'visible' && Date.now() - last.current > 30_000) void load(); };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [load]);

  /** Shows the change at once, and takes it back when it could not be saved */
  async function act(next: (all: Booking[]) => Booking[], work: () => Promise<{ ok: boolean; why?: string }>) {
    const before = list;
    setList(next);
    const result = await withSession(work).catch(() => ({ ok: false }));
    if (result.ok) return;
    setList(before);
    say('This could not be saved. Check the internet and try again.');
  }

  return {
    list, state, more, load,
    fresh: list.filter((b) => b.status === 'New').length,
    setStatus: (id: string, status: Status) => act((all) => all.map((b) => (b.id === id ? { ...b, status } : b)), () => changeBooking(id, status)),
    remove: (id: string) => act((all) => all.filter((b) => b.id !== id), () => deleteBooking(id)),
  };
}
export type Bookings = ReturnType<typeof useBookings>;
