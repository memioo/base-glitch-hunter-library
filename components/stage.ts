import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function screen(upper: boolean) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 240;
  const g = c.getContext('2d')!;
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  rect(0, 0, 320, 240, '#10102a');
  if (upper) {
    for (let i = 1; i < 76; i++)
      rect(
        (i * 73) % 320,
        (i * i * 83) % 218,
        i % 6 === 0 ? 16 : 3,
        3,
        ['#6260fb', '#cabdfb', '#534bd7'][i % 3],
      );
    for (let i = -7; i <= 7; i++)
      for (let j = -7; j <= 7; j++)
        if (i * i + j * j < 47 && (i - 3) ** 2 + (j + 2) ** 2 > 34)
          rect(152 + i * 12, 110 + j * 12, 12, 12, '#d2ff46');
  } else {
    for (let i = 0; i < 320; i += 20) {
      rect(i, 0, 1, 240, '#35357c');
      rect(0, i, 320, 1, '#35357c');
    }
    g.strokeStyle = '#d3ff48';
    g.lineWidth = 7;
    g.beginPath();
    for (const [x, y] of [
      [30, 176],
      [80, 176],
      [80, 107],
      [194, 107],
      [194, 50],
      [280, 50],
    ])
      g.lineTo(x, y);
    g.stroke();
    rect(20, 166, 20, 20, '#ff4777');
    rect(270, 40, 20, 20, '#ff4777');
    g.fillStyle = 'white';
    g.font = 'bold 14px monospace';
    g.fillText('X 0000   Y 0000', 155, 217);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map: tex });
}
function build(id: number) {
  const root = new T.Group();
  const mat = (color: string, metalness = 0.22, roughness = 0.31) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const mesh = (
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    group = root,
  ) => {
    const item = new T.Mesh(g, m);
    item.position.set(x, y, z);
    group.add(item);
    return item;
  };
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: T.Material,
    p = root,
    r = 0.045,
  ) => mesh(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z, p);
  const disc = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    m: T.Material,
    p = root,
  ) => {
    const a = mesh(new T.CylinderGeometry(r, r, h, 32), m, x, y, z, p);
    a.rotation.x = Math.PI / 2;
    return a;
  };
  if (id === 0) {
    const blue = mat('#542bfa', 0.44, 0.23),
      rim = mat('#8474ff'),
      ink = mat('#13102a'),
      edge = mat('#2c1782'),
      lime = mat('#beff31'),
      light = mat('#eeeaff');
    const base = new T.Group(),
      lid = new T.Group();
    root.add(base, lid);
    base.position.set(0, -1.22, 0.18);
    base.rotation.x = -1.16;
    lid.position.set(0, -1.22, 0.18);
    lid.rotation.x = 0.16;
    for (const p of [base, lid]) {
      const y = p === base ? -1.62 : 1.62;
      box(0, y, 0, 5.69, 3.22, 0.36, blue, p, 0.16);
      box(0, y, 0.079, 5.685, 3.21, 0.065, edge, p);
      box(0, y, 0.17, 5.66, 3.19, 0.12, blue, p, 0.059);
      box(0, y, 0.229, 3.72, 2.88, 0.055, rim, p);
      box(0, y, 0.256, 3.64, 2.81, 0.047, ink, p);
      mesh(new T.PlaneGeometry(3.29, 2.47), screen(p === lid), 0, y, 0.283, p);
      if (p === lid) {
        for (const x of [-2.34, 2.34]) {
          for (let i = -2; i <= 2; i++)
            box(x, y + i * 0.15, 0.231, 0.46, 0.056, 0.021, ink, p);
          for (const dy of [-1.2, 1.2])
            disc(x, y + dy, 0.23, 0.081, 0.05, rim, p);
        }
        for (let i = -3; i <= 3; i++)
          box(i * 0.26, y, -0.19, 0.15, 0.15, 0.025, edge, p);
      } else {
        box(-2.32, y + 0.2, 0.29, 0.9, 0.31, 0.18, ink, p);
        box(-2.32, y + 0.2, 0.29, 0.31, 0.88, 0.185, ink, p);
        for (let i = 0; i < 4; i++) {
          const x = 2.32 + 0.32 * Math.cos((i * Math.PI) / 2),
            v = y + 0.18 + 0.32 * Math.sin((i * Math.PI) / 2);
          disc(x, v, 0.241, 0.19, 0.042, edge, p);
          disc(x, v, 0.315, 0.155, 0.14, i ? ink : lime, p);
          const c = document.createElement('canvas');
          c.width = c.height = 64;
          const g = c.getContext('2d')!;
          g.font = 'bold 48px Arial';
          g.fillStyle = i ? 'white' : 'black';
          g.textAlign = 'center';
          g.fillText('AXYB'[i], 32, 49);
          mesh(
            new T.PlaneGeometry(0.185, 0.185),
            new T.MeshBasicMaterial({
              map: new T.CanvasTexture(c),
              transparent: true,
            }),
            x,
            v,
            0.388,
            p,
          );
        }
        for (const k of [0, 1]) {
          disc(2.17, y - 0.7 - k * 0.31, 0.267, 0.088, 0.09, ink, p);
          box(2.49, y - 0.7 - k * 0.31, 0.232, 0.28, 0.033, 0.018, light, p);
        }
        for (const i of [-1, 0, 1])
          box(
            -2.34 + i * 0.12,
            y - 0.8,
            0.239,
            0.066,
            0.19,
            0.025,
            i ? edge : lime,
            p,
          );
        box(0, y - 1.62, 0, 1.22, 0.05, 0.11, ink, p);
      }
    }
    for (const x of [-2.31, 0, 2.31]) {
      const a = disc(x, -1.22, 0.26, 0.219, x ? 1 : 3.53, blue);
      a.rotation.set(0, Math.PI / 2, 0);
    }
  } else if (id === 1) {
    const chrome = mat('#d4dcff', 0.96, 0.12),
      red = mat('#ff3511', 0.4, 0.22);
    for (let i = 0; i < 6; i++) {
      const ring = mesh(
        new T.TorusGeometry(2.38 - i * 0.22, 0.211, 22, 80),
        i % 2 ? red : chrome,
        (i - 2.5) * 0.39,
        (i - 2.5) * 0.24,
        0,
      );
      ring.rotation.set(0.36, 0.37 + (i - 3) * 0.32, 0.23);
    }
    mesh(new T.SphereGeometry(0.97, 44, 34), chrome, 0, 0, 0);
  } else {
    const green = ['#139541', '#006535', '#64c72e', '#c3ef33'].map((c) =>
      mat(c, 0.04, 0.68),
    );
    let n = 24;
    const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) {
        if (i * i + j * j > 10) continue;
        const x = i * 0.83,
          z = j * 0.83;
        box(
          x,
          -1.15,
          z,
          0.86,
          0.68 + rand() * 0.61,
          0.86,
          green[Math.floor(rand() * 3)],
        );
        if (rand() < 0.38) continue;
        const h = 0.7 + rand() * 0.79;
        box(x, -0.28, z, 0.18, 1, 0.18, mat('#492823'));
        for (let k = 0; k < 3; k++)
          mesh(
            new T.ConeGeometry((0.71 - 0.13 * k) * h, 1.22 * h, 7),
            green[Math.min(3, k + Math.round(rand()))],
            x,
            -0.4 + h * (0.48 + k * 0.48),
            z,
          );
      }
  }
  return root;
}

