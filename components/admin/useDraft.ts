import { useCallback, useEffect, useRef, useState } from 'react';
import { saveContent } from '@/app/admin/actions';
import { clean, type Content, type Part, type Stamps } from '@/lib/content';
import { changedParts, countChanges, setAt } from '@/lib/draft';
import { withSession } from './session';

type State = { draft: Content; live: Content; stamps: Stamps; past: Content[]; lastBox: string; lastAt: number };

/** Unsaved changes are kept in this browser, so a closed tab or a new sign-in does not lose them. */
const KEPT = 'ritashu.unsaved';
const pick = <T extends object>(from: T, keys: Part[]) => Object.fromEntries(keys.map((k) => [k, (from as Record<string, unknown>)[k]]));

export function useDraft(start: { content: Content; stamps: Stamps }) {
  const [s, set] = useState<State>({ draft: start.content, live: start.content, stamps: start.stamps, past: [], lastBox: '', lastAt: 0 });
  const [saving, setSaving] = useState(false);
  const [restored, setRestored] = useState(false);
  const ready = useRef(false); // true once the kept changes have been read

  /** One change to the content. Typing quickly in the same box counts as one step for Undo. */
  const change = useCallback((make: (c: Content) => Content, box = '') => {
    set((s) => {
      const now = Date.now(), going = box !== '' && s.lastBox === box && now - s.lastAt < 1500;
      return { ...s, draft: make(s.draft), past: going ? s.past : [...s.past.slice(-60), s.draft], lastBox: box, lastAt: now };
    });
  }, []);
  const put = useCallback((at: string, value: unknown) => change((c) => setAt(c, at, value), at), [change]);
  const undo = useCallback(() => set((s) => (s.past.length ? { ...s, draft: s.past[s.past.length - 1], past: s.past.slice(0, -1), lastBox: '' } : s)), []);

  // bring back what was not saved last time, unless that part has been changed since
  useEffect(() => {
    if (ready.current) return;
    ready.current = true;
    try {
      const kept = JSON.parse(localStorage.getItem(KEPT) ?? 'null') as { changes: Partial<Content>; stamps: Stamps } | null;
      const parts = kept ? (Object.keys(kept.changes) as Part[]).filter((p) => p in start.content && (kept.stamps[p] ?? 0) === (start.stamps[p] ?? 0)) : [];
      if (kept && parts.length) {
        change((c) => ({ ...c, ...Object.fromEntries(parts.map((p) => [p, clean(p, kept.changes[p])])) }));
        setRestored(true);
      }
    } catch { /* nothing usable was kept */ }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready.current) return;
    const timer = setTimeout(() => {
      const parts = changedParts(s.draft, s.live);
      try {
        if (parts.length) localStorage.setItem(KEPT, JSON.stringify({ changes: pick(s.draft, parts), stamps: pick(s.stamps, parts) }));
        else localStorage.removeItem(KEPT);
      } catch { /* private window or full storage: the draft still lives in this tab */ }
    }, 300);
    return () => clearTimeout(timer);
  }, [s.draft, s.live, s.stamps]);

  async function save(force = false) {
    const parts = changedParts(s.draft, s.live), sent = s.draft;
    if (!parts.length || saving) return null;
    setSaving(true);
    try {
      const result = await withSession(() => saveContent(pick(sent, parts), s.stamps, force));
      if (result.ok)
        set((s) => ({
          ...s,
          live: { ...s.live, ...result.saved },
          stamps: { ...s.stamps, ...result.stamps },
          // keep what was typed while saving
          draft: { ...s.draft, ...Object.fromEntries(parts.filter((p) => s.draft[p] === sent[p]).map((p) => [p, result.saved[p]])) },
          lastBox: '',
        }));
      return result;
    } catch {
      return { ok: false as const, why: 'offline' as const };
    } finally {
      setSaving(false);
    }
  }

  /** Forgets the unsaved changes and loads the website again as it is now */
  function reload() {
    try { localStorage.removeItem(KEPT); } catch { /* nothing kept */ }
    ready.current = false;
    location.reload();
  }

  return { draft: s.draft, changes: countChanges(s.draft, s.live), canUndo: s.past.length > 0, saving, restored, put, change, undo, save, reload };
}
