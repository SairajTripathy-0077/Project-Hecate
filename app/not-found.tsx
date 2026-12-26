import { Plain } from '@/components/site/Plain';

export default function NotFound() {
  return (
    <Plain title="This page is not here">
      <p>The link may be old or mistyped.</p>
      <p><a className="btn" href="/">Go to the website</a></p>
    </Plain>
  );
}
