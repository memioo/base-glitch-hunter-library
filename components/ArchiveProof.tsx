import { useState } from 'react';
import receipt from './ga01.json';
import { explorer, sha, memoProgram } from '../lib/solana';
import bs58 from 'bs58';
import nacl from 'tweetnacl';

async function verify() {
  const { VersionedTransaction } = await import('@solana/web3.js');
  const tx = VersionedTransaction.deserialize(
    Uint8Array.from(atob(receipt.transactionBase64), (c) => c.charCodeAt(0)),
  );
  const m = tx.message,
    owner = m.staticAccountKeys[0],
    ix = m.compiledInstructions[0];
  const fields = JSON.parse(receipt.stamp_payload);
  const hash = await sha(receipt.stamp_payload);
  return (
    fields[0] === 'atlas/solana/v1' &&
    fields[5] === receipt.video &&
    fields[6].includes(receipt.source) &&
    fields[9] === owner.toBase58() &&
    fields[10] === 'devnet' &&
    receipt.solana_cluster === 'devnet' &&
    hash === receipt.stamp_hash &&
    tx.signatures.length === 1 &&
    bs58.encode(tx.signatures[0]) === receipt.stamp_tx_hash &&
    nacl.sign.detached.verify(
      m.serialize(),
      tx.signatures[0],
      owner.toBytes(),
    ) &&
    m.compiledInstructions.length === 1 &&
    m.staticAccountKeys[ix.programIdIndex].toBase58() === memoProgram &&
    new TextDecoder().decode(ix.data) ===
      'Glitch Atlas / devnet / sha256:' + hash
  );
}
export default function ArchiveProof({
  t,
}: {
  t: (en: string, ja: string) => string;
}) {
  const [state, set] = useState(0);
  return (
    <div className="review8 archive01">
      <small>GA–01　/　SOLANA DEVNET　·　FINALIZED</small>
      <h3>{t('Route documented by Cryo', 'ルート報告　Cryo')}</h3>
      <div>
        {receipt.reportedOn}　
        <a href={receipt.source} target="_blank" rel="noreferrer">
          {t('Original post', '原投稿')} ↗
        </a>
        　
        <a href={receipt.video} target="_blank" rel="noreferrer">
          {t('Video', '参考映像')} ↗
        </a>
      </div>
      <p>
        {t(
          'This stamp covers the archive text and links. Gameplay has not been independently reproduced here.',
          '刻印の対象は紹介文と出典リンクです。映像本体は含まず、実機での再現は未確認です。',
        )}
      </p>
      <small>
        {receipt.stamped_at.slice(0, 10)}　/　SLOT {receipt.slot}
      </small>
      <code>{receipt.stamp_hash}</code>
      <button
        type="button"
        className="hot"
        disabled={state === 1}
        onClick={async () => {
          set(1);
          try {
            set((await verify()) ? 2 : 3);
          } catch {
            set(3);
          }
        }}
      >
        {t('Check signature', '署名とハッシュを照合')}
      </button>
      　
      <a
        href={explorer(receipt.stamp_tx_hash, 'devnet')}
        target="_blank"
        rel="noreferrer"
      >
        Explorer ↗
      </a>
      <div role="status">
        {
          [
            '',
            t('Checking…', '照合中…'),
            t(
              'Match · saved signature and memo',
              '一致しました。保存済みの署名とMemoを確認。',
            ),
            t('Could not verify', '照合できませんでした。'),
          ][state]
        }
      </div>
    </div>
  );
}
