import { corridor, evaluate, incoming, wrap, type Shot } from './notch';
import type { Session, Unit } from './data';
import type { Viewer } from './scene';
import { Notch3D } from './notch3d';

const deg = Math.PI / 180;
const green = '#50ffac', amber = '#ffca57', red = '#ff7777', grey = '#d4dfeb';
const az = (a:number) => String(Math.round(wrap(a))%360).padStart(3,'0') + '°';
type Window = NonNullable<ReturnType<typeof corridor>>;

function tint(g:Window, color:string, sign:number) {
  if (color === grey) return grey;
  return color === green && sign*g.offset >= 0 ? green : '#c391ff';
}

// Only the north-up map uses the flat compass.
function draw(canvas:HTMLCanvasElement, g:Window, color:string) {
  const c = canvas.getContext('2d')!;
  c.setTransform(2,0,0,2,240,240);
  c.clearRect(-120,-120,240,240);
  c.shadowColor = '#060916'; c.shadowBlur = 5;
  c.lineWidth = 1.5;
  c.strokeStyle = '#ebf4ffbb';
  c.beginPath(); c.arc(0,0,80,0,2*Math.PI); c.stroke();
  c.font = 'bold 12px Segoe UI'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i=0;i<360;i+=15) {
    const a = i*deg;
    c.save(); c.rotate(a);
    c.beginPath(); c.moveTo(0,-80); c.lineTo(0,i%45 ? -76 : -72); c.stroke();
    c.restore();
    if (!(i%90)) {
      c.fillStyle = '#ffffff';
      c.fillText('NESW'[i/90],91*Math.sin(a),-91*Math.cos(a));
    }
  }
  c.save(); c.rotate(g.bearing*deg);
  for (const sign of [-1,1]) {
    const a = (sign*g.lo-90)*deg, b = (sign*g.hi-90)*deg;
    const shade = tint(g,color,sign);
    c.fillStyle = shade+(color === grey ? '22' : '66'); c.strokeStyle = shade;
    c.beginPath(); c.arc(0,0,106,a,b,sign<0); c.arc(0,0,20,b,a,sign>0);
    c.closePath(); c.fill(); c.stroke();
  }
  c.strokeStyle = 'white'; c.setLineDash([4,4]);
  c.beginPath(); c.moveTo(0,-20); c.lineTo(0,-98); c.stroke();
  c.fillStyle = 'white'; c.translate(0,-103); c.rotate(Math.PI/4); c.fillRect(-4,-4,8,8);
  c.restore();
  c.save(); c.rotate(g.course*deg);
  c.strokeStyle = color; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(0,-15); c.lineTo(0,-77);
  c.moveTo(-6,-66); c.lineTo(0,-77); c.lineTo(6,-66); c.stroke();
  c.restore();
}

const byId = (id:string) => document.getElementById(id)!;
export class NotchOverlay {
  private spatial?: Notch3D;
  private canvas = byId('notchRing') as HTMLCanvasElement;
  private panel = byId('notchPanel');
  private picker = byId('notchPick') as HTMLSelectElement;
  private next = byId('notchNext');
  private status = byId('notchStatus');
  private detail = byId('notchDetail');
  private target?: Unit;
  private shots: Shot[] = [];
  private key = '';
  private jump = 0;

  constructor(seek:(t:number)=>void) {
    this.next.onclick = () => seek(this.jump);
  }

  update(s:Session, viewer:Viewer, t:number, enabled:boolean) {
    this.panel.hidden = !enabled;
    const v = viewer.vis[viewer.selected];
    const u = enabled && v?.u.kind === 'aircraft' ? v.u : undefined;
    if (this.target !== u) {
      this.target = u; this.shots = u ? incoming(s,u) : [];
      this.key = ''; this.picker.replaceChildren();
    }
    viewer.notchRingTarget = -1;
    if (this.spatial) this.spatial.group.visible = false;
    if (!enabled) { this.canvas.hidden = true; return; }
    const future = this.shots.find(x => x.start > t);
    this.next.hidden = !future;
    if (future) this.jump = Math.min(future.start+500,future.end);
    const list = u ? this.shots.flatMap(shot => {
      const r = evaluate(shot,u,t);
      return r ? [{shot,r}] : [];
    }) : [];
    const key = list.map(x => x.shot.m.id).join(',');
    if (key !== this.key) {
      this.key = key;
      const prev = this.picker.value;
      this.picker.replaceChildren(new Option('Auto ('+list.length+')',''),
        ...list.map(x => new Option(x.shot.name,String(x.shot.m.id))));
      if (list.some(x => String(x.shot.m.id) === prev)) this.picker.value = prev;
    }
    this.picker.hidden = list.length < 2;
    const rank = (r:typeof list[number]['r']) => r.verified ? 0 : r.g ? 1 : 2;
    const chosen = list.find(x => String(x.shot.m.id) === this.picker.value)
      || list.sort((a,b) => rank(a.r)-rank(b.r) || a.r.range-b.r.range)[0];
    let color = grey, status = u ? 'No assigned radar missile in flight' : 'Select an aircraft';
    let detail = '';
    const g = chosen?.r.g;
    const visible = g && v?.shown && v.onScreen;
    this.canvas.hidden = !visible || viewer.mode !== '2d';
    if (chosen) {
      const {shot,r} = chosen;
      detail = shot.name+' · '+(r.range/1000).toFixed(1)+' km\n'+r.phase+' · '+shot.source+' attribution';
      status = r.reason;
      if (g) {
        const speed = Math.abs(g.radial);
        if (!r.reason) {
          color = speed < g.half ? green : speed < 2*g.half ? amber : red;
          status = color === green ? 'Inside notch' : color === amber ? 'Near notch' : 'Outside notch';
        }
        if (!r.reason) {
          const turn = Math.round(Math.abs(g.turn));
          status += ' · '+(turn ? (g.turn < 0 ? 'L ' : 'R ')+turn+'° → ' : '')+az(g.course+g.turn);
        }
        detail += r.reason ? '\nReference only · no turn guidance'
          : '\nRadial '+Math.round(g.radial)+' m/s · window ±'+g.half+' m/s';
        if (visible) {
          viewer.notchRingTarget = v.u.id;
          if (viewer.mode === '3d') {
            if (!this.spatial) {
              this.spatial = new Notch3D();
              viewer.scene.add(this.spatial.group);
            }
            this.spatial.show(viewer.camera,viewer.renderer.domElement.clientHeight,g,color,
              tint(g,color,-1),tint(g,color,1),v.px,v.py,v.pz);
          } else {
            this.canvas.style.transform = 'translate('+Math.round(v.sx-120)+'px,'+Math.round(v.sy-120)+'px)';
            draw(this.canvas,g,color);
          }
        } else detail += '\nAircraft outside view or hidden';
      }
    }
    if (this.status.textContent !== status) this.status.textContent = status;
    this.status.style.color = color;
    if (this.detail.textContent !== detail) this.detail.textContent = detail;
  }
}
