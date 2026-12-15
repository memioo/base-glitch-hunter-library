'use client';
import { useState, useEffect, useRef, type FormEvent } from 'react';
import './atlas.css';
export type Entry = {
  id: string;
  title: string;
  game: string;
  platform: string;
  version: string;
  body: string;
  tags: string;
  video?: string | null;
  tx?: string | null;
  steps?: string[];
};
type Note = {
  entry: Entry;
  when: string;
  device: string;
  version: string;
  result: string;
  comment: string;
};
type Journal = { saved: string[]; notes: Note[]; drafts: Entry[] };
const key = 'glitch-atlas:journal:1';
const blank: Journal = { saved: [], notes: [], drafts: [] };
const samples: Entry[] = [
  [
    'The silent summit',
    'Signal Peak',
    'PC',
    '1.0',
    'At the last ridge the music stops, but the wind loop continues. Does it persist after a reload?',
    'Audio',
    'Reach the last checkpoint',
    'Cross the ridge during the radio call',
  ],
  [
    'Beyond the last station',
    'Night Transit',
    'Switch',
    '1.2',
    'Open the map as the doors close and the train keeps moving even after the track ends.',
    'Out of bounds',
    'Board the last train',
    'Open the map as the doors close',
  ],
  [
    'Mirror lake shortcut',
    'Signal Peak',
    'PC',
    '1.1',
    'A short route across the lake after the reflection changes.',
    'Movement',
    'Walk to the east pier',
    'Jump as the reflection disappears',
  ],
  [
    'The floating gate',
    'Relay Circuit',
    'Wii',
    '1.0',
    'A gate stays in the air when a replay ends on the last frame.',
    'Visual',
    'Finish a lap',
    'Pause the replay on the final frame',
  ],
  [
    'Two sunsets',
    'Night Transit',
    'Switch',
    '1.0',
    'Two suns appear after changing cars in the tunnel.',
    'Visual',
    'Enter at sunset',
    'Switch carriages inside the tunnel',
  ],
].map(([title, game, platform, version, body, tags, ...steps], i) => ({
  id: 'demo-' + i,
  title,
  game,
  platform,
  version,
  body,
  tags,
  steps,
}));
const japanese = [
  [
    '尾根を越えるとBGMだけが消える',
    '風の音は残ったまま、山頂のBGMだけが止まる。',
    '音声',
    '最後のチェックポイントに着く',
    '無線が入った瞬間に尾根を越える',
  ],
  [
    '終点を越えて、空を走る列車',
    'ドアが閉まる瞬間にマップを開くと、列車が線路の先へ走り続ける。',
    'マップ外',
    '終点に向かう最終列車に乗る',
    'ドアが閉まる瞬間にマップを開く',
  ],
  [
    '湖面を歩いて対岸に渡る',
    '水面の反射が消える一瞬だけ、湖の上を歩ける。',
    '移動',
    '東の桟橋に立つ',
    '反射が消えた瞬間にジャンプする',
  ],
  [
    'ゴールゲートが空中に残る',
    'リプレイの最終フレームで止めると、ゲートが宙に浮く。',
    '表示',
    'コースを1周する',
    'リプレイの最後のフレームで一時停止する',
  ],
  [
    'トンネルを抜けると太陽がふたつ',
    '夕方に車両を移ると、空に太陽がふたつ現れる。',
    '表示',
    '夕暮れ時にトンネルに入る',
    'トンネルの中で隣の車両に移る',
  ],
];
const isSample = (e: Entry) => e.id.startsWith('demo-');
const isPublic = (e: Entry) => /^\d+$/.test(e.id);
const safe = (url?: string | null) =>
  url && /^https?:\/\//i.test(url) ? url : undefined;
