// Transparent pixel sprites. Build tiny walk cycles once and reuse them in combat and the scout panel.
type G = CanvasRenderingContext2D;
const ink = '#121328', dark = '#302e4c', pale = '#fff8d8';
export const seatColors = ['#6bddec', '#ff8a77', '#83e09f', '#fec867'];
export const enchantColors: Record<string, string> = {
  E01:'#ff763d', E02:'#a7fa47', E03:'#ffc452',
  E06:'#5ac2ff', E07:'#bd81fa', E09:'#59ffd9', E12:'#d393ff', E13:'#ffe967', E14:'#ff8979', E15:'#92d5ff',
};

export function sheet(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function pixel(g: G) {
  const box = (x: number, y: number, w: number, h: number, color = ink) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const block = (x: number, y: number, w: number, h: number, color: string) => {
    box(x - 1, y - 1, w + 2, h + 2);
    box(x, y, w, h, color);
  };
  const oval = (x: number, y: number, a: number, b: number, color = ink) => {
    for (let i = -b; i <= b; i++) {
      const r = Math.round(a * Math.sqrt(1 - i * i / ((b + 0.25) ** 2)));
      box(x-r, y+i, 2*r+1, 1, color);
    }
  };
  const gem = (x: number, y: number, a: number, b: number, shade: string, base: string, light: string) => {
    oval(x, y, a+1, b+1);
    oval(x, y, a, b, shade);
    oval(x, y-1, a-1, b-1, base);
    box(x-a+2, y-b+2, Math.max(2, a-2), 1, light);
    box(x-a+3, y-b+1, 2, 1, light);
  };
  return {box, block, oval, gem};
}

const monsters = new Map<number, HTMLCanvasElement>();
export function monster(kind: number, frame: number, alternate=false) {
  const variant = alternate && kind>=5;
  const key = (variant ? kind+4 : kind) * 4 + frame;
  const cached = monsters.get(key);
  if (cached) return cached;
  const boss = kind >= 5;
  const c = sheet(boss ? 60 : 30, boss ? 52 : 28);
  const g = c.getContext('2d')!;
  const {box, block, oval, gem} = pixel(g);
  g.translate(c.width / 2, c.height / 2);
  const bob = frame % 2, step = [0, 1, 0, -1][frame];
  const eye = (x: number, y: number, color = '#ffe095') => {
    box(x-1, y-1, 4, 4);
    box(x, y, 2, 2, color);
    box(x, y, 1, 1, '#fff');
  };
  const wing = (x: number, y: number) => {
    oval(x, y, 4, 2);
    oval(x, y, 3, 1, '#91ccc4');
    box(x-2, y-1, 4, 1, '#d7fff3');
  };
  // Paired legs alternate across the body. Wing and ground motion have separate beats.
  if (kind !== 2 && !boss) {
    for (let i = -1; i <= 1; i++) {
      const x = i*5, z = i ? step : -step;
      box(x, 4, 2, 4);
      box(x+z-1, 7, 3, 2);
      box(x+z, 6, 1, 2, '#736194');
    }
  }
  g.translate(0, -bob);
  switch (variant ? kind+4 : kind) {
    case 9: // Split-hoof charger
      for (const side of [-1,1]) {
        for (const index of [-1,1]) {
          const x=side*10+index*(3+2*step*side);
          block(x-3,5,5,10,'#30425b');
          block(x-4,14,8,4,'#672d5d');
          box(x,15,1,4,pale);
        }
      }
      gem(4,-1,17,12,'#313754','#4f5678','#94b8b8');
      for (const x of [-5,4,13]) {
        block(x,-12,6,15,'#774e91');
        box(x+1,-11,2,12,'#be9cfa');
      }
      gem(-14,0,10,9,'#383356','#7668a6','#d6c4ff');
      for (const x of [-21,-10]) {
        block(x,-14,4,9,'#c3cce3');
        block(x-3,-19,4,6,'#faffdf');
      }
      block(-24,3,13,5,dark);
      eye(-20,-2,'#73ffed');
      break;
    case 10: // Hatching shell
      for (const i of [-1,1]) {
        block(i*12+step*i-3,6,6,10,'#375755');
        block(i*12+step*i-5,14,9,3,'#629764');
      }
      gem(-17,4,9,7,'#285449','#52ad7b','#aeebb0');
      eye(-23,2);
      gem(4,-1,19,12,'#4f3a49','#93576f','#edaba1');
      for(const [x,y] of [[-8,-6],[1,-12],[12,-9],[17,0],[-1,-2]]) {
        gem(x,y,5,7,'#856a51','#f1bf7b',pale);
        box(x-2,y,3,2,'#ac7459');
      }
      block(-13,5,36,4,'#6f4f48');
      box(-12,5,34,1,'#c9a370');
      break;
    case 11: // Drummer queen
      for (const side of [-1,1]) {
        gem(8,side*(12+step*3),12,5,'#8a536a','#e69392','#ffeab2');
        gem(-1,side*13,6,5,'#b83447','#fa885e',pale);
      }
      gem(2,0,15,9,'#8f2d4b','#d64937','#ffaf52');
      gem(-13,0,8,8,'#5f2341','#973d53','#ffc277');
      block(-19,-10,13,3,'#eb953b');
      for (const x of [-19,-14,-9]) block(x,-15,2,6,'#ffcf4b');
      eye(-18,-2); eye(-13,-2);
      block(-6,-5,17,13,'#b63930');
      for (const x of [-4,0,4,8]) box(x,-4,1,12,'#ffda80');
      gem(2,-5,9,3,'#da612b','#ffb255',pale);
      for (const side of [-1,1]) {
        const x=2+side*11;
        block(x,-11+step*side*3,1,9,'#ffe09a');
        oval(x,-12+step*side*3,2,2,pale);
      }
      break;
    case 12: // Siege carrier
      for (const x of [-17,0,17]) {
        block(x-3,6,6,6,'#224867');
        gem(x,12+bob,3,3,'#4d9bff','#5ff5ff',pale);
      }
      gem(1,-3,19,12,'#232957','#38477c','#70a3e3');
      block(-15,-8,22,6,'#171b38');
      for (let x=-13;x<6;x+=4) box(x,-7,2,3,'#84fcfd');
      block(1,-19,12,5,'#395485');
      gem(7,-20,3,2,'#2a83ce','#50c7e5',pale);
      gem(0,2,26,6,'#222341','#64649b','#a5a1da');
      for (let x=-21;x<=21;x+=7) box(x,2,4,2,'#f9a546');
      block(-26,7,20,4,'#28254d');
      block(-28,6,5,6,'#7789b6');
      box(-28,7,2,4,'#fe6674');
      break;
    case 0: // iridescent scarab
      box(-9, -6+step, 2, 6);
      box(-11, -7+step, 3, 2);
      box(3, -6-step, 4, 3);
      gem(1, 0, 7, 5, '#65377b', '#ab63d1', '#ffb3f9');
      box(1,-4,1,6,'#854095');
      box(3,-3,2,1,'#f9afff');
      oval(-5, 1, 4, 4);
      box(-8,-1,6,3,dark);
      box(-10,4,4,1);
      eye(-7, 0);
      break;
    case 1: // armored sentry
      gem(2,0,8,6,'#284788','#3a87ce','#71d9ff');
      for (let i = -2; i <= 5; i += 4) {
        box(i, -6, 1, 11, '#233969');
        box(i+1, -5, 1, 3, '#84dbfd');
      }
      block(-6,-4,7,6,'#25345d');
      eye(-4,-2,'#ffbc3c');
      block(-11,-8,4,15,'#457eb0');
      block(-10,-9,5,4,'#6bc9fb');
      box(-11,-7,2,14,'#a4ecff');
      box(-9,2,2,5,'#29527d');
      block(-12,-2,6,3,'#e6a24b');
      box(-12,-2,6,1,pale);
      break;
    case 2: // medic bee
      wing(-3,-6+step*2);
      wing(4,-7+step*2);
      box(7,0,6,2);
      gem(2,0,8,5,'#15796e','#38d198','#cbffe5');
      box(7,-4,2,8,'#195866');
      oval(-6,1,4,4);
      eye(-8,0,'#75ffd2');
      box(1,-3,2,8,pale);
      box(-2,0,8,2,pale);
      wing(5,5-step*2);
      break;
    case 3: // drummer
      gem(1,0,8,6,'#963124','#f17e31','#ffd872');
      oval(-6,0,4,4);
      eye(-8,-1);
      block(-2,-5,10,9,'#bb5039');
      for (let i=0; i<3; i++) box(i*3,-4,1,8,'#ff9754');
      box(-3,-5,12,2,'#ffbe37');
      box(-3,3,12,2,'#ffbe37');
      oval(2,-5,6,2);
      oval(2,-5,5,1,'#ffe6ab');
      for (let i of [-1,1]) {
        const h = -8+i*step*2;
        box(2+i*7,h,1,-h,'#ffcd6e');
        box(2+i*6,h,2,1,'#ffcd6e');
        oval(2+i*5,h-1,2,2);
        oval(2+i*5,h-1,1,1,pale);
      }
      break;
    case 4: // charging ram
      gem(2,0,8,6,'#862c4b','#e04552','#ff9a68');
      box(3,-5,2,10,'#bc334e');
      box(6,-3,1,7,'#ff8255');
      block(-7,-3,6,7,dark);
      eye(-6,-2,'#ff4848');
      block(-12,-1,6,4,'#c3a490');
      block(-13,-6,3,12,'#b25e44');
      box(-13,-6,1,12,pale);
      box(-12,-5,2,5,'#ffae6d');
      break;
    case 5: // siege bull
      box(14,-8,10,2);
      box(22,-11+step,2,5);
      oval(23,-13+step,2,3,'#fb663b');
      for (let i of [-1,1]) {
        for (let j of [-1,1]) {
          const x = 4+i*10+j*(3+3*step*i);
          block(x-3,6-bob,5,11,j===1?'#8e423a':'#4a2b41');
          block(x-4,15-bob,7,3,dark);
          box(x-4,15-bob,6,1,'#c87746');
        }
      }
      gem(3,-1,15,12,'#632938','#ab4333','#ff9652');
      for (let i=0; i<3; i++) {
        const x = -8 + i*7;
        block(x,-13,6,9,'#492c46');
        box(x,-13,6,2,'#ff8340');
        box(x,-11,1,7,'#cc4a2c');
        box(x+2,-15,2,4,'#ffce66');
      }
      gem(-12,0,10,10,'#5b2a31','#a33c24','#fe7952');
      block(-22,4,12,6,'#814441');
      box(-22,6,2,2);
      box(-17,6,2,2);
      for (let x of [-23,-9]) {
        block(x,-9,5,7,'#d79461');
        block(x-3,-13,5,7,'#e6aa7b');
        box(x-4,-15,2,6,pale);
        box(x-4,-12,5,2,pale);
      }
      block(-20,-3,10,4,'#4b2335');
      box(-20,-2,7,2,'#ff5b22');
      box(-19,-2,3,2,pale);
      box(-15,-4,7,2,'#ffae2b');
      box(-20,9,1,4,'#ffb12c');
      box(-16,9,1,4,'#ffb12c');
      box(-20,12,5,2,pale);
      break;
    case 6: // mountain tortoise
      for (let i of [-1,1]) {
        const x = i*12+step*i;
        block(x-2,6,7,9,'#307873');
        block(x-5,12-bob,10,4,'#205867');
        for (let j=0; j<3; j++) box(x-5+3*j,15-bob,2,2,'#f6c988');
      }
      gem(-16,4,9,7,'#205465','#3fab94','#bcffad');
      eye(-22,3);
      box(-25,8,10,1);
      gem(4,-2,18,13,'#253858','#316284','#84cec8');
      for (let i=-1; i<=1; i++) {
        const x=4+i*10, y=-6+Math.abs(i)*5;
        gem(x,y,5,7,'#2f5975','#408891','#a6e7be');
        block(x-4,y-8,9,4,'#379865');
        box(x-4,y-8,9,2,'#9edd76');
        for (let j=0; j<3; j++) box(x+2*j-3,y-10-j%2,2,3,'#75be63');
      }
      block(-14,5,36,4,'#b68950');
      box(-14,5,36,2,'#ffe1a0');
      for (let i=0; i<6; i++) box(i*6-10,6,1,3,'#704f42');
      break;
    case 7: // queen
      for (let i of [-1,1]) {
        const h = i*(12+step*4);
        gem(7,h,11,5,'#5180a5','#97dce0','#f6fff0');
        gem(1,h+i*3,6,4,'#5685ac','#75bace','#bdfff9');
      }
      block(16,-1,10,2,'#ec9a5b');
      gem(5,0,14,9,'#a25436','#f6ae2c','#ffeba1');
      for (let x=2; x<15; x+=6) {
        box(x,-8,3,17,dark);
        box(x,-6,1,6,'#60566c');
      }
      gem(-10,0,8,8,'#542c57','#a9487a','#ff94a3');
      block(-17,-2,12,5,dark);
      eye(-16,-1,'#83ffe5');
      eye(-10,-1,'#83ffe5');
      block(-17,-10,14,4,'#ed7a36');
      for (let x of [-17,-11,-5]) {
        const y=x===-11?-16:-14;
        block(x,y,2,-8-y,'#ffd34f');
        box(x,y,2,2,pale);
      }
      box(-17,-9,14,2,'#ffcd2e');
      gem(-10,-8,2,2,'#41a493','#59fddd',pale);
      for (let i of [-1,1]) {
        box(-10,6,2,6);
        box(-10,10,5*i,2);
        oval(-10+i*5,11,2,2);
      }
      break;
    case 8: // walking furnace
      for (let i of [-1,1]) {
        const x=i*7+step*i*3;
        block(x-3,7,8,13,'#8e4352');
        block(x-6,15-bob,11,6,dark);
        box(x-5,15-bob,8,2,'#ff8844');
        box(x,9,2,5,'#ff5d29');
      }
      gem(0,-1,14,14,'#382844','#873548','#ff8240');
      gem(0,0,7,8,'#a8311c','#f85821','#ffc334');
      gem(0,1,4,5,'#ff8d24','#ffd044',pale);
      for (let i of [-1,1]) {
        const x=15*i, y=i*step*3;
        block(x-5,y-10,10,17,'#e34322');
        gem(x,y-8,7,7,'#422944','#743c55','#d77855');
        block(x-5,y+3,10,10,dark);
        box(x-5,y+4,10,2,'#fc6e29');
        for (let j=-1; j<=1; j++) box(x+3*j-1,y+8,2,5,'#803746');
        box(x,y-18,2,9,'#ff6123');
        box(x,y-16,1,6,'#ffe045');
      }
      block(-9,-19,13,12,dark);
      box(-9,-19,11,2,'#ac5150');
      box(-10,-14,10,3,'#fa5423');
      box(-9,-13,6,1,pale);
      box(-8,-8,9,2,'#ff8136');
      break;
  }
  monsters.set(key, c);
  return c;
}

const portraits = new Map<number, string>();
export function enemyPortrait(kind: number, alternate=false) {
  const key=alternate && kind>=5 ? kind+4 : kind;
  if (!portraits.has(key)) portraits.set(key, monster(kind, 0, alternate).toDataURL());
  return portraits.get(key)!;
}

interface Equipment { code: string; rank: number; slot: number; enchant?: string }
export interface GunSkin {
  body: HTMLCanvasElement;
  barrel: HTMLCanvasElement;
  reach: number;
  color: string;
  rank: string;
}
const grades = ['#cf8761', '#bad7f8', '#ffce4d', '#86fff4'];
const skins = new Map<string, GunSkin>();

// Highest ranked weapon defines the primary silhouette. Other groups add
// independently visible shoulder pods, external tanks or powered coils.
function weaponGroup(id: number) {
  if ([3,5,35,55].includes(id)) return 'howitzer';
  if ([2,7,52,103].includes(id)) return 'bow';
  if ([4,8,43].includes(id)) return 'rockets';
  if ([6,10,14,36,40,77,97,98,100,101].includes(id)) return 'rail';
  if ([11,12,13,15,28,30,31,32,33,38,74,76,88,95,96,102].includes(id)) return 'chemical';
  if ([1,9,53,54,65].includes(id)) return 'gatling';
  return 'support';
}

export function gunSkin(deck: Equipment[], seat: number): GunSkin {
  const parts = deck.map(p => ({ id: +p.code.slice(1), rank: p.rank, slot: p.slot }));
  const groups = parts.sort((a,b) => b.rank-a.rank || a.slot-b.slot).map(p=>weaponGroup(p.id));
  const core = groups.find(group=>group !== 'support') || 'gatling';
  const rank = grades[parts.find(p=>weaponGroup(p.id)===core)?.rank ?? 0];
  const color = seatColors[seat];
  const pods = groups.includes('rockets') || groups.includes('howitzer') && core !== 'howitzer';
  const coil = groups.includes('rail') || parts.some(p=>[18,19,20,22].includes(p.id));
  const tank = parts.find(p=>weaponGroup(p.id)==='chemical')?.id;
  const enchant = deck.find(item=>item.enchant)?.enchant;
  const glass = !tank ? enchantColors[enchant??''] : [13,38,76,102].includes(tank) ? '#56daff'
    : [32,33,74,88,96].includes(tank) ? '#bbfa54' : [11,15].includes(tank) ? '#ce92ff' : '#ff8045';
  const twin = groups.filter(g=>g===core).length > 1 || parts.some(p=>p.id===25);
  const key = [seat,core,rank,pods,coil,glass,twin].join('-');
  const cached = skins.get(key);
  if (cached) return cached;

  const body = sheet(40,36), barrel = sheet(44,34);
  const g = body.getContext('2d')!;
  g.translate(20,18);
  const steel = '#7588a3', gleam = '#c7ddee', shade = '#384664';
  {
    const {box,block,gem} = pixel(g);
    block(-14,-10,23,21,dark);
    for (const y of [-11,8]) {
      block(-12,y,20,5,shade);
      box(-11,y,17,1,steel);
      for (let i=-11; i<7; i+=4) box(i,y+1,2,4,ink);
    }
    block(-11,-9,20,17,steel);
    box(-11,-7,20,14,shade);
    box(-11,5,20,3,dark);
    for (let x = -8; x<=5; x+=5) box(x,-9,2,1,gleam);
    if (pods) {
      block(-8,-14,15,6,'#99404b');
      for (let x=-7; x<5; x+=4) block(x,-13,2,4,'#ffb045');
      box(-8,-14,15,1,pale);
    }
    if (coil) {
      block(-13,-5,5,10,dark);
      for(let y=-4; y<=3; y+=3) box(-13,y,4,2,'#7dfafa');
    }
    if (glass) {
      block(-11,6,7,8,shade);
      box(-10,7,5,6,glass);
      box(-10,7,2,4,pale);
      box(-11,12,7,1,dark);
    }
    gem(-1,0,9,8,shade,steel,gleam);
    box(-7,4,14,1,rank);
  }
  const b = barrel.getContext('2d')!;
  b.translate(12,17);
  const {box,block,gem} = pixel(b);
  const length = core === 'rail' ? 28 : core === 'rockets' ? 19 : 24;
  const tube = (y: number, w: number, h: number) => {
    block(3,y,w-4,h,shade);
    box(3,y,w-4,1,gleam);
    block(w-6,y-1,6,h+2,steel);
    box(w-1,y-1,1,h+2,ink);
    box(w-5,y-1,4,1,pale);
  };
  switch (core) {
    case 'bow':
      block(3,-2,16,4,'#9b5949');
      for (let i of [-1,1]) {
        for (let j=0; j<5; j++) {
          block(14-j*2,i*(j*2+3)-1,3,3,rank);
          box(6+j,-i*(j*2+2),1,2,'#e2ded1');
        }
      }
      box(7,-1,16,2,pale);
      box(19,-2,3,4,color);
      break;
    case 'rail':
      tube(-6,length,3);
      tube(3,length,3);
      box(4,-1,length-2,2,'#bcfffd');
      for (let i=9; i<19; i+=3) {
        box(i,-6,1,12,'#529acf');
        box(i,-4,1,8,'#69f9ff');
      }
      break;
    case 'rockets':
      block(3,-9,14,18,'#913849');
      for (const y of [-7,-1,5]) {
        block(6,y-1,12,4,'#ce5952');
        box(6,y-1,11,1,'#ffb350');
        box(16,y,4,2,pale);
      }
      break;
    case 'howitzer':
      tube(-5,length,10);
      block(4,-6,10,12,steel);
      box(5,-6,7,2,gleam);
      for (let x=7; x<=11; x+=3) box(x,-3,2,8,shade);
      box(19,-6,2,12,rank);
      break;
    case 'chemical':
      tube(-3,length,6);
      block(4,-5,12,10,shade);
      box(5,-4,10,7,glass);
      box(6,-3,8,2,pale);
      for (let x=7; x<=14; x+=4) box(x,-5,1,10,dark);
      box(19,-4,1,8,glass);
      break;
    case 'gatling':
      for (const y of [-5,0,5]) tube(y-1,length-(y?2:0),2);
      block(8,-7,6,14,shade);
      box(9,-6,2,12,steel);
      box(11,-7,2,14,rank);
      break;
  }
  if (twin) {
    tube(-10,length-4,2);
    tube(8,length-4,2);
  }
  gem(0,0,7,7,dark,steel,gleam);
  block(-5,-4,10,8,color);
  box(-5,-4,9,1,pale);
  box(-5,3,10,1,shade);
  block(-3,-2,5,4,shade);
  box(-3,-2,3,3,color);
  box(-3,-2,2,1,pale);
  const skin = {body, barrel, reach:length, color, rank};
  if (skins.size > 96) skins.clear();
  skins.set(key,skin);
  return skin;
}

const emblems = new WeakMap<GunSkin,string>();
export function turretPortrait(deck: Equipment[], seat: number) {
  const skin = gunSkin(deck,seat);
  const previous = emblems.get(skin);
  if (previous) return previous;
  const c = sheet(50,36);
  const g = c.getContext('2d')!;
  g.drawImage(skin.body,-3,0);
  g.drawImage(skin.barrel,5,1);
  const url = c.toDataURL();
  emblems.set(skin,url);
  return url;
}
