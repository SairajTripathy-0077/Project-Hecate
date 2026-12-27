import type { SectionProps } from '../Site';
import { Ornament } from '../Art';

export function Steps({ site, bg }: Pick<SectionProps, 'site' | 'bg'>) {
  const { steps } = site.c;
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <h2 className="title middle">{steps.title}</h2>
        <Ornament middle />
        <ol className="steps">
          {steps.items.map((s, i) => (
            <li key={i} className="step">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="48" fill="#FFFFFF" stroke="#CF7A9E" />
                <circle cx="50" cy="50" r="41" fill="none" stroke="#CF7A9E" strokeWidth=".8" />
                <text x="50" y="63" textAnchor="middle" fontFamily="Elsie, Georgia, serif" fontSize="38" fill="#9A1250">{i + 1}</text>
              </svg>
              <div><h3>{s.a}</h3><p>{s.b}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
