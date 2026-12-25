'use client';

/** The last resort, when even the shop's outer frame can't be drawn. It can't borrow anything from the rest of the site. */
export default function BigProblem({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 20, padding: 24, background: '#2a221b', color: '#fff', font: '17px/1.5 system-ui, sans-serif', textAlign: 'center' }}>
        <title>The lights went out</title>
        <h1 style={{ margin: 0, fontSize: 34 }}>The lights went out</h1>
        <p style={{ margin: 0 }}>Something broke on our side. Your bag is safe.</p>
        <button type="button" onClick={() => retry()} style={{ padding: '14px 26px', border: 0, borderRadius: 999, background: '#ffd27a', color: '#1d1916', font: 'inherit', fontWeight: 650, cursor: 'pointer' }}>Try again</button>
      </body>
    </html>
  );
}
