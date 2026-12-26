import type { SiteView } from '@/lib/view';

export function Facts({ site }: { site: SiteView }) {
  return (
    <section className="facts" data-sec="facts" aria-label="Experience">
      <div className="facts-row">
        {site.c.facts.items.map((f, i) => (
          <div key={i} className="fact"><p className="fact-big">{f.a}</p><p className="fact-small">{f.b}</p></div>
        ))}
      </div>
    </section>
  );
}
