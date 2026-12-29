import { type GunSkin, enchantColors, gunSkin, monster, seatColors, sheet } from './battleSprites';
import { W, H, X, Y, DX, DY, landscape } from './landscape';
export { enemyPortrait, turretPortrait, seatColors } from './battleSprites';

export interface FpRendererCallbacks {
  onAimChange(active: boolean, x: number, y: number): void;
  onSelectSeat?(seat: number): void;
  onFocus?(enemy: number | null): void;
}

interface View {
  stage: string;
  day: number;
  me: number | null;
  wall: number;
  seats: {seat_idx: number; deck: Parameters<typeof gunSkin>[0]}[];
}
interface Point { x: number; y: number }
interface Enemy extends Point {
  id: number; kind: number; hp: number; max_hp: number; guard: number | null;
  heal_target?: number; armor?: number; flags: number; burn: number; poison: number; timer: number;
}
export interface Turret extends Point {
  hits?: number; hastes?: number; controls?: number; charged?: number;
  cards?: {damage:number; uses:number; crits:number; support:number}[];
  panels?: import('./cards').Panel[];
  toxins?: number[]; beam?: [number,number];
  seat: number; manual: boolean; focus: number | null; haste: boolean[]; progress: number[];
  damage: number; dps: number; shots: number; kills: number; reactions: number;
}
interface Event extends Point {
  seat: number; kind: number; weapon: number; target: number | null;
  value: number; crit: boolean; heavy?:boolean;
}
export interface Frame {
  links?: {source:number;partner:number;effect:string;count:number}[];
  breaches?: {time:number; kind:number; hp:number; blocked:number; lost:number; core?:boolean}[];
  shield?: number;
  time: number; wall: number; oil_zones?: [number,number,number][]; poison_zones?: [number,number,number][]; enemies: Enemy[]; turrets: Turret[]; fx: Event[]; done: boolean;
}
interface Actor extends Point {
  current: Enemy; from: Enemy; hit: number;
}
interface Effect extends Event {
  source: Point; start: number; duration: number; spread: number; color: string; seed: number;
  remains?: HTMLCanvasElement;
}

const TAU = 2*Math.PI;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v,hi));
const lerp = (a:number,b:number,r:number) => a + (b-a)*r;
const towerY = (index: number, n: number) => Y + DY*12*(index+0.5)/n;
const weaponColors: Record<number,string> = {
  2:'#d9ff94',3:'#ff8d46',4:'#fb6857',6:'#6bf5ff',7:'#ffd84c',8:'#ff6652',
  10:'#ff69a2',11:'#d5a0ff',12:'#ff9333',13:'#62cdff',14:'#6bf5ff',15:'#b283ff',
  28:'#ff6431',30:'#ffaa41',31:'#ff7053',32:'#90fc65',33:'#b3ec3e',35:'#ffa045',
  36:'#8cf7ff',37:'#86dbff',38:'#6fcaff',39:'#bcabff',40:'#ffd4a6',43:'#ff74c4',52:'#6cffdf',
  53:'#ff90ff',55:'#ffae38',74:'#afff69',
  97:'#7ce8ff',98:'#ffac63',100:'#ffec78',101:'#ffe961',102:'#58d9ff',103:'#75f4ff',
  69:'#7cf7ff',70:'#66ffb1',71:'#ffae31',72:'#ff5625',
};
const glows = new Map<string,HTMLCanvasElement>();
function flare(color:string) {
  if (!glows.has(color)) {
    const c = sheet(48,48), g = c.getContext('2d')!;
    const fill = g.createRadialGradient(24,24,0,24,24,24);
    fill.addColorStop(0,color+'ab');
    fill.addColorStop(.45,color+'52');
    fill.addColorStop(1,color+'00');
    g.fillStyle=fill;
    g.fillRect(0,0,48,48);
    glows.set(color,c);
  }
  return glows.get(color)!;
}

