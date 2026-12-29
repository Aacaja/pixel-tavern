// Original pixel sprites. Render once per quality / item, then reuse across screen changes.
type Ink = string | CanvasGradient;
const ink = '#141525';
function painter(cv: HTMLCanvasElement, w: number, h: number) {
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  function box(x: number, y: number, a: number, b: number, k: Ink) {
    c.fillStyle = k;
    c.fillRect(Math.round(x), Math.round(y), a, b);
  }
  function poly(pts: number[][], k: Ink) {
    let ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      let xs: number[] = [];
      pts.forEach(([x1, y1], i) => {
        let [x2, y2] = pts[(i + 1) % pts.length];
        if (y1 > y !== y2 > y) xs.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
      });
      xs.sort((a, b) => a - b);
      for (let j = 0; j < xs.length; j += 2)
        box(Math.round(xs[j]), y, Math.round(xs[j + 1]) - Math.round(xs[j]), 1, k);
    }
  }
  function oval(x: number, y: number, r: number, q: number, k: Ink) {
    for (let i = -q; i <= q; i++) {
      let n = Math.round(r * Math.sqrt(1 - (i * i) / (q * q)));
      box(x - n, y + i, n * 2 + 1, 1, k);
    }
  }
  function line(x: number, y: number, u: number, v: number, k: Ink, d = 1) {
    let l = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let j = 0; j <= l; j++) box(x + ((u - x) * j) / l, y + ((v - y) * j) / l, d, d, k);
  }
  function grad(y: number, b: number, cols: string[]) {
    let g = c.createLinearGradient(0, y, 0, b);
    cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k));
    box(0, y, w, b - y, g);
  }
  return { c, box, poly, oval, line, grad };
}
function scenery(cv: HTMLCanvasElement) {
  let { box: b, poly: p, oval: o, line: l, grad: g } = painter(cv, 400, 112);
  g(0, 94, ['#454065', '#a86268', '#ed8b59', '#ffc875']);
  o(291, 38, 19, 19, '#ffdc91');
  o(291, 38, 15, 15, '#fff2b2');
  for (let i = 0; i < 38; i++) {
    let x = (i * 71) % 400,
      y = 13 + ((i * 9) % 39);
    b(x, y, 4 + (i % 13), 1, '#f8ac7e88');
    b(x + 7, y - 1, 4, 1, '#ffde9d66');
  }
  for (let i = 0; i < 16; i++) {
    let x = i * 30 - 26,
      y = 36 + ((i * 19) % 27);
    p(
      [
        [x - 20, 86],
        [x + 11, y],
        [x + 27, y + 14],
        [x + 47, 86],
      ],
      '#995765',
    );
    p(
      [
        [x + 11, y],
        [x + 27, y + 14],
        [x + 32, 80],
      ],
      '#b86967',
    );
  }
  for (let i = 0; i < 31; i++) {
    let x = (i * 17) % 401,
      y = 45 + ((i * 17) % 19);
    b(x, y, 15, 43, '#523951');
    b(x + 4, y - (i % 5) * 4, 4, 24, '#523951');
    for (let j = 0; j < 4; j++) b(x + j * 3, y + 4, 1, 3, '#ed934d');
  }
  for (let x of [0, 76, 335, 381]) {
    b(x, 0, 10, 100, '#231e30');
    b(x + 2, 0, 4, 100, '#7e4138');
    b(x + 2, 0, 1, 100, '#d37241');
    for (let y of [8, 26, 78]) {
      b(x - 2, y, 14, 5, '#251f30');
      b(x, y, 10, 2, '#956448');
    }
  }
  for (let i = 0; i < 2; i++) {
    let a = i ? 242 : 82;
    for (let j = 0; j < 96; j++) {
      let y = 6 + Math.round(Math.sin((j * Math.PI) / 95) * 10);
      b(a + j, y, 2, 1, '#292437');
      if (j % 19 == 10) {
        b(a + j, y, 1, 4, ink);
        o(a + j, y + 5, 4, 4, '#ff943341');
        b(a + j - 1, y + 3, 3, 4, '#ffcf64');
        b(a + j, y + 3, 1, 3, '#fff9cc');
      }
    }
  }
  for (let x = 0; x < 416; x += 16) {
    let col = x % 32 ? '#a84a38' : '#e39b56';
    b(x, 0, 16, 6, '#562736');
    b(x, 0, 15, 4, col);
    b(x + 2, 4, 11, 2, col);
  }
  for (let x of [8, 70, 331]) {
    b(x, 4, 1, 13, '#271e23');
    b(x - 3, 16, 7, 11, '#4e3030');
    b(x - 2, 17, 5, 8, '#ffb736');
    b(x - 1, 17, 3, 7, '#fff4a8');
    b(x - 4, 15, 9, 2, '#372636');
  }
  b(0, 76, 400, 36, '#291e2a');
  b(0, 78, 400, 9, '#a14d31');
  b(0, 78, 400, 2, '#f5a852');
  b(0, 84, 400, 2, '#db8140');
  b(0, 87, 400, 2, ink);
  g(89, 112, ['#603434', '#281d29']);
  for (let j = 0; j < 48; j++) {
    b((j * 33) % 400, 90 + ((j * 7) % 20), 3 + (j % 16), 1, '#7e463655');
  }
  for (let x of [80, 326, 360]) {
    b(x, 77, 4, 35, '#201b28');
    b(x, 78, 3, 7, '#cc853b');
    b(x + 1, 80, 1, 2, '#ffcf73');
  }
  // A goggle-wearing red panda mechanic
  p(
    [
      [6, 90],
      [10, 66],
      [27, 57],
      [61, 57],
      [77, 68],
      [82, 96],
      [4, 96],
    ],
    ink,
  );
  p(
    [
      [10, 90],
      [14, 67],
      [33, 58],
      [65, 62],
      [76, 91],
    ],
    '#346077',
  );
  p(
    [
      [11, 77],
      [18, 67],
      [31, 66],
      [25, 82],
      [12, 85],
    ],
    '#5793a1',
  );
  b(24, 66, 5, 20, '#b46b40');
  b(57, 66, 5, 23, '#bb7247');
  b(27, 72, 33, 17, '#633744');
  b(31, 75, 25, 13, '#9c5141');
  b(31, 75, 25, 1, '#ea9151');
  b(44, 76, 10, 2, '#542f36');
  for (let x of [27, 59]) o(x, 72, 2, 2, '#ffc969');
  p(
    [
      [17, 42],
      [14, 16],
      [20, 12],
      [37, 23],
      [54, 22],
      [68, 13],
      [73, 18],
      [70, 42],
    ],
    ink,
  );
  p(
    [
      [19, 36],
      [17, 17],
      [21, 15],
      [34, 25],
    ],
    '#ffb767',
  );
  p(
    [
      [55, 25],
      [69, 16],
      [69, 40],
    ],
    '#ffb767',
  );
  p(
    [
      [21, 32],
      [20, 20],
      [29, 29],
    ],
    '#863f37',
  );
  p(
    [
      [60, 28],
      [67, 21],
      [66, 32],
    ],
    '#863f37',
  );
  o(44, 43, 27, 23, ink);
  o(44, 42, 25, 21, '#bc5032');
  o(44, 40, 24, 19, '#ef813b');
  p(
    [
      [19, 39],
      [12, 47],
      [18, 47],
      [13, 51],
      [26, 59],
      [46, 64],
      [62, 58],
      [75, 49],
      [70, 48],
      [75, 43],
      [66, 35],
    ],
    ink,
  );
  p(
    [
      [20, 40],
      [16, 45],
      [23, 44],
      [17, 50],
      [26, 56],
      [44, 62],
      [62, 56],
      [71, 49],
      [66, 47],
      [71, 44],
      [60, 36],
    ],
    '#ffdda1',
  );
  p(
    [
      [22, 38],
      [32, 32],
      [45, 36],
      [61, 33],
      [67, 43],
      [59, 49],
      [54, 49],
      [47, 45],
      [38, 48],
      [31, 49],
      [22, 43],
    ],
    '#672e31',
  );
  o(35, 42, 3, 4, ink);
  o(56, 42, 3, 4, ink);
  b(35, 40, 2, 2, '#fffcdc');
  b(56, 40, 2, 2, '#fffcdc');
  l(29, 37, 35, 36, '#fff1c3', 2);
  l(54, 36, 60, 37, '#fff1c3', 2);
  o(46, 50, 9, 6, '#fff5cc');
  b(42, 46, 8, 3, ink);
  b(44, 49, 4, 2, ink);
  b(45, 51, 1, 2, ink);
  l(46, 53, 50, 52, ink);
  l(46, 53, 42, 52, ink);
  b(17, 28, 52, 6, ink);
  b(18, 29, 51, 2, '#82503b');
  for (let x of [32, 55]) {
    o(x, 27, 11, 10, ink);
    o(x, 27, 9, 8, '#be7337');
    o(x, 26, 8, 7, '#ffcd5c');
    o(x, 27, 7, 6, ink);
    o(x, 27, 6, 5, '#216076');
    o(x, 25, 5, 3, '#4195a1');
    l(x - 4, 27, x, 23, '#c0fff1', 2);
    b(x + 3, 27, 1, 2, '#64ddd0');
  }
  p(
    [
      [19, 55],
      [44, 61],
      [65, 55],
      [63, 65],
      [36, 71],
      [24, 65],
    ],
    ink,
  );
  p(
    [
      [21, 57],
      [43, 63],
      [64, 57],
      [60, 64],
      [37, 68],
      [25, 63],
    ],
    '#df5435',
  );
  l(27, 60, 44, 64, '#ff9560');
  for (let x of [14, 73]) {
    o(x, 83, 9, 7, ink);
    o(x, 82, 7, 5, '#b85c38');
    for (let j = -1; j <= 1; j++) {
      b(x + j * 4 - 1, 81, 3, 5, '#f18a42');
      b(x + j * 4 - 1, 85, 3, 2, '#ffe0ac');
    }
  }
}