function Bookmark({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" width="17" height="21" viewBox="0 0 18 22">
      <path
        d="M3 2H15V19L9 15L3 19Z"
        fill={on ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export default function Atlas({
  entries,
  standalone = false,
}: {
  entries: Entry[] | null;
  standalone?: boolean;
}) {
  const [jp, setJp] = useState(false),
    [journal, setJournal] = useState(blank),
    [ready, setReady] = useState(false),
    [err, setErr] = useState(false);
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState(''),
    [tab, setTab] = useState(0),
    [active, setActive] = useState<Entry | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const t = (en: string, ja: string) => (jp ? ja : en);
  useEffect(() => {
    setJp(navigator.language.startsWith('ja'));
    const q = new URLSearchParams(location.search);
    setQuery(q.get('query') || q.get('q') || '');
    try {
      const data = JSON.parse(localStorage.getItem(key) || 'null');
      if (data && [data.saved, data.notes, data.drafts].every(Array.isArray))
        setJournal(data);
    } catch {
      setErr(true);
    }
    setReady(true);
  }, []);
  function change(next: Journal) {
    setJournal(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setErr(false);
    } catch {
      setErr(true);
    }
  }
  const [glitch, setGlitch] = useState(true);
  const demo = jp
    ? samples.map((e, i) => {
        const [title, body, tags, ...steps] = japanese[i];
        return { ...e, title, body, tags, steps };
      })
    : samples;
  const privateExamples =
    entries && tab !== 0
      ? demo.filter(
          (e) =>
            journal.saved.includes(e.id) ||
            journal.notes.some((n) => n.entry.id === e.id),
        )
      : [];
  const all = [...journal.drafts, ...(entries ?? demo), ...privateExamples];
  const featured = demo[1];
  const platforms = Array.from(new Set(all.map((e) => e.platform))).sort();
  const visible = all.filter(
    (e) =>
      (!filter || filter === e.platform) &&
      (!tab ||
        (tab === 1
          ? journal.saved.includes(e.id)
          : journal.notes.some((n) => n.entry.id === e.id) ||
            e.id.startsWith('draft-'))) &&
      [e.title, e.game, e.platform, e.tags, e.body, e.version]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function open(e: Entry | null) {
    setActive(e);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  function reset() {
    setFilter('');
    setQuery('');
    setTab(0);
  }
  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const el = ev.currentTarget,
      data = new FormData(el),
      v = (k: string) => String(data.get(k) || '').trim();
    if (active) {
      if (!v('device') || !v('version')) return;
      const note = {
        entry: active,
        when: new Date().toISOString(),
        device: v('device'),
        version: v('version'),
        result: v('result'),
        comment: v('comment'),
      };
      change({ ...journal, notes: [note, ...journal.notes] });
      el.reset();
      dialog.current?.scrollTo(0, 0);
    } else {
      if (!v('title') || !v('game') || !v('device')) return;
      const draft = {
        id: 'draft-' + crypto.randomUUID(),
        title: v('title'),
        game: v('game'),
        platform: v('device'),
        body: v('comment'),
        version: v('version'),
        tags: '',
      };
      change({ ...journal, drafts: [draft, ...journal.drafts] });
      reset();
      setActive(draft);
    }
  }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(journal, null, 2)], {
        type: 'application/json',
      }),
    );
    a.download = 'glitch-atlas-journal.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const notes = journal.notes.filter((n) => n.entry.id === active?.id);
  const results = [
    t('Reproduced', '再現できた'),
    t('Not reproduced', '再現できなかった'),
    t('Inconclusive', '判定保留'),
  ];
  return (
    <main className="atlas">
      <div className="atlas-inner">
        <div className="mast">
          <h1>{t('Game Glitch Archive', 'ゲームのバグ・裏技図鑑')}</h1>
          <button className="lang" onClick={() => setJp(!jp)}>
            {jp ? 'EN' : '日本語'}
          </button>
        </div>
        {tab === 0 && !query && !filter && (
          <section className="feature">
            <div
              className="scene"
              data-mode={glitch ? 'bug' : 'normal'}
              role="img"
              aria-label={
                glitch
                  ? t(
                      'The train floats past the end of the track',
                      '列車が線路を越えて空中を走る',
                    )
                  : t('Train stopped at the station', '終点で停車する列車')
              }
            >
              <span className="scene-label">
                {glitch ? 'GLITCH' : 'NORMAL'}
              </span>
              <span className="limit">{t('END OF TRACK', '線路の終点')}</span>
              <span className="train" />
              <span className="hud">
                {glitch ? 'X +124   Y 000' : 'X 000   Y 000'}
              </span>
            </div>
            <div className="explain">
              <div className="eyebrow">
                <span className="beacon" /> NIGHT TRANSIT　/　
                {t('DEMO', '架空のゲーム')}
              </div>
              <h2>{featured.title}</h2>
              <p aria-live="polite">
                {glitch
                  ? featured.body
                  : t(
                      'With the map closed, the train stops at the last station. The track ends here.',
                      'マップを開かずに乗っていると、列車は終点で停車する。ここから先に線路はない。',
                    )}
              </p>
              <div
                className="switcher"
                role="group"
                aria-label={t('Compare', '挙動を比較')}
              >
                <button aria-pressed={!glitch} onClick={() => setGlitch(false)}>
                  {t('Normal', '通常時')}
                </button>
                <button aria-pressed={glitch} onClick={() => setGlitch(true)}>
                  {t('Glitch', 'バグ発生時')}
                </button>
              </div>
              <button className="how" onClick={() => open(featured)}>
                {t('View reproduction steps', '再現手順を見る')} <span>→</span>
              </button>
            </div>
          </section>
        )}
        <div className="controls">
          <label className="search">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="8" cy="8" r="6" />
              <path d="M13 13L19 19" />
            </svg>
            <input
              aria-label="Search"
              type="search"
              placeholder={t(
                'Search by game, glitch or tag…',
                'ゲーム名・バグ・裏技で検索…',
              )}
              value={query}
              onChange={(ev) => setQuery(ev.target.value)}
            />
          </label>
          <select
            aria-label="Platform"
            value={filter}
            onChange={(ev) => setFilter(ev.target.value)}
          >
            <option value="">{t('All platforms', '全機種')}</option>
            {platforms.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button disabled={!ready} className="hot" onClick={() => open(null)}>
            ＋ {t('Field note', '発見をメモ')}
          </button>
        </div>
        {entries === null && (
          <p className="notice">
            {t(
              'Preview · Fictional examples. Your notes stay on this device.',
              'デモ表示 · 架空のサンプルです。記録はこの端末内に保存されます。',
            )}
          </p>
        )}
        {err && (
          <p role="alert">
            {t(
              'Device storage unavailable. Export before leaving.',
              '保存に失敗しました。閉じる前に書き出してください。',
            )}
          </p>
        )}
        <nav>
          {[
            t('All glitches', 'バグ一覧'),
            t('Saved', '保存済み'),
            t('My journal', '検証ノート'),
          ].map((s, i) => (
            <button key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {s}
            </button>
          ))}
          <small>
            {visible.length} {t('entries', '件')}
          </small>
        </nav>
        {tab === 2 && (
          <div className="journal">
            {t('Private on this device', 'この端末だけの記録')} ·{' '}
            {journal.notes.length} {t('tests', '回の検証')}{' '}
            <button onClick={download}>
              {t('Export JSON ↓', 'JSONで保存 ↓')}
            </button>
          </div>
        )}
        {visible.map((e) => {
          const saved = journal.saved.includes(e.id),
            n = journal.notes.find((x) => x.entry.id === e.id);
          const mark = t(
            saved ? 'Remove bookmark' : 'Bookmark',
            saved ? '保存を解除' : '保存',
          );
          return (
            <article key={e.id}>
              <button className="record" onClick={() => open(e)}>
                {isSample(e) ? (
                  <span aria-hidden className={'shot shot' + e.id.slice(5)} />
                ) : (
                  <span className="serial">
                    {isPublic(e) ? '#' + e.id.padStart(4, '0') : 'LOCAL'}
                  </span>
                )}
                <span className="identity">
                  <strong>{e.title}</strong>
                  <span>
                    {isSample(e) && entries !== null && 'DEMO · '}
                    {e.game}
                    {e.tags && '　/　' + e.tags}
                  </span>
                </span>
                <span className="platform">
                  {e.platform}
                  {e.version ? ' · ' + e.version : ''}
                </span>
                <span className={'tested ' + (n ? 'done' : '')}>
                  {n
                    ? results[Number(n.result)]
                    : t('Untested by me', '未検証')}
                </span>
                <span className="arrow">↗</span>
              </button>
              <button
                className="bookmark"
                disabled={!ready}
                aria-label={mark + ' ' + e.title}
                aria-pressed={saved}
                onClick={() =>
                  change({
                    ...journal,
                    saved: saved
                      ? journal.saved.filter((x) => x !== e.id)
                      : [...journal.saved, e.id],
                  })
                }
              >
                <Bookmark on={saved} />
              </button>
            </article>
          );
        })}
        {!visible.length && (
          <div className="empty">
            {t('No matching records.', '該当する記録がありません。')}{' '}
            <button onClick={reset}>{t('Show all', 'すべて表示')}</button>
          </div>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-label={t('Field journal', '検証ノート')}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <section key={active?.id || 'new'}>
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <div className="eyebrow">
            {active?.game || 'NEW DISCOVERY'}{' '}
            {active && isSample(active) && ' / DEMO'}
          </div>
          <h2>{active?.title || t('New field note', '発見をメモ')}</h2>
          {active && (
            <>
              <p>
                {active.platform} ·{' '}
                {active.version || t('Version unknown', 'バージョン不明')}
              </p>
              <p className="bodycopy">{active.body}</p>
              {!!active.steps?.length && (
                <>
                  <h3>{t('Reproduction steps', '再現手順')}</h3>
                  <ol>
                    {active.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </>
              )}
              {safe(active.video) && (
                <a href={safe(active.video)} target="_blank" rel="noreferrer">
                  {t('Watch evidence', '動画を見る')} ↗
                </a>
              )}
              {isPublic(active) && (
                <p>
                  <a href={'/glitch/' + active.id}>
                    {t(
                      'Full record · Vote & stamp on Base',
                      '詳細・投票・Base刻印',
                    )}{' '}
                    →
                  </a>
                </p>
              )}
              {active.tx && /^0x[0-9a-f]{64}$/i.test(active.tx) && (
                <a
                  href={'https://basescan.org/tx/' + active.tx}
                  target="_blank"
                  rel="noreferrer"
                >
                  BaseScan ↗
                </a>
              )}
              {notes.map((n, i) => (
                <div className="note" key={n.when}>
                  <b>{results[Number(n.result)]}</b> · {n.device} / {n.version}
                  <small>{new Date(n.when).toLocaleString()}</small>
                  <div>{n.comment}</div>
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          t(
                            'Delete this test?',
                            'この検証記録を削除しますか？',
                          ),
                        )
                      )
                        change({
                          ...journal,
                          notes: journal.notes.filter((x) => x !== notes[i]),
                        });
                    }}
                  >
                    {t('Delete', '削除')}
                  </button>
                </div>
              ))}
              <h3>{t('Log a test', '検証を記録')}</h3>
            </>
          )}
          <form onSubmit={submit}>
            {!active && (
              <>
                <label>
                  {t('Game', 'ゲーム名')}
                  <input name="game" required pattern=".*\S.*" />
                </label>
                <label>
                  {t('Discovery', '現象名')}
                  <input name="title" required pattern=".*\S.*" />
                </label>
              </>
            )}
            <div className="pair">
              <label>
                {t('Platform', '機種')}
                <input
                  name="device"
                  required
                  pattern=".*\S.*"
                  defaultValue={active?.platform}
                />
              </label>
              <label>
                {t('Version', 'バージョン')}
                <input
                  name="version"
                  required={!!active}
                  pattern=".*\S.*"
                  defaultValue={active?.version}
                  placeholder="1.0.0"
                />
              </label>
            </div>
            {active && (
              <label>
                {t('Result', '結果')}
                <select name="result" defaultValue="" required>
                  <option disabled value="">
                    {t('Select result', '選択してください')}
                  </option>
                  {results.map((r, i) => (
                    <option key={i} value={i}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              {t('Steps, timing or evidence URL', '手順・タイミング・証拠URL')}
              <textarea name="comment" rows={3} />
            </label>
            <button className="hot">
              {t('Save on this device', 'この端末に保存')}
            </button>
            {err && (
              <span role="alert">
                {t(
                  'Save failed. Export from My journal.',
                  '保存失敗。検証ノートから書き出してください。',
                )}
              </span>
            )}
          </form>
          {active?.id.startsWith('draft-') && (
            <div className="journal">
              {!standalone && entries !== null && (
                <a href="/submit">
                  {t('Open public submission', '公開投稿フォームを開く')} →
                </a>
              )}
              <button
                onClick={() => {
                  if (
                    confirm(
                      t(
                        'Delete note and associated tests?',
                        'メモと関連する検証記録を削除しますか？',
                      ),
                    )
                  ) {
                    change({
                      drafts: journal.drafts.filter((x) => x !== active),
                      notes: journal.notes.filter(
                        (x) => x.entry.id !== active.id,
                      ),
                      saved: journal.saved.filter((x) => x !== active.id),
                    });
                    dialog.current?.close();
                  }
                }}
              >
                {t('Delete note', 'メモ削除')}
              </button>
            </div>
          )}
        </section>
      </dialog>
    </main>
  );
}
