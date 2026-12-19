import {Session, Unit, GameEvent, Sample, sampleAt, outcomeText, shellLabel} from './data';
import {fmtDist, Settings} from './scene';

export type Engagement = {
  t:number; kind:'kills'|'shots'|'active'|'ground'; personal:boolean; color:string;
  label:string; title:string; detail:string; unit:number; lead:number;
};

export function engagements(s: Session, me:number, units:Settings['units'],
                            name:(u:Unit)=>string, weapon:(e:GameEvent)=>string) {
  const events:Engagement[] = [];
  const mine = (slot:number) => me >= 0 && slot === me;
  for (const e of s.kills) {
    const victim = s.units[e.victim], killer = s.units[e.killer];
    if (!victim || (victim.kind !== 'aircraft' && !(s.ground && victim.kind === 'ground' && victim.player >= 0))) continue;
    const slot = e.killerPlayer ?? killer?.owner;
    const who = s.playerBySlot.get(slot)?.name || (killer && name(killer));
    const lost = mine(victim.owner), kill = mine(slot);
    let range = '';
    if (killer?.n && victim.n && victim.kind === 'ground') {
      const a = sampleAt(killer,e.t,{} as Sample), b = sampleAt(victim,e.t,{} as Sample);
      range = ' · ' + Math.round(Math.hypot(a.x-b.x,a.z-b.z)) + ' m';
    }
    events.push({t:e.t,kind:'kills',personal:lost || kill,
      color:lost ? '#ff645f' : kill ? '#58e69c' : '#99abc3',
      label:lost ? 'Your death' : kill ? 'Your kill' : 'Loss',
      title:(who ? who + ' → ' : '') + name(victim) + (e.teamKill ? ' · team kill' : ''),
      detail:(killer ? killer.name + ' · ' : '') + (weapon(e) || 'Crash / unknown') + ' → ' + victim.name + range,
      unit:s.units[e.missile]?.id ?? victim.id,lead:8000});
  }
  for (const l of s.launches) {
    const m = s.units[l.missile];
    if (!m) continue;
    const shooter = s.units[l.shooter ?? m.parent], target = s.units[l.target];
    const fired = mine(l.shooterPlayer ?? shooter?.owner), incoming = mine(l.targetPlayer ?? target?.owner);
    const title = (shooter ? name(shooter) : '?') + ' → ' + (target ? name(target) : '?');
    const model = l.model || m.name;
    const shot:Engagement = {t:l.t,kind:'shots',personal:fired || incoming,
      color:incoming ? '#ff9b45' : fired ? '#4da3ff' : '#7394c1',
      label:incoming ? 'Incoming missile' : fired ? 'Your launch' : 'Launch',
      title,detail:model + (l.rangeM !== undefined ? ' · ' + fmtDist(l.rangeM, units) : '') + ' · ' + outcomeText(l),
      unit:m.id,lead:2000};
    events.push(shot);
    const active = m.seekerMode?.indexOf(2) ?? -1;
    if (active >= 0 && (l.guidance || m.missile?.guidance) === 'ARH') {
      events.push({...shot,t:m.t[active],kind:'active',color:'#c499ff',label:'Radar active',detail:model});
    }
  }
  // A sustained autocannon burst needs one navigable entry, not one per round.
  const last = new Map<number,number>();
  for (const q of s.shots?.list || []) {
    const u = s.units[q.unit];
    if (!u || (q.cls !== 'cannon' && q.cls !== 'atgm')) continue;
    const prev = last.get(q.unit);
    last.set(q.unit,q.t);
    if (prev !== undefined && q.t-prev < 1000 && !q.kill) continue;
    const hit = q.end === 'vehicle' ? s.units[q.hit] : undefined;
    events.push({t:q.t,kind:'ground',personal:mine(u.owner) || mine(hit?.owner),color:'#ffcf58',
      label:q.cls === 'atgm' ? 'ATGM' : 'Cannon',title:name(u) + ' · ' + u.name,
      detail:(q.shell ? shellLabel(q.shell) : q.weaponName || q.cls) + (q.kill ? ' · kill shot' : ''),
      unit:u.id,lead:2000});
  }
  return events.filter(e => e.t>=s.t0 && e.t<=s.t1).sort((a,b) => a.t-b.t);
}
