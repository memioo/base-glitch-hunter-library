import { useRef, useState } from 'react';
import { actions, grade, message, type Report } from '../lib/discovery';
import type { Entry } from './Atlas';
import { Cartridge } from './Cartridge';
import './discovery.css';
type T = (en: string, ja: string) => string;
export type Wallet = {
  address?: string;
  connect?: () => void;
  sign: (text: string) => Promise<string>;
};
const materials = ['STANDARD', 'METALLIC', 'HOLOGRAM', 'GOLD'];
export function Passport({
  t,
  jp,
  online,
}: {
  t: T;
  jp: boolean;
  online: boolean;
}) {
  const view = useRef<HTMLDialogElement>(null);
  const [step, set] = useState(0);
  const names = [
    t('Discovery filed', '発見を報告'),
    t('First replay', '第三者が再現'),
    t('Second replay', '複数の再現報告'),
    t('Earliest documented', '最古の記録として認定'),
  ];
  const descriptions = [
    t(
      'Register a clip, version and steps. A Solana receipt anchors the record in time.',
      '映像、バージョン、手順を登録。Solanaの刻印で、その時点に記録が存在したことを示す。',
    ),
    t(
      'A second wallet signs a replay with evidence. The shell turns silver.',
      '投稿者とは別のウォレットが映像と条件を添えて署名。外装が銀色に変わる。',
    ),
    t(
      'Two distinct wallets have reproduced the result. Each counts only once.',
      '2つ目のウォレットから再現報告が届いた。光の角度で色が変わる特別仕様へ。',
    ),
    t(
      'Two designated reviewers checked sources. This is the earliest record they could document.',
      '審査員2名が資料を照合し、確認できた範囲で最古と認定。より古い記録が出れば再審査する。',
    ),
  ];
  const reports = ['A', 'B', 'C', 'D', 'E']
    .slice(0, [0, 1, 2, 4, 5, 4][step])
    .map((signer, i) => ({
      id: i,
      signer,
      action: i < 2 ? 'reproduced' : i === 4 ? 'challenge' : 'review',
      details: '',
      url: '',
      created: '',
    }));
  const { level, disputed } = grade(reports, true);
  const item: Entry = {
    id: 'demo-08',
    title: 'PHASE SHIFT',
    game: 'Orbit Runner  /  DEMO',
    platform: 'PC',
    credit: 'DEMO',
    body: '',
    tags: '',
    version: '1.0',
    finish: level,
    tint: 4,
  };
  return (
    <>
      <button
        className="pod-link"
        onClick={() => {
          set(0);
          view.current?.showModal();
        }}
      >
        <i />
        <strong>PROOF OF DISCOVERY</strong>
        <span>
          {t('See how a cartridge evolves', '発見がカートリッジに刻まれるまで')}
        </span>
        <b>{t('Try demo', '体験する')}　↗</b>
      </button>
      <dialog ref={view} className="passport" aria-label="Proof of Discovery">
        <div className="folio8">
          <div className={'vault metal' + level}>
            <div className="orbit-lines" />
            <Cartridge jp={jp} entry={item} />
            <div className="metal-name" aria-live="polite">
              {materials[level]}
            </div>
          </div>
          <div className="audit">
            <button
              className="exit8"
              aria-label={t('Close', '閉じる')}
              onClick={() => view.current?.close()}
            >
              ×
            </button>
            <small>
              GA　 /　 PROOF OF DISCOVERY　　<b>DEMO</b>
            </small>
            <h2>{t('Discovery trail', '発見の証明')}</h2>
            <p>
              {t(
                'Interactive example · no transactions or real claims',
                '架空の記録で体験できます。送信や決済はありません。',
              )}
            </p>
            <div className="tracks">
              {names.map((n, i) => (
                <button
                  key={n}
                  aria-pressed={!disputed && i === level}
                  onClick={() => set(i)}
                  className={i <= level ? 'lit' : ''}
                >
                  <i>{i < level ? '✓' : '0' + (i + 1)}</i>
                  <strong>{n}</strong>
                  <small>{materials[i]}</small>
                </button>
              ))}
            </div>
            <p className="change8" role="status">
              {disputed
                ? t(
                    'An earlier clip surfaced. Gold is suspended until two fresh reviews.',
                    'より古い映像の報告が届いた。ゴールドを保留し、新たに2名の審査を待つ。',
                  )
                : descriptions[level]}
            </p>
            <button className="next8" onClick={() => set((step + 1) % 6)}>
              {
                [
                  t('Replay as A', '検証者Aで再現'),
                  t('Replay as B', '検証者Bで再現'),
                  t('Review sources', '先行記録を審査'),
                  t('Challenge priority', '異議を申し立てる'),
                  t('Uphold after review', '再審査で認定を維持'),
                  t('Restart', '最初から'),
                ][step]
              }{' '}
              <span>→</span>
            </button>
            {online && (
              <a href="/submit">
                {t('Submit a real discovery', '実際の発見を公開登録する')} ↗
              </a>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
export function Review({
  e,
  t,
  wallet,
  entries,
}: {
  e: Entry;
  t: T;
  wallet?: Wallet;
  entries: Entry[];
}) {
  const [status, say] = useState(''),
    [busy, lock] = useState(false);
  const rows = e.reports || [];
  const clean = (v: string) =>
    v.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const prior = entries
    .filter(
      (v) =>
        Number(v.id) < Number(e.id) &&
        (clean(v.game) === clean(e.game) || (!!e.clip && v.clip === e.clip)),
    )
    .sort((a, b) => Number(a.id) - Number(b.id));
  const { wins, disputed, level, judges } = grade(rows, !!e.verified);
  const labels = [
    t('Reproduced', '再現できた'),
    t('Failed', '再現できなかった'),
    t('Earlier source', '先行記録の異議'),
    t(
      'Earliest documented · assigned reviewers',
      '調査範囲で最古と認定・指定審査員のみ',
    ),
  ];
  const signer = wallet?.address;
  return (
    <div className="review8">
      <small>PROOF OF DISCOVERY　/　{materials[level]}</small>
      <h3>
        {disputed
          ? t('Priority disputed', '異議あり・再審査中')
          : level === 3
            ? t('Earliest documented by reviewers', '審査範囲で最古の記録')
            : e.verified
              ? e.net
                ? 'Solana · ' + e.net + ' ✓'
                : t('Base receipt confirmed', 'Base刻印を確認済み')
              : t('Receipt unverified', '刻印未確認')}
      </h3>
      {e.verified && <div>{e.verified} UTC</div>}
      {t('Replay wallets', '再現ウォレット')}　{wins}　/　
      {t('Reviewers', '審査員')}　{judges}
      <div>
        <a href={'/api/discovery?id=' + e.id}>
          {t('Evidence log', '証明履歴')} ↓ JSON
        </a>
        　
        {!e.net && (
          <a href={'/glitch/' + e.id}>{t('Base archive', '旧Base記録')} ↗</a>
        )}
      </div>
      <details>
        <summary>
          {t(
            'Earlier submissions · same game or clip',
            '先行投稿を確認・同じゲームまたは映像',
          )}
          　{prior.length}
        </summary>
        <p>
          {t(
            'Archive only. Check original dates and external sources before reviewing.',
            'このアーカイブ内の候補です。出典の日付や外部の先行記録も確認してください。',
          )}
        </p>
        {prior.map((v) => (
          <div key={v.id}>
            <a href={'/?proof=' + v.id} target="_blank" rel="noreferrer">
              {v.posted}　{v.title}{' '}
              {v.clip && v.clip === e.clip ? ' · SHA-256 ✓' : ''} ↗
            </a>
          </div>
        ))}
      </details>
      {[...rows].reverse().map((r) => (
        <details key={r.id}>
          <summary>
            {labels[actions.findIndex((a) => a === r.action)]} ·{' '}
            {r.signer.slice(0, 8)}…
          </summary>
          {r.created}
          <p>{r.details}</p>
          <a href={r.url} rel="noreferrer" target="_blank">
            {t('Source', '根拠資料')} ↗
          </a>
        </details>
      ))}
      {e.verified &&
        e.net &&
        e.v2 &&
        (!wallet || !signer ? (
          <p>
            {t(
              'Connect a wallet to submit a report.',
              '報告にはウォレットを接続してください。',
            )}{' '}
            <button type="button" className="hot" onClick={wallet?.connect}>
              Solana ↗
            </button>
          </p>
        ) : signer === e.authorKey ? (
          <p>
            {t(
              'Authors cannot verify themselves.',
              '投稿者本人は検証に参加できません。',
            )}
          </p>
        ) : (
          <form
            onSubmit={async (ev) => {
              ev.preventDefault();
              const data = new FormData(ev.currentTarget);
              const claim = {
                action: String(data.get('action')),
                details: String(data.get('details')).trim(),
                url: String(data.get('url')).trim(),
                signer,
                previous: rows.at(-1)?.id || 0,
                expires: Date.now() + 300000,
              };
              lock(true);
              say(t('Awaiting signature…', '署名を待っています…'));
              try {
                const signature = await wallet.sign(
                  message(Number(e.id), e.stampHash!, claim, e.net),
                );
                const res = await fetch('/api/discovery', {
                  method: 'POST',
                  headers: { 'content-type': 'application/json' },
                  body: JSON.stringify({ id: Number(e.id), claim, signature }),
                });
                if (!res.ok) throw Error();
                location.assign('/?proof=' + e.id);
              } catch {
                say(
                  t(
                    'Not saved. Check the signature, permissions and latest record.',
                    '未保存です。署名、権限、記録の更新を確認してください。',
                  ),
                );
                lock(false);
              }
            }}
          >
            <select aria-label={t('Result', '報告内容')} name="action">
              {actions.map((a, i) => (
                <option key={a} value={a}>
                  {labels[i]}
                </option>
              ))}
            </select>
            <textarea
              required
              minLength={4}
              maxLength={600}
              name="details"
              placeholder={t(
                'Version, setup or review rationale',
                '機種・バージョン・検証条件または審査根拠',
              )}
            />
            <input
              required
              type="url"
              name="url"
              pattern="https://.+"
              maxLength={500}
              placeholder="https://…"
            />
            <button className="hot" disabled={busy}>
              {t('Sign and publish', '署名して公開する')}
            </button>
            <small>
              {t(
                'Public and permanent. Distinct wallets may belong to the same person.',
                '署名・内容は公開保存されます。別ウォレットでも同一人物の可能性があります。',
              )}
            </small>
            <div role="status">{status}</div>
          </form>
        ))}
      {e.verified && !e.net && e.v2 && (
        <p>
          {t(
            'Legacy stamp · replay signatures unavailable',
            '旧形式の刻印です。署名付き検証は対象外です。',
          )}
        </p>
      )}
    </div>
  );
}
