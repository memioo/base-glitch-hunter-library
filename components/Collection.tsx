'use client';
import { useRef, useState } from 'react';
import type { Entry } from './Atlas';
import { Cartridge, paint, serial, tint } from './Cartridge';
import './collection.css';

export type Display = {
  name?: string;
  order?: string[];
  pin?: string;
  finish?: number;
};
const finishes = [
  ['Alloy', '#d7d6ce', '#5d5c57'],
  ['Carbon', '#343538', '#141418'],
  ['Indigo', '#6b65e0', '#302a88'],
];
const pad = (i: number) => String(i).padStart(2, '0');
function poster(
  items: Entry[],
  name: string,
  pin: string | undefined,
  finish: number,
  page: number,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1800;
  canvas.height = 1600;
  const c = canvas.getContext('2d')!;
  const [, shell, inside] = finishes[finish];
  const ink = finish ? '#fcfcf8' : '#171719';
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string | CanvasGradient,
  ) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
  };
  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    color: string,
    w: number,
  ) => {
    c.font = 'bold ' + size + 'px Arial, sans-serif';
    c.fillStyle = color;
    c.fillText(s, x, y, w);
  };
  box(0, 0, 1800, 1600, 0, shell);
  text('GLITCH ATLAS    /    COLLECTION', 84, 102, 34, ink, 790);
  text(name, 84, 227, 90, ink, 1300);
  text('VOL.  ' + pad(page + 1), 1460, 220, 49, ink, 260);
  box(84, 277, 1632, 4, 0, ink);
  const tile = document.createElement('canvas');
  tile.width = tile.height = 800;
  for (let i = 0; i < 6; i++) {
    const x = 84 + (i % 3) * 550,
      y = 325 + Math.floor(i / 3) * 580,
      e = items[i];
    const g = c.createLinearGradient(0, y, 0, y + 452);
    g.addColorStop(0, '#111115');
    g.addColorStop(1, inside);
    box(x, y, 531, 458, 21, g);
    text(pad(page * 6 + i + 1), x + 18, y + 41, 23, '#ffffff96', 52);
    if (!e) continue;
    paint(tile, e);
    c.save();
    c.shadowColor = '#000b';
    c.shadowBlur = 31;
    c.shadowOffsetY = 13;
    c.drawImage(tile, x + 76, y + 42, 379, 379);
    c.restore();
    if (e.id === pin) text('★', x + 469, y + 53, 39, '#ddff47', 44);
    box(x, y + 434, 531, 24, 0, '#0004');
    text(e.title, x + 2, y + 508, 31, ink, 524);
    text(
      e.platform + '   /   ' + (e.credit || 'LOCAL'),
      x + 2,
      y + 546,
      21,
      ink,
      520,
    );
  }
  box(84, 1508, 1632, 3, 0, ink);
  text('GA   —   ' + pad(items.length) + '  /  06', 84, 1563, 27, ink, 500);
  text('CARTRIDGE SERIES', 1401, 1563, 27, ink, 315);
  const a = document.createElement('a');
  a.download = 'Glitch-Atlas-Vol-' + pad(page + 1) + '.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
}

