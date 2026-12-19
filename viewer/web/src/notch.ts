import { radarAt, sampleAt, type Sample, type Session, type Unit } from './data';

const deg = Math.PI / 180;
export const wrap = (a: number) => (a % 360 + 360) % 360;
type Vector = {x:number, y:number, z:number};

// Game coordinates are east, up, north. Hold speed and climb rate fixed
// and solve |horizontal * cos(course - bearing) + vertical| < half.
export function corridor(d: Vector, v: Vector, half = 20, elevation = 3.5) {
  const h = Math.hypot(d.x, d.z), range = Math.hypot(h, d.y);
  const a = Math.hypot(v.x, v.z) * h / range, c = v.y * d.y / range;
  if (!(h > 0 && a > 0 && half > 0 && Number.isFinite(a+c+half))) return null;
  const angle = (x:number) => Math.acos(Math.max(-1, Math.min(1, x))) / deg;
  const lo = angle((half-c)/a), hi = angle((-half-c)/a);
  if (lo >= hi || hi-lo >= 180) return null;
  const bearing = wrap(Math.atan2(d.x,d.z)/deg), course = wrap(Math.atan2(v.x,v.z)/deg);
  const offset = wrap(course-bearing+180)-180;
  const turn = (offset < 0 ? -1 : 1) * angle(-c/a) - offset;
  const radial = -(v.x*d.x + v.y*d.y + v.z*d.z)/range;
  const down = Math.atan2(-d.y,h)/deg < elevation;
  const climb = Math.atan2(v.y, Math.hypot(v.x,v.z));
  const emitterElevation = Math.atan2(d.y,h);
  return {bearing, course, turn, radial, down, half, lo, hi, offset, climb, emitterElevation};
}

const pos = (u:Unit, t:number) => sampleAt(u,t,{} as Sample);
const alive = (u:Unit, t:number) => u?.n && t >= u.tStart && t <= u.tEnd;
const diff = (p:Vector,q:Vector) => ({x:p.x-q.x,y:p.y-q.y,z:p.z-q.z});

export function incoming(s:Session, target:Unit) {
  return s.launches.filter(l => l.target === target.id && (l.guidance === 'ARH' || l.guidance === 'SARH')
    && s.units[l.missile]?.n).map(l => {
    const m = s.units[l.missile], launcher = s.units[l.shooter ?? m.parent];
    const first = m.seekerMode?.indexOf(2) ?? -1;
    const ids = s.radars?.byAircraft?.[launcher?.cls.toLowerCase()] || [];
    const radar = ids.map((id:string) => s.radars.sensors[id]).find((r:any) => r?.notchWidthMs > 0);
    return {m, launcher, radar, first, start:Math.max(l.t,m.tStart,target.tStart),
      end:Math.min(m.tEnd,target.tEnd), arh:l.guidance === 'ARH',
      name:(l.model || m.name) + ' #' + m.id, source:l.targetSource || 'estimated'};
  }).filter(x => x.end >= x.start).sort((a,b) => a.start-b.start);
}

export type Shot = ReturnType<typeof incoming>[number];
export function evaluate(shot:Shot, u:Unit, t:number) {
  if (t < shot.start || t > shot.end || !alive(u,t)) return null;
  const {m,launcher,first,arh} = shot;
  const p = pos(u,t), missile = pos(m,t), i = missile.i;
  const range = Math.hypot(p.x-missile.x,p.y-missile.y,p.z-missile.z);
  const active = arh && first >= 0 && t >= m.t[first];
  const emitter = active ? m : launcher;
  const phase = active ? 'Active seeker' : !arh ? 'SARH launcher'
    : m.seekerMode?.[i] ? 'Launcher estimate' : 'Launcher · seeker unknown';
  const unavailable = (reason:string) => ({range, phase, reason, g:null, verified:false});
  if (!alive(emitter,t)) return unavailable('Launcher unavailable');
  // A known missile position still defines a reference direction during a
  // search. Keep that geometry separate from evidence of tracking.
  let uncertainty = '';
  const snap = active ? null : radarAt(launcher,t);
  let verified = !!snap?.on && snap.targets.includes(u.id);
  if (active && m.seekerMode?.[i] !== 2) {
    uncertainty = m.seekerMode?.[i] === 1 ? 'Seeker searching' : 'Seeker data unavailable';
  } else if (active) {
    const q = pos(u,m.t[i]);
    const error = Math.hypot((m.tex?.[i] ?? NaN)-q.x,(m.tey?.[i] ?? NaN)-q.y,(m.tez?.[i] ?? NaN)-q.z);
    if (error > 250) uncertainty = 'Seeker track diverged';
    verified = error <= 250;
  }
  // Differentiate the same interpolated track that the viewer renders.
  const a = Math.max(u.t[0],t-100), b = Math.min(u.t[u.n-1],t+100);
  const dt = (b-a)/1000;
  if (!(dt > 0) || u.t[p.i+1]-u.t[p.i] >= 2000) return unavailable('Velocity unavailable');
  const delta = diff(pos(u,b),pos(u,a));
  const v = {x:delta.x/dt,y:delta.y/dt,z:delta.z/dt};
  const radar = active ? null : shot.radar;
  const g = corridor(diff(active ? missile : pos(emitter,t),p),v,
    radar?.notchWidthMs/2 || 20, radar?.notchMaxElevationDeg || 3.5);
  if (!g) return unavailable('No distinct heading window');
  const reason = uncertainty || (!g.down ? 'Radar looking up' : !verified ? 'Track unverified' : '');
  return {range, phase, reason, g, verified};
}