export class FirepowerCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private cb: FpRendererCallbacks;
  private bg?: HTMLCanvasElement;
  private sceneryKey = '';
  private view: View | null = null;
  private frame: Frame | null = null;
  private received = 0;
  private actors = new Map<number,Actor>();
  private skins: GunSkin[] = [];
  private colors: Map<number,string>[] = [];
  private recoil: number[] = [];
  private flashes: string[] = [];
  private angles: number[] = [];
  private effects: Effect[] = [];
  private lastImpact: Point[] = [];
  private shaken = 0;
  private reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private raf = 0;
  private next = 0;
  private last = 0;
  private cursor = {x:16,y:6};
  private pointer: {id:number; x:number; y:number} | null = null;
  private dragging = false;
  private locked = false;
  private lastAim = 0;
  private aimChanged = false;
  private hovered: number | null = null;

  constructor(canvas: HTMLCanvasElement, cb: FpRendererCallbacks) {
    this.canvas=canvas;
    this.g=canvas.getContext('2d',{alpha:false})!;
    this.cb=cb;
    this.resize();
    canvas.style.touchAction='none';
    canvas.addEventListener('pointerdown',this.press);
    canvas.addEventListener('pointermove',this.move);
    canvas.addEventListener('pointerup',this.release);
    canvas.addEventListener('pointercancel',this.cancel);
    canvas.addEventListener('pointerleave',this.leave);
    window.addEventListener('blur',this.cancel);
  }

  public resize() {
    this.canvas.width=W;
    this.canvas.height=H;
    this.g.imageSmoothingEnabled=false;
  }

  private reset() {
    this.frame=null;
    this.recoil=[];
    this.angles=[];
    this.effects=[];
    this.actors.clear();
    this.lastImpact=[];
    this.hovered=null;
    this.shaken=0;
    this.pointer=null;
    this.locked=this.dragging=this.aimChanged=false;
    this.canvas.style.cursor='';
    cancelAnimationFrame(this.raf);
    this.raf=0;
  }

  public setView(view: View) {
    const changed = this.view?.stage !== view.stage || this.view?.day !== view.day || this.view?.me !== view.me;
    if (changed) this.reset();
    this.view=view;
    if (view.stage==='Battle' || view.stage==='Practice') {
      this.skins=view.seats.map(seat=>gunSkin(seat.deck,seat.seat_idx));
      this.colors=view.seats.map(seat=>{
        const colors=new Map<number,string>();
        for (const card of seat.deck) {
          if (card.enchant) colors.set(+card.code.slice(1),enchantColors[card.enchant]);
        }
        return colors;
      });
      if (!this.raf) this.raf=requestAnimationFrame(this.animate);
      if (changed) {
        this.cursor={x:16,y:6};
        this.locked=false;
        this.canvas.style.cursor=this.locked?'none':'crosshair';
      }
    }
  }

  public onBattleFrame(frame: Frame) {
    if (this.view?.stage!=='Battle' && this.view?.stage!=='Practice') return;
    if (this.frame && frame.time < this.frame.time) this.reset();
    if (this.frame && frame.time === this.frame.time) return;
    this.frame=frame;
    const now=performance.now();
    this.received=now;
    const live = new Map<number,Actor>();
    for (const e of frame.enemies) {
      const old=this.actors.get(e.id);
      const prev=old?.current??e;
      live.set(e.id,{
        current:e, from:prev, x:X+DX*prev.x, y:Y+DY*prev.y,
        hit:prev.hp>e.hp?now:(old?.hit??-1000),
      });
    }
    const previous=this.actors;
    this.actors=live;
    // Use actual server tick counts to time the visuals. There is no client hit test
    // for combat and no extra damage for any of the particles, trails or ricochets.
    if (!document.hidden) {
      let volley=0;
      for (const ev of frame.fx) {
        const id=ev.seat, kind=ev.kind;
        const color=kind===4?'#75ffa5':kind===5?'#ffca65':kind===7?'#ff6451':
          kind===8?'#ff8f32':kind===9?'#a3ed4e':ev.crit?'#ffbd3c':
            this.colors[id]?.get(ev.weapon) || weaponColors[ev.weapon] || seatColors[id] || '#ffd275';
        const x=X+DX*ev.x, y=Y+DY*ev.y;
        const origin = kind===3 ? this.lastImpact[id] : undefined;
        const source=origin??{x:X,y:towerY(id,Math.max(1,this.skins.length))};
        if (kind===0) {
          this.recoil[id]=now;
          this.flashes[id]=color;
        } else if (kind===1 || kind===3) {
          this.lastImpact[id]={x,y};
          if (kind===1 && frame.turrets[id]?.manual) this.stopAtHit(id,ev.weapon,x,y,now);
        } else if (kind===7 || kind===2) {
          this.shaken=Math.max(this.shaken,now+(kind===7?175:80));
        }
        const duration = kind===0 ? Math.max(120,50*ev.value) :
          kind===1 ? (ev.crit?450:170) : kind===2?380:kind===3?160:kind===5?600:kind===6?330:450;
        const spread = kind===0 ? [0,-1,1,-2,2,-3,3][volley++%7] : 0;
        const seed = Math.random()*TAU;
        const defeated=kind===6 && ev.target!=null ? previous.get(ev.target) : undefined;
        const remains=defeated?monster(defeated.current.kind,2,!!(defeated.current.flags&256)):undefined;
        this.effects.push({...ev,x,y,source,start:now,duration,color,spread,seed,remains});
      }
      if (this.effects.length>480) this.effects.splice(0,this.effects.length-480);
    }
    if (!this.raf) this.raf=requestAnimationFrame(this.animate);
  }

  // A manual shot has no target until the server's swept collision test succeeds.
  // Retire its tracer at the confirmed hit instead of flying through the victim.
  private stopAtHit(seat:number,weapon:number,x:number,y:number,now:number) {
    let next:Effect|undefined;
    let nearest=Infinity;
    for (const shot of this.effects) {
      if (shot.kind!==0 || shot.target!=null || shot.seat!==seat || shot.weapon!==weapon ||
          shot.value===1 || shot.start>=now || shot.duration===0) continue;
      const dx=shot.x-shot.source.x, dy=shot.y-shot.source.y;
      const ratio=(x-shot.source.x)/Math.max(1,dx);
      const distance=Math.abs(shot.source.y+dy*ratio-y);
      const offset=Math.abs(shot.start+shot.duration*ratio-now);
      if (distance<42 && offset<110 && offset+distance<nearest) {
        nearest=offset+distance;
        next=shot;
      }
    }
    if (next) next.duration=0;
  }

  private manual() {return this.locked||this.dragging}

  public setManual(active: boolean) {
    this.locked=active;
    this.dragging=false;
    this.canvas.style.cursor=active?'none':'crosshair';
    this.sendAim(performance.now());
  }

  private sendAim(now: number) {
    if (this.view?.me!=null && !this.frame?.done) {
      this.cb.onAimChange(this.manual(),this.cursor.x,this.cursor.y);
    }
    this.aimChanged=false;
    this.lastAim=now;
  }

  private point(e:PointerEvent) {
    const r=this.canvas.getBoundingClientRect();
    const a=(e.clientX-r.left)/r.width, b=(e.clientY-r.top)/r.height;
    return r.height > r.width ? {x:b*W,y:(1-a)*H} : {x:a*W,y:b*H};
  }

  private closest(p: Point) {
    let best:number|null=null;
    let distance=Infinity;
    for (const [id,a] of this.actors) {
      const d=Math.hypot(a.x-p.x,a.y-p.y);
      if (d<distance && d<(a.current.kind>=5?68:24)) {
        best=id; distance=d;
      }
    }
    return best;
  }

  private press=(e: PointerEvent)=>{
    if (!e.isPrimary || e.button!==0 || this.pointer) return;
    const p=this.point(e);
    if (p.x<X+8 && this.view) {
      const seats=this.view.seats;
      const hit=seats.findIndex((_,i)=>Math.abs(p.y-towerY(i,seats.length))<42);
      if (hit>=0) this.cb.onSelectSeat?.(seats[hit].seat_idx);
      return;
    }
    if (this.view?.me==null || this.frame?.done) return;
    this.pointer={...p,id:e.pointerId};
    this.canvas.setPointerCapture(e.pointerId);
    this.move(e);
  };

  private move=(e: PointerEvent)=>{
    if (!e.isPrimary || this.view?.me==null || this.frame?.done) return;
    const p=this.point(e);
    this.cursor={x:clamp((p.x-X)/DX,.05,24),y:clamp((p.y-Y)/DY,0,12)};
    if (this.pointer && !this.manual() && Math.hypot(p.x-this.pointer.x,p.y-this.pointer.y)>7) {
      this.dragging=true;
      this.sendAim(performance.now());
    }
    this.hovered=this.manual()?null:this.closest(p);
    this.canvas.style.cursor=this.manual()?'none':this.hovered!=null?'pointer':'crosshair';
    this.aimChanged=this.manual();
  };

  private release=(e: PointerEvent)=>{
    if (this.pointer?.id!==e.pointerId) return;
    this.move(e);
    if (!this.manual()) {
      const id=this.closest(this.point(e));
      const focus=this.frame?.turrets.find(t=>t.seat===this.view?.me)?.focus;
      this.cb.onFocus?.(id===focus?null:id);
    }
    this.cancel();
  };

  private leave=()=>{this.hovered=null};
  private cancel=()=>{
    this.pointer=null;
    if (this.dragging) this.setManual(false);
  };

  public dispose() {
    const c=this.canvas;
    this.reset();
    this.view=null;
    c.removeEventListener('pointerdown',this.press);
    c.removeEventListener('pointermove',this.move);
    c.removeEventListener('pointerup',this.release);
    c.removeEventListener('pointercancel',this.cancel);
    c.removeEventListener('pointerleave',this.leave);
    window.removeEventListener('blur',this.cancel);
  }

  private animate=(now:number)=>{
    this.raf=0;
    if (document.hidden) return; // The next server snapshot resumes the loop.
    if (now>=this.next-.6) {
      const period=1000/60;
      this.next=this.next<=now-period?now+period:this.next+period;
      if (this.aimChanged && now-this.lastAim>=50) this.sendAim(now);
      this.draw(now,clamp(now-this.last,0,50));
      this.last=now;
    }
    if (!this.frame?.done || now-this.received<650) this.raf=requestAnimationFrame(this.animate);
  };

  private draw(now:number,dt:number) {
    const g=this.g, f=this.frame;
    const day=this.view?.day??1;
    const wall=f?.wall??this.view?.wall??100;
    const tier=wall<25?2:wall<60?1:0;
    const key=day+'-'+tier;
    if (key!==this.sceneryKey || !this.bg) {
      this.bg=landscape(day,tier);
      this.sceneryKey=key;
    }
    g.save();
    if (this.shaken>now && !this.reduced) {
      const amp=(this.shaken-now)*.024;
      g.translate(Math.round(amp*Math.sin(now/8)),Math.round(amp*Math.cos(now/11)));
    }
    g.drawImage(this.bg,0,0,W,H);
    // Fireflies and slow wind streaks along the edge of the plain.
    for (let i=0;i<25;i++) {
      const x=W-((now*.016+i*119)%(W-X));
      const y=(i*173%H)+Math.sin(now*.002+i)*9;
      g.fillStyle=i%4?'#beffdf36':'#ffda825b';
      g.fillRect(Math.floor(x),Math.floor(y),i%4?7:3,2);
    }
    const phase=clamp((now-this.received)/50,0,1);
    for (const [x,y,radius] of f?.oil_zones ?? []) {
      const cx=X+x*DX, cy=Y+y*DY;
      oval(g,cx,cy,radius*DX,radius*DY,'#231c38b8');
      g.strokeStyle='#ffb456';
      g.lineWidth=2;
      g.stroke();
      for(let j=0;j<5;j++){
        const phase=this.reduced ? 0.5 : (now/800+j*.23)%1;
        oval(g,cx+Math.cos(j*7)*radius*DX*.6,cy+(phase-.5)*radius*DY,7,3,'#ffb14f9c');
      }
    }
    for (const [x,y,radius] of f?.poison_zones ?? []) {
      const cx=X+x*DX, cy=Y+y*DY;
      g.beginPath();
      g.ellipse(cx,cy,radius*DX,radius*DY,0,0,Math.PI*2);
      g.fillStyle='#75e13c42';
      g.fill();
      g.strokeStyle='#b7ff6fa6';
      g.lineWidth=2;
      g.stroke();
      for (let i=0;i<9;i++) {
        const rise=this.reduced ? 0.5 : (now/1100+i*.3)%1;
        oval(g,cx+Math.sin(i*7)*radius*DX*.72,cy+(.5-rise)*radius*DY,3,3,'#c2ff7299');
      }
    }
    const byDepth=[...this.actors.values()];
    for (const a of byDepth) {
      a.x=Math.round(X+DX*lerp(a.from.x,a.current.x,phase));
      a.y=Math.round(Y+DY*lerp(a.from.y,a.current.y,phase));
    }
    byDepth.sort((a,b)=>a.y-b.y);
    for (const a of byDepth) {
      const healer = a.current.heal_target && this.actors.get(a.current.heal_target);
      if (healer) {
        line(g,a.x,a.y,healer.x,healer.y,'#1a5542',5);
        line(g,a.x,a.y,healer.x,healer.y,'#75ffad',2);
      }
      if (a.current.kind===3 && a.current.timer<1) {
        oval(g,a.x,a.y,3.75*DX,3.75*DY,'#ffbe4d25');
      }
      if (a.current.kind===4 && (a.current.flags&32) && a.current.timer>0) {
        line(g,X,a.y,a.x,a.y,'#ff3e4580',9);
        line(g,X,a.y,a.x,a.y,'#ffae6b',2);
      }
      const guard=a.current.guard!=null && this.actors.get(a.current.guard);
      if (guard) {
        line(g,a.x,a.y,guard.x,guard.y,'#183462',5);
        line(g,a.x,a.y,guard.x,guard.y,'#79d8ff',2);
      }
    }
    for (const t of f?.turrets ?? []) {
      if (!t.beam) continue;
      const y = towerY(t.seat, this.skins.length);
      const endX = X + DX * t.beam[0], endY = Y + DY * t.beam[1];
      line(g, X, y, endX, endY, '#0086d483', 38);
      line(g, X, y, endX, endY, '#3cdfffdb', 21);
      line(g, X, y, endX, endY, '#dffeff', 8 + Math.sin(now / 75) * 2);
    }
    const own=f?.turrets.find(t=>t.seat===this.view?.me);
    const focus=this.manual()?null:own?.focus;
    for (const a of byDepth) {
      this.drawEnemy(a,now);
    }
    this.skins.forEach((skin,i)=>this.drawTower(skin,i,f?.turrets[i],now,dt));
    let keep=0;
    const labels=new Set<number>();
    for (const e of this.effects) {
      if (!e.duration) continue;
      const t=(now-e.start)/e.duration;
      if (t>=1) continue;
      this.effects[keep++]=e;
      if (e.kind===0) this.projectile(e,Math.max(0,t));
      else {
        const id=e.target??-1;
        const label=e.kind===7 || e.kind===4 || (e.crit && labels.size<8 && !labels.has(id));
        if (label) labels.add(id);
        this.impact(e,Math.max(0,t),label);
      }
    }
    this.effects.length=keep;
    for (const t of f?.turrets ?? []) {
      const target = t.focus && this.actors.get(t.focus);
      if (target) {
        const x = target.x-15+t.seat*10;
        const y = target.y+(target.current.kind>=5?60:24);
        oval(g,x,y,5,5,'#171525');
        oval(g,x,y,3,3,seatColors[t.seat]);
      }
    }
    if (this.manual()) {
      reticle(g,X+DX*this.cursor.x,Y+DY*this.cursor.y,17,'#82ffdf');
    } else {
      for (const a of byDepth) {
        const id=a.current.id;
        if (id===focus || id===this.hovered) {
          reticle(g,a.x,a.y,a.current.kind>=5?62:24,id===focus?'#ffcb57':'#eeffee');
        }
      }
    }
    g.restore();
  }

  private drawEnemy(a: Actor, now: number) {
    const g=this.g, m=a.current, k=m.kind, flags=m.flags;
    const x=a.x, y=a.y, boss=k>=5, elite=!!(flags&64);
    const shield=!!m.guard, frozen=!!(flags&8), fast=!!(flags&48);
    const phase=now/(fast?53:boss?138:94)+m.id;
    const bob=(k===2||k===7)?Math.round(Math.sin(phase*.45)*(boss?5:2)):0;
    const size=boss?3:elite?2:k===0?1.55:1.8;
    const r=boss?56:elite?20:k===0?14:18;
    const foot=y+r*.78;
    const sprite=monster(k,frozen?0:Math.floor(phase)%4,!!(flags&256));
    const hurt=clamp(1-(now-a.hit)/115,0,1)*(this.reduced ? .3 : 1);
    const w=Math.round(sprite.width*size*(1-hurt*.12));
    const h=Math.round(sprite.height*size*(1+hurt*.1));
    const dx=Math.round(x-w/2+hurt*5), dy=Math.round(y-h/2+bob);

    oval(g,x,foot,r*1.12,r*.35,'#0914269e');
    if (m.burn>0 || m.poison>0 || k===8) {
      glow(g,x,y,3.3*r,m.burn>0||k===8?'#ff6229':'#88ee3a');
    }
    if (flags&1) oval(g,x,foot,r,.32*r,'#1d1039');
    if (flags&2) oval(g,x,foot,r,.28*r,'#46c5ff86');
    if (flags&4) {
      g.lineWidth=3;
      g.strokeStyle='#15335a';
      g.strokeRect(x-r-2,y-r-2,r*2+4,r*2+4);
      g.lineWidth=2;
      g.strokeStyle='#76eaff';
      g.strokeRect(x-r-2,y-r-2,r*2+4,r*2+4);
      line(g,x-5,foot+3,x,foot+7,'#76eaff',3);
      line(g,x,foot+7,x+5,foot+3,'#76eaff',3);
    }
    if (fast && !frozen) {
      if ((flags&32) && !(flags&16)) {
        g.fillStyle='#ff704c99';
        g.fillRect(X+18,y-9,3,18);
        g.fillRect(X+23,y-6,2,12);
      }
      g.fillStyle=(flags&32)?'#ff8656c3':'#fcd55493';
      for (let i=0;i<3;i++) {
        g.fillRect(x+r*.6,y-7+i*6,13+((phase+i)*13)%23,2);
      }
    }
    if (shield) ring(g,x,y,r+3,'#78cfffad',2);
    if (flags&1024) {
      glow(g,x,y,55,'#ff641a');
      oval(g,x,y,14,15,'#811e30');
      oval(g,x,y,10,11,'#ff932f');
      oval(g,x,y,5,8,'#fff381');
    } else {
      g.drawImage(sprite,dx,dy,w,h);
    }
    if (flags&512) ring(g,x,y,r+4,'#bcecff',3);
    if (flags&128) {
      ring(g,x,y,r+2,'#ffe967',2);
      const sx=x-r-4;
      line(g,sx+3,y-10,sx-4,y,'#fff178',4);
      line(g,sx-4,y,sx+4,y,'#fff178',4);
      line(g,sx+4,y,sx-3,y+10,'#fff178',4);
    }
    if (hurt>0 && !(flags&1024)) {
      g.globalAlpha=hurt*.8;
      g.drawImage(silhouette(sprite),dx,dy,w,h);
      g.globalAlpha=1;
    }
    if (frozen) {
      g.fillStyle='#76ddff85';
      g.fillRect(x-r,y-r,2*r,2*r);
      g.strokeStyle='#bdffff';
      g.lineWidth=2;
      g.strokeRect(x-r,y-r,2*r,2*r);
      line(g,x-r+1,y+1,x,y-r+1,'#efffff',2);
    }
    if (m.burn>0 || (k===8 && !(flags&256))) {
      for (let i=0;i<(boss?8:3);i++) {
        const h=(phase*3+i*5)%15, bx=x+Math.round(r*Math.sin(i*5+1));
        g.fillStyle=i%2?'#ffb52c':'#ff681e';
        g.fillRect(bx,y-r*.6-h,4,4+h*.3);
        g.fillStyle='#fff995';
        g.fillRect(bx+1,y-r*.6-h+3,2,3);
      }
    }
    if (m.poison>0) {
      ring(g,x+r*.7,y-(phase*2)%r,3,'#b1fa52',2);
      ring(g,x+r*.9+2,y-r+4,2,'#aafe50',2);
    }
    const top=Math.max(6,Math.round(y-r-(boss?17:5)));
    const bar=boss?145:elite?41:31;
    const left=clamp(Math.round(x-bar/2),4,W-bar-4);
    if (boss || elite || m.hp<m.max_hp || m.id===this.hovered) {
      const height=boss?8:3;
      g.fillStyle='#0c1123';
      g.fillRect(left-2,top-2,bar+4,height+4);
      g.fillStyle='#702e42';
      g.fillRect(left,top,bar,height);
      const hpWidth=Math.max(1,Math.round(bar*m.hp/Math.max(1,m.max_hp)));
      g.fillStyle=shield?'#68c5f6':boss?'#ff944a':elite?'#ffdb64':'#ff6676';
      g.fillRect(left,top,hpWidth,height);
      if (boss) {
        g.fillStyle='#ffdc77';
        g.fillRect(left,top,hpWidth,2);
        for(let i=1;i<5;i++) {
          g.fillStyle='#1a15387a';
          g.fillRect(left+Math.round(i*bar/5),top,2,height);
        }
      }
    }
    if (m.timer > 0) {
      const period = k===4 ? 1.5 : k===6 ? 8 : k===8 && m.x===0 ? 2 : k>=7 ? 6 : k===3 ? 4 : 3;
      const ratio=clamp(1-m.timer/period,0,1);
      const y0=top+(boss?12:6);
      g.fillStyle='#0e1427';
      g.fillRect(left,y0,bar,3);
      g.fillStyle=k===3?'#ffce49':k===4||k===8||flags&1024?'#ff7374':'#82ffb2';
      g.fillRect(left,y0,Math.round(bar*ratio),3);
    }
    if (m.armor && (boss || elite || m.id === this.hovered || m.hp < m.max_hp)) {
      g.save();
      g.fillStyle = '#162942';
      g.fillRect(left + bar + 1, top - 4, 32, 15);
      g.fillStyle = '#bdeaff';
      g.font = 'bold 13px sans-serif';
      g.textAlign = 'center';
      g.fillText(m.armor+"%", left + bar + 16, top + 8);
      g.restore();
    }
    if (elite) {
      const cx=x-8;
      g.fillStyle='#382136';
      g.fillRect(cx-2,top-17,20,13);
      g.fillStyle='#ffba31';
      g.fillRect(cx,top-12,16,6);
      for (let i=0;i<3;i++) g.fillRect(cx+6*i,top-15,4,5);
      g.fillStyle='#fff5be';
      g.fillRect(cx+6,top-10,4,3);
    }
  }

  private drawTower(skin:GunSkin, index:number, t:Turret|undefined, now:number, dt:number) {
    const g=this.g, mine=index===this.view?.me, held=mine&&this.manual();
    const x=X, y=towerY(index,this.skins.length);
    const aim=held?this.cursor:t;
    const target=aim?Math.atan2(Y+DY*aim.y-y,Math.max(1,DX*aim.x)):0;
    const angle=held || this.reduced ? target : lerp(this.angles[index]??target,target,1-Math.exp(-dt*.029));
    this.angles[index]=angle;
    const fire=clamp(1-(now-(this.recoil[index]??-1000))/150,0,1);
    const progress=fire*fire;
    const haste=t?.haste.some(Boolean);
    const muzzle=skin.reach*2-progress*9;
    if (held) {
      g.setLineDash([6,6]);
      line(g,x,y,X+DX*this.cursor.x,Y+DY*this.cursor.y,'#85ffe29a',2);
      g.setLineDash([]);
    }
    g.save();
    g.translate(x,y);
    oval(g,0,8,38,28,'#081126b3');
    if (haste) {
      glow(g,0,0,112,'#73fff3');
      ring(g,0,0,32+((now/40)%10),'#a8fff6ab',2);
    }
    g.drawImage(skin.body,-40,-36,80,72);
    g.fillStyle='#101222';
    g.fillRect(-52,-13,13,26);
    g.fillStyle=skin.color;
    g.fillRect(-50,-11,8,22);
    if (mine) {
      g.fillStyle='#fff3c2';
      g.fillRect(-49,-7,3,14);
      g.fillRect(-46,-4,3,8);
      g.fillRect(-43,-2,3,4);
    }
    g.rotate(angle);
    g.drawImage(skin.barrel,-24-progress*9,-34,88,68);
    if (fire>0) {
      glow(g,muzzle+6,0,65*fire,this.flashes[index]);
      g.globalAlpha=fire;
      g.fillStyle=this.flashes[index];
      g.fillRect(muzzle-2,-7,12*fire,14);
      g.fillRect(muzzle+4,-4,22*fire,8);
      g.fillStyle='#fffece';
      g.fillRect(muzzle-2,-3,14*fire,6);
      g.fillRect(muzzle,-5,7*fire,10);
    }
    g.restore();
  }

  private projectile(e:Effect,t:number) {
    const g=this.g, w=e.weapon, c=e.color;
    const a=e.target!=null?this.actors.get(e.target):null;
    const x=a?.x??e.x, y=a?.y??e.y;
    const {x:x0,y:y0}=e.source;
    const angle=Math.atan2(y-y0,x-x0);
    const barrel=Math.min(Math.hypot(x-x0,y-y0),44);
    const sx=x0+Math.cos(angle)*barrel, sy=y0+Math.sin(angle)*barrel;
    if (e.heavy) {
      const hx=lerp(sx,x,t), hy=lerp(sy,y,t);
      glow(g,hx,hy,50,'#ffb033');
      oval(g,hx,hy,8,8,'#e25e32');
      oval(g,hx,hy,5,5,'#fff39f');
      return;
    }
    if (e.value===1) {
      if (w===39 && e.target!=null) {
        g.globalAlpha=1-t;
        arc(g,x,0,x,y,c,e.seed+t*20);
        glow(g,x,y,40,c);
        g.globalAlpha=1;
        return;
      }
      if (w===37 && e.target!=null) {
        g.globalAlpha=1-t;
        const top=y-48*(1-t);
        line(g,x,top-32,x,top,c,7);
        line(g,x-13,top,x+13,top,c,13);
        line(g,x-11,top-3,x+11,top-3,'#e9fbff',3);
        g.globalAlpha=1;
        return;
      }
      const pole=w===6?2:1;
      const endX=w===6?sx+(x-sx)*3:x, endY=w===6?sy+(y-sy)*3:y;
      g.globalAlpha=1-t;
      line(g,sx,sy,endX,endY,c+'66',12*pole);
      if (w===14) arc(g,sx,sy,x,y,c,e.seed+t*20);
      else {
        line(g,sx,sy,endX,endY,c,5*pole);
        line(g,sx,sy,endX,endY,'#fffadb',2*pole);
      }
      g.globalAlpha=1;
      return;
    }
    const rocket=w===4||w===8||w===43||w===71;
    const shell=w===3||w===11||w===33||w===35||w===55||w===72;
    const arrows=w===2||w===32||w===52||w===65||w===70;
    const bend=rocket?Math.sin(e.seed)*65:0;
    const rise=clamp(shell?-Math.min(sy,y)*.54:0,-92,0);
    const arch=e.target==null?e.spread*3:bend+rise+e.spread*(w===5||w===69?17:7);
    const arcY=(r:number)=>lerp(sy,y,r)+4*arch*r*(1-r);
    const px=lerp(sx,x,t), py=arcY(t);
    const trail=Math.max(0,t-(rocket ? .2 : shell ? .1 : .085));
    const tailX=lerp(sx,x,trail), tailY=arcY(trail);
    const spin=Math.atan2(y-sy+4*arch*(1-2*t),x-sx);
    line(g,tailX,tailY,px,py,c+'38',shell||rocket?9:6);
    line(g,tailX,tailY,px,py,c+'be',shell||rocket?4:2);
    if (rocket || shell || w===12 || w===28) glow(g,px,py,rocket?35:27,c);
    g.save();
    g.translate(Math.floor(px),Math.floor(py));
    g.rotate(w===7?t*20:spin);
    g.fillStyle='#19182b';
    if (w===69) {
      const rim=e.spread%2===0?'#ef8eff':'#ff923f';
      g.fillStyle=rim;
      g.fillRect(-15,-2,18,4);
      g.fillStyle=c;
      g.fillRect(-8,-4,12,8);
      g.fillStyle='#ffffff';
      g.fillRect(-10,-1,18,2);
      g.fillRect(-2,-3,4,6);
    } else if (rocket) {
      g.fillRect(-9,-4,17,8);
      g.fillStyle=c;
      g.fillRect(-8,-5,4,10);
      g.fillRect(5,-3,5,6);
      g.fillStyle='#fffcde';
      g.fillRect(-6,-3,11,6);
      g.fillRect(-17,-2,8,4);
    } else if (w===72) {
      g.fillRect(-9,-6,18,12);
      g.fillStyle=c;
      g.fillRect(-8,-8,16,16);
      g.fillRect(-17,-3,12,6);
      g.fillStyle='#ffbb36';
      g.fillRect(-6,-5,12,10);
      g.fillStyle='#fff9a5';
      g.fillRect(-2,-3,7,6);
    } else if (shell || w===53 || w===28 || w===12) {
      g.fillRect(-7,-5,14,10);
      g.fillStyle=shell?'#403b59':c;
      g.fillRect(-6,-6,12,12);
      g.fillStyle=c;
      g.fillRect(2,-6,3,12);
      g.fillStyle='#fffbe6';
      g.fillRect(-4,-5,6,3);
    } else if (w===7) {
      g.fillStyle=c;
      g.fillRect(-7,-7,14,4);
      g.fillRect(3,-3,4,11);
    } else if (arrows) {
      g.fillStyle=c;
      g.fillRect(-11,-1,18,2);
      g.fillRect(-11,-3,4,6);
      g.fillStyle='#fffeed';
      g.fillRect(5,-3,4,6);
      g.fillRect(9,-1,3,2);
    } else {
      g.fillStyle=c;
      g.fillRect(-8,-3,14,6);
      g.fillStyle='#fffbd1';
      g.fillRect(-6,-1,13,2);
      g.fillRect(2,-2,3,4);
    }
    g.restore();
  }

  private impact(e: Effect, t: number, label: boolean) {
    const g=this.g, {x,y,kind:k,color:c}=e;
    const a=1-t, ease=1-a*a;
    g.globalAlpha=clamp(a*2,0,1);
    switch(k) {
      case 1:
        glow(g,x,y,e.crit?65:34,c);
        if (e.weapon===72) this.sparks(e,t,7,35);
        if (e.weapon===69) ring(g,x,y,4+ease*15,'#ffe1a4',2);
        for (let i=0;i<4;i++) {
          const angle=i*TAU/4+e.seed;
          const dx=Math.cos(angle),dy=Math.sin(angle);
          line(g,x+dx*ease*10,y+dy*ease*10,x+dx*ease*22,y+dy*ease*22,c,3);
        }
        g.fillStyle='#fff7da';
        g.fillRect(x-5,y-2,10,4);
        g.fillRect(x-2,y-5,4,10);
        break;
      case 2:
        glow(g,x,y,138*a+72,c);
        ring(g,x,y,5+ease*59,c,2+a*6);
        if(t<.55) ring(g,x,y,4+t*65,'#fff4bb',4);
        this.sparks(e,t,14,56);
        break;
      case 3:
        arc(g,e.source.x,e.source.y,x,y,c,e.seed);
        break;
      case 4:
        glow(g,x,y,55,'#66ffbb');
        g.fillStyle='#72ffbc';
        g.fillRect(x-10,y-3-24*t,20,6);
        g.fillRect(x-3,y-10-24*t,6,20);
        break;
      case 5:
        ring(g,x,y,20+ease*128,c,2);
        ring(g,x,y,5+ease*123,c+'85',3);
        break;
      case 6:
        if (e.remains && !this.reduced && t<.61) {
          const scale=e.remains.width>30?3:1.75;
          const size=scale*(1-t);
          g.save();
          g.translate(x+18*t,y-38*t+45*t*t);
          g.rotate(t*(e.seed>3?1:-1));
          g.globalAlpha=1-t/.61;
          g.scale(size,size);
          g.drawImage(e.remains,-e.remains.width/2,-e.remains.height/2);
          g.restore();
        }
        this.sparks(e,t,9,31);
        break;
      case 7:
        glow(g,x,y,130,c);
        g.fillStyle='#ff562988';
        g.fillRect(x-27,y-26,14,52);
        this.sparks(e,t,18,65);
        break;
      case 8: case 9:
        g.fillStyle=c;
        g.fillRect(x+Math.sin(e.seed)*12,y-22*t,4,5);
        break;
    }
    if (label && e.value>0) {
      g.fillStyle=c;
      g.font='bold 19px monospace';
      g.textAlign='center';
      g.strokeStyle='#131124';
      g.lineWidth=4;
      const text=(e.crit?'✦':k===7?'−':'+')+e.value;
      const yy=Math.max(21,y-22-ease*30);
      g.strokeText(text,x,yy);
      g.fillText(text,x,yy);
    }
    g.globalAlpha=1;
  }

  private sparks(e:Effect,t:number,n:number,radius:number) {
    const g=this.g;
    for (let i=0;i<n;i++) {
      const angle=i*2.4+e.seed;
      const distance=t*radius*(1+Math.sin(i)*.28);
      const dx=Math.cos(angle)*distance;
      const dy=Math.sin(angle)*distance+20*t*t;
      const color=i%3===0?'#fff3b2':i%3===1?e.color:e.kind===6?'#36273d':'#ef7637';
      const r=2+Math.round((1-t)*4);
      g.fillStyle=color;
      g.fillRect(Math.round(e.x+dx),Math.round(e.y+dy),r,r);
    }
  }
}

