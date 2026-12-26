'use client';

/** Shown when something breaks while a page is open */
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 14, padding: 20, font: '18px/1.6 Mukta, system-ui, sans-serif', textAlign: 'center', color: '#4a1230' }}>
      <h1 style={{ margin: 0, font: "400 34px/1.2 Elsie, Georgia, serif", color: '#9a1250' }}>Something went wrong</h1>
      <p style={{ margin: 0, maxWidth: '30em' }}>Please try again. If it keeps happening, wait a few minutes.</p>
      <button type="button" onClick={() => retry()} style={{ minHeight: 48, padding: '8px 28px', border: 0, borderRadius: 999, background: '#9a1250', color: '#fff', font: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Try again</button>
    </main>
  );
}
