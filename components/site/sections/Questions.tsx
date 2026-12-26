import type { SectionProps } from '../Site';
import { Ornament } from '../Art';

export function Questions({ site, bg }: SectionProps) {
  const { questions } = site.c;
  return (
    <section className="questions" style={{ background: bg }}>
      <div className="wrap split">
        <div className="questions-title"><h2 className="title center">{questions.title}</h2><Ornament /></div>
        <div className="answers">
          {questions.items.map((it, i) => (
            <details key={i} open={i === 0}>
              <summary>{it.q}<svg className="plus" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 3V19M3 11H19" stroke="#A8265F" strokeWidth="1.5" strokeLinecap="round" /></svg></summary>
              <p>{it.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
