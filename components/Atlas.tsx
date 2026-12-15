'use client';
import { useState, useEffect, useRef, type FormEvent } from 'react';
import './atlas.css';
import Collection, { type Display } from './Collection';
import { Cartridge, colors, tint } from './Cartridge';
import { Evidence, Community } from './Evidence';
import { Passport, Review, type Wallet } from './Discovery';
import type { Report } from '../lib/discovery';
export type Entry = {
  net?: string | null;
  finish?: number;
  reports?: Report[];
  verified?: string;
  v2?: boolean;
  clip?: string;

  authorKey?: string;
  stampHash?: string | null;
  id: string;
  title: string;
  tint?: number;
  votes?: number;
  posted?: string;
  credit?: string;
  source?: string;
  art?: number;
  role?: string;
  game: string;
  platform: string;
  version: string;
  body: string;
  tags: string;
  video?: string | null;
  tx?: string | null;
  steps?: string[];
};
export type Note = {
  entry: Entry;
  when: string;
  device: string;
  version: string;
  result: string;
  comment: string;
};
type Journal = {
  display?: Display;
  saved: string[];
  notes: Note[];
  drafts: Entry[];
};
function mergeJournal(current: Journal, raw: string): Journal {
  const obj = JSON.parse(raw);
  function check(ok: unknown) {
    if (!ok) throw Error('Invalid journal');
  }
  const validId = (v: unknown) =>
    typeof v === 'string' &&
    /^(?:draft-[a-f0-9-]+|atlas-0[123]|demo-\d+|\d+)$/.test(v);
  const strings = (o: Record<string, unknown>, keys: string[]) =>
    keys.every((k) => typeof o[k] === 'string');
  const validEntry = (e: Entry) =>
    e &&
    validId(e.id) &&
    strings(e, ['title', 'game', 'platform', 'body', 'version', 'tags']) &&
    [e.credit, e.role, e.source, e.video, e.tx].every(
      (x) => x == null || typeof x === 'string',
    ) &&
    (e.tint === undefined || (Number.isInteger(e.tint) && !!colors[e.tint])) &&
    (!e.steps ||
      (Array.isArray(e.steps) && e.steps.every((x) => typeof x === 'string')));
  check(
    Array.isArray(obj.saved) &&
      obj.saved.every(validId) &&
      Array.isArray(obj.drafts) &&
      Array.isArray(obj.notes),
  );
  const drafts = [...current.drafts],
    notes = [...current.notes];
  const ids = new Set(drafts.map((e) => e.id)),
    tests = new Set(notes.map((n) => n.entry.id + n.when));
  for (const e of obj.drafts) {
    check(validEntry(e) && e.id.startsWith('draft-'));
    if (!ids.has(e.id)) {
      drafts.push({
        id: e.id,
        game: e.game,
        title: e.title,
        platform: e.platform,
        body: e.body,
        version: e.version,
        tags: e.tags,
        credit: e.credit,
        tint: e.tint,
        role: e.role,
      });
      ids.add(e.id);
    }
  }
  for (const n of obj.notes) {
    check(
      validEntry(n.entry) &&
        strings(n, ['when', 'device', 'version', 'result', 'comment']) &&
        ['0', '1', '2'].includes(n.result) &&
        Number.isFinite(Date.parse(n.when)),
    );
    const id = n.entry.id + n.when;
    if (!tests.has(id)) {
      notes.push({
        ...n,
        entry: {
          ...n.entry,
          source: undefined,
          video: undefined,
          art: undefined,
        },
      });
      tests.add(id);
    }
  }
  const d = obj.display;
  if (d)
    check(
      (d.order === undefined ||
        (Array.isArray(d.order) && d.order.every(validId))) &&
        (!d.pin || validId(d.pin)) &&
        (d.name === undefined || typeof d.name === 'string') &&
        (d.finish === undefined || [0, 1, 2].includes(d.finish)),
    );
  return {
    saved: Array.from(new Set<string>([...current.saved, ...obj.saved])),
    drafts,
    notes,
    display: current.display ?? d,
  };
}
const key = 'glitch-atlas:journal:1';
const blank: Journal = { saved: [], notes: [], drafts: [] };
const editorial = (t: (en: string, ja: string) => string): Entry[] => [
  {
    id: 'atlas-01',
    art: 0,
    title: t(
      'Through the void to the Hall of Origin',
      'なぞのばしょから、はじまりのまへ',
    ),
    game: t(
      'Pokémon Diamond & Pearl',
      'ポケットモンスター ダイヤモンド・パール',
    ),
    platform: 'DS',
    version: '',
    tags: t('Out of bounds', 'マップ外'),
    credit: 'Cryo',
    role: t('Route documented by', 'ルート報告'),
    source:
      'https://archives.glitchcity.info/forums/board-110/thread-7770/page-0.html',
    video: 'https://www.youtube.com/watch?v=VrhHXG3cuAw',
    body: t(
      'On January 10, 2017, Cryo documented a route to encounter Arceus without the Azure Flute. The credit is for this route, not the original void glitch. Incorrect saves may strand your character.',
      '2017年1月10日、Cryoは「てんかいのふえ」を使わずにアルセウスと遭遇する経路を報告した。クレジットはこの経路の報告者を示す。移動先でセーブすると復帰できなくなる危険がある。',
    ),
    steps: [
      t(
        'The documented route uses the void in Diamond or Pearl. Platinum has different barriers.',
        '対象はDS版のダイヤモンド・パール。プラチナでは進行を妨げる壁の仕様が異なる。',
      ),
      t(
        'The player reaches map 510 and triggers the encounter using the Pal Park Retire interaction. Consult the original for the exact setup.',
        'マップID 510に移動し、パルパークのリタイア操作を利用して遭遇イベントを起こす。詳細な条件は報告原文を参照。',
      ),
    ],
  },
  {
    id: 'atlas-02',
    art: 1,
    title: t(
      'Parallel universes in Super Mario 64',
      '平行世界を経由してスターを取る',
    ),
    game: t('Super Mario 64', 'スーパーマリオ64'),
    platform: 'N64',
    version: '',
    tags: t('Parallel universes', '平行世界'),
    credit: 'pannenkoek2012',
    role: t('Analysis by', '解説'),
    video: 'https://www.youtube.com/watch?v=kpk2tdsPh0A',
    source: 'https://www.youtube.com/watch?v=kpk2tdsPh0A',
    body: t(
      'In a 2016 tool-assisted demonstration, pannenkoek2012 used distant copies of the collision map to reach the Watch for Rolling Rocks star. The author marks this route as outdated.',
      '2016年の解説映像では、遠く離れた場所にも地形の当たり判定が現れる性質を利用し、スターを取る過程を追える。ツールを使った当時の記録で、投稿者は旧手法と明示している。',
    ),
  },
  {
    id: 'atlas-03',
    art: 2,
    title: t(
      'Forest escape via crouch stab',
      'しゃがみ突きでコキリの森を抜ける',
    ),
    game: t(
      'The Legend of Zelda: Ocarina of Time',
      'ゼルダの伝説 時のオカリナ',
    ),
    platform: 'N64',
    version: '',
    tags: t('Sequence break', '順序飛ばし'),
    credit: 'Pokey',
    role: t('Method discovered by', '手法の発見者'),
    source: 'https://www.zeldaspeedruns.com/oot/majorsb/forest-escape',
    body: t(
      'The Crouch Stab Clip gets past the child guarding the forest exit. ZeldaSpeedRuns credits this method to Pokey.',
      '森の出口をふさぐ子どもの脇をすり抜ける手法。ZeldaSpeedRunsではこの手法の発見者をPokeyと記載している。',
    ),
    steps: [
      t(
        'Requires a Deku Shield and either a Kokiri Sword or a Deku Stick.',
        'デクの盾と、コキリの剣またはデクの棒が必要。',
      ),
      t(
        'The setup changes once Zelda’s Lullaby has been learned.',
        'ゼルダの子守歌の習得後は立ち位置が変わるため、別の準備が必要。',
      ),
    ],
  },
];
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
function Live({ id, jp }: { id: number; jp: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState('loading');
  const [angle, angleTo] = useState(0);
  useEffect(() => {
    let disposed = false,
      clean: (() => void) | undefined;
    const el = canvas.current!;
    function fallback() {
      setState('still');
    }
    el.addEventListener('webglcontextlost', fallback);
    import('./stage')
      .then(({ mount }) => {
        if (disposed) return;
        clean = mount(el, id, angleTo);
        setState('ready');
      })
      .catch(fallback);
    return () => {
      disposed = true;
      clean?.();
      el.removeEventListener('webglcontextlost', fallback);
    };
  }, [id]);
  if (state === 'still') return <Turntable jp={jp} />;
  return (
    <div className="print live-stage">
      <div className="stage-shadow" />
      <canvas
        ref={canvas}
        className="model"
        tabIndex={0}
        role="slider"
        aria-label={jp ? '3Dモデルを回す' : 'Rotate 3D model'}
        aria-valuenow={angle}
        aria-valuemin={-180}
        aria-valuemax={180}
      />
      {state === 'loading' && <span className="still-preview" />}
      <span className="spin-label">
        ↔　{jp ? 'ドラッグで回転' : 'DRAG TO ROTATE'}　/　{angle}°
      </span>
    </div>
  );
}
function Turntable({ jp }: { jp: boolean }) {
  const [frame, setFrame] = useState(7);
  const origin = useRef<{ x: number; start: number } | null>(null);
  const adjust = (i: number) => setFrame(Math.min(14, Math.max(0, i)));
  return (
    <div className="print">
      <div
        role="slider"
        tabIndex={0}
        aria-label={jp ? '立体物を回す' : 'Rotate model'}
        aria-valuemin={-28}
        aria-valuemax={28}
        aria-valuenow={(frame - 7) * 4}
        aria-valuetext={(frame - 7) * 4 + '°'}
        className="turn"
        onKeyDown={(e) => {
          if (
            [
              'ArrowLeft',
              'ArrowDown',
              'ArrowRight',
              'ArrowUp',
              'Home',
              'End',
            ].includes(e.key)
          ) {
            e.preventDefault();
            adjust(
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? 14
                  : frame +
                    (['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1),
            );
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          origin.current = { x: e.clientX, start: frame };
        }}
        onPointerMove={(e) => {
          const el = e.currentTarget,
            box = el.getBoundingClientRect();
          if (origin.current && el.hasPointerCapture(e.pointerId)) {
            adjust(
              origin.current.start +
                Math.round(((e.clientX - origin.current.x) * 25) / box.width),
            );
          } else if (
            e.pointerType === 'mouse' &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ) {
            adjust(Math.round(((e.clientX - box.left) * 14) / box.width));
          }
        }}
        onLostPointerCapture={() => {
          origin.current = null;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse' && !origin.current) setFrame(7);
        }}
        onDoubleClick={() => setFrame(7)}
      >
        <div
          className="spin"
          style={{
            backgroundPosition:
              (frame % 5) * 25 + '% ' + Math.floor(frame / 5) * 50 + '%',
          }}
        />
      </div>
      <span className="spin-label" aria-hidden>
        ↔　{jp ? 'ドラッグで回転' : 'DRAG TO ROTATE'}
      </span>
    </div>
  );
}
export default function Atlas({
  entries,
  standalone = false,
  account,
  wallet,
}: {
  wallet?: Wallet;
  entries: Entry[] | null;
  standalone?: boolean;
  account?: React.ReactNode;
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
    setJp(standalone || navigator.language.startsWith('ja'));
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
      return true;
    } catch {
      setErr(true);
    }
  }
  const [slide, setSlide] = useState(0);
  const people = useRef<HTMLDialogElement>(null);
  const [person, setPerson] = useState<string | null>(null);
  const contributors = Array.from(new Set(editorial(t).map((e) => e.credit!)));
  function index(name: string | null) {
    setPerson(name);
    people.current?.showModal();
  }
  function credit(e: Entry) {
    return (
      <button className="person" onClick={() => index(e.credit!)}>
        <span className={'ident issue' + e.art} aria-hidden>
          {e.credit![0].toUpperCase()}
        </span>
        <b>{e.credit}</b>
      </button>
    );
  }
  const picks = editorial(t),
    featured = picks[slide];
  const legacy = journal.notes
    .map((n) => n.entry)
    .filter(
      (e, i, arr) =>
        e.id.startsWith('demo-') && arr.findIndex((o) => o.id === e.id) === i,
    );
  const all = [
    ...journal.drafts,
    ...(entries || []),
    ...picks,
    ...(tab === 2 ? legacy : []),
  ];
  const cabinetItems = all.filter(
    (e) => e.id.startsWith('draft-') || journal.saved.includes(e.id),
  );
  const [shelf, setShelf] = useState(false);
  function switchShelf(value: boolean) {
    setShelf(value);
    reset();
    window.scrollTo(0, 0);
  }
  const platforms = Array.from(new Set(all.map((e) => e.platform))).sort();
  const [order, sortBy] = useState('latest');
  const visible = all.filter(
    (e) =>
      (!filter || filter === e.platform) &&
      (!tab ||
        (tab === 3 && isPublic(e)) ||
        (tab === 1
          ? journal.saved.includes(e.id)
          : tab === 2 &&
            (journal.notes.some((n) => n.entry.id === e.id) ||
              e.id.startsWith('draft-')))) &&
      [
        e.title,
        e.game,
        e.platform,
        e.tags,
        e.body,
        e.version,
        e.credit,
        e.art === 0
          ? 'ポケモン ダイパ pokemon void glitch なぞのばしょ'
          : e.art === 1
            ? 'Mario parallel universes'
            : e.art === 2
              ? 'Zelda forest escape'
              : '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (tab === 3 && order === 'votes')
    visible.sort((a, b) => (b.votes || 0) - (a.votes || 0));
  const [preview, setPreview] = useState<Entry>({
    id: '',
    title: '',
    game: '',
    platform: '',
    version: '',
    tags: '',
    body: '',
  });
  const [proof, setProof] = useState(false);
  const [checking, setChecking] = useState(false);
  const [savedMessage, notify] = useState('');
  const linked = useRef(false);
  useEffect(() => {
    if (!ready || linked.current) return;
    linked.current = true;
    const id =
      location.hash === '#GA-01'
        ? 'atlas-01'
        : new URLSearchParams(location.search).get('proof');
    const record =
      id === 'atlas-01' ? picks[0] : entries?.find((e) => e.id === id);
    if (record) {
      open(record);
      setProof(true);
    }
  }, [ready, entries]);
  const editing = !active && journal.drafts.some((d) => d.id === preview.id);
  function startCheck() {
    setProof(false);
    setChecking(true);
    notify('');
    dialog.current?.querySelector('.facts')?.scrollTo(0, 0);
  }
  function open(e: Entry | null) {
    notify('');
    setProof(false);
    setChecking(false);
    if (!e)
      setPreview({
        id: 'draft-' + crypto.randomUUID(),
        title: '',
        game: '',
        platform: '',
        version: '',
        tags: '',
        body: '',
        tint: 0,
      });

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
      notify(
        change({ ...journal, notes: [note, ...journal.notes] })
          ? t(
              'Test saved in this browser',
              '検証結果をこのブラウザに保存しました',
            )
          : '',
      );
      el.reset();
      dialog.current?.querySelector('.facts')?.scrollTo(0, 0);
      dialog.current?.scrollTo(0, 0);
    } else {
      if (!v('title') || !v('game') || !v('device')) return;
      const draft = {
        id: preview.id,
        tint: preview.tint,
        credit: v('credit'),
        role: t('Recorded by', '記録者'),
        title: v('title'),
        game: v('game'),
        platform: v('device'),
        body: v('comment'),
        version: v('version'),
        tags: '',
      };
      notify(
        change({
          ...journal,
          drafts: [draft, ...journal.drafts.filter((d) => d.id !== draft.id)],
        })
          ? t(
              'Cartridge saved in this browser',
              'カートリッジをこのブラウザに保存しました',
            )
          : '',
      );
      dialog.current?.scrollTo(0, 0);
      reset();
      setActive(draft);
    }
  }
  const [message, setMessage] = useState('');
  const upload = useRef<HTMLInputElement>(null);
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
      <div className="folio">
        {account || (
          <header className="page-header">
            <div className="page-header__title">
              <a href="#" onClick={() => switchShelf(false)}>
                GLITCH ATLAS
              </a>
            </div>
          </header>
        )}
        <span className="descriptor">
          {t('Game glitch archive', 'ゲームのバグ・裏技アーカイブ')}
        </span>
        <button
          className="open-shelf"
          aria-label={t('Collection', 'コレクション')}
          aria-pressed={shelf}
          onClick={() => switchShelf(!shelf)}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M2 20h20M3 16V4h4v12zM10 16V4h3v12zm7-12 4 11-3 1-4-11z" />
          </svg>
          <span>{t('Collection', 'コレクション')}</span>
          <b>{cabinetItems.length}</b>
        </button>
        <button className="directory" onClick={() => index(null)}>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="9" cy="8" r="4" />
            <path d="M2 21v-1a7 6 0 0114 0v1M15 4a4 4 0 010 8M18 15q4 1 4 6" />
          </svg>
          {t('Credits', '人物索引')}
        </button>
        <button className="lang" onClick={() => setJp(!jp)}>
          {jp ? 'EN' : '日本語'}
        </button>
        <button disabled={!ready} className="hot" onClick={() => open(null)}>
          ＋ {t('Field note', '発見をメモ')}
        </button>
      </div>
      {shelf ? (
        <div className="atlas-inner">
          {err && (
            <p role="alert">
              {t('Changes cannot be saved.', '変更を保存できません。')}
            </p>
          )}
          <Collection
            jp={jp}
            items={cabinetItems}
            featured={picks}
            meta={journal.display || {}}
            update={(display) => change({ ...journal, display })}
            open={open}
            browse={() => switchShelf(false)}
            add={(e) => change({ ...journal, saved: [...journal.saved, e.id] })}
            reproduced={
              new Set(
                journal.notes
                  .filter((n) => n.result === '0')
                  .map((n) => n.entry.id),
              )
            }
          />
          <div className="backup">
            <button onClick={download}>
              {t('Export all data', '全記録をJSONで保存')} ↓
            </button>
            <button onClick={() => upload.current?.click()}>
              {t('Import journal', 'JSONから引き継ぐ')} ↑
            </button>
            <input
              type="file"
              hidden
              ref={upload}
              accept=".json,application/json"
              onChange={async (ev) => {
                const file = ev.target.files?.[0];
                ev.target.value = '';
                if (!file) return;
                try {
                  if (file.size > 10 * 1024 * 1024) throw Error();
                  const merged = mergeJournal(journal, await file.text());
                  setMessage(
                    change(merged)
                      ? t(
                          'Imported. Existing records kept.',
                          '引き継ぎ完了。同じIDの記録は現在の内容を優先しました。',
                        )
                      : t('Storage full', '保存できませんでした。'),
                  );
                } catch {
                  setMessage(
                    t(
                      'Choose a Glitch Atlas JSON file up to 10 MB.',
                      '10MB以内のGlitch AtlasのJSONを選んでください。',
                    ),
                  );
                }
              }}
            />
            <small role="status">{message}</small>
          </div>
        </div>
      ) : (
        <>
          {tab === 0 && !query && !filter && (
            <section
              className={'cover issue' + slide}
              aria-label={t('Featured glitches', '特集')}
            >
              <div className="spread">
                <div className="lead" aria-live="polite" key={'lead-' + slide}>
                  <div className="slug">
                    <i /> {t('FEATURED GLITCH', '特集')}　/　0{slide + 1}　
                    <span>{featured.platform}</span>
                  </div>
                  <h1 className={'word word' + slide}>
                    {['Void Glitch', 'Parallel', 'Forest Exit'][slide]}
                  </h1>
                  <h2>{featured.title}</h2>
                  <div className="credit">
                    {featured.game} <span className="slash"> / </span>{' '}
                    <span className="author">
                      {featured.role} {credit(featured)}
                    </span>
                  </div>
                  <div className="calls">
                    {featured.video && (
                      <a
                        className="watch"
                        href={featured.video}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <svg width="13" height="14" viewBox="0 0 13 14">
                          <path fill="currentColor" d="M1 0v14L13 7Z" />
                        </svg>
                        {t('YouTube', '映像を見る')}
                      </a>
                    )}
                    <button className="how" onClick={() => open(featured)}>
                      {t('Read record', '記録を読む')}　↗
                    </button>
                    <button
                      className="collect"
                      aria-pressed={journal.saved.includes(featured.id)}
                      onClick={() => {
                        if (!journal.saved.includes(featured.id))
                          change({
                            ...journal,
                            saved: [...journal.saved, featured.id],
                          });
                        switchShelf(true);
                      }}
                    >
                      <Bookmark on={journal.saved.includes(featured.id)} />
                      {journal.saved.includes(featured.id)
                        ? t('My shelf', '棚を見る')
                        : t('Collect', '棚に追加')}
                    </button>
                  </div>
                </div>
                <Live key={slide} id={slide} jp={jp} />
                <div className="pager">
                  <button
                    aria-label={t('Previous', '前の特集')}
                    onClick={() => setSlide((slide + 2) % 3)}
                  >
                    ←
                  </button>
                  <button
                    aria-label={t('Next', '次の特集')}
                    onClick={() => setSlide((slide + 1) % 3)}
                  >
                    →
                  </button>
                </div>
              </div>
            </section>
          )}
          <div className="atlas-inner">
            {tab === 0 && !query && !filter && (
              <Passport
                jp={jp}
                t={t}
                online={!standalone && entries !== null}
              />
            )}
            <div className="toolbar">
              <nav>
                {[
                  t('Glitches', '発見一覧'),
                  t('Saved', '保存済み'),
                  t('Journal', '検証ノート'),
                  t('Community', 'コミュニティ'),
                ].map((s, i) => (
                  <button
                    key={i}
                    aria-pressed={tab === i}
                    onClick={() => setTab(i)}
                  >
                    {s}
                    <sup aria-hidden>
                      {
                        [
                          all.length,
                          all.filter((e) => journal.saved.includes(e.id))
                            .length,
                          all.filter(
                            (e) =>
                              e.id.startsWith('draft-') ||
                              journal.notes.some((n) => n.entry.id === e.id),
                          ).length,
                          entries?.length || undefined,
                        ][i]
                      }
                    </sup>
                  </button>
                ))}
              </nav>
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
              </div>
            </div>
            {err && (
              <p role="alert">
                {t(
                  'Device storage unavailable. Export before leaving.',
                  '保存に失敗しました。閉じる前に書き出してください。',
                )}
              </p>
            )}
            {tab === 3 && (
              <Community
                t={t}
                picks={picks}
                entries={entries}
                notes={journal.notes}
                open={open}
              />
            )}
            {tab === 3 && !!entries?.length && (
              <div className="journal">
                {t('Public posts', '公開投稿')} · {visible.length}
                <button
                  onClick={() => sortBy(order === 'votes' ? 'latest' : 'votes')}
                >
                  {order === 'votes'
                    ? t('Most votes', '得票順')
                    : t('Latest', '新着順')}{' '}
                  ⇅
                </button>
              </div>
            )}
            {tab === 2 && (
              <div className="journal">
                {t('Private on this device', 'この端末だけの記録')} ·{' '}
                {journal.notes.length} {t('tests', '回の検証')}{' '}
                <button onClick={download}>
                  {t('Export JSON ↓', 'JSONで保存 ↓')}
                </button>
              </div>
            )}
            <div className="shelf">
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
                      <span
                        className={'poster issue' + (e.art ?? 3)}
                        style={{ backgroundColor: tint(e)[0] }}
                      >
                        <span className="index">
                          {e.art !== undefined
                            ? 'ATLAS　/　0' + (e.art + 1)
                            : isPublic(e)
                              ? '#' + e.id
                              : 'LOCAL'}
                        </span>
                        {e.art !== undefined ? (
                          <span className="object" />
                        ) : (
                          <Cartridge entry={e} jp={jp} small />
                        )}
                        <span className="device">
                          {e.platform} {e.version}{' '}
                          {e.finish
                            ? ' / ' + ['', 'METALLIC', 'HOLO', 'GOLD'][e.finish]
                            : ''}
                        </span>
                      </span>
                      <span className="identity">
                        <span>{e.game}</span>
                        <strong>{e.title}</strong>
                      </span>
                    </button>
                    <div className="byline">
                      {e.role || t('Posted by', '投稿者')}　
                      {e.art !== undefined
                        ? credit(e)
                        : e.credit || t('You', '自分')}
                      {e.votes !== undefined && (
                        <span>
                          　↑ {e.votes}　{e.posted}
                        </span>
                      )}
                      {n ? '　·　' + results[Number(n.result)] : ''}
                    </div>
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
            </div>
            {!visible.length && (tab !== 3 || !!entries?.length) && (
              <div className="empty">
                {t('No matching records.', '該当する記録がありません。')}{' '}
                <button onClick={reset}>{t('Show all', 'すべて表示')}</button>
              </div>
            )}
            <p className="notice">
              {t(
                'Notes and test results are stored in this browser.',
                'メモと検証結果はこのブラウザに保存されます。',
              )}{' '}
              {entries === null &&
                t('Public database offline.', '公開データベース未接続。')}
            </p>
          </div>
        </>
      )}
      <dialog
        ref={people}
        className="people"
        aria-label={t('Contributor index', '人物索引')}
        onClick={(e) => {
          if (e.target === people.current) people.current.close();
        }}
      >
        <section>
          <button
            className="close"
            aria-label={t('Close', '閉じる')}
            onClick={() => people.current?.close()}
          >
            ×
          </button>
          {person ? (
            <button className="back" onClick={() => setPerson(null)}>
              ← {t('All credits', '人物索引')}
            </button>
          ) : (
            <div className="eyebrow">GLITCH ATLAS　/　CREDITS</div>
          )}
          <h2>{person || t('Contributors', '人物索引')}</h2>
          {!person
            ? contributors.map((name) => {
                const e = picks.find((i) => i.credit === name)!;
                return (
                  <button
                    key={name}
                    className="person-row"
                    onClick={() => setPerson(name)}
                  >
                    <span className={'ident issue' + e.art}>
                      {name[0].toUpperCase()}
                    </span>
                    <span>
                      <strong>{name}</strong>
                      <small>
                        {e.role}　/　{e.game}
                      </small>
                    </span>
                    →
                  </button>
                );
              })
            : picks
                .filter((e) => e.credit === person)
                .map((e) => (
                  <div key={e.id} className="profile">
                    <strong>
                      {e.role}　/　{e.game}
                    </strong>
                    <p>{e.body}</p>
                    <button
                      className="profile-link"
                      onClick={() => {
                        people.current?.close();
                        open(e);
                      }}
                    >
                      {e.title}　↗
                    </button>
                    <a target="_blank" rel="noreferrer" href={e.source}>
                      {t('Source', '出典を見る')} ↗
                    </a>
                  </div>
                ))}
        </section>
      </dialog>
      <dialog
        ref={dialog}
        className="reader"
        aria-label={t('Field journal', '検証ノート')}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <section key={active?.id || preview.id}>
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <Cartridge
            entry={active ?? preview}
            jp={jp}
            key={'cartridge-' + (active?.id || 'preview')}
          />
          <div className="facts" key={'facts-' + (active?.id || 'draft')}>
            {err && (
              <p role="alert">
                {t(
                  'Storage unavailable. Export your journal before leaving.',
                  '保存できません。閉じる前に検証ノートを書き出してください。',
                )}
              </p>
            )}
            {active &&
              !shelf &&
              cabinetItems.some((e) => e.id === active.id) && (
                <button
                  className="jump-shelf"
                  onClick={() => {
                    dialog.current?.close();
                    switchShelf(true);
                  }}
                >
                  {t('See collection', 'コレクションを見る')}　↗
                </button>
              )}
            {savedMessage && (
              <div role="status" className="saved-message">
                ✓　{savedMessage}
              </div>
            )}
            <div className="eyebrow">
              {active?.game || 'NEW DISCOVERY'}{' '}
              {active?.id.startsWith('demo-') && ' / DEMO'}
            </div>
            <h2>
              {active?.title ||
                (editing
                  ? t('Edit record', '記録を編集')
                  : t('New field note', '発見をメモ'))}
            </h2>
            {active && (
              <>
                <div className="metadata">
                  <span>
                    {active.platform} {active.version}
                  </span>
                  {active.role || t('Posted by', '投稿者')}{' '}
                  {active.art !== undefined ? (
                    credit(active)
                  ) : (
                    <b>{active.credit || t('You', '自分')}</b>
                  )}
                </div>
                {active.votes !== undefined && (
                  <p>
                    ↑ {active.votes} {t('votes', '票')}　{active.posted}
                  </p>
                )}
                <div className="subnav">
                  <button
                    aria-pressed={!checking && !proof}
                    onClick={() => {
                      setProof(false);
                      setChecking(false);
                      notify('');
                    }}
                  >
                    {t('Record', '記録')}
                  </button>
                  <button
                    className="test-tab"
                    aria-pressed={checking}
                    onClick={() => {
                      startCheck();
                    }}
                  >
                    {t('Test', '検証する')}　{notes.length}
                  </button>
                  <button
                    aria-pressed={proof}
                    onClick={() => {
                      setChecking(false);
                      setProof(true);
                      notify('');
                    }}
                  >
                    {t('Evidence', '証拠')}
                  </button>
                  <button
                    aria-label={t('Bookmark', '保存')}
                    aria-pressed={journal.saved.includes(active.id)}
                    onClick={() =>
                      change({
                        ...journal,
                        saved: journal.saved.includes(active.id)
                          ? journal.saved.filter((id) => id !== active.id)
                          : [...journal.saved, active.id],
                      })
                    }
                  >
                    <Bookmark on={journal.saved.includes(active.id)} />
                  </button>
                </div>
                {proof && (
                  <>
                    {isPublic(active) && (
                      <Review
                        entries={entries || []}
                        e={active}
                        t={t}
                        wallet={wallet}
                      />
                    )}
                    <Evidence t={t} e={active} notes={notes} />
                  </>
                )}
                <div hidden={checking || proof}>
                  {active.source && active.source !== active.video && (
                    <a target="_blank" rel="noreferrer" href={active.source}>
                      {t('Original source', '出典を見る')} ↗
                    </a>
                  )}
                  <p className="bodycopy">{active.body}</p>
                  {!!active.steps?.length && (
                    <>
                      <h3>{t('Conditions', '再現条件')}</h3>
                      <ol>
                        {active.steps.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ol>
                    </>
                  )}
                  {safe(active.video) && (
                    <a
                      href={safe(active.video)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t('Watch evidence', '動画を見る')} ↗
                    </a>
                  )}
                  {isPublic(active) && active.net && (
                    <button className="hot" onClick={() => setProof(true)}>
                      {t(
                        'Solana receipt & reviews',
                        'Solanaの刻印・検証を見る',
                      )}{' '}
                      ↗
                    </button>
                  )}
                  {isPublic(active) && !active.net && (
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
                  {active.id.startsWith('draft-') && !active.body && (
                    <p>{t('No steps recorded.', '手順は未記入です。')}</p>
                  )}
                  <button
                    className="log-now"
                    onClick={() => {
                      startCheck();
                    }}
                  >
                    {t('Log a reproduction attempt', '再現結果を記録する')}　→
                  </button>
                </div>
                <div hidden={!checking}>
                  {notes.map((n, i) => (
                    <div className="note" key={n.when}>
                      <b>{results[Number(n.result)]}</b> · {n.device} /{' '}
                      {n.version}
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
                              notes: journal.notes.filter(
                                (x) => x !== notes[i],
                              ),
                            });
                        }}
                      >
                        {t('Delete', '削除')}
                      </button>
                    </div>
                  ))}
                  <h3>{t('Log a test', '検証を記録')}</h3>
                </div>
              </>
            )}
            <form
              hidden={!!active && !checking}
              onSubmit={submit}
              onInput={(ev) => {
                if (active) return;
                const d = new FormData(ev.currentTarget);
                const get = (s: string) => String(d.get(s) || '').trim();
                setPreview({
                  ...preview,
                  title: get('title'),
                  platform: get('device'),
                  credit: get('credit'),
                  version: get('version'),
                  game: get('game'),
                });
              }}
            >
              {!active && (
                <>
                  <div className="swatches">
                    {colors.map(([paper, color], i) => (
                      <button
                        type="button"
                        key={color}
                        aria-label={t('Color ', '配色 ') + (i + 1)}
                        aria-pressed={preview.tint === i}
                        style={{
                          background:
                            'linear-gradient(135deg,' +
                            paper +
                            ' 50%,' +
                            color +
                            ' 50%)',
                        }}
                        onClick={() => setPreview({ ...preview, tint: i })}
                      />
                    ))}
                  </div>
                  <label>
                    {t('Game', 'ゲーム名')}
                    <input
                      name="game"
                      defaultValue={preview.game}
                      required
                      pattern=".*\S.*"
                    />
                  </label>
                  <label>
                    {t('Discovery', '現象名')}
                    <input
                      maxLength={90}
                      name="title"
                      defaultValue={preview.title}
                      required
                      pattern=".*\S.*"
                    />
                  </label>
                  <label>
                    {t('Credit (optional)', '記録者名（任意）')}
                    <input
                      maxLength={36}
                      name="credit"
                      defaultValue={preview.credit}
                      placeholder={t('Your handle', 'ハンドルネーム')}
                    />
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
                    defaultValue={active?.platform ?? preview.platform}
                  />
                </label>
                <label>
                  {t('Version', 'バージョン')}
                  <input
                    name="version"
                    required={!!active}
                    pattern=".*\S.*"
                    defaultValue={active?.version ?? preview.version}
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
                {t(
                  'Steps, timing or evidence URL',
                  '手順・タイミング・証拠URL',
                )}
                <textarea
                  name="comment"
                  defaultValue={active ? '' : preview.body}
                  rows={3}
                />
              </label>
              <button className="hot">
                {active
                  ? t('Save test', '検証結果を保存')
                  : editing
                    ? t('Save changes', '変更を保存')
                    : t('Create a cartridge', 'カートリッジを作る')}
              </button>
              <small>
                {t(
                  'Private to this browser. Image exports include your credit but omit notes.',
                  'このブラウザ内に保存。画像には記録者名が入り、メモは含まれません。',
                )}
              </small>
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
                <button
                  className="edit-draft"
                  onClick={() => {
                    setPreview(active);
                    notify('');
                    setActive(null);
                    setProof(false);
                    setChecking(false);
                    dialog.current?.scrollTo(0, 0);
                  }}
                >
                  {t('Edit label & note', 'ラベル・メモを編集')}
                </button>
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
          </div>
        </section>
      </dialog>
    </main>
  );
}