function drawChest(cv: HTMLCanvasElement) {
  const { box: b, poly: p, line: l } = painter(cv, 36, 29),
    gold = '#ffbf53',
    ivory = '#fff2a1',
    rust = '#b95c2b',
    wood = '#773923',
    edge = '#201b2b',
    u = cv.dataset.open === '1';
  b(1, 25, 34, 3, '#16132090');
  if (u) {
    b(3, 1, 30, 15, edge);
    b(5, 2, 26, 12, rust);
    b(6, 3, 24, 1, gold);
    b(7, 5, 22, 7, wood);
    b(4, 10, 28, 5, edge);
    for (let x of [6, 25]) b(x, 2, 3, 9, gold);
    for (let x = 5; x < 32; x += 3) {
      let y = 10 + (x % 3) + (x % 4);
      b(x, y - 2, 3, 6, gold);
      b(x, y - 2, 3, 1, ivory);
    }
    p(
      [
        [17, 5],
        [21, 9],
        [17, 14],
        [13, 9],
      ],
      '#42bfce',
    );
    l(14, 9, 17, 6, '#c2fcff', 2);
  } else {
    b(2, 10, 32, 6, edge);
    b(4, 7, 28, 6, edge);
    b(6, 5, 24, 5, edge);
    b(5, 9, 26, 5, rust);
    b(7, 7, 22, 5, '#e88932');
    b(7, 7, 21, 1, ivory);
    b(5, 11, 26, 1, wood);
  }
  b(2, 14, 32, 12, edge);
  b(4, 16, 28, 8, rust);
  b(4, 19, 28, 2, wood);
  b(4, 23, 28, 1, wood);
  b(3, 14, 30, 2, gold);
  for (let x of [6, 26]) {
    b(x - 1, 15, 5, 10, edge);
    b(x, 15, 3, 9, gold);
    b(x, 17, 2, 1, ivory);
    b(x + 1, 21, 1, 2, wood);
    if (!u) {
      b(x, 7, 3, 6, gold);
      b(x, 8, 1, 5, ivory);
    }
  }
  b(13, 13, 10, 9, edge);
  b(14, 14, 8, 7, gold);
  b(14, 14, 8, 1, ivory);
  b(17, 16, 2, 4, edge);
  b(16, 16, 4, 2, edge);
}