export function mount(
  canvas: HTMLCanvasElement,
  id: number,
  change: (angle: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(31, 1, 0.1, 80);
  const env = new RoomEnvironment(),
    bake = new T.PMREMGenerator(renderer),
    map = bake.fromScene(env, 0.03);
  scene.environment = map.texture;
  scene.environmentIntensity = 0.82;
  env.dispose();
  bake.dispose();
  const key = new T.DirectionalLight(0xfff4ee, 2.05);
  key.position.set(-4, 7, 5);
  scene.add(key);
  const rim = new T.DirectionalLight(0xaaaaff, 3);
  rim.position.set(3, 5, -4);
  scene.add(rim);
  const object = build(id);
  scene.add(object);
  let last = -100;
  let x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    w = 0,
    h = 0,
    raf = 0,
    down = false,
    visible = true,
    from = 0,
    to = 0,
    oldX = 0,
    oldY = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function draw(time: number) {
    raf = 0;
    if (!w || !h || !visible) return;
    if (
      !reduce.matches &&
      !down &&
      Math.abs(dx - x) + Math.abs(dy - y) < 0.001 &&
      time - last < 38
    ) {
      request();
      return;
    }
    last = time;
    x += (dx - x) * (down || reduce.matches ? 1 : 0.19);
    y += (dy - y) * (down || reduce.matches ? 1 : 0.18);
    const tick = reduce.matches || down ? 0 : Math.sin(time * 0.0011);
    object.rotation.set(
      (id === 0 ? 0.33 : id === 1 ? 0.08 : 0.4) + y,
      (id === 0 ? -0.49 : id === 1 ? -0.16 : -0.6) + x,
      0.16 + tick * 0.018,
      'ZXY',
    );
    object.position.y = (id === 0 ? 0.88 : 0.18) + tick * 0.055;
    renderer.render(scene, cam);
    if (!reduce.matches && !down) raf = requestAnimationFrame(draw);
  }
  function request() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  const size = new ResizeObserver(() => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.z =
      (id === 0 ? 14.4 : id === 2 ? 14.3 : 12.9) *
      Math.max(1, 1.08 / cam.aspect);
    cam.updateProjectionMatrix();
    request();
  });
  size.observe(canvas);
  const watch = new IntersectionObserver(([v]) => {
    visible = v.isIntersecting;
    request();
  });
  watch.observe(canvas);
  const turn = (v: number) => {
    dx = Math.max(-Math.PI, Math.min(Math.PI, v));
    change(Math.round((dx * 180) / Math.PI));
    request();
  };
  canvas.onpointerdown = (e) => {
    down = true;
    canvas.setPointerCapture(e.pointerId);
    from = e.clientX;
    to = e.clientY;
    oldX = x;
    oldY = y;
  };
  canvas.onpointermove = (e) => {
    if (down) {
      turn(oldX + ((e.clientX - from) * 6) / canvas.clientWidth);
      dy = Math.max(
        -0.82,
        Math.min(0.82, oldY + ((e.clientY - to) * 3) / canvas.clientHeight),
      );
    }
  };
  canvas.onlostpointercapture = () => {
    down = false;
    request();
  };
  canvas.ondblclick = () => {
    dy = 0;
    turn(0);
  };
  canvas.onkeydown = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      turn(
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? Math.PI
            : dx + ((e.key === 'ArrowRight' ? 1 : -1) * Math.PI) / 18,
      );
    }
  };
  return () => {
    cancelAnimationFrame(raf);
    size.disconnect();
    watch.disconnect();
    object.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    map.dispose();
    renderer.dispose();
  };
}