type G=CanvasRenderingContext2D;

function glow(g:G,x:number,y:number,d:number,c:string) {
  g.drawImage(flare(c),x-d/2,y-d/2,d,d);
}

function line(g:G,x:number,y:number,tx:number,ty:number,c:string,size:number) {
  g.strokeStyle=c;
  g.lineWidth=size;
  g.beginPath();
  g.moveTo(x,y);
  g.lineTo(tx,ty);
  g.stroke();
}

function ring(g:G,x:number,y:number,r:number,c:string,size:number) {
  g.strokeStyle=c;
  g.lineWidth=size;
  g.beginPath();
  g.arc(x,y,r,0,TAU);
  g.stroke();
}

function oval(g:G,x:number,y:number,w:number,h:number,c:string) {
  g.fillStyle=c;
  g.beginPath();
  g.ellipse(x,y,w,h,0,0,TAU);
  g.fill();
}

function arc(g:G,x:number,y:number,tx:number,ty:number,c:string,seed:number) {
  const n=Math.ceil(Math.hypot(tx-x,ty-y)/18);
  g.beginPath();
  g.moveTo(x,y);
  for(let i=1;i<n;i++) {
    g.lineTo(lerp(x,tx,i/n)+Math.sin(i*seed)*6,lerp(y,ty,i/n)+Math.cos(seed+i*17)*8);
  }
  g.lineTo(tx,ty);
  g.lineWidth=6;
  g.strokeStyle=c;
  g.stroke();
  g.lineWidth=2;
  g.strokeStyle='#fffbdf';
  g.stroke();
}

function reticle(g:G,x:number,y:number,r:number,c:string) {
  for (let i=0;i<4;i++) {
    const p=i*TAU/4;
    const dx=Math.cos(p),dy=Math.sin(p);
    line(g,x+dx*(r-6),y+dy*(r-6),x+dx*(r+6),y+dy*(r+6),'#102137',5);
    line(g,x+dx*(r-5),y+dy*(r-5),x+dx*(r+5),y+dy*(r+5),c,3);
    g.strokeStyle=c;
    g.lineWidth=2;
    g.beginPath();
    g.arc(x,y,r,p+.16,p+TAU/4-.16);
    g.stroke();
  }
}

const lights=new WeakMap<HTMLCanvasElement,HTMLCanvasElement>();
function silhouette(sprite:HTMLCanvasElement) {
  if (!lights.has(sprite)) {
    const c=sheet(sprite.width,sprite.height), g=c.getContext('2d')!;
    g.drawImage(sprite,0,0);
    g.globalCompositeOperation='source-in';
    g.fillStyle='#fff5d6';
    g.fillRect(0,0,c.width,c.height);
    lights.set(sprite,c);
  }
  return lights.get(sprite)!;
}
