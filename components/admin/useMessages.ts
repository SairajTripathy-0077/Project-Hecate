import { useCallback, useState } from 'react';
import { deleteFeedback, getFeedback } from '@/app/admin/actions';
import type { Message } from '@/lib/feedback';
import { useFresh } from './useBookings';

/** Feedback from visitors that waits for a decision, newest first */
export function useMessages(say: (text: string) => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const load = useCallback(async () => {
    const got = await getFeedback().catch(() => null);
    if (got?.ok) setMessages(got.messages);
    else say('The feedback from visitors could not be loaded. Reload the page to try again.');
  }, [say]);
  useFresh(load);

  const removeMessage = useCallback(async (id: string) => {
    const done = await deleteFeedback(id).catch(() => ({ ok: false }));
    if (done.ok) setMessages((all) => all.filter((m) => m.id !== id));
    else say('This could not be deleted. Check the internet and try again.');
  }, [say]);
  return { messages, removeMessage };
}
