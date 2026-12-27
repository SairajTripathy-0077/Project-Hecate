import { Fragment } from 'react';
import { paragraphs, type SiteView } from '@/lib/view';
import { Plain } from './Plain';

export function PrivacyPage({ site }: { site: SiteView }) {
  const { privacy } = site.c;
  return (
    <Plain site={site} title={privacy.title}>
      {privacy.items.map((it, i) => <Fragment key={i}><h2>{it.a}</h2>{paragraphs(it.b).map((p, n) => <p key={n}>{p}</p>)}</Fragment>)}
      <p><a className="btn" href={site.hello}>{site.phone}</a></p>
    </Plain>
  );
}