const rims = [
  ['#ffae72', '#854030', '#ffda9e'],
  ['#c6e0f3', '#57728d', '#f5ffff'],
  ['#ffc543', '#ac5c17', '#fff2a6'],
  ['#53f5ff', '#2772b2', '#ecffff'],
];
const patterns: Record<string, string> = {
  K: 'wolf four hammer chain motor two bullet clock belt sight steel bounce flame poison ice wire keg blast cell sunrise speed bolt wrench',
  D: 'wolf gust sight keg wing',
  W: 'left right speed clock one two three bolt gem steel wolf four',
  T: 'wing bolt star flame blast ice skull bullet',
  R: 'wing bolt star bullet skull clock',
  O: 'left right clock one two three',
  X: 'flame poison blast wire ice oil speed cell sunrise sight skull crown coin chest hammer wrench two wing motor flame ice wall',
  P: 'wrench belt motor flame keg cell bolt poison sight',
  S: 'speed bullet heal drum chain flame bounce flame',
  L: 'shell heal skull',
  F: 'two wrench blast',
};
const signs: Record<string, string> = {
  K: 'dmg plus bolt wings spark clock dmg clock plus crit pierce spark fire skull snow bolt fire snow bolt clock dmg wings plus',
  X: 'plus plus fire bolt clock slow clock plus dmg crit dmg dmg plus crit fire plus dmg crit bolt sun snow plus',
  P: 'none none none wood dmg bolt spark skull clock',
  S: 'flag pierce slash wings slow oil spark wing',
  L: 'guard plus rage',
  F: 'spark spark plus',
};
const cache = new Map<string, string>();
export function skillArt(id: string, q: number) {
  const key = id + q;
  if (cache.has(key)) return cache.get(key)!;
  const type = id[0],
    z = +id.slice(1) - (type === 'P' ? 0 : 1),
    i = type === 'T' ? z + 1 : z;
  let group = type === 'T' ? 4 : type === 'R' ? 3 : 'OW'.includes(type) ? 2 : 1;
  const motif = patterns[type].split(' ')[Math.floor(i / group)],
    mark =
      signs[type]?.split(' ')[z] ||
      {
        T: [i === 4 ? 'wings' : 'bolt', 'dmg', 'crit', 'guard'],
        W: ['dmg', 'crit'],
        R: ['crit', 'fire', 'guard'],
        O: ['bolt', 'wings'],
      }[type as 'T' | 'W' | 'R' | 'O']?.[i % group];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const c = cv.getContext('2d')!;
  const b = (x: number, y: number, w: number, h: number, col: Ink) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    o = (x: number, y: number, r: number, col: Ink) => {
      for (let j = -r; j <= r; j++) {
        let w = Math.round(Math.sqrt(r * r - j * j));
        b(x - w, y + j, 2 * w + 1, 1, col);
      }
    };
  function p(col: Ink, ...pts: number[]) {
    for (let y = -1; y < 33; y++) {
      let X = [];
      for (let a = 0, l = pts.length; a < l; a += 2) {
        let x1 = pts[a],
          y1 = pts[a + 1],
          x2 = pts[(a + 2) % l],
          y2 = pts[(a + 3) % l];
        if (y1 > y != y2 > y) X.push(Math.round(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)));
      }
      X.sort((a, b) => a - b);
      for (let j = 0; j < X.length; j += 2) b(X[j], y, X[j + 1] - X[j], 1, col);
    }
  }
  const [rim, shadow, glint] = rims[q],
    ink = '#101327',
    lit = '#fff7d4',
    red = '#fd5239',
    sun = '#ffbd47',
    rust = '#ab4529',
    steel = '#7394bf',
    snow = '#dbf8ff',
    aqua = '#4bffd6',
    blue = '#3a9be9',
    purple = '#cc91ff',
    deep = '#243859',
    pink = '#ff7a98';
  let hue = 'fire flame blast keg sunrise motor drum skull star'.includes(motif)
    ? '#963934'
    : 'bolt wing gust speed poison wire cell heal'.includes(motif)
      ? '#147767'
      : 'sight gem crown'.includes(motif)
        ? '#783d78'
        : '#365983';
  function cut(d: number, n: number, col: Ink) {
    b(d + n, d, 32 - 2 * (d + n), 32 - 2 * d, col);
    b(d, d + n, 32 - 2 * d, 32 - 2 * (d + n), col);
    if (n >= 2) b(d + 1, d + 1, 30 - 2 * d, 30 - 2 * d, col);
  }
  cut(0, 2, ink);
  cut(1, 2, shadow);
  cut(2, 1, rim);
  cut(3, 1, ink);
  let g = c.createRadialGradient(15, 14, 1, 16, 15, 15);
  g.addColorStop(0, hue);
  g.addColorStop(1, ink);
  cut(4, 1, g);
  b(4, 1, 23, 1, glint);
  b(1, 4, 1, 17, rim);
  b(4, 29, 24, 1, shadow);
  b(5, 30, 22, 1, rim);
  for (let [x, y] of [
    [2, 2],
    [27, 2],
    [2, 27],
    [27, 27],
  ]) {
    b(x, y, 3, 3, shadow);
    b(x, y, 2, 2, rim);
    b(x, y, 1, 1, glint);
  }
  for (let a = 0; a < 17; a++) b(5 + ((a * 11 + z) % 22), 5 + ((a * 7 + i) % 21), 1, 1, rim + '52');
  if (type === 'R') {
    b(6, 8, 2, 16, '#3ec28a');
    b(5, 8, 4, 2, aqua);
    b(6, 6, 2, 2, lit);
  }
  if (type === 'O') {
    for (let x = 6; x <= 24; x += 4) b(x, 23, 2, 2, x % 8 === 6 ? lit : steel);
  }
  function spark(x: number, y: number, a: Ink) {
    b(x - 2, y, 5, 1, a);
    b(x, y - 2, 1, 5, a);
    b(x, y, 1, 1, lit);
  }
  function bullet(x: number, y: number, m = 1) {
    b(x - 2, y - 5, 5, 13, ink);
    b(x - 1, y - 7, 3, 2, ink);
    b(x, y - 6, 1, 2, lit);
    b(x - 1, y - 4, 3, 9, sun);
    b(x - 1, y - 4, 1, 7, lit);
    b(x + 1, y - 4, 1, 9, rust);
    b(x - 1, y + 2, 3, 2, m ? red : blue);
    b(x - 2, y + 6, 5, 1, sun);
  }
  switch (motif) {
    case 'wolf':
      p(steel, 5, 5, 12, 10, 19, 10, 26, 5, 24, 17, 27, 19, 20, 21, 16, 27, 10, 22, 5, 20, 7, 16);
      p(snow, 5, 5, 14, 11, 16, 15, 21, 10, 26, 5, 22, 15, 16, 21, 8, 15);
      p(deep, 8, 10, 15, 15, 16, 20, 18, 14, 24, 10, 22, 19, 16, 25, 9, 19);
      p(red, 8, 13, 14, 15, 14, 18, 10, 17);
      p(red, 23, 13, 17, 15, 17, 18, 21, 17);
      b(11, 15, 2, 1, lit);
      b(18, 15, 2, 1, lit);
      p(snow, 16, 16, 20, 22, 16, 26, 12, 22);
      b(14, 21, 4, 2, ink);
      break;
    case 'gust':
    case 'wing':
      for (let j = 0; j < 3; j++) {
        let y = 7 + j * 5,
          x = 5 + j * 2;
        p(j ? blue : aqua, x, y, 25 - j * 2, y + 1, 18 - j, y + 6, x + 4, y + 4);
        b(x, y, 15 - 3 * j, 1, snow);
      }
      if (motif === 'gust') {
        for (let j = 0; j < 3; j++) {
          let x = 15 + j * 5;
          p(j ? pink : lit, x, 5, x - 3, 16, x - 11, 26, x - 4, 21, x, 15);
        }
      } else {
        p(sun, 20, 8, 27, 8, 20, 16, 25, 16, 13, 27, 16, 19, 12, 19);
        p(lit, 21, 9, 24, 9, 17, 16);
      }
      break;
    case 'sight':
      for (let [r, l] of [
        [10, ink],
        [9, red],
        [8, pink],
        [7, deep],
        [5, ink],
        [3, sun],
        [1, lit],
      ] as const)
        o(16, 16, r, l);
      for (let j = 0; j < 4; j++) {
        c.translate(16, 16);
        c.rotate(Math.PI / 2);
        c.translate(-16, -16);
        b(15, 4, 2, 8, snow);
        b(16, 6, 1, 6, steel);
      }
      break;
    case 'keg':
    case 'drum':
      b(9, 9, 14, 16, rust);
      for (let x of [10, 15, 20]) {
        b(x, 10, 2, 15, red);
        b(x + 2, 10, 1, 14, '#642533');
      }
      for (let y of [9, 21]) {
        b(8, y, 16, 4, deep);
        b(8, y, 16, 2, steel);
        b(10, y, 7, 1, snow);
      }
      if (motif === 'keg') {
        b(15, 7, 7, 2, sun);
        spark(22, 7, sun);
        p(sun, 16, 12, 18, 15, 21, 16, 17, 18, 16, 21, 14, 18, 11, 16, 14, 15);
        b(15, 15, 2, 3, lit);
      } else {
        p(sun, 4, 6, 6, 5, 24, 17, 22, 19);
        p(lit, 26, 5, 27, 7, 10, 19, 8, 17);
      }
      break;
    case 'wrench':
    case 'hammer':
      p(deep, 5, 23, 18, 10, 23, 14, 10, 27, 5, 27);
      p(sun, 5, 22, 19, 9, 22, 13, 9, 26, 5, 26);
      p(lit, 5, 22, 19, 9, 20, 10, 5, 25);
      b(7, 22, 2, 2, rust);
      if (motif === 'wrench') {
        o(20, 11, 6, steel);
        o(19, 10, 5, snow);
        p(ink, 22, 4, 18, 10, 21, 13, 27, 8, 27, 4);
        b(16, 12, 2, 2, blue);
      } else p(snow, 11, 8, 16, 5, 26, 15, 21, 20);
      break;
    case 'motor':
    case 'cell':
      b(9, 8, 14, 17, deep);
      b(12, 6, 8, 2, snow);
      b(10, 8, 12, 17, steel);
      b(12, 10, 8, 13, ink);
      if (motif === 'motor') {
        for (let x of [6, 22])
          for (let y of [11, 15, 19]) {
            b(x, y, 4, 3, steel);
            b(x, y, 4, 1, snow);
          }
        for (let j = 0; j < 3; j++) {
          b(13, 11 + j * 4, 6, 3, [red, '#ff8830', sun][j]);
          b(13, 11 + j * 4, 3, 1, lit);
        }
        p(sun, 15, 10, 18, 4, 19, 10);
      } else for (let y of [12, 16, 20]) b(13, y, 6, 2, aqua);
      break;
    case 'one':
    case 'two':
    case 'three':
    case 'four':
    case 'belt': {
      let n = ['', 'one', 'two', 'three', 'four', 'belt'].indexOf(motif);
      if (n === 5) {
        b(4, 13, 24, 7, rust);
        b(4, 14, 24, 1, sun);
      }
      for (let j = 0; j < n; j++)
        bullet(16 - Math.floor((n - 1) * 2.5) + 5 * j, 15 + (n === 5 ? 2 - Math.abs(j - 2) * 2 : 0), j % 2);
      break;
    }
    case 'bullet':
    case 'bounce':
      if (motif === 'bounce') p(aqua, 5, 23, 13, 7, 24, 20, 12, 14);
      p(rust, 5, 20, 18, 7, 25, 6, 24, 14, 11, 26);
      p(sun, 5, 19, 17, 7, 24, 6, 22, 12, 10, 24);
      p(lit, 8, 17, 18, 7, 22, 7, 10, 19);
      p(red, 11, 13, 17, 19, 15, 21, 9, 15);
      break;
    case 'left':
    case 'right':
    case 'speed':
      if (motif === 'left') {
        c.translate(32, 0);
        c.scale(-1, 1);
      }
      for (let x of [6, 15]) {
        p(blue, x, 7, x + 5, 7, x + 11, 15, x + 4, 23, x - 1, 23, x + 5, 15);
        p(aqua, x, 7, x + 4, 7, x + 10, 15, x + 5, 15);
        b(x, 7, 5, 1, snow);
      }
      if (motif === 'speed') {
        b(4, 13, 8, 1, lit);
        b(5, 16, 12, 2, sun);
        b(5, 20, 5, 1, lit);
      }
      c.resetTransform();
      break;
    case 'clock':
      o(15, 16, 10, rust);
      o(15, 16, 9, sun);
      o(15, 16, 7, deep);
      b(14, 9, 2, 8, snow);
      b(15, 15, 6, 2, snow);
      b(14, 15, 3, 3, red);
      b(11, 5, 8, 2, lit);
      break;
    case 'bolt':
    case 'wire':
      if (motif === 'wire')
        for (let x of [10, 14, 18, 22]) {
          o(x, 16, 6, rust);
          o(x, 16, 4, ink);
        }
      p(blue, 15, 6, 24, 6, 17, 14, 24, 14, 9, 28, 13, 18, 6, 18);
      p(aqua, 15, 5, 22, 5, 15, 13, 22, 13, 10, 26, 14, 16, 8, 16);
      p(snow, 16, 6, 19, 6, 11, 15);
      spark(8, 9, sun);
      break;
    case 'gem':
    case 'ice':
      if (motif === 'gem') {
        p(purple, 5, 13, 10, 7, 22, 7, 27, 13, 16, 26);
        p('#8c50e2', 6, 13, 26, 13, 16, 25);
        p(snow, 10, 13, 16, 7, 21, 13);
        p(pink, 10, 13, 21, 13, 16, 25);
        spark(23, 8, lit);
      } else {
        for (let j = 0; j < 4; j++) {
          c.translate(16, 16);
          c.rotate(Math.PI / 2);
          c.translate(-16, -16);
          b(15, 5, 2, 12, snow);
          b(11, 8, 10, 2, blue);
          p(aqua, 6, 6, 11, 8, 16, 16, 9, 12);
        }
        o(16, 16, 3, blue);
        o(16, 16, 1, lit);
        c.resetTransform();
      }
      break;
    case 'steel':
      for (let y of [8, 14, 20]) {
        p(steel, 7, y, 21, y, 25, y + 5, 5, y + 5);
        b(8, y, 12, 2, snow);
        b(6, y + 3, 5, 1, lit);
      }
      break;
    case 'flame':
    case 'oil':
    case 'poison':
      p(
        motif === 'flame' ? red : motif === 'oil' ? steel : '#8adb38',
        6,
        20,
        8,
        11,
        11,
        15,
        17,
        4,
        19,
        11,
        24,
        15,
        24,
        22,
        19,
        26,
        10,
        25,
      );
      p(motif === 'flame' ? sun : motif === 'oil' ? ink : '#318b56', 10, 21, 16, 11, 21, 21, 18, 26, 13, 26);
      p(lit, 13, 23, 16, 17, 18, 24, 15, 26);
      spark(23, 9, sun);
      break;
    case 'star':
    case 'blast':
      for (let j = 0; j < 4; j++) {
        c.translate(16, 16);
        c.rotate(Math.PI / 2);
        c.translate(-16, -16);
        p(motif === 'star' ? pink : red, 16, 4, 18, 12, 25, 7, 20, 16, 11, 16);
        p(sun, 16, 7, 19, 16, 12, 16);
      }
      c.resetTransform();
      o(16, 16, 4, lit);
      break;
    case 'skull':
      o(15, 14, 9, steel);
      o(15, 13, 8, lit);
      b(10, 19, 10, 5, snow);
      for (let x of [9, 17]) {
        b(x, 12, 4, 5, ink);
        b(x, 14, 3, 2, red);
      }
      for (let x of [12, 16]) b(x, 21, 2, 3, deep);
      break;
    case 'crown':
      p(sun, 5, 8, 11, 14, 16, 6, 21, 14, 27, 8, 23, 23, 9, 23);
      b(8, 20, 16, 3, rust);
      o(16, 16, 3, red);
      spark(16, 6, lit);
      break;
    case 'coin':
      o(15, 15, 10, rust);
      o(15, 14, 9, sun);
      o(15, 14, 6, rust);
      b(13, 10, 4, 9, sun);
      spark(10, 8, lit);
      break;
    case 'chest':
      b(6, 9, 20, 14, rust);
      b(6, 9, 20, 3, sun);
      b(6, 15, 20, 2, ink);
      b(13, 14, 6, 5, sun);
      b(15, 15, 2, 3, ink);
      spark(9, 9, lit);
      break;
    case 'heal':
      b(6, 12, 20, 7, red);
      b(12, 6, 7, 19, red);
      b(7, 12, 17, 5, snow);
      b(13, 6, 5, 18, snow);
      break;
    case 'chain':
      for (let j = 0; j < 3; j++) {
        o(9 + 6 * j, 21 - 6 * j, 5, steel);
        o(9 + 6 * j, 21 - 6 * j, 3, ink);
        b(7 + 6 * j, 16 - 6 * j, 4, 1, lit);
      }
      break;
    case 'sunrise':
      o(16, 17, 9, red);
      o(16, 17, 7, sun);
      b(5, 18, 22, 8, ink);
      b(5, 19, 22, 1, lit);
      b(9, 22, 14, 1, red);
      spark(9, 9, lit);
      break;
    case 'shell':
    case 'wall':
      p(steel, 6, 9, 16, 5, 26, 9, 24, 19, 16, 26, 8, 19);
      p(blue, 8, 10, 16, 7, 24, 10, 22, 18, 16, 24, 10, 18);
      p(snow, 8, 10, 16, 7, 16, 23, 10, 18);
      break;
    default:
      throw Error(id);
  }
  if (mark && mark !== 'none') {
    o(23, 22, 6, ink);
    o(23, 22, 5, deep);
    switch (mark) {
      case 'crit':
        o(23, 22, 4, pink);
        o(23, 22, 3, ink);
        b(22, 21, 3, 3, snow);
        break;
      case 'guard':
        p(aqua, 19, 19, 27, 19, 26, 24, 23, 27, 20, 24);
        b(20, 19, 6, 1, snow);
        break;
      case 'dmg':
      case 'pierce':
        p(sun, 19, 24, 25, 18, 28, 18, 28, 21, 22, 27);
        b(24, 20, 2, 2, lit);
        break;
      case 'wings':
      case 'slow':
      case 'wing':
        for (let x of [19, 23])
          p(mark === 'slow' ? pink : aqua, x, 19, x + 2, 19, x + 5, 22, x + 2, 26, x, 26, x + 3, 22);
        break;
      case 'plus':
        b(22, 18, 3, 9, aqua);
        b(19, 21, 9, 3, aqua);
        break;
      case 'bolt':
        p(sun, 23, 18, 27, 18, 24, 21, 27, 21, 20, 28, 22, 23, 19, 23);
        break;
      case 'fire':
      case 'rage':
        p(red, 19, 24, 24, 17, 27, 24, 24, 27);
        b(22, 22, 2, 4, sun);
        break;
      case 'wood':
      case 'slash':
        p(mark === 'wood' ? sun : red, 19, 24, 25, 18, 27, 20, 21, 26);
        p(rust, 19, 20, 21, 18, 27, 24, 25, 26);
        break;
      case 'clock':
        o(23, 22, 4, snow);
        b(22, 19, 2, 4, deep);
        b(22, 22, 4, 1, deep);
        break;
      case 'oil':
        p(purple, 19, 24, 23, 17, 27, 24, 23, 27);
        break;
      case 'skull':
        o(23, 22, 4, snow);
        b(20, 21, 2, 2, ink);
        b(24, 21, 2, 2, ink);
        break;
      case 'sun':
      case 'snow':
        o(23, 22, 4, mark === 'snow' ? blue : red);
        spark(23, 22, lit);
        break;
      case 'flag':
        b(20, 18, 2, 9, snow);
        b(22, 18, 5, 5, red);
        break;
      default:
        spark(23, 22, sun);
        spark(21, 20, lit);
    }
  }
  for (let n = 0; n <= q; n++) {
    let x = 15 - 2 * q + 4 * n;
    b(x - 1, 27, 4, 4, ink);
    b(x, 28, 2, 2, glint);
  }
  let src = cv.toDataURL();
  cache.set(key, src);
  return src;
}

