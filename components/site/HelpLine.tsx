import { withNumbers } from '@/lib/view';

/** Where to get help in an emergency. Its numbers can be pressed to call them. */
export function HelpLine({ text }: { text: string }) {
  if (!text) return null;
  return <p className="care-note">{withNumbers(text).map((piece, i) => (i % 2 ? <a key={i} href={'tel:' + piece.replace(/-/g, '')}>{piece}</a> : piece))}</p>;
}
