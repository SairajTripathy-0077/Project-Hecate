import type { SectionProps } from '../Site';
import { Art, Ornament } from '../Art';

export function Year({ site, choose }: SectionProps) {
  const { year } = site.c;
  return (
    <section className="year on-rose">
      <div className="wrap split">
        <div className="wheel"><div className="wheel-box"><Art name="year-wheel" /><p aria-hidden="true">{year.year}</p></div></div>
        <div className="half">
          <h2 className="title center">{year.title}</h2>
          <Ornament />
          <p className="lead center">{year.text}</p>
          <ul className="year-items">
            {year.items.map((it, i) => (
              <li key={i}>
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0Q13.9 10.1 24 12Q13.9 13.9 12 24Q10.1 13.9 0 12Q10.1 10.1 12 0Z" /></svg>
                <span><b>{it.a}</b> {it.b}</span>
              </li>
            ))}
          </ul>
          <div className="plans">
            {site.plans.map((p) => (
              <div key={p.id} className="plan" data-svc={p.id}>
                <p className="plan-name">{p.name}</p>
                <p className="plan-about">{p.about}</p>
                <p className="plan-price">{p.price}</p>
                <a className="btn" href="#s-book" aria-label={'Book ' + p.label} onClick={() => choose(p.id)}>Book {p.name.toLowerCase()}</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
