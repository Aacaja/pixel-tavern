import { sheet } from './battleSprites';

// Geometry is fixed in play space so the same input maps to the same ray on
// wide desktop, portrait-rotated phones and the native WebView.
export const W = 1160, H = 420, X = 64, Y = 28, DX = 44, DY = (H - Y * 2) / 12;

// One cached low resolution layer. Leave the center quieter than the edges.
export function landscape(day: number, damage: number) {
  const c = sheet(W/2, H/2);
  const g = c.getContext('2d')!;
  const w = c.width, h = c.height;
  let seed = 201 + day;
  const rand = (max: number) => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return Math.floor(max * seed / 4294967296);
  };
  const box = (x:number,y:number,w:number,h:number,color:string) => {
    g.fillStyle = color;
    g.fillRect(x,y,w,h);
  };
  const night = day >= 10;
  const grad = g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#17263c');
  grad.addColorStop(0.5,night?'#3f374d':'#25484a');
  grad.addColorStop(1,'#152137');
  g.fillStyle = grad;
  g.fillRect(0,0,w,h);
  // Patches of clover, stone and tracks in moonlight.
  for (let n=0; n<165; n++) {
    const x = rand(w), y=rand(h);
    const span = 14+rand(30);
    const color = n%2 ? '#89b99a09' : '#0c13301a';
    box(x,y,span,2,color);
    box(x-5,y+2,span+13,4,color);
    box(x+6,y+6,span-9,2,color);
  }
  for (let i=0; i<840; i++) {
    const x = rand(w), y=rand(h);
    box(x,y,2+rand(4),1,i%2 ? '#08173545':'#bafeeb16');
    if (!(i%4)) {
      box(x,y-1,1,1,'#90cb9f43');
      box(x+2,y-2,1,2,'#91ca9c3a');
    }
  }
  for (let i=0; i<220; i++) {
    const x=rand(w), y=i%2 ? rand(14)-7 : h-rand(14);
    const r=rand(6)+3;
    box(x-r,y-r,r*2,r*2,'#11243a');
    box(x-r+1,y-r,r*2-2,r,'#1d3944');
    box(x-r+3,y-r-2,r,r,'#284347');
    box(x+1,y-r-2,2,1,'#447264');
    if (i%5===1) box(x,y-r,1,1,'#d19f75');
  }
  // Flush brass distance studs in the turf.
  for(let i=1; i<=6; i++){
    const x=(X+i*4*DX)/2;
    for(const y of [8,h-10]) {
      box(x-3,y-1,7,4,'#192737');
      box(x-2,y,5,1,'#70877b');
      box(x,y-1,1,3,'#c1b781');
    }
  }
  // Left bastion with a service catwalk, blue slate, brass edging and wall lamps.
  box(0,0,47,h,'#0d132853');
  box(0,0,42,h,'#0c1930');
  for(let i=0; i<15; i++){
    const y=i*15;
    box(1,y,32,14,'#424962');
    box(1,y,31,2,'#606883');
    box(1,y+2,3,11,'#535a70');
    box(31,y,7,14,'#768396');
    box(32,y+1,5,11,'#4d566d');
    box(33,y+3,2,1,'#9ca1a5');
    box(38,y+1,3,12,'#25314a');
    if(i%3===1) {
      box(30,y-2,9,4,'#241e32');
      box(30,y-2,9,1,'#b97744');
      box(36,y-1,2,2,'#93623d');
    }
    if(damage > 0 && i%3<damage) {
      for(let j=0; j<4; j++) box(29-j*2,y+4+j*2+rand(2),4,2,'#222439');
      box(28,y+4,3,1,'#ff6a33');
    }
  }
  box(7,0,3,h,'#212339');
  box(8,0,1,h,'#975943');
  for(let i=0; i<5; i++){
    const y = Math.round((Y + i*DY*3)/2);
    box(3,y-5,11,10,'#17182a');
    box(4,y-5,9,8,'#a56435');
    box(5,y-4,7,7,'#522b39');
    box(6,y-3,5,5,'#ffad44');
    box(7,y-3,3,4,'#fff5bb');
    const light = g.createRadialGradient(8,y,0,8,y,22);
    light.addColorStop(0,'#ff9e4070');
    light.addColorStop(1,'#ff9e4000');
    g.fillStyle=light;
    g.fillRect(0,y-22,32,44);
  }
  return c;
}