const palettes = [
  ['#2b202e', '#733d3c', '#d57c43', '#ffca73'],
  ['#1a243a', '#465e7d', '#86abc4', '#e2f6ed'],
  ['#342030', '#a45527', '#ec9e34', '#fff2a3'],
  ['#182346', '#225586', '#30c9db', '#ccfff5'],
];
function art(cv: HTMLCanvasElement, code: number, q: number, span: number) {
  const k = [1, 2, 3, 9, 16, 4, 14, 11, 13, 6, 64, 8, 18, 22, 20, 12].indexOf(code);
  const w = span * 40,
    h = 54,
    { c, box: b, oval: o, poly: p, line: l, grad: g } = painter(cv, w, h);
  let [a, d, f, v] = palettes[q],
    x = w >> 1,
    y = Math.round(h * 0.414);
  g(0, h, [a, d, a]);
  for (let i = 0; i < 11; i++) {
    l(x, y, (i * w) / 10, -4, f + '3d', 2);
    l(x, y, (i * w) / 10, h, d + 'aa', 2);
  }
  for (let i = 0; i < 41; i++) b((i * 83) % w, (i * 29 + 11) % h, 1, 1, v + '68');
  o(x, y + 12, Math.round(w * 0.33), 3, '#0d101c75');
  const accents = [
    '#7af0cf',
    '#ffbb54',
    '#ff855e',
    '#f29054',
    '#74e2ff',
    '#ff7072',
    '#86d8f6',
    '#ffac49',
    '#8afaab',
    '#ffe978',
    '#91f7f2',
    '#ef8e66',
    '#c9aaff',
    '#ffca45',
  ];
  let e = accents[k] || '#ffb154',
    z = '#313d56',
    steel = '#748ba3',
    lit = '#d9efe5',
    rust = '#9f512f',
    gold = '#ffb84d';
  function block(x: number, y: number, w: number, h: number, base: Ink, top: Ink, shade = ink) {
    b(x - 1, y - 1, w + 2, h + 2, ink);
    b(x, y, w, h, base);
    b(x, y, w, 1, top);
    b(x, y + h - 1, w, 1, shade);
    b(x, y, 1, h - 1, top);
  }
  function hub(x: number, y: number, r: number) {
    o(x, y, r + 1, r + 1, ink);
    o(x, y, r, r, steel);
    o(x - 1, y - 1, r - 1, r - 1, lit);
    o(x, y, r - 1, r - 1, z);
    b(x - 1, y - 1, 3, 3, e);
  }
  function tube(x: number, y: number, len: number, th: number) {
    block(x, y, len, th, z, steel);
    b(x + 1, y, len - 2, 1, lit);
    block(x + len - 4, y - 1, 5, th + 2, steel, lit);
    b(x + len - 1, y, 2, th, ink);
  }
  function base() {
    block(-10, 8, 19, 5, z, steel);
    block(-7, 5, 13, 4, steel, lit, z);
    b(-5, 10, 10, 1, e);
  }
  function local() {
    if (k < 0) {
      const cyan = '#64e6ff',
        lime = '#83ec75',
        red = '#ff5e3e',
        violet = '#ed87fc',
        mint = '#57efcb';
      const flame = (x: number, y: number) => {
        p(
          [
            [x - 6, y],
            [x - 6, y - 7],
            [x - 3, y - 4],
            [x, y - 13],
            [x + 5, y - 4],
            [x + 6, y],
            [x + 1, y + 3],
          ],
          red,
        );
        p(
          [
            [x - 3, y + 1],
            [x, y - 7],
            [x + 3, y + 1],
          ],
          gold,
        );
      };
      const spark = (x: number, y: number, a: Ink) => {
        b(x - 3, y, 7, 1, a);
        b(x, y - 3, 1, 7, a);
        b(x, y, 1, 1, lit);
      };
      const cross = () => {
        o(0, 0, 11, 11, ink);
        o(0, 0, 9, 9, red);
        o(0, 0, 7, 7, z);
        for (let d of [-1, 1]) {
          b(6 * d - 3, -1, 7, 2, lit);
          b(-1, 6 * d - 3, 2, 7, lit);
        }
        o(0, 0, 1, 1, red);
      };
      const vial = (accent: string) => {
        o(0, 3, 10, 9, ink);
        block(-4, -10, 8, 10, steel, lit);
        block(-5, -12, 10, 4, rust, gold);
        o(0, 3, 8, 7, steel);
        o(0, 4, 7, 6, accent);
        b(-7, 1, 15, 1, lit);
        b(-5, 3, 2, 4, lit);
        spark(8, -7, accent);
      };
      const ring = () => {
        o(0, 0, 11, 11, ink);
        o(0, 0, 10, 10, rust);
        o(-1, -1, 9, 9, gold);
        o(0, 0, 6, 6, ink);
        l(-7, -6, -4, -8, lit, 2);
      };
      const hammer = (m: string) => {
        l(-9, 8, 6, -7, ink, 6);
        l(-8, 9, 7, -6, rust, 3);
        l(-8, 8, 6, -6, gold);
        p(
          [
            [-7, -9],
            [-1, -15],
            [14, 0],
            [7, 7],
          ],
          ink,
        );
        p(
          [
            [-5, -9],
            [-1, -13],
            [12, 0],
            [7, 4],
          ],
          m,
        );
        l(-4, -10, 9, 2, lit, 2);
        b(-7, 10, 3, 1, gold);
      };
      switch (code) {
        case -1:
          p(
            [
              [-12, 2],
              [-1, -9],
              [7, -9],
              [13, -3],
              [13, 2],
              [2, 11],
              [-7, 11],
              [-12, 6],
            ],
            ink,
          );
          p(
            [
              [-10, 2],
              [0, -7],
              [6, -7],
              [11, -3],
              [1, 6],
              [-7, 6],
            ],
            steel,
          );
          l(-6, 4, 4, -5, lit, 2);
          b(-7, 7, 8, 2, z);
          spark(-8, -8, gold);
          break;
        case -2:
          vial(mint);
          break;
        case -3:
        case 42:
          cross();
          break;
        case -4:
          flame(0, 3);
          block(-9, 6, 18, 4, rust, gold);
          break;
        case -5:
          vial(lime);
          b(-2, 4, 5, 1, ink);
          b(-2, 2, 1, 5, ink);
          break;
        case -6:
          l(-7, -12, 1, 3, ink, 4);
          l(-6, -12, 2, 3, gold, 2);
          c.translate(2, 4);
          c.scale(0.7, 0.7);
          ring();
          break;
        case -7:
          o(0, 0, 10, 10, z);
          o(0, 0, 8, 8, cyan);
          p(
            [
              [1, -7],
              [-5, 1],
              [0, 0],
              [-2, 7],
              [5, -2],
              [2, -2],
            ],
            lit,
          );
          spark(7, -8, lit);
          break;
        case -8:
          ring();
          break;
        case -9:
        case 32:
        case -13:
          l(-10, 9, 9, -10, ink, 4);
          l(-9, 9, 9, -9, lit, 2);
          l(-8, 9, 3, -2, code === 32 ? lime : code === -9 ? steel : gold, 3);
          l(-12, 5, -5, 12, ink, 3);
          l(-11, 5, -5, 11, rust, 2);
          spark(10, -10, gold);
          if (code === 32) block(-6, 0, 6, 5, '#328453', lime);
          break;
        case -10:
          vial(red);
          break;
        case -11:
          vial(cyan);
          break;
        case -14:
          vial(gold);
          break;
        case -15:
          vial('#3d9ddb');
          break;
        case -16:
          for (let d of [-6, 0, 6]) {
            l(-10, d - 4, 0, d + 4, ink, 4);
            l(0, d + 4, 10, d - 5, ink, 4);
            l(-10, d - 4, 0, d + 4, gold, 2);
            l(0, d + 4, 10, d - 5, cyan, 2);
          }
          break;
        case 10:
        case 28:
        case 36:
        case 40:
        case 54:
        case 65: {
          const color =
            code === 10
              ? red
              : code === 28
                ? '#ff7d33'
                : code === 36
                  ? cyan
                  : code === 40
                    ? mint
                    : gold;
          base();
          tube(-4, -6, code === 40 ? 21 : 15, 5);
          block(-12, -5, 13, 9, z, steel);
          block(-10, -3, 8, 4, rust, color);
          hub(-4, 5, 3);
          if (code === 40) {
            block(-5, -11, 15, 5, z, mint);
            b(8, -10, 2, 3, cyan);
          }
          if (code === 36) spark(11, -5, color);
          if (code === 28) flame(14, -2);
          if (code === 65) for (let x = 0; x < 7; x += 2) b(x, 2, 1, 6, lit);
          if (code === 54) block(-9, 1, 7, 8, rust, gold);
          break;
        }
        case 7:
          p(
            [
              [-13, 6],
              [-1, -11],
              [4, -11],
              [13, 7],
              [9, 11],
              [0, -1],
              [-10, 10],
            ],
            ink,
          );
          p(
            [
              [-11, 6],
              [0, -9],
              [3, -9],
              [11, 6],
              [9, 8],
              [1, -4],
              [-9, 7],
            ],
            gold,
          );
          l(-3, -6, 5, -6, red, 2);
          break;
        case 15:
          vial('#aa70d2');
          break;
        case 17:
          for (let j = -2; j < 3; j++) {
            block(j * 5 - 2, -6, 4, 15, rust, gold);
            b(j * 5 - 1, -9, 2, 4, lit);
          }
          block(-13, -1, 26, 6, z, steel);
          break;
        case 24:
          l(-10, 8, 0, -2, ink, 6);
          l(-9, 9, 1, -1, rust, 4);
          o(4, -5, 9, 9, ink);
          o(4, -5, 7, 7, cyan);
          l(0, -6, 4, -10, lit, 2);
          break;
        case 25:
          tube(-10, -7, 20, 5);
          tube(-10, 1, 20, 5);
          block(-6, -8, 4, 16, z, gold);
          break;
        case 27:
        case 37:
          hammer(code === 27 ? steel : cyan);
          break;
        case 29:
          p(
            [
              [-11, -9],
              [9, -3],
              [12, 0],
              [9, 3],
              [-11, 10],
            ],
            rust,
          );
          for (let d of [-1, 1]) l(-11, d * 9, 9, d * 2, gold, 2);
          for (let x = -7; x < 5; x += 3) b(x, -4, 2, 9, ink);
          break;
        case 30:
          block(-2, -3, 5, 15, rust, gold);
          flame(0, -1);
          break;
        case 31:
        case 66:
          block(-10, -7, 20, 18, z, steel);
          block(-5, -12, 10, 5, z, steel);
          block(-8, -1, 16, 11, ink, rust);
          flame(0, 6);
          if (code === 66) for (let x = -6; x < 7; x += 4) b(x, -1, 2, 11, steel);
          break;
        case 33:
        case 35:
          block(-9, -10, 19, 21, code === 33 ? '#2e8548' : rust, code === 33 ? lime : red);
          for (let y of [-10, 6]) block(-10, y, 21, 4, z, steel);
          for (let d of [-1, 1]) l(-4, d * 4, 4, d * -4, lit, 2);
          if (code === 35) spark(6, -13, gold);
          break;
        case 34:
          p(
            [
              [-9, -9],
              [8, -9],
              [10, -2],
              [3, 8],
              [-5, 12],
              [-2, 4],
              [-4, -3],
            ],
            ink,
          );
          p(
            [
              [-6, -7],
              [7, -7],
              [8, -2],
              [0, 8],
              [0, 2],
            ],
            lit,
          );
          b(-5, -7, 12, 4, lime);
          break;
        case 38:
          block(-9, -12, 18, 24, steel, lit);
          block(-9, -12, 18, 9, cyan, lit);
          b(-6, 0, 2, 6, ink);
          spark(4, -7, lit);
          break;
        case 39:
          base();
          b(-2, -10, 4, 18, steel);
          b(-1, -12, 1, 12, lit);
          for (let y of [-5, 0, 5]) block(-5, y, 11, 3, rust, gold);
          spark(0, -11, cyan);
          break;
        case 43:
        case 55:
          base();
          c.rotate(-0.92);
          tube(-9, -6, 23, 11);
          block(-9, -7, 6, 13, rust, code === 43 ? red : gold);
          if (code === 43) spark(15, -2, violet);
          break;
        case 46:
          block(-13, -10, 26, 20, z, steel);
          for (let x of [-6, 6]) hub(x, -3, 5);
          block(-9, 4, 19, 4, ink, gold);
          break;
        case 52:
          l(-10, 10, 11, -11, lit, 2);
          l(-10, -7, 6, -7, rust, 3);
          l(6, -7, 6, 10, gold, 3);
          l(-10, -7, -7, 7, lit);
          l(-7, 7, 7, 10, lit);
          break;
        case 53:
          o(0, 0, 12, 12, ink);
          o(0, 0, 10, 10, violet);
          o(-2, -2, 7, 7, '#a759c7');
          o(-5, -6, 3, 2, lit);
          break;
        case 63:
          block(-6, -10, 12, 6, z, steel);
          block(-12, -5, 24, 16, '#d04a30', gold);
          block(-12, 0, 24, 3, z, steel);
          block(-2, -2, 5, 6, rust, gold);
          break;
        case 67:
          o(0, 1, 11, 9, ink);
          o(0, 1, 10, 8, '#e8808c');
          block(-12, 1, 6, 5, '#c95b6f', '#ffbcb3');
          b(-6, -2, 2, 2, ink);
          b(0, -7, 5, 2, ink);
          o(2, -11, 3, 3, gold);
          for (let x of [-6, 4]) b(x, 7, 4, 4, '#ffbcb3');
          break;
        case 68: {
          // Brass boiler, steam whistle, lit cab and linked driving wheels.
          for (const [x, y, r] of [[10, -14, 1], [5, -14, 2], [-1, -13, 3], [-9, -14, 2]]) {
            o(x, y, r + 1, r, steel);
            o(x, y - 1, r, 1, lit);
          }
          block(-27, -9, 14, 14, '#ae3632', gold);
          block(-29, -11, 18, 3, z, steel);
          for (const x of [-25, -19]) block(x, -6, 4, 6, gold, lit, rust);
          block(-12, -9, 4, 6, rust, gold);
          block(-5, -8, 6, 4, gold, lit);
          block(10, -11, 6, 7, z, steel);
          block(8, -12, 10, 3, rust, gold);
          block(-13, -6, 34, 12, z, steel);
          b(-12, -4, 30, 2, '#4c6b84');
          for (const x of [-11, -2, 7, 16]) block(x, -6, 3, 12, rust, gold);
          block(20, -5, 4, 11, z, steel);
          block(23, -4, 4, 5, gold, lit);
          spark(27, -3, '#fff3a4');
          block(-29, 4, 55, 4, '#a6312d', red);
          for (const x of [-22, -11, 0, 11, 20]) hub(x, 8, x === 20 ? 3 : 5);
          b(-12, 8, 25, 2, rust);
          b(-12, 8, 25, 1, gold);
          for (const x of [-11, 0, 11]) b(x - 1, 7, 2, 2, lit);
          for (const x of [24, 28]) l(x, 6, x + 4, 11, red, 2);
          b(-32, 13, 68, 1, steel);
          break;
        }
        case 69: {
          // Twin rails converge on a four-colour reactor.
          block(-19, 9, 36, 4, z, steel);
          block(-13, 5, 23, 5, steel, lit);
          for (const side of [-1, 1]) {
            const y = side * 6 - 2;
            tube(-4, y - 2, 33, 5);
            b(5, y, 19, 2, side < 0 ? cyan : violet);
            for (let x = -28; x <= -17; x += 5) block(x, y - 3, 4, 8, z, gold);
          }
          block(-22, -8, 24, 13, z, lit);
          for (const [i, color] of [cyan, gold, red, violet].entries()) {
            b(-20 + i * 3, -6, 2, 9, color);
          }
          l(2, -2, 35, -2, cyan, 2);
          b(3, -2, 32, 1, lit);
          o(-4, -1, 11, 11, ink);
          o(-4, -1, 10, 10, steel);
          o(-4, -1, 9, 9, z);
          for (const y of [-12, 7]) b(-6, y, 5, 4, gold);
          for (const x of [-15, 4]) b(x, -3, 4, 5, gold);
          p([[-11, -1], [-4, -9], [4, -1], [-4, 7]], cyan);
          p([[-8, -1], [-4, -6], [1, -1], [-4, 4]], '#ffffff');
          spark(34, -2, lit);
          break;
        }
        case 70:
          p([[-5, 1], [-15, 5], [-9, 6], [-13, 12], [-1, 5]], ink);
          l(-11, 9, -4, 3, gold, 2);
          l(-13, 5, -4, 2, mint);
          p([[-3, 3], [-15, -12], [-6, -11], [0, -5], [0, 2]], ink);
          for (let i = 0; i < 3; i++) l(-12 + i * 3, -10, -3 + i, -2, i === 1 ? lit : mint, 2);
          o(4, -4, 5, 5, ink);
          o(4, -4, 4, 4, gold);
          b(5, -6, 2, 2, ink);
          l(8, -4, 15, -2, ink, 2);
          l(8, -4, 15, -2, lit);
          o(-1, 2, 6, 6, ink);
          o(-1, 2, 5, 5, rust);
          o(-1, 2, 4, 4, gold);
          o(-1, 2, 3, 3, z);
          l(-1, 2, -1, 0, lit);
          l(-1, 2, 1, 3, lit);
          b(3, -1, 3, 2, red);
          break;
        case 71:
          base();
          block(-17, -7, 32, 12, z, steel);
          for (const side of [-1, 1]) {
            block(side * 16 - 2, -6, 5, 11, rust, gold);
            b(side * 16, -3, 2, 5, red);
          }
          for (let row = -1; row <= 1; row++) {
            const extent = row === 0 ? 9 : 6;
            for (let x = -extent; x <= extent; x += 6) {
              const y = row * 6 - 2;
              o(x, y, 3, 4, ink);
              o(x, y, 2, 3, gold);
              o(x, y, 1, 2, ink);
              b(x, y - 1, 1, 2, red);
              b(x, y - 1, 1, 1, lit);
            }
          }
          break;
        case 72:
          base();
          tube(-2, -10, 21, 11);
          for (let x = 2; x < 14; x += 4) block(x, -9, 3, 9, rust, red);
          b(1, -5, 14, 2, gold);
          b(18, -8, 3, 7, red);
          b(19, -7, 2, 5, '#fff19a');
          o(-6, -1, 12, 12, ink);
          o(-6, -1, 11, 11, steel);
          o(-6, -1, 10, 10, z);
          o(-6, -1, 8, 8, rust);
          flame(-6, 3);
          b(-7, 1, 3, 4, '#fff4b4');
          for (const x of [-16, 3]) b(x, -2, 2, 3, gold);
          break;
        case 74:
          base();
          for (const side of [-1, 1]) {
            block(side * 16 - 3, -8, 7, 18, z, steel);
            block(side * 16 - 2, -5, 5, 11, '#34875a', '#bbfc58');
            l(side * 15, -7, side * 8, -12, ink, 4);
            l(side * 15, -7, side * 8, -12, mint, 1);
          }
          o(0, -2, 13, 13, ink);
          o(0, -2, 11, 11, steel);
          o(0, -2, 10, 10, '#184448');
          o(0, -2, 8, 8, '#67d240');
          o(-2, -4, 5, 5, '#d6ff69');
          b(-4, -7, 3, 2, lit);
          for (const x of [-6, 0, 6]) b(x - 1, 6, 3, 4, gold);
          break;
        case 77:
          block(-22,4,44,8,z,steel);
          for(const x of [-17,-6,5,16]){
            block(x-4,-9,9,15,z,steel);
            o(x,-7,5,5,ink);o(x,-7,3,3,cyan);
            b(x-1,-9,2,2,lit);
          }
          break;
        case 78:
          p([[-12,-14],[-4,-8],[4,-8],[12,-14],[10,4],[0,13],[-10,4]],ink);
          p([[-10,-10],[0,-5],[10,-10],[7,4],[0,10],[-7,4]],'#db4936');
          for(const d of [-1,1]){l(d*2,0,d*7,-3,gold,3);b(d*4-1,4,2,5,lit);}
          break;
        case 79:
        case 84:
          l(-9,10,10,-10,ink,8);
          l(-9,10,10,-10,steel,5);
          l(-7,6,10,-11,lit,2);
          l(-10,-1,2,10,gold,3);
          if(code===84)block(-13,-12,9,20,z,steel);
          break;
        case 80:
        case 85:
          o(0,0,12,12,ink);o(0,0,10,10,steel);o(0,0,8,8,z);
          l(0,-12,0,12,gold,2);l(-12,0,12,0,gold,2);
          spark(0,0,code===80?lit:cyan);
          if(code===85)l(0,0,7,-5,cyan,3);
          break;
        case 81:
        case 83:
          o(0,0,15,13,ink);o(0,0,13,11,steel);
          o(0,0,11,9,code===81?'#ce4323':'#22447b');
          for(const d of [-1,1])l(-8,d*6,8,-d*6,gold,2);
          spark(0,0,code===81?gold:cyan);
          break;
        case 86:
          l(-11,-10,8,0,ink,6);l(-11,10,8,0,ink,6);
          l(-11,-10,8,0,cyan,3);l(-11,10,8,0,cyan,3);
          l(-10,-10,-10,10,lit,1);l(-13,0,14,0,gold,3);spark(12,0,lit);
          break;
        case 87:
          p([[0,-14],[12,9],[-12,9]],ink);
          p([[0,-10],[9,7],[-9,7]],cyan);
          p([[0,-8],[0,6],[-7,6]],lit);
          break;
        case 88:
          block(-4,-12,8,8,z,steel);o(0,2,10,10,ink);o(0,2,8,8,'#429075');
          b(-6,2,12,5,'#85f667');b(-5,-3,3,3,lit);b(-5,-13,10,3,gold);
          break;
        case 89:
          block(-16,-6,17,12,z,steel);
          p([[1,-8],[18,0],[1,8]],gold);
          for(const x of [0,4,8])l(x,5,x+3,-5,ink,2);
          break;
        case 91:
          tube(-23,-5,34,12);
          for (const x of [-20,-13,-6,1]) block(x,-6,4,14,rust,gold);
          l(11,-2,17,-10,cyan,2);
          l(17,-10,24,-3,lit,2);
          for (const [x,y] of [[12,-2],[17,-10],[24,-3]]) o(x,y,3,3,gold);
          break;
        case 92:
          for (const x of [-25,-8,9]) {
            block(x,-13,15,27,z,steel);
            for (let j=-9;j<11;j+=6) {
              block(x+2,j,11,4,'#1d405f',cyan);
              b(x+4,j+1,2,2,mint);
            }
          }
          break;
        case 93:
          block(-17,4,34,8,rust,gold);
          for (const x of [-12,0,12]) {
            block(x-3,-1,7,8,z,steel);
            flame(x,-3);
          }
          break;
        case 94:
          block(-18,-6,36,18,z,steel);
          for (let x=-13;x<18;x+=7) {
            block(x-2,-10,5,16,rust,gold);
            p([[x-2,-10],[x,-15],[x+3,-10]],gold);
          }
          block(-18,4,36,5,steel,lit);
          break;
        case 95:
          for (const x of [-19,9]) block(x,-13,10,23,rust,gold);
          block(-23,-4,46,18,z,steel);
          block(-15,-6,30,17,'#78212c',red);
          for (const x of [-9,0,9]) flame(x,6);
          for (const x of [-12,-4,4,12]) b(x,1,2,10,ink);
          break;
        case 96:
          for (const x of [-23,-11,1,13]) {
            block(x,-9,10,20,'#346164',mint);
            o(x+5,0,4,5,lime);
            b(x+2,-4,2,3,lit);
          }
          for (const y of [-12,10]) block(-25,y,50,4,z,steel);
          break;
        case 97:
        case 104:
          if(code===97) {
            block(-27,6,54,7,z,steel);
            for (const x of [-19,19]) {
              block(x-5,-9,10,17,'#3468ad',cyan);
              for (let y=-6;y<7;y+=4) b(x-3,y,6,1,lit);
            }
          }
          p([[0,-15],[11,-2],[0,13],[-11,-2]],ink);
          p([[0,-13],[9,-2],[0,11],[-9,-2]],cyan);
          p([[0,-13],[0,8],[-7,-2]],lit);
          p([[0,-2],[9,-2],[0,11]],'#2893bb');
          spark(6,-8,lit);
          break;
        case 98:
          tube(-20,-5,44,11);
          for(const x of [-24,9]) for(const y of [-13,6]) {
            block(x,y,15,8,'#2968a4',cyan);
            for(let i=3;i<15;i+=4)b(x+i,y,1,8,steel);
          }
          hub(-3,0,9);
          spark(28,0,gold);
          break;
        case 99:
          block(-16,-7,32,19,rust,gold);
          block(-7,-12,14,5,z,steel);
          for(const x of [-12,10]) block(x,-7,4,19,gold,lit);
          for(const x of [-5,2,9,16]) o(x,7,4,5,gold);
          break;
        case 100:
        case 101:
          base();
          for (const x of code===100?[0]:[-13,13]) {
            block(x-2,-11,5,19,z,steel);
            for(let y=-8;y<6;y+=4) block(x-5,y,11,3,rust,gold);
            o(x,-12,4,4,cyan);
            spark(x,-12,lit);
          }
          if(code===101) {
            l(-9,-11,0,-3,cyan,3); l(0,-3,9,-11,lit,3);
          }
          break;
        case 102:
          for (const [x,y] of [[-13,-1],[0,-6],[13,-1]]) {
            o(x,y,11,8,steel); o(x,y-2,9,6,lit);
          }
          for(let x=-15;x<=15;x+=6) l(x,7,x-3,13,cyan,2);
          break;
        case 103:
          l(-11,-13,12,0,cyan,4); l(-11,13,12,0,cyan,4);
          l(-11,13,-11,-13,lit,1);
          tube(-21,-3,38,6);
          p([[14,-6],[25,0],[14,6]],cyan);
          hub(-7,0,5);
          break;
        case 90:
          p([[-12,-5],[-3,-11],[6,-9],[12,0],[3,3],[-6,12]],steel);
          p([[4,-3],[12,0],[5,5]],gold);b(0,-6,5,4,ink);b(2,-6,2,2,lit);
          break;
        case 76:
          b(-23, 8, 46, 6, ink);
          b(-20, 8, 40, 3, '#3987bf');
          for (const x of [-18, -5, 8]) {
            b(x, -11, 11, 20, ink);
            b(x+2, -9, 7, 15, '#2068c6');
            b(x+2, -8, 7, 5, cyan);
            b(x+3, -8, 5, 2, lit);
          }
          b(-4, -5, 30, 10, ink);
          b(-3, -3, 31, 6, cyan);
          b(-2, -2, 32, 2, lit);
          o(20, 0, 6, 9, ink);
          o(20, 0, 4, 7, cyan);
          o(21, 0, 2, 5, lit);
          spark(28, -6, lit);
          break;
        case 75:
          for (const [x, y] of [[-11, 6], [-7, 3], [-3, 6], [2, 5], [6, 1], [6, -5]]) {
            o(x, y, 5, 5, ink);
            o(x, y, 4, 4, '#5286e8');
            o(x, y - 1, 3, 3, cyan);
            b(x - 2, y - 3, 2, 2, lit);
          }
          l(3, -8, 0, -13, cyan, 2);
          l(8, -8, 11, -12, cyan, 2);
          b(6, -7, 5, 4, ink);
          b(8, -6, 2, 2, '#cbff74');
          spark(-7, -6, lit);
          break;
        case 73:
          block(-3, -12, 5, 23, z, steel);
          block(-10, 7, 20, 6, rust, gold);
          for (let x = -6; x <= 6; x += 4) b(x, 9, 2, 2, ink);
          block(-13, -9, 13, 5, '#c83032', red);
          b(-10, -9, 3, 4, lit);
          block(0, -1, 13, 5, '#20886f', mint);
          b(7, -1, 3, 4, lit);
          for (const y of [-7, 1]) {
            hub(-1, y, 4);
            o(-1, y, 2, 2, y < 0 ? red : mint);
            b(-2, y - 1, 2, 1, lit);
          }
          break;
      }
      return;
    }

    if ([0, 1, 2, 3, 5, 9, 11].includes(k)) {
      base();
      if (k === 1) {
        tube(-7, -5, 18, 3);
        l(-7, 2, 6, -12, ink, 3);
        l(-6, 3, 6, -10, gold, 1);
        l(-5, 3, -10, -5, lit);
        l(-9, -5, 7, -10, lit);
        block(-8, -4, 11, 7, rust, gold);
        hub(-3, 3, 3);
      } else if (k === 5) {
        for (let j = 0; j < 3; j++) {
          let X = -10 + j * 7;
          block(X, -10, 5, 14, steel, lit);
          p(
            [
              [X, -10],
              [X + 2, -14],
              [X + 5, -10],
            ],
            e,
          );
          b(X + 1, -7, 3, 3, '#ba4333');
          b(X + 1, 2, 3, 3, gold);
        }
        block(-10, 0, 21, 6, z, steel);
        b(-8, 2, 17, 2, e);
      } else if (k === 11) {
        block(-10, -8, 19, 14, rust, gold);
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 2; j++) {
            o(-7 + i * 6, -5 + j * 6, 2, 2, ink);
            b(-8 + i * 6, -6 + j * 6, 2, 2, e);
          }
      } else {
        let n = k === 0 ? 2 : k === 3 ? 3 : 1;
        let len = k === 9 ? 23 : 19;
        for (let j = 0; j < n; j++) tube(-2, -6 + j * 4, len, k === 2 ? 8 : k === 9 ? 6 : 3);
        block(-14, -6, 14, 11, z, steel);
        block(-12, -8, 9, 4, steel, lit);
        block(-11, -4, 7, 7, k === 0 ? '#22736b' : rust, e);
        for (let j = 0; j < 3; j++) b(-10 + j * 2, -2, 1, 4, ink);
        block(0, -7, 4, n === 3 ? 14 : 10, z, steel);
        hub(-4, 4, 4);
        b(-12, -8, 5, 1, e);
        if (k === 9) {
          b(6, -4, 13, 2, e);
          block(-16, -10, 6, 15, steel, lit);
          b(-15, -9, 2, 10, e);
        }
        if (k === 3) {
          block(10, -7, 3, 14, rust, gold);
          for (let j = 0; j < 4; j++) {
            b(-14 + j * 3, 5, 2, 4, gold);
            b(-14 + j * 3, 8, 2, 1, rust);
          }
        }
      }
    } else if (k === 4) {
      p(
        [
          [-11, 11],
          [-6, -12],
          [-4, -14],
          [4, -14],
          [10, 11],
        ],
        ink,
      );
      p(
        [
          [-9, 10],
          [-5, -11],
          [4, -11],
          [8, 10],
        ],
        rust,
      );
      p(
        [
          [-6, 8],
          [-3, -10],
          [2, -10],
          [6, 8],
        ],
        a,
      );
      l(-5, -10, -9, 10, gold);
      l(2, -10, 7, 10, gold);
      l(0, 6, 6, -12, lit, 2);
      block(2, -6, 5, 4, '#268fa0', e);
      block(-10, 8, 20, 4, rust, gold);
      b(-3, 9, 6, 1, e);
    } else if (k === 12) {
      for (let j of [-1, 1]) {
        l(j * 4, 4, j * 8, 11, ink, 3);
        o(j * 7, -10, 5, 4, ink);
        o(j * 7, -10, 4, 3, gold);
      }
      o(0, 0, 11, 11, ink);
      o(0, 0, 10, 10, rust);
      o(0, 0, 8, 8, '#fff0c2');
      l(0, 0, 0, -6, z, 2);
      l(0, 0, 5, 2, z, 2);
      o(0, 0, 1, 1, rust);
    } else if (k === 14) {
      block(-4, -14, 8, 3, steel, lit);
      block(-8, -10, 16, 22, '#25826b', lit);
      block(-8, -10, 16, 5, rust, gold);
      p(
        [
          [0, -4],
          [-5, 4],
          [0, 3],
          [-2, 10],
          [5, 0],
          [1, 1],
          [3, -4],
        ],
        '#ffff9f',
      );
    } else if (k === 15) {
      block(-8, -1, 16, 14, '#c64632', gold);
      block(-8, -5, 13, 5, steel, lit);
      hub(5, -4, 3);
      p(
        [
          [-6, -5],
          [-8, -10],
          [-3, -15],
          [-1, -10],
          [-2, -5],
        ],
        '#ff7424',
      );
      b(-5, -9, 2, 4, '#fff88c');
      b(-5, 2, 3, 7, gold);
    } else if (k === 6) {
      base();
      block(-6, -9, 12, 15, z, steel);
      for (let j = -7; j <= 4; j += 4) {
        block(-8, j, 16, 3, d, v);
        b(-6, j + 1, 12, 1, e);
      }
      o(0, -11, 5, 5, ink);
      o(0, -11, 4, 4, e);
      b(-2, -13, 3, 2, '#ffffff');
      l(-7, -14, -10, -8, e);
      l(-10, -8, -7, -9, e);
      l(7, -14, 11, -10, e);
    } else if (k === 7 || k === 8) {
      base();
      tube(-4, -7, 18, 6);
      block(-11, -8, 14, 14, k === 7 ? '#ad602f' : '#2f8888', e);
      block(-12, -10, 16, 4, z, steel);
      block(-12, 2, 16, 4, z, steel);
      o(-4, -2, 4, 4, ink);
      p(
        [
          [-7, -1],
          [-4, -5],
          [-1, -1],
          [-3, 1],
          [-6, 1],
        ],
        e,
      );
      hub(6, 2, 3);
    } else if (k === 10) {
      base();
      o(0, -3, 11, 11, ink);
      o(0, -3, 10, 10, steel);
      o(0, -3, 8, 8, lit);
      o(0, -3, 7, 7, steel);
      hub(0, -3, 4);
      for (let j = 0; j < 3; j++) l(6, -9, 11 + j, -13 + 4 * j, gold);
    } else {
      base();
      o(0, -2, 12, 12, ink);
      o(0, -2, 11, 11, f);
      o(0, -2, 9, 9, a);
      for (let j = 0; j < 8; j++) {
        let u = (j * Math.PI) / 4;
        l(0, -2, 8 * Math.cos(u), 8 * Math.sin(u) - 2, steel, 2);
      }
      hub(0, -2, 4);
      b(-1, -3, 3, 3, e);
    }
  }
  let tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  let keep = c.getImageData(0, 0, w, h);
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(x, y + 1);
  local();
  c.restore();
  let fg = c.getImageData(0, 0, w, h);
  tmp.getContext('2d')!.putImageData(fg, 0, 0);
  c.putImageData(keep, 0, 0);
  c.imageSmoothingEnabled = false;
  let ratio = Math.min((w - 3) / ([0, 2, 3, 9].includes(k) ? 40 : 31), (h - 12) / 30, 1.58);
  c.translate(x, y);
  if ([0, 2, 3, 9].includes(k)) c.rotate(-0.18);
  c.scale(ratio, ratio);
  c.drawImage(tmp, -x, -y);
}

