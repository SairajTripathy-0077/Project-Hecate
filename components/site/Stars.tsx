import type { Star } from './star-places';

/** Small lights that slowly come and go */
export function Stars({ at }: { at: Star[] }) {
  return (
    <svg className="stars" fill="currentColor" aria-hidden="true">
      {at.map(([x, y, r, start], i) => <circle key={i} className="twinkle" cx={x + '%'} cy={y + '%'} r={r} style={{ animationDelay: `-${start}s` }} />)}
    </svg>
  );
}
