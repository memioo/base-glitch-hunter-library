'use client';
import { useEffect, useRef, useState } from 'react';
import type { Entry } from './Atlas';

export const colors = [
  ['#d3fc37', '#4830c8', '#181440'],
  ['#ff9aca', '#ff4c21', '#711b15'],
  ['#97ceff', '#00885e', '#053e30'],
  ['#ffa751', '#323338', '#111214'],
  ['#b9a5ff', '#622ccf', '#27164b'],
  ['#59f5dd', '#01748d', '#082838'],
];
export function tint(e: Entry) {
  if (e.finish === 3) return ['#ffdb68', '#f1b940', '#683313'];
  if (e.finish === 2) return ['#bafff3', '#8489fa', '#352060'];
  if (e.finish === 1) return ['#deedff', '#bdc8d4', '#344455'];
  return colors[e.tint ?? e.art ?? hash(e.id) % 6] || colors[0];
}
function hash(value: string) {
  let n = 2166136261;
  for (const ch of value) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  return n >>> 0;
}
export function serial(e: Entry) {
  return e.art !== undefined
    ? 'GA—0' + (e.art + 1)
    : 'GA—' + hash(e.id).toString(16).padStart(8, '0').toUpperCase();
}
export function paint(canvas: HTMLCanvasElement, e: Entry, reverse = false) {
  const ctx = canvas.getContext('2d')!;
  const [paper, color, shade] = tint(e);
  let seed = hash(e.id);
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const grad = (a: string, b: string, y: number, h: number) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  };
  const r = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string | CanvasGradient,
    rad = 0,
  ) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, rad);
    ctx.fill();
  };
  function type(
    str: string,
    x: number,
    y: number,
    sz: number,
    fill: string,
    limit: number,
    weight = 800,
  ) {
    ctx.font = weight + ' ' + sz + 'px Arial, sans-serif';
    ctx.fillStyle = fill;
    let short = Array.from(str).slice(0, 40).join('');
    if (short !== str) short += '…';
    ctx.fillText(short, x, y, limit);
  }
  ctx.clearRect(0, 0, 800, 800);
  r(0, 0, 800, 800, shade, 45);
  r(4, 3, 792, 783, grad('#ffffff', shade, 0, 1700), 42);
  r(8, 9, 784, 772, grad(color, shade, 0, 1200), 39);
  if (e.finish) {
    const film = ctx.createLinearGradient(0, 40, 805, 570);
    const ink =
      e.finish === 3
        ? [
            '#6e380b',
            '#f0ae27',
            '#fff3a9',
            '#d78611',
            '#874314',
            '#ffce50',
            '#fff9bf',
            '#ae600e',
          ]
        : e.finish === 2
          ? [
              '#7343ec',
              '#ffafe6',
              '#b9fdff',
              '#7effc2',
              '#dcd4ff',
              '#9672ed',
              '#78d4ff',
              '#fcb0f4',
              '#fffbca',
            ]
          : [
              '#4a5661',
              '#d7e6f8',
              '#fff',
              '#9daaba',
              '#404856',
              '#b2bed0',
              '#fbffff',
              '#788091',
            ];
    ink.forEach((v, i) => film.addColorStop(i / (ink.length - 1), v));
    r(9, 9, 782, 770, film, 38);
    for (let i = 0; i < 375; i++)
      r(23, 29 + i * 1.94, 754, 1, i % 3 ? '#ffffff26' : '#00000014');
  }
  for (let i = 0; i < 4; i++) {
    r(149, 28 + i * 20, 502, 13, shade, 6);
    r(151, 31 + i * 20, 498, 11, color, 5);
    r(155, 31 + i * 20, 490, 2, '#ffffff5c');
  }
  for (const x of [48, 752]) {
    for (const y of [54, 731]) {
      r(x - 19, y - 19, 38, 38, shade, 19);
      r(x - 13, y - 13, 26, 26, grad('#d9deeb', '#495059', y - 13, 26), 13);
      r(x - 9, y - 2, 18, 4, '#202024');
      r(x - 2, y - 9, 4, 18, '#202024');
    }
    for (let j = 0; j < 18; j++) {
      r(x - 17, 131 + 30 * j, 34, 14, shade, 5);
      r(x - 17, 127 + 30 * j, 34, 12, color, 4);
      r(x - 15, 128 + 30 * j, 30, 1, '#ffffff77');
    }
  }
  r(75, 111, 650, 580, shade, 24);
  r(80, 116, 640, 570, '#151518', 21);
  if (reverse) {
    type('GLITCH ATLAS', 119, 229, 69, paper, 552);
    type(serial(e), 120, 282, 30, '#eee', 545);
    for (let i = 0; i < 31; i++)
      r(120 + i * 18, 349, 10, 215, grad('#fff097', '#c38229', 349, 215), 4);
    type('ARCHIVE   /   ' + e.platform, 120, 635, 31, '#eee', 543);
    return;
  }
  type(
    ['GLITCH ATLAS', 'METALLIC', 'HOLOGRAM', 'GOLD'][e.finish || 0] ||
      'GLITCH ATLAS',
    109,
    175,
    32,
    paper,
    270,
  );
  type(serial(e), 426, 175, 28, paper, 250);
  r(109, 194, 582, 2, paper);
  ctx.save();
  ctx.beginPath();
  ctx.rect(109, 219, 582, 190);
  ctx.clip();
  r(109, 219, 582, 190, paper);
  const offset = rand() * 4,
    freq = rand() * 0.3 + 0.12;
  for (let i = 0; i < 55; i++) {
    const a =
      Math.sin(offset + i * freq) * 53 + Math.sin(i * 0.39) * 16 + rand() * 14;
    const top = Math.round((305 + a) / 7) * 7;
    r(105 + 11 * i, top, 12, 422 - top, '#161618');
    for (let j = 0; j < 5; j++)
      r(105 + 11 * i, top - 9 - j * 9, 10, Math.max(1, 6 - j), shade);
    if (rand() > 0.78) r(105 + 11 * i, top + 15, 11, 10, paper);
  }
  if (e.finish) {
    const foil = ctx.createLinearGradient(104, 214, 670, 365);
    const stops =
      e.finish === 2
        ? [
            '#ff7acf',
            '#5252ff',
            '#4effff',
            '#6dff9a',
            '#f4efff',
            '#b268ff',
            '#ff91fe',
          ]
        : ['#00000040', '#ffffffcc', '#00000055', '#ffffffcb'];
    stops.forEach((v, i) => foil.addColorStop(i / (stops.length - 1), v));
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.58;
    r(109, 219, 582, 190, foil);
  }
  ctx.restore();
  type(e.title || 'UNTITLED', 106, 488, 61, '#fffefa', 580);
  type(e.game || 'GLITCH ATLAS', 110, 537, 31, paper, 576, 600);
  r(109, 560, 582, 2, '#ffffff66');
  type(e.credit || 'LOCAL', 110, 626, 32, 'white', 294);
  for (let x = 435; x < 680;) {
    const w = 1 + rand() * 9;
    r(x, 588, w, 45, '#f9fbf5');
    x += w + rand() * 6;
  }
  r(180, 707, 440, 49, shade, 16);
  type(
    (e.platform || '—') + (e.version ? '   /   ' + e.version : ''),
    211,
    741,
    27,
    '#eee',
    376,
  );
  for (let i = 0; i < 19000; i++)
    r(
      15 + rand() * 770,
      20 + rand() * 748,
      1.8,
      1.8,
      rand() > 0.5 ? '#ffffff12' : '#00000015',
    );
}
export function Cartridge({
  entry: e,
  jp,
  small = false,
}: {
  entry: Entry;
  jp: boolean;
  small?: boolean;
}) {
  const front = useRef<HTMLCanvasElement>(null),
    back = useRef<HTMLCanvasElement>(null);
  const [angle, rotate] = useState(-18),
    start = useRef(0);
  const [paper, , shade] = tint(e);
  useEffect(() => {
    if (front.current) paint(front.current, e);
    if (back.current) paint(back.current, e, true);
  }, [
    e.id,
    e.title,
    e.game,
    e.platform,
    e.version,
    e.credit,
    e.art,
    e.tint,
    e.finish,
  ]);
  const save = () => {
    const card = document.createElement('canvas');
    card.width = 1200;
    card.height = 1440;
    const c = card.getContext('2d')!;
    c.fillStyle = paper;
    c.fillRect(0, 0, 1200, 1440);
    c.fillStyle = '#121212';
    c.font = '900 54px Arial';
    c.fillText('GLITCH ATLAS', 74, 106);
    c.font = 'bold 32px monospace';
    c.textAlign = 'right';
    c.fillText(serial(e), 1126, 100);
    c.fillRect(74, 145, 1052, 4);
    c.save();
    c.translate(600, 644);
    c.rotate(-0.12);
    c.shadowColor = '#11112255';
    c.shadowOffsetY = 27;
    c.shadowBlur = 30;
    c.drawImage(front.current!, -401, -401, 802, 802);
    c.restore();
    c.textAlign = 'left';
    c.font = '900 68px Arial';
    c.fillText(e.title, 74, 1233, 1052);
    c.font = '600 34px Arial';
    c.fillText(e.game + '   /   ' + e.platform, 74, 1303, 1052);
    c.font = 'bold 29px monospace';
    c.fillText(
      (e.role || (e.id.startsWith('draft-') ? 'LOCAL NOTE' : 'POSTED BY')) +
        '   ' +
        (e.credit || ''),
      74,
      1370,
      1052,
    );
    const a = document.createElement('a');
    a.href = card.toDataURL();
    a.download = serial(e) + '.png';
    a.click();
  };
  if (small)
    return (
      <canvas
        className="mini-cart"
        ref={front}
        width={800}
        height={800}
        aria-hidden
      />
    );
  return (
    <div className="showroom" style={{ backgroundColor: paper }}>
      <div className="edition">
        {serial(e)} <span>{e.platform}</span>
      </div>
      <div
        className="orbit"
        role="slider"
        tabIndex={0}
        aria-label={jp ? 'カートリッジを回す' : 'Rotate cartridge'}
        aria-valuemin={-180}
        aria-valuemax={180}
        aria-valuenow={Math.round(angle)}
        onKeyDown={(ev) => {
          if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(ev.key)) {
            ev.preventDefault();
            rotate(
              ev.key === 'Home'
                ? 0
                : ev.key === 'End'
                  ? 180
                  : Math.min(
                      180,
                      Math.max(
                        -180,
                        angle + (ev.key === 'ArrowLeft' ? -10 : 10),
                      ),
                    ),
            );
          }
        }}
        onPointerDown={(ev) => {
          ev.currentTarget.setPointerCapture(ev.pointerId);
          start.current = angle - ev.clientX * 1.3;
        }}
        onPointerMove={(ev) => {
          if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
            let v = start.current + ev.clientX * 1.3;
            rotate((((v % 360) + 540) % 360) - 180);
          }
        }}
      >
        <div
          className="shell"
          style={{
            transform: 'rotateZ(-9deg) rotateX(9deg) rotateY(' + angle + 'deg)',
          }}
        >
          <canvas width={800} height={800} ref={front} />
          {!!e.finish && (
            <div
              className="glint8"
              style={{ backgroundPosition: 50 + angle * 1.7 + '% center' }}
            />
          )}
          <canvas width={800} height={800} ref={back} className="reverse" />
          {Array.from({ length: 11 }, (_, i) => (
            <i
              key={i}
              style={{
                background: shade,
                transform: 'translateZ(' + (i - 5) * 2 + 'px)',
              }}
            />
          ))}
        </div>
      </div>
      <div className="cart-actions">
        <button
          type="button"
          onClick={() => rotate(Math.abs(angle) > 90 ? -18 : 162)}
        >
          ↔　{jp ? '裏返す' : 'Flip'}
        </button>
        <button type="button" className="export-card" onClick={save}>
          ↓　{jp ? '画像を保存' : 'Save image'}
        </button>
      </div>
    </div>
  );
}