const glyph: Record<string, string> = {
  fire: '<path fill="#fa7139" d="M12 1h3v4h3v5h3v10h-3v2H6v-2H3v-8h3V8h2v3h2V6h2z"/><path fill="#ffda72" d="M12 10h2v4h2v6h-2v2h-4v-2H8v-4h2v-3h2z"/>',
  shot: '<path fill="#ffca6e" d="M3 15 15 3h6v6L9 21z"/><path fill="#fff3ca" d="M8 13 16 5h3l-9 10z"/><path fill="#dc8751" d="m1 18 5 5 2-2-5-5z"/>',
  logo: '<path fill="#ffab48" d="M0 5h7l3 4V2h4v7l3-4h7l-6 8h-4v7l-2 3-2-3v-7H6z"/><path fill="#ffdf8e" d="M3 14h5v5H6zm13 0h5l-3 5h-2z"/>',
  coin: '<path fill="#d57d24" d="M7 1h10v2h4v4h2v10h-2v4h-4v2H7v-2H3v-4H1V7h2V3h4z"/><path fill="#ffd455" d="M7 2h10v2h3v3h2v8h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/><path fill="#b96323" d="M8 5h8v2h2v8h-2v2H8v-2H6V7h2z"/><path fill="#ffe376" d="M10 7h4v8h-4z"/><path fill="#fff6b0" d="M6 3h7v2H6z"/>',
  wall: '<path fill="currentColor" d="M1 3h5v4h4V3h4v4h4V3h5v7h-2v9h2v3H1v-3h2v-9H1z"/><path fill="#244151" d="M3 10h18v2H3zM9 22v-6h2v-2h2v2h2v6zM5 14h2v3H5zm12 0h2v3h-2z"/>',
  bag: 'M2 7h20v14H2z M8 7V3h8v4 M2 12h8v3h4v-3h8',
  undo: 'M4 10h11a6 6 0 1 1 0 12h-5 M4 10l6-6 M4 10l6 6',
  next: 'M4 12h15m-7-7 7 7-7 7',
  sell: 'M3 4h9l10 10-8 8L3 11z M8 8h1v1H8z',
  refresh: 'M21 11a9 9 0 0 0-16-5L3 9m0-6v6h6m-6 4a9 9 0 0 0 16 5l2-3m0 6v-6h-6',
  gun: 'M4 20h16v-4H4z M8 16V9h8v7 M6 9V4h12v5z M10 4V1m4 3V1',
  bolt: 'M13 2 4 14h7l-1 8 10-13h-8z',
  help: 'M12 1a11 11 0 1 1 0 22 11 11 0 1 1 0-22 M8 9a4 4 0 1 1 7 3l-3 2v1m0 2v2',
  sword: 'M2 2l5 1 12 13-3 3L3 7z M14 20l6-6m-2 4 4 4 M2 22l7-7m6-6 6-6-1 5-4 4 M3 14l7 7',
  time: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20 M12 5v7l4 2',
  crown: 'M2 5l5 6 5-8 5 8 5-6-3 13H5z M5 21h14',
  bug: 'M9 3l1 3h4l1-3 M6 12a6 6 0 1 1 12 0v3a6 6 0 1 1-12 0zM6 11h12 M2 13h3m14 0h3M6 7 3 5m15 2 3-2M6 18 3 21m15-3 3 3M12 11v9',
  aim: 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 1v6m0 10v6M1 12h6m10 0h6M11 11h2v2h-2z',
  heart:
    '<path fill="#ff7967" d="M2 6h3V4h5v2h4V4h5v2h3v7l-10 9L2 13z"/><path fill="#ffcec2" d="M5 8h4v2H7v2H5z"/>',
  boltUp: 'M2 18l10-10 10 10M2 12l10-10 10 10',
  lock: 'M6 10V7a6 6 0 1 1 12 0v3M4 10h16v11H4zM12 14v3',
  shop: 'M4 10v11h16V10M3 4h18l2 6a4 4 0 0 1-7 0 5 5 0 0 1-8 0 4 4 0 0 1-7 0zM10 21v-6h4v6',
  check: 'M3 13l6 6L21 5',
  close: 'M4 4l16 16M20 4 4 20',
  plus: 'M4 12h16M12 4v16',
  haste: 'M2 6l7 6-7 6m10-12 7 6-7 6',
  exit: 'M12 3H3v18h9m3-14 6 5-6 5m-7-5h12',
  drop: 'M12 2q-7 9-7 13a7 7 0 1 0 14 0q0-4-7-13M8 15q0 3 4 3',
  snow: 'M12 1v22M2 7l20 10M2 17 22 7M9 3l3 3 3-3M9 21l3-3 3 3',
  poison: 'M6 17a9 9 0 1 1 12 0v4H6zM7 10h2v2H7zm8 0h2v2h-2zm-5 8v3m4-3v3',
  burst: 'M2 4l7 3 4-6 1 7 8-2-5 6 6 5-8-1 1 6-6-5-7 5 3-8-5-3 5-1z',
  gear: 'M8 4l1-2h6l1 2 4 3 2 1v8l-3 1-3 3-1 2H9l-1-3-4-2-2-1V8l3-1zM12 8a4 4 0 1 1 0 8 4 4 0 1 1 0-8',
  star: 'M12 2l3 6 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z',
  rune: 'M12 1l10 10-10 12L2 11zM12 6l4 5-4 6-4-6z',
  repeat: 'M2 10l5-5 5 5M7 5v13h13m-5-5 5 5-5 5M14 5h6v5',
  left: 'M20 12H4m8-8-8 8 8 8',
  expand: 'M3 10V3h7M14 3h7v7M21 14v7h-7M10 21H3v-7',
};

const artCache = new Map<string, string>();
export function sprite(code: string, rank = 0, span = 1): string {
  const key = code + '-' + rank + '-' + span;
  const cached = artCache.get(key);
  if (cached) return cached;
  const cv = document.createElement('canvas');
  if (code === 'scene') scenery(cv);
  else if (code.startsWith('chest')) {
    cv.dataset.open = String(rank);
    drawChest(cv);
  } else art(cv, (code[0] === 'J' ? -1 : 1) * Number(code.slice(1)), rank, span);
  const src = cv.toDataURL();
  artCache.set(key, src);
  return src;
}
export function icon(name: string) {
  const d = glyph[name] ?? glyph.star;
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    (d[0] === '<'
      ? d
      : '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="' +
        d +
        '"/>') +
    '</svg>'
  );
}
