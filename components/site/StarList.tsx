import type { Pair } from '@/lib/content';

/** Lines with a gold star in front: bold words, then text */
export function StarList({ items }: { items: Pair[] }) {
  return (
    <ul className="star-list">
      {items.map((it, i) => (
        <li key={i}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0Q13.9 10.1 24 12Q13.9 13.9 12 24Q10.1 13.9 0 12Q10.1 10.1 12 0Z" /></svg>
          <span><b>{it.a}</b> {it.b}</span>
        </li>
      ))}
    </ul>
  );
}
