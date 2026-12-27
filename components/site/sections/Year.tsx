import type { SectionProps } from '../Site';
import { Art, Ornament } from '../Art';
import { StarList } from '../StarList';

export function Year({ site, choose }: SectionProps) {
  const { year, words } = site.c;
  return (
    <section className="year on-rose">
      <div className="wrap split">
        <div className="wheel"><div className="wheel-box"><Art name="year-wheel" /><p aria-hidden="true">{year.year}</p></div></div>
        <div className="half">
          <h2 className="title center">{year.title}</h2>
          <Ornament />
          <p className="lead center">{year.text}</p>
          <StarList items={year.items} />
          <div className="plans">
            {site.plans.map((p) => (
              <div key={p.id} className="plan" data-svc={p.id}>
                <p className="plan-name">{p.name}</p>
                <p className="plan-about">{p.about}</p>
                <p className="plan-price">{p.price}</p>
                <a className="btn" href="#s-book" aria-label={`${words.book} ${p.label}`} onClick={() => choose(p.id)}>{words.book} {p.name.toLowerCase()}</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
