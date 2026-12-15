'use client';
import { useEffect, useState } from 'react';
import { useSol } from '../../components/SolWallet';
import {
  cluster,
  explorer,
  payload,
  sha,
  memo,
  type RecordInput,
} from '../../lib/solana';
import { Cartridge } from '../../components/Cartridge';
import '../../components/atlas.css';
import '../../components/sol.css';
type Pending = { signature: string; record: RecordInput };
const key = 'atlas.sol.pending.' + cluster;
export default function SubmitClient({
  preview = false,
  back,
}: {
  preview?: boolean;
  back?: () => void;
}) {
  const w = useSol();
  const [r, set] = useState({
    title: '',
    game: '',
    platform: '',
    version: '',
    video: '',
    body: '',
    steps: '',
  });
  const [clip, file] = useState<File>(),
    [busy, lock] = useState(false),
    [status, say] = useState(''),
    [pending, keep] = useState<Pending>(),
    [hash, show] = useState(''),
    [record, save] = useState<RecordInput>();
  useEffect(() => {
    if (!preview)
      try {
        const p = JSON.parse(localStorage.getItem(key) || 'null');
        if (p?.signature) {
          keep(p);
          save(p.record);
          void sha(payload(p.record)).then(show);
        }
      } catch {}
  }, [preview]);
  async function confirm(p: Pending) {
    say('Solana の確定を待っています。再送信は不要です。');
    for (let i = 0; i < 16; i++) {
      const res = await fetch('/api/solana', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(p),
      });
      if (res.status === 202) {
        await new Promise((done) => setTimeout(done, 3000));
        continue;
      }
      if (!res.ok) throw Error();
      const { id } = await res.json();
      if (!id) throw Error();
      try {
        localStorage.removeItem(key);
      } catch {}
      location.assign('/?proof=' + id);
      return;
    }
    throw Error();
  }
  const fields = [
    ['game', 'ゲーム名', 'Orbit Runner'],
    ['title', '発見の名前', 'Phase Shift'],
    ['platform', '機種', 'PC'],
    ['version', 'バージョン', '1.0'],
    ['body', '起きた現象', '何が起きた？'],
    ['steps', '再現手順', '1行につき1ステップ'],
    ['video', '証拠映像のURL', 'https://…'],
  ] as const;
  const card = record || r;
  return (
    <main className="atlas publish9">
      <div className="folio">
        <div className="page-header__title">
          <a
            href="/"
            onClick={(e) => {
              if (back) {
                e.preventDefault();
                back();
              }
            }}
          >
            GLITCH ATLAS
          </a>
        </div>
        {!preview && w.button}
        <a
          href="/"
          onClick={(e) => {
            if (back) {
              e.preventDefault();
              back();
            }
          }}
        >
          一覧へ ↗
        </a>
      </div>
      <div className="deck9">
        <div className="spec9">
          <Cartridge
            jp
            entry={{
              ...card,
              steps: [],
              id: 'submission',
              title: card.title || 'UNTITLED',
              game: card.game || 'GLITCH ATLAS',
              platform: card.platform || '—',
              tags: '',
              credit: preview
                ? 'PREVIEW'
                : record?.author || w.address || 'LOCAL',
              tint: 0,
            }}
          />
          <div className="ticket9">
            <b>SOLANA　/　{preview ? 'PREVIEW' : cluster.toUpperCase()}</b>
            <span>SHA-256</span>
            <code>
              {hash
                ? memo(hash)
                : '記録を確認すると、ここに刻印内容が表示されます。'}
            </code>
          </div>
        </div>
        <form
          onSubmit={async (ev) => {
            ev.preventDefault();
            if (busy) return;
            lock(true);
            say('');
            try {
              if (pending) {
                await confirm(pending);
                return;
              }
              if (!record) {
                if (!preview && !w.address) {
                  w.connect();
                  return;
                }
                if (!clip && !r.video) {
                  say('映像URLか証拠ファイルを指定してください。');
                  return;
                }
                if (clip && clip.size > 128 * 1024 * 1024) {
                  say('ファイルは128MBまでです。');
                  return;
                }
                const d = {
                  ...r,
                  steps: r.steps
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                  author: preview ? 'LOCAL PREVIEW' : w.address!,
                  clip: clip ? await sha(await clip.arrayBuffer()) : '',
                };
                show(await sha(payload(d)));
                save(d);
                return;
              }
              if (preview) {
                const a = document.createElement('a');
                a.download = 'atlas-preview.json';
                a.href = URL.createObjectURL(
                  new Blob(
                    [
                      JSON.stringify(
                        {
                          preview: true,
                          payload: payload(record),
                          sha256: hash,
                          memo: memo(hash),
                        },
                        null,
                        2,
                      ),
                    ],
                    { type: 'application/json' },
                  ),
                );
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                say('未送信の照合用JSONを保存しました。');
                return;
              }
              if (record.author !== w.address) {
                say('確認時と同じアドレスで接続してください。');
                return;
              }
              say('ウォレットでMemoの内容を確認してください。');
              const p = { signature: await w.send(hash), record };
              keep(p);
              try {
                localStorage.setItem(key, JSON.stringify(p));
              } catch {}
              await confirm(p).catch(() =>
                say(
                  'まだ保存されていません。下のボタンで照合だけを再試行できます。',
                ),
              );
            } catch {
              say(
                pending
                  ? '記録を確認できませんでした。署名と通信状態を確認してください。'
                  : record
                    ? '送信を確認できませんでした。再送前にウォレット履歴を確認してください。'
                    : '各項目と手順数（40行以内）を確認してください。',
              );
            } finally {
              lock(false);
            }
          }}
        >
          <small>PROOF OF DISCOVERY　 /　 {record ? '02' : '01'} — 02</small>
          <h1>
            {pending ? '刻印の照合' : record ? '記録の確認' : '発見を登録'}
          </h1>
          <p>
            {preview
              ? 'ローカル体験版。ウォレット接続、公開、送信はありません。'
              : cluster === 'devnet'
                ? '開発用 Devnet。テスト用SOLを使用します。記録は公開されます。'
                : '本番 Mainnet。公開時に実際のSOLで手数料がかかります。'}
          </p>
          {record ? (
            <div className="summary9">
              {fields.map(([k, label]) => (
                <div key={k}>
                  <b>{label}</b>
                  <span>
                    {k === 'steps' ? record.steps.join('\n') : record[k] || '—'}
                  </span>
                </div>
              ))}
              <div>
                <b>映像 SHA-256</b>
                <span>{record.clip || '—'}</span>
              </div>
              <div>
                <b>投稿者</b>
                <span>{record.author}</span>
              </div>
              <code>{memo(hash)}</code>
            </div>
          ) : (
            <fieldset disabled={busy}>
              {fields.map(([k, label, placeholder]) => {
                const props = {
                  placeholder,
                  required: k !== 'video',
                  value: r[k],
                  maxLength:
                    k === 'body'
                      ? 4000
                      : k === 'steps'
                        ? 24000
                        : k === 'video'
                          ? 500
                          : 150,
                  onChange: (ev: { target: { value: string } }) =>
                    set({ ...r, [k]: ev.target.value }),
                };
                return (
                  <label key={k}>
                    {label}
                    {k === 'steps' || k === 'body' ? (
                      <textarea {...props} rows={3} />
                    ) : (
                      <input {...props} type={k === 'video' ? 'url' : 'text'} />
                    )}
                  </label>
                );
              })}
              <label>
                証拠ファイル（128MBまで）
                <input
                  type="file"
                  accept="video/*,image/*"
                  onChange={(e) => file(e.target.files?.[0])}
                />
              </label>
            </fieldset>
          )}
          <p>
            映像URLまたはファイルの指定が必要です。ファイルは端末内で処理し、指紋だけを記録します。
          </p>
          {pending && (
            <a
              href={explorer(pending.signature, cluster)}
              target="_blank"
              rel="noreferrer"
            >
              Solana Explorer ↗
            </a>
          )}
          <p role="status">{status}</p>
          <button className="hot" disabled={busy}>
            {pending
              ? '再照合'
              : record
                ? preview
                  ? '照合用JSONを保存 ↓'
                  : cluster === 'devnet'
                    ? 'Devnetに刻印して公開'
                    : 'Mainnetに刻印して公開（有料）'
                : !preview && !w.address
                  ? 'ウォレット接続'
                  : '記録を確認 →'}
          </button>
          {record && !pending && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                save(undefined);
                show('');
                say('');
                file(undefined);
              }}
            >
              編集に戻る
            </button>
          )}
          {pending && !busy && (
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'この端末の照合待ちデータを消します。送信済み取引は取り消せません。',
                  )
                ) {
                  localStorage.removeItem(key);
                  location.reload();
                }
              }}
            >
              照合待ちを解除
            </button>
          )}
        </form>
      </div>
    </main>
  );
}
