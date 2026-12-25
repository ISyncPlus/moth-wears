'use client';

import css from '@/components/pages/Page.module.css';

export default function Problem({ retry }: { retry: () => void }) {
  return (
    <main id="main" className={css.page}>
      <div className={`${css.pane} smoke`}>
        <h1>A bulb went</h1>
        <p className={css.lead}>Something broke on our side. Your bag is safe. Try the switch again.</p>
        <p style={{ marginTop: 28 }}><button type="button" className="button" onClick={() => retry()}>Try again</button></p>
      </div>
    </main>
  );
}