export default function Collection({
  jp,
  items,
  meta,
  update,
  open,
  browse,
  add,
  reproduced,
  featured,
}: {
  jp: boolean;
  items: Entry[];
  meta: Display;
  update: (v: Display) => void;
  open: (e: Entry | null) => void;
  browse: () => void;
  add: (e: Entry) => void;
  reproduced: Set<string>;
  featured: Entry[];
}) {
  const t = (en: string, ja: string) => (jp ? ja : en);
  const [focus, choose] = useState(meta.pin || '');
  const [edit, renaming] = useState(false);
  const [arrange, sorting] = useState(false);

  const drag = useRef('');
  const index = new Map((meta.order || []).map((id, i) => [id, i]));
  const list = [...items].sort(
    (a, b) => (index.get(a.id) ?? Infinity) - (index.get(b.id) ?? Infinity),
  );
  const [pageNum, go] = useState(() =>
    Math.max(0, Math.floor(list.findIndex((e) => e.id === meta.pin) / 6)),
  );
  function flipPage(n: number) {
    go(n);
    if (!arrange) choose(list[n * 6].id);
  }
  const current =
    list.find((e) => e.id === focus) ||
    list.find((e) => e.id === meta.pin) ||
    list[0];
  const pinned = list.find((e) => e.id === meta.pin);
  const total = Math.max(1, Math.ceil(list.length / 6));
  const page = Math.min(pageNum, total - 1);
  const group = list.slice(6 * page, 6 * page + 6);
  const title = meta.name || t('My collection', 'マイコレクション');
  const finish = meta.finish || 0;
  const store = (v: Display) => update({ ...meta, ...v });
  function move(id: string, target: string) {
    const order = list.map((e) => e.id),
      a = order.indexOf(id),
      b = order.indexOf(target);
    if (a < 0 || b < 0 || a === b) return;
    [order[a], order[b]] = [order[b], order[a]];
    store({ order });
    choose(id);
  }
  const suggestions = featured.filter((e) => !list.some((k) => k.id === e.id));
  return (
    <div className="collection">
      <header className="collection-title">
        <div>
          <div className="overline">
            <button onClick={browse}>← {t('Archive', '発見一覧')}</button>　 /　
            CARTRIDGE COLLECTION
          </div>
          {edit ? (
            <form
              className="rename"
              onSubmit={(ev) => {
                ev.preventDefault();
                store({
                  name: String(
                    new FormData(ev.currentTarget).get('name') || '',
                  ).trim(),
                });
                renaming(false);
              }}
            >
              <input
                autoFocus
                aria-label={t('Shelf name', '棚の名前')}
                name="name"
                defaultValue={meta.name}
                maxLength={26}
                placeholder={title}
              />
              <button>{t('Save', '決定')}</button>
              <button type="button" onClick={() => renaming(false)}>
                ×
              </button>
            </form>
          ) : (
            <h1>
              <button className="rename-open" onClick={() => renaming(true)}>
                {title}{' '}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="m3 13 11-11 4 4-11 11-5 1zM11 5l4 4" />
                </svg>
              </button>
            </h1>
          )}
        </div>
        <div className="totals">
          {[
            [items.length, t('Collected', '所蔵')],
            [
              items.filter((x) => x.id.startsWith('draft-')).length,
              t('My finds', '自分の発見'),
            ],
            [
              items.filter((e) => reproduced.has(e.id)).length,
              t('Reproduced', '再現成功'),
            ],
          ].map(([n, name]) => (
            <div key={name}>
              <b>{pad(+n)}</b>
              {name}
            </div>
          ))}
        </div>
      </header>
      {current ? (
        <div className="installation">
          <div className="plinth">
            <div style={{ background: tint(current)[0] }} className="piece">
              <Cartridge key={current.id} entry={current} jp={jp} />
            </div>
            <div className="caption">
              <div className="catalogue">
                {reproduced.has(current.id) &&
                  t('✓ Reproduced　', '✓ 再現済み　')}
                {current.game}　/　{current.credit || t('You', '自分')}
              </div>
              <h2>{current.title}</h2>
              <div className="rack-buttons">
                <button className="read-one" onClick={() => open(current)}>
                  {t('Read record', '記録を読む')}　↗
                </button>
                <button
                  className="pin"
                  aria-pressed={current === pinned}
                  onClick={() =>
                    store({ pin: current === pinned ? '' : current.id })
                  }
                >
                  {current === pinned
                    ? t('★ Pinned', '★ 飾っている')
                    : t('☆ Pin', '☆ 一番に飾る')}
                </button>
              </div>
            </div>
          </div>
          <div className="stack">
            <div className="rack-tools">
              <div className="finishes">
                {finishes.map(([name, color], i) => (
                  <button
                    key={i}
                    aria-label={name}
                    title={name}
                    aria-pressed={finish === i}
                    style={{ background: color }}
                    onClick={() => store({ finish: i })}
                  />
                ))}
              </div>
              <button
                disabled={items.length < 2}
                aria-pressed={arrange}
                className="sort"
                onClick={() => sorting(!arrange)}
              >
                {arrange ? t('Done', '完了') : t('⇄ Arrange', '⇄ 並べ替え')}
              </button>
              <button
                className="poster-export"
                onClick={() => poster(group, title, meta.pin, finish, page)}
              >
                {t('↓ Save shelf', '↓ 棚を画像保存')}
              </button>
            </div>
            <div className={'cabinet finish' + finish}>
              <div className="engraving">
                <b>GA　 /　 {pad(page + 1)}</b>
                <i />
                <span>{pad(group.length)} / 06</span>
              </div>
              <div className="slots">
                {Array.from({ length: 6 }, (_, i) => {
                  const e = group[i];
                  return e ? (
                    <button
                      className="slot"
                      key={e.id}
                      title={e.title}
                      aria-label={e.title}
                      aria-pressed={e === current}
                      draggable
                      onDragStart={(ev) => {
                        drag.current = e.id;
                        ev.dataTransfer.setData('text/plain', serial(e));
                      }}
                      onDragOver={(ev) => ev.preventDefault()}
                      onDrop={(ev) => {
                        ev.preventDefault();
                        move(drag.current, e.id);
                        drag.current = '';
                      }}
                      onDragEnd={() => (drag.current = '')}
                      onClick={() => {
                        if (arrange && current !== e) {
                          move(current.id, e.id);
                          sorting(false);
                        } else choose(e.id);
                      }}
                    >
                      <span>{pad(page * 6 + i + 1)}</span>
                      {pinned === e && <b>★</b>}
                      {reproduced.has(e.id) && (
                        <i title={t('Reproduced', '再現済み')}>✓</i>
                      )}
                      <Cartridge small entry={e} jp={jp} />
                    </button>
                  ) : (
                    <button
                      key={i}
                      className="slot vacant"
                      aria-label={
                        t('Explore glitches', '発見を探す') + pad(i + 1)
                      }
                      onClick={browse}
                    >
                      <span>{pad(page * 6 + i + 1)}</span>＋
                    </button>
                  );
                })}
              </div>
              <div className="engraving bottom-rail">
                <span>GLITCH ATLAS</span>
                <em />
                <b>●</b>
              </div>
            </div>
            <div className="rack-foot">
              <span>
                {arrange
                  ? t(
                      'Select a slot to swap with the highlighted cartridge.',
                      '選択中の一本と交換する位置をタップ。',
                    )
                  : t(
                      'Select a cartridge to inspect it.',
                      'カートリッジを選んで、手に取る。',
                    )}
              </span>
              {total > 1 && (
                <div>
                  <button disabled={!page} onClick={() => flipPage(page - 1)}>
                    ←
                  </button>{' '}
                  {page + 1} / {total}{' '}
                  <button
                    disabled={page === total - 1}
                    onClick={() => flipPage(page + 1)}
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="start-shelf">
          <h2>{t('Choose the first cartridge.', '最初の一本を選ぼう。')}</h2>
          <p>
            {t(
              'Bookmark a discovery or create your own.',
              '気になる発見を保存するか、自分の発見をカートリッジにしよう。',
            )}
          </p>
          <button className="read-one" onClick={() => open(null)}>
            {t('Create a cartridge', '自分の一本を作る')}　↗
          </button>
        </div>
      )}
      {suggestions.length > 0 && (
        <div className="suggest">
          <h3>{t('From the archive', '特集から棚に追加')}</h3>
          <div>
            {suggestions.map((e) => (
              <button
                key={e.id}
                className="add-one"
                onClick={() => {
                  add(e);
                  choose(e.id);
                  go(
                    Math.floor(
                      [...list, e]
                        .sort(
                          (a, b) =>
                            (index.get(a.id) ?? Infinity) -
                            (index.get(b.id) ?? Infinity),
                        )
                        .findIndex((x) => x.id === e.id) / 6,
                    ),
                  );
                  sorting(false);
                }}
              >
                <span className={'poster issue' + e.art}>
                  <span className="object" />
                </span>
                <span>
                  {e.title}
                  <small>{e.game}</small>
                </span>
                <b>＋</b>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="notice">
        {t(
          'Saved in this browser. Exports show the current six slots, including titles and credits.',
          'このブラウザに保存。画像には表示中の棚のタイトルと記録者名が入ります。',
        )}
      </p>
    </div>
  );
}
