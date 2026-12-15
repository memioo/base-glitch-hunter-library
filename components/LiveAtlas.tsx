'use client';
import Atlas, { type Entry } from './Atlas';
import { useSol } from './SolWallet';
export default function LiveAtlas({ entries }: { entries: Entry[] | null }) {
  const wallet = useSol();
  return (
    <Atlas
      entries={entries}
      wallet={wallet}
      account={
        <header className="page-header">
          <h1 className="page-header__title">
            <a href="/">GLITCH ATLAS</a>
          </h1>
          <div className="page-header__actions">
            {wallet.button}
            <a className="page-header__action" href="/submit">
              公開登録 ↗
            </a>
          </div>
        </header>
      }
    />
  );
}
