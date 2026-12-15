import ArchiveProof from './ArchiveProof';
import { explorer } from '../lib/solana';
import { useState, useRef } from 'react';
import type { Entry, Note } from './Atlas';
import './evidence.css';
type Props = { t: (en: string, ja: string) => string; notes: Note[] };
export function Evidence({ e, t, notes }: { e: Entry } & Props) {
  const [hash, set] = useState(''),
    [time, date] = useState(''),
    [target, compare] = useState(e.clip || ''),
    [msg, say] = useState('');
  const seq = useRef(0);
  const [error, invalid] = useState(false);
  async function receipt(file: File) {
    try {
      if (file.size > 1024 * 1024) throw Error();
      const value = JSON.parse(await file.text());
      if (
        value.format !== 'atlas-file-v1' ||
        value.record !== e.id ||
        typeof value.sha256 !== 'string' ||
        !/^[0-9a-f]{64}$/.test(value.sha256)
      )
        throw Error();
      invalid(false);
      compare(value.sha256);
    } catch {
      compare('');
      invalid(true);
    }
  }
  async function digest(file: File) {
    const n = ++seq.current;
    set('');
    say(t('Reading…', '計算中…'));
    try {
      if (file.size > 128 * 1024 * 1024) throw Error();
      const bytes = await crypto.subtle.digest(
        'SHA-256',
        await file.arrayBuffer(),
      );
      if (n !== seq.current) return;
      set(
        Array.from(new Uint8Array(bytes), (v) =>
          v.toString(16).padStart(2, '0'),
        ).join(''),
      );
      date(new Date().toISOString());
      say('');
    } catch {
      if (n === seq.current)
        say(
          t(
            'Use HTTPS or a local file, up to 128 MB.',
            'HTTPSまたはローカルで128MB以下のファイルを選んでください。',
          ),
        );
    }
  }
  const ok = notes.filter((n) => n.result === '0').length;
  function save() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            format: 'atlas-file-v1',
            record: e.id,
            game: e.game,
            title: e.title,
            source: e.source,
            sha256: hash,
            deviceTime: time,
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'atlas-' + hash.slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  return (
    <div className="trace">
      {e.id === 'atlas-01' && <ArchiveProof t={t} />}
      <div className="slip">
        <header>
          GLITCH ATLAS　/　{e.id.toUpperCase()} <strong>GA</strong>
        </header>
        <small>01　{e.role || t('Submitted by', '投稿者')}</small>
        <b>
          {e.credit || t('Local draft', '自分の下書き')} {e.posted}
        </b>
        {e.source && (
          <a href={e.source} target="_blank" rel="noreferrer">
            {t('Source', '出典を見る')} ↗
          </a>
        )}
        {e.clip && <code>SHA-256　{e.clip}</code>}
        {e.stampHash && (
          <code>
            {e.net ? 'SHA-256' : 'Keccak-256'}　{e.stampHash}
          </code>
        )}
        {e.net && e.tx && (
          <a href={explorer(e.tx, e.net)} target="_blank" rel="noreferrer">
            Solana Explorer ↗
          </a>
        )}
        {e.tx && /^0x[a-f\d]{64}$/i.test(e.tx) && (
          <a
            href={'https://basescan.org/tx/' + e.tx}
            target="_blank"
            rel="noreferrer"
          >
            BaseScan ↗
          </a>
        )}
        <small>02　{t('My tests', '自分の検証')}</small>
        <b>
          {ok} / {notes.length}　{t('reproduced', '回再現')}
        </b>
        <small>
          03　{t('File fingerprint', '証拠ファイルの指紋')}　SHA-256
        </small>
        <label className="filepick">
          {t('Choose a clip or image', '動画・画像を選ぶ')} ＋
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(ev) => {
              const f = ev.target.files?.[0];
              if (f) void digest(f);
            }}
          />
        </label>
        <div role="status">{msg}</div>
        {hash && (
          <>
            <code>{hash}</code>
            <time>{time}</time>
            <button type="button" onClick={save}>
              {t('Save receipt', '照合票を保存')} ↓ JSON
            </button>
          </>
        )}
      </div>
      <label className="receipt-load">
        {t('Import receipt', '以前の照合票を読み込む')} ↑ JSON
        <input
          type="file"
          accept=".json"
          onChange={(ev) => {
            const f = ev.target.files?.[0];
            if (f) void receipt(f);
            ev.target.value = '';
          }}
        />
      </label>
      {error && (
        <div role="alert">
          {t(
            'Use a receipt for this record.',
            'この記録の照合票を選んでください。',
          )}
        </div>
      )}
      <label>
        <input
          value={target}
          onChange={(ev) => {
            invalid(false);
            compare(ev.target.value.trim().toLowerCase());
          }}
          placeholder={t('Paste 64 hex digits', '照合票の64桁を貼り付け')}
        />
      </label>
      <strong role="status">
        {target &&
          hash &&
          (!/^[a-f0-9]{64}$/.test(target)
            ? t('Invalid hash', '64桁の英数字を確認してください')
            : hash === target
              ? t('Match', '一致しました')
              : t('Mismatch', '一致しません'))}
      </strong>
      <p>
        {t(
          'Local only · 128 MB max. A match checks file contents. Device time is local. This cannot prove priority.',
          '端末内で処理します（128MBまで）。照合できるのはファイルの内容です。日時は端末の時計で、世界初の証明にはなりません。',
        )}
      </p>
    </div>
  );
}
type Rival = { name: string; bits: string; line: string };
export function Community({
  picks,
  entries,
  open,
  t,
  notes,
}: Props & {
  picks: Entry[];
  entries: Entry[] | null;
  open: (e: Entry) => void;
}) {
  const [name, rename] = useState(''),
    [line, write] = useState(''),
    [code, paste] = useState(''),
    [msg, say] = useState(''),
    [rivals, update] = useState<Rival[]>(() => {
      try {
        return JSON.parse(localStorage.getItem('atlas.match.1') || '[]');
      } catch {
        return [];
      }
    });
  const bits = picks
    .map((e) =>
      notes.some((n) => n.entry.id === e.id && n.result === '0') ? '1' : '0',
    )
    .join('');
  const share =
    'GA-01 ' + JSON.stringify([name.trim() || 'Player', bits, line]);
  const score = (r: Rival) => r.bits.split('1').length - 1;
  const board = [{ name: t('You', '自分'), bits, line: '' }, ...rivals].sort(
    (a, b) => score(b) - score(a),
  );
  function store(rows: Rival[]) {
    update(rows);
    try {
      localStorage.setItem('atlas.match.1', JSON.stringify(rows));
    } catch {
      say(t('Session only', '今回のみ保存'));
    }
  }
  function receive() {
    try {
      if (!code.trim().startsWith('GA-01 ')) throw Error();
      const [n, b, l] = JSON.parse(code.trim().slice(6));
      if (
        typeof n !== 'string' ||
        !n.trim() ||
        n.length > 20 ||
        typeof b !== 'string' ||
        !/^[01]{3}$/.test(b) ||
        typeof l !== 'string' ||
        l.length > 80
      )
        throw Error();
      say('');
      store(
        [
          { name: n, bits: b, line: l },
          ...rivals.filter((r) => r.name !== n),
        ].slice(0, 20),
      );
      paste('');
    } catch {
      say(t('Invalid challenge code', '対戦コードを確認してください'));
    }
  }
  const leaders = new Map<string, { name: string; votes: number }>();
  for (const e of entries || []) {
    const key = e.authorKey || e.id;
    leaders.set(key, {
      name: e.credit || key,
      votes: (leaders.get(key)?.votes || 0) + (e.votes || 0),
    });
  }
  return (
    <section className="match">
      <div className="match-main">
        <div>
          <small>ATLAS CUP　 /　 01</small>
          <h2>{t('Replay all three', '3本、再現できるか。')}</h2>
          {picks.map((e, i) => (
            <button key={e.id} onClick={() => open(e)}>
              <span>{bits[i] === '1' ? '✓' : '0' + (i + 1)}</span>
              {e.title} <b>↗</b>
            </button>
          ))}
        </div>
        <div>
          <small>
            {t('FRIENDS　 /　 SELF-REPORTED', '仲間の順位　 /　 自己申告')}
          </small>
          {board.map((r, i) => (
            <div className="rank" key={i}>
              <span>
                {String(
                  board.findIndex((v) => score(v) === score(r)) + 1,
                ).padStart(2, '0')}
              </span>
              <div>
                {r.name}
                {r.line && <small>{r.line}</small>}
              </div>
              <b>{score(r)} / 3</b>
              {rivals.includes(r) && (
                <button
                  aria-label={t('Remove', '削除') + r.name}
                  onClick={() => store(rivals.filter((v) => v !== r))}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <p>
            {t(
              'Log successful tests. Trade codes to compare scores on this device.',
              '検証で「再現できた」を記録。コードを交換すると、この端末で成績を比べられます。',
            )}
          </p>
        </div>
      </div>
      <details>
        <summary>
          {t('Exchange scores and messages', '成績とひとことを交換する')}
        </summary>
        <div className="exchange">
          <div>
            <input
              maxLength={20}
              placeholder={t('Alias', '名前')}
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
            <input
              maxLength={80}
              placeholder={t('Message', 'ひとこと')}
              value={line}
              onChange={(e) => write(e.target.value)}
            />
            <input readOnly onFocus={(e) => e.target.select()} value={share} />
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(share);
                  say(t('Copied', 'コピーしました'));
                } catch {
                  say(
                    t(
                      'Copy the code above manually',
                      '上のコードを選択してコピーしてください',
                    ),
                  );
                }
              }}
            >
              {t('Copy my code', '自分のコードをコピー')}
            </button>
          </div>
          <div>
            <input
              maxLength={800}
              placeholder={t('Paste their code', '相手のコードを貼り付け')}
              value={code}
              onChange={(e) => paste(e.target.value)}
            />
            <button onClick={receive}>
              {t('Add or update by name', '順位に追加・同名は更新')}
            </button>
            <p role="status">{msg}</p>
          </div>
        </div>
      </details>
      {!!leaders.size && (
        <div className="leaders">
          {t('Top contributors by votes', '投稿者別の総得票')}　
          {Array.from(leaders.values())
            .sort((a, b) => b.votes - a.votes)
            .slice(0, 5)
            .map((r, i) => (
              <span key={i}>
                #{i + 1}　{r.name}　↑ {r.votes}
              </span>
            ))}
        </div>
      )}
    </section>
  );
}
