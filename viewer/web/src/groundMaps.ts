import briefing from './briefingPoints.json';
import { needsFootprint, loadTerrain, groundHeight, type Session } from './data';

type Track = { Match:number; Jon:boolean; Result:number; Kills:number[]|null; Team: number; Points: [number, number, number][] };
type Geometry = {
  Stats:{elevated:number[][];supported:number};
  Paths:{team:number;t:number;start:number[];end:number[];target:number[];arc:string;edge:string;sight:string;sightEdge:string}[];
};
type MapData = {
  Geometry?:Geometry; Sides?:string[];
  CellMetres:number; Combat: [number,number,number,number,number,number,number][];
  Matches: number; Spawns: number[]; Samples: number[];
  Cells: [number, number, number, number][]; Routes: Track[]; Objectives: number[][];
};
const palette = ['#254a99', '#16b7df', '#39e0b1', '#ffe36a', '#ff8641', '#ff395c'];
const teamColor = ['', '#52ddff', '#ffa45c'];
const seconds = (ms:number) => (ms / 1000).toLocaleString('en', {maximumFractionDigits: 2}) + ' s';
const template = `
<aside>
  <div class="gmKicker">GROUND RB &nbsp; / &nbsp; FIELD MAPS</div>
  <select id="gmLayout" style="width:100%;margin:6px 0;padding:7px 2px" aria-label="Map and layout"></select>
  <select id="gmScope" aria-label="Match scope"><option value="match">This match</option><option value="mission">All matches on this layout</option></select>
  <div id="gmCount"></div>
  <div class="gmLabel">Map layer</div>
  <div id="gmLayer">
    <button value="density"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>Player density</button>
    <button value="routes"><svg viewBox="0 0 24 24"><circle cx="5" cy="18" r="2"/><path d="M7 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h11m-4-4 4 4-4 4"/></svg>Opening routes</button>
    <button value="effect"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m6 13 4 4 8-10"/></svg>Opening effectiveness</button>
    <button value="kills"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/></svg>Kill heatmap</button>
    <button value="deaths"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/><circle cx="12" cy="12" r="10"/></svg>Death heatmap</button>
    <button value="kd"><svg viewBox="0 0 24 24"><path d="M4 20V10m8 10V3m8 17V7" stroke-width="4"/></svg>Positional K/D</button>
    <button value="geometry"><svg viewBox="0 0 24 24"><circle cx="5" cy="18" r="3"/><path d="M7 16L20 3m-8 0h8v8"/></svg>Cover checks</button>
  </div>
  <div class="gmLabel">Team</div>
  <div id="gmTeams"><button value="0">Both</button><button value="1">Team 1</button><button value="2">Team 2</button></div>
  <section id="gmResolution">
    <div class="gmLabel">Cell size · metres</div>
    <div id="gmSize"><button value="1">1</button><button value="2.5">2.5</button><button value="5">5</button><button value="10">10</button><button value="25">25</button><button value="50">50</button><button value="100">100</button><button value="200">200</button></div>
  </section>
  <section id="gmDensity">
    <div class="gmLabel">Time per cell</div>
    <div class="gmRamp"></div><div class="gmEnds"><span>0 s</span><span id="gmMid"></span><span id="gmPeak"></span></div>
    <p>Warmer cells show more time across all ground spawns. Hover to see the total.</p>
  </section>
  <section id="gmOpening" hidden>
    <div class="gmLabel">From each first ground spawn</div>
    <div id="gmTime"><button value="30">30 s</button><button value="60">60 s</button><button value="120">120 s</button></div>
    <select id="gmGroup" style="width:100%;margin-top:6px;padding:6px" aria-label="Opening players"><option value="all">Everyone</option><option value="jon">BPA_Jon</option><option value="rest">Other players</option></select>
    <div id="gmCompare" style="font-size:12px;line-height:1.6;margin-top:6px"></div>
    <p id="gmHint">Rings mark starts. Dots mark the last position recorded in this window.</p>
  </section>
  <section id="gmCombat" hidden>

    <div id="gmMetric" class="gmLabel"></div>
    <div id="gmKey"></div>
    <p id="gmNote"></p>
    <label title="Filter both sides of the engagement by confidence in the firing position">Shot data<select id="gmQuality"><option value="0">All events</option><option value="1">Matched shots</option><option value="2">Arc aligned</option></select></label>
    <label title="Only kills between opposing players in ground vehicles">Ground vs ground only<input type="checkbox" id="gmDuel"></label>
    <label title="At least three kills and deaths combined in this cell">Hide cells under 3 events<input type="checkbox" id="gmMin"></label>
  </section>
  <section id="gmGeometry" hidden>
    <label>Test<select id="gmRay"><option value="arc">Shell path</option><option value="sight">Sightline at firing</option></select></label>
    <label>Only sensitive or unknown<input type="checkbox" id="gmEdges"></label>
    <p><span style="color:#42e7be">● Clear</span> · <span style="color:#ff737e">● Intersects</span><br>
    <span style="color:#ffd35c">┄ Sensitive within 1 m</span><br>
    <span style="color:#bec7d0">┄ Unknown</span> · <span style="color:#61bafa">■ Deck</span></p>
    <p>Dots mark shooters. Hover a line for details. Tests use static cover and estimated heights. A hit may penetrate or destroy cover.</p>
  </section>
  <div id="gmSummary"></div>
  <label>Objective markers<input type="checkbox" id="gmCaps" checked></label>
</aside>
<div id="gmPlot">
  <canvas aria-label="Ground RB map, north up"></canvas>
  <div class="gmNorth">N<svg viewBox="0 0 20 22"><path d="M10 0 19 21 10 16 1 21Z"/></svg></div>
  <button id="gmClose" aria-label="Close ground maps">×</button>
  <div id="gmZoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button>Fit</button></div>
  <div id="gmRead"></div>
  <div id="gmStatus" role="status"></div>
</div>`;

// Cache one north-up relief image per viewport extent, independent of the overlay.
function relief(s:Session, cx:number, cz:number, span:number) {
  const image = document.createElement('canvas'), n = 1600;
  image.width = image.height = n;
  const c = image.getContext('2d')!, tr = s.terrain;
  if (!tr) return image;
  const pixels = c.createImageData(n,n), h = new Float32Array(n*n);
  const step = span/n;
  for(let j=0; j<n; j++) for(let i=0; i<n; i++)
    h[j*n+i] = groundHeight(tr,cx+(i-n/2)*step,cz-(j-n/2)*step);
  for(let k=0; k<h.length; k++) {
    const a = h[k], north = h[k-n] ?? a, west = h[k-1] ?? a;
    const contour = Math.floor(a/10) !== Math.floor(north/10) || Math.floor(a/10) !== Math.floor(west/10);
    const shade = Math.max(-24, Math.min(47, (2*a-north-west)*62/step)) + (contour ? 12 : 0);
    const water = a <= tr.water + 0.02;
    const p=k*4;
    pixels.data[p]=water?16:37+shade;
    pixels.data[p+1]=water?47:57+shade;
    pixels.data[p+2]=water?71:65+shade;
    pixels.data[p+3]=255;
  }
  c.putImageData(pixels,0,0);
  const o = tr.objects;
  if (o) for(let i=0; i<o.n; i++) {
    const type=o.types[o.t[i]], x=n/2+(o.p[3*i]-cx)/step, y=n/2-(o.p[3*i+2]-cz)/step;
    if (!type) continue;
    const exact=needsFootprint(type.name);
    if (!exact && (x < -100/step || y < -100/step || x>n+100/step || y>n+100/step)) continue;
    if(type.kind==='tree') { c.fillStyle='#0a212a88'; c.fillRect(x-1,y-1,3,3); continue; }
    const r=i*9, lo=type.min, hi=type.max;
    const mesh=o.collision?.get(type.name);
    // At close zoom project the actual triangular footprint. Force a
    // consistent winding so overlapping faces do not punch false holes.
    if(mesh && (exact || step<.22)){
      c.fillStyle=type.kind==='deck'?'#688eaa':type.kind==='rock'?'#172a32':'#667984';
      c.beginPath();
      const east=(k:number)=>x+(mesh[k]*o.r[r]+mesh[k+1]*o.r[r+3]+mesh[k+2]*o.r[r+6])/step;
      const north=(k:number)=>y-(mesh[k]*o.r[r+2]+mesh[k+1]*o.r[r+5]+mesh[k+2]*o.r[r+8])/step;
      for(let k=0;k<mesh.length;k+=9){
        const a=east(k),b=north(k),d=east(k+3),e=north(k+3),f=east(k+6),g=north(k+6);
        if(Math.max(a,d,f)<0||Math.max(b,e,g)<0||Math.min(a,d,f)>n||Math.min(b,e,g)>n)continue;
        c.moveTo(a,b);
        if((d-a)*(g-b)>(e-b)*(f-a)){c.lineTo(d,e);c.lineTo(f,g);}
        else{c.lineTo(f,g);c.lineTo(d,e);}
        c.closePath();
        if(k%2304===2295){c.fill();c.beginPath();}
      }
      c.fill();continue;
    }
    if(type.kind==='deck'||exact)continue;
    c.setTransform(o.r[r]/step,-o.r[r+2]/step,o.r[r+6]/step,-o.r[r+8]/step,x,y);
    c.fillStyle=type.kind==='building'?'#83949c99':'#0d202877';
    c.fillRect(lo[0],lo[2],hi[0]-lo[0],hi[2]-lo[2]);
    c.resetTransform();
  }
  return image;
}

export function layoutName(mission:string){
  const parts=mission.split('/');
  const stem=parts.pop()!.replace(/\.blk$/,'');
  const mode=stem.split('_').pop()!;
  const name=parts.pop()!.replace(/_/g,' ').replace(/\b\w/g,(ch:string)=>ch.toUpperCase());
  const variant=stem.match(/_(\d+)_/)?.[1];
  const label=mode==='dom'?'Domination':mode==='bttl'?'Battle':mode.replace('conq','Conquest ');
  return name+' · '+label+(variant?' · Layout '+Number(variant):'');
}

export function openGroundMaps(s:Session, title:string) {
  const dlg = document.getElementById('groundMaps') as HTMLDialogElement;
  dlg.innerHTML=template;
  const el=(id:string)=>dlg.querySelector<HTMLElement>('#gm'+id)!;
  const canvas=dlg.querySelector('canvas')!, c=canvas.getContext('2d')!;
  const caps=el('Caps') as HTMLInputElement, scope=el('Scope') as HTMLSelectElement;
  const layout=el('Layout') as HTMLSelectElement, group=el('Group') as HTMLSelectElement;
  const original=s;
  const current=s.manifest.source.sessionId;
  let target=current, level=s.levelName, mission=s.manifest.match.mission;
  layout.add(new Option(title,current));
  const layouts=new Map<string,{level:string,mission:string}>();
  async function listLayouts(){
    const response=await fetch('/api/sessions?layouts=1');
    const entries=(await response.json()).sessions;
    if(!dlg.open || !layout.isConnected)return;
    const groups=new Map<string,typeof entries>();
    for(const item of entries){
      if(item.mode!=='ground'||!item.layoutCount)continue;
      const key=item.level+'|'+item.mission;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(item);
    }
    const options:HTMLOptionElement[]=[];
    for(const rows of groups.values()){
      const item=rows.find((r:any)=>r.sourceId===current)||rows[0];
      const opt=new Option(layoutName(item.mission)+' ('+item.layoutCount+')',item.sourceId);
      opt.title=item.mission.split('/').pop();
      options.push(opt);layouts.set(item.sourceId,item);
    }
    if(!layouts.has(current))options.push(new Option(title+' · Pending index',current));
    layout.replaceChildren(...options.sort((a,b)=>a.text.localeCompare(b.text)));
    layout.value=current;
  }
  layout.onchange=()=>{
    target=layout.value;
    ({level,mission}=layouts.get(target) || {level:original.levelName,mission:original.manifest.match.mission});
    scope.options[0].textContent=target===current?'This match':'Latest match on this layout';
    scope.value='mission';team=0;load();
  };
  group.onchange=()=>refresh();
  dlg.showModal();
  let data:MapData|undefined, base:HTMLCanvasElement, team=0, duration=60, layer='density', gridSize=10;
  let densitySize=10, combatSize=25;
  let sourceSize=0.5;
  let cx=0,cz=0,span=1,zoom=1,shiftX=0,shiftY=0,scale=1,ox=0,oy=0;
  let controller:AbortController;
  const X=(x:number)=>ox+(x-cx)*scale, Y=(z:number)=>oy-(z-cz)*scale;
  const cellTimes=new Map<string,number>();
  const sum=(values:number[])=>team ? values[team-1] : values[0]+values[1];
  const ramp=document.createElement('canvas'); ramp.width=256; ramp.height=1;
  const rc=ramp.getContext('2d')!, grad=rc.createLinearGradient(0,0,256,0);
  palette.forEach((v,i)=>grad.addColorStop(i/(palette.length-1),v));
  rc.fillStyle=grad; rc.fillRect(0,0,256,1);
  const colors=Array.from({length:256},(_,i)=>'rgb('+rc.getImageData(i,0,1,1).data.slice(0,3).join(',')+')');
  dlg.querySelector<HTMLElement>('.gmRamp')!.style.background='linear-gradient(to right,'+palette.join(',')+')';
  type Cell = {i:number; j:number; kills:number; deaths:number; fallback:number; aligned:number};
  const labelsOnMap: [number,number,string][]=[];
  const combatCells = new Map<string,Cell>();
  const duel = el('Duel') as HTMLInputElement;
  const quality=el('Quality') as HTMLSelectElement;
  const minThree = el('Min') as HTMLInputElement;
  const kills = ['#218b85','#22c795','#66ec91','#bef562','#fff69a'];
  const deaths = ['#ac466e','#e24c63','#ff7548','#ffa344','#ffdf89'];
  const kd = ['#f25169','#ff9c69','#e4ddaa','#55d6aa','#53c8ff'];
  const rayMode=el('Ray') as HTMLSelectElement;
  const edges=el('Edges') as HTMLInputElement;
  const lines:{x:number;y:number;dx:number;dy:number;label:string}[]=[];
  function drawGeometry(report: Geometry|undefined) {
    lines.length=0;
    if(!report){
      el('Summary').textContent=scope.value==='mission'?'Select This match to inspect its paths.':'No geometry report for this conversion. Run the ground geometry tool.';
      return;
    }
    const sight=rayMode.value==='sight';
    let uncertain=0;
    c.fillStyle='#61bafa';
    for(const [i,j] of report.Stats.elevated){
      const size=Math.max(2,.5*scale);
      c.fillRect(X(i/2)-size/2,Y(j/2)-size/2,size,size);
    }
    for(const p of report.Paths){
      if(team && p.team!==team)continue;
      const result=sight?p.sight:p.arc, edge=sight?p.sightEdge:p.edge;
      if(edges.checked && edge==='stable')continue;
      const [a,b]=p.start,[u,v]=sight?p.target:p.end;
      const x=X(a),y=Y(b),dx=X(u)-x,dy=Y(v)-y;
      const unknown=edge==='unknown'||result.includes('unknown');
      const sensitive=edge!=='stable'&&!unknown;
      if(sensitive)uncertain++;
      const color=unknown?'#bec7d0':sensitive?'#ffd35c':result==='clear'?'#42e7be':'#ff737e';
      c.strokeStyle=color;c.lineWidth=1.7;
      if(unknown||sensitive)c.setLineDash([5,4]);
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();c.setLineDash([]);
      c.fillStyle=color;c.beginPath();c.arc(x,y,3.4,0,2*Math.PI);c.fill();
      const time=Math.floor(p.t/1000);
      const note=unknown?'incomplete geometry':sensitive?'changes at '+edge+' m':'stable through 1 m';
      lines.push({x,y,dx,dy,label:Math.floor(time/60)+':'+String(time%60).padStart(2,'0')+' · Team '+p.team+' · '+result+' · '+note});
    }
    el('Summary').textContent=lines.length+' paths · '+uncertain+' sensitive · '+report.Stats.supported.toLocaleString()+' deck samples (both teams)';
  }
  function drawCombat(map:MapData) {
    const isKD = layer==='kd', isKill = layer==='kills';
    const field = isKill ? 'kills' : 'deaths';
    combatCells.clear();
    for(const [x,z,t,side,total,duels,confidence] of map.Combat||[]) {
      if((team && t!==team)||confidence<+quality.value) continue;
      const count=duel.checked?duels:total;
      if(!count) continue;
      const i=Math.floor(x*sourceSize/gridSize),j=Math.floor(z*sourceSize/gridSize),key=i+','+j;
      const cell=combatCells.get(key)||{i,j,kills:0,deaths:0,fallback:0,aligned:0};
      cell[side===0?'kills':'deaths']+=count;
      if(side===0 && confidence===0)cell.fallback+=count;
      if(side===0 && confidence===2)cell.aligned+=count;
      combatCells.set(key,cell);
    }
    let k=0,d=0,peak=0,shown=0,fallback=0;
    for(const [key,cell] of combatCells){
      if(minThree.checked && cell.kills+cell.deaths<3){combatCells.delete(key);continue;}
      k+=cell.kills;d+=cell.deaths;fallback+=cell.fallback;peak=Math.max(peak,cell[field]);
    }
    const colors=isKD?kd:isKill?kills:deaths;
    const labels=isKD?['0','< 1','= 1','> 1','0 D']:['1','2','3','4','5+'];
    el('Key').innerHTML=colors.map((v,i)=>'<span style="border-color:'+v+'">'+labels[i]+'</span>').join('');
    el('Metric').textContent=isKD?'Kills per death':isKill?'Kills by attacker location':'Deaths by victim location';
    el('Note').textContent=isKD?'Cells show kills / deaths. Blue means no deaths. Faded cells have only 1–2 events.':isKill?k-fallback+' firing positions · '+fallback+' at kill time. Hover for shot confidence.':'Where player ground vehicles were destroyed.';
    const size=gridSize*scale;
    c.save();

    for(const cell of combatCells.values()){
      const {i,j,kills:a,deaths:b}=cell;
      if(!isKD && !cell[field]) continue;
      const bin=!b?4:a>b?3:a===b?2:a?1:0;
      const x=X(i*gridSize), y=Y((j+1)*gridSize);
      c.globalAlpha=isKD && a+b<3 ? 0.58 : 0.88;
      c.fillStyle=colors[isKD?bin:Math.min(4,cell[field]-1)];
      const gap=size>=12?0.6:0;
      c.fillRect(x+gap,y+gap,size-gap*2,size-gap*2);
      shown++;
      if(size>=(isKD?24:20)){
        labelsOnMap.push([x+size/2,y+size/2,isKD?a+'/'+b:String(cell[field])]);
      }
    }
    c.restore();
    el('Summary').textContent=shown ? (isKD?k+' kills · '+d+' deaths':(isKill?k:d)+' '+field+' · Peak '+peak)+' · '+shown+' cells' : 'No matching cells';
  }
  // Re-sample the visible terrain at the new scale once zoom or drag settles.
  let detail: {x:number;z:number;span:number;image:HTMLCanvasElement}|undefined;
  let detailTimer=0;
  const openingCells=new Map<string,Track[]>();
  const chosen=(r:Track)=>group.value==='all'||r.Jon===(group.value==='jon');
  const later=(r:Track)=>(r.Kills||[]).filter(t=>t>duration*1000).length;
  function stats(rows:Track[]){
    if(!rows.length)return 'No samples';
    const known=rows.filter(r=>r.Result);
    const wins=known.filter(r=>r.Result===1).length;
    return rows.length+' starts · '+(rows.reduce((n,r)=>n+later(r),0)/rows.length).toFixed(2)+' K/start · '+wins+'/'+known.length+' W';
  }
  function effectiveness(routes:Track[]){
    openingCells.clear();
    const eligible:Track[]=[];
    for(const r of routes){
      // The server interpolates checkpoints only between nearby observations.
      const p=r.Points.find(pt=>pt[2]===duration*1000);
      if(!p)continue;
      eligible.push(r);
      if(!chosen(r))continue;
      const key=Math.floor(p[0]/100/gridSize)+','+Math.floor(p[1]/100/gridSize);
      if(!openingCells.has(key))openingCells.set(key,[]);
      openingCells.get(key)!.push(r);
    }
    for(const [key,rows] of openingCells){
      const [i,j]=key.split(',').map(Number);
      const k=rows.reduce((n,r)=>n+later(r),0)/rows.length;
      const x=X((i+.5)*gridSize),y=Y((j+.5)*gridSize);
      const size=gridSize*scale;
      c.fillStyle=k>=2?'#43f3ad':k>=1?'#58cfff':k>0?'#ffd573':'#fb826d';
      c.globalAlpha=rows.length<3?.55:.92;
      c.fillRect(x-size/2,y-size/2,Math.max(1,size-1),Math.max(1,size-1));c.globalAlpha=1;
      c.strokeStyle=rows.some(r=>r.Jon)?'#fff':'#102333';c.lineWidth=rows.some(r=>r.Jon)?2:1;
      if(size>3)c.strokeRect(x-size/2,y-size/2,size-1,size-1);
      if(size>21)labelsOnMap.push([x,y,String(rows.length)]);
    }
    const jon=eligible.filter(r=>r.Jon),rest=eligible.filter(r=>!r.Jon);
    el('Compare').innerHTML='<b>BPA_Jon</b> · '+stats(jon)+'<br><b>Others</b> · '+stats(rest);
    el('Summary').textContent=eligible.filter(chosen).length+' mapped · '+(routes.filter(chosen).length-eligible.filter(chosen).length)+' ended early or missing';
  }
  function draw() {
    if (!data || !dlg.open) return;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=window.devicePixelRatio;
    canvas.width=w*dpr; canvas.height=h*dpr; c.scale(dpr,dpr);
    const combat=!el('Combat').hidden;
    scale=Math.min(w,combat?h-65:h)/span*zoom; ox=w/2+shiftX; oy=h/2+shiftY;
    if (!w || h<=65) return;
    const size=span*scale*1.8;
    c.drawImage(base,ox-size/2,oy-size/2,size,size);
    clearTimeout(detailTimer);
    if (zoom>1.3 && s.terrain) {
      const x=cx+(w/2-ox)/scale,z=cz-(h/2-oy)/scale;
      const extent=Math.max(w,h)*1.15/scale;
      if(detail && detail.span===extent && Math.abs(detail.x-x)<extent*.06 && Math.abs(detail.z-z)<extent*.06) {
        const px=extent*scale;
        c.drawImage(detail.image,X(detail.x)-px/2,Y(detail.z)-px/2,px,px);
      } else {
        detailTimer=window.setTimeout(()=>{
          if (!dlg.open || !data) return;
          detail={x,z,span:extent,image:relief(s,x,z,extent)};
          draw();
        },140);
      }
    }
    c.strokeStyle='#adcbd525'; c.lineWidth=1;
    const grid=scale>4?25:scale>1.2?100:250;
    c.beginPath();
    for(let x=Math.floor((cx-ox/scale)/grid)*grid;X(x)<w;x+=grid){c.moveTo(X(x),0);c.lineTo(X(x),h);}
    for(let z=Math.floor((cz+(oy-h)/scale)/grid)*grid;Y(z)>0;z+=grid){c.moveTo(0,Y(z));c.lineTo(w,Y(z));}
    c.stroke();
    labelsOnMap.length=0;
    if (layer==='density') {
      let peak=0;
      cellTimes.clear();
      for (const [i,j,a,b] of data.Cells||[]) {
        const key=Math.floor(i*sourceSize/gridSize)+','+Math.floor(j*sourceSize/gridSize);
        const ms=(cellTimes.get(key)||0)+sum([a,b]);
        peak=Math.max(peak,ms); cellTimes.set(key,ms);
      }
      el('Peak').textContent=seconds(peak); el('Mid').textContent=seconds(peak/4);
      c.globalAlpha=0.86;
      for(const [key,ms] of cellTimes) {
        if(!ms)continue;
        const [i,j]=key.split(',').map(Number);
        c.fillStyle=colors[Math.round(255*Math.sqrt(ms/peak))];
        c.fillRect(X(i*gridSize),Y((j+1)*gridSize),scale*gridSize,scale*gridSize);
      }
      c.globalAlpha=1;
      el('Summary').textContent=sum(data.Spawns)+' ground spawns · '+sum(data.Samples).toLocaleString('en')+' samples';
    } else if(layer==='effect'){
      effectiveness(data.Routes.filter(r=>!team||r.Team===team));
    } else if(layer==='routes') {
      const selected=data.Routes.filter(r=>chosen(r)&&(!team||r.Team===team)).sort((a,b)=>Number(a.Jon)-Number(b.Jon));
      el('Summary').textContent=selected.length+' first-spawn routes';
      c.lineJoin=c.lineCap='round';
      for(const route of selected) {
        const pts=route.Points.filter(p=>p[2]<=duration*1000);
        c.beginPath();
        pts.forEach(([x,z,t],i)=>{
          if(i===0 || t-pts[i-1][2]>2000)c.moveTo(X(x/100),Y(z/100));
          else c.lineTo(X(x/100),Y(z/100));
        });
        c.strokeStyle='#091623aa'; c.lineWidth=4; c.stroke();
        c.strokeStyle=route.Jon?'#fff':teamColor[route.Team]; c.lineWidth=route.Jon?3:1.9; c.stroke();
        for(const [i,p] of [pts[0],pts[pts.length-1]].entries()){
          c.beginPath(); c.arc(X(p[0]/100),Y(p[1]/100),i?3.6:4.2,0,Math.PI*2);
          c.fillStyle=i?teamColor[route.Team]:'#091727'; c.fill();
          c.strokeStyle=i?'#081729':teamColor[route.Team]; c.lineWidth=1.6;c.stroke();
        }
      }
    } else if(layer==='geometry')drawGeometry(data.Geometry);
    else drawCombat(data);
    if(caps.checked) for(const [i,[x,z]] of (data.Objectives||[]).entries()){
      c.save();
      const px=X(x),py=Y(z);
      let bx=px,by=py;
      // Offset a badge that covers a count. The leader still points to the objective.
      const clear=(u:number,v:number)=>!labelsOnMap.some(([a,b])=>Math.abs(a-u)<23 && Math.abs(b-v)<19);
      if((combat||layer==='effect') && !clear(px,py)){
        search: for(let radius=20;radius<=96;radius+=6)for(let j=0;j<16;j++){
          const u=px+radius*Math.sin(j*Math.PI/8),v=py-radius*Math.cos(j*Math.PI/8);
          if(clear(u,v)){bx=u;by=v;break search;}
        }
        c.beginPath();c.moveTo(px,py);c.lineTo(bx,by);
        c.lineWidth=3;c.strokeStyle='#101728';c.stroke();
        c.lineWidth=1;c.strokeStyle='white';c.stroke();
        c.fillStyle='white';c.fillRect(px-2,py-2,4,4);
      }
      c.translate(bx,by); c.rotate(Math.PI/4);
      c.fillStyle='#0c1629ee';c.strokeStyle='#f6f6e1';c.lineWidth=1.5;
      c.fillRect(-10,-10,20,20);c.strokeRect(-10,-10,20,20);c.rotate(-Math.PI/4);
      c.textAlign='center';c.fillStyle='white';c.font='bold 12px Segoe UI';c.fillText(String.fromCharCode(65+i),0,4);c.restore();
    }
    // Draw text above any objective leader lines.
    if(labelsOnMap.length){
      c.save();
      c.textAlign='center'; c.textBaseline='middle';
      c.font='bold '+(gridSize*scale<34?10:12)+'px Segoe UI';
      c.fillStyle='#fff'; c.strokeStyle='#071623'; c.lineWidth=3;
      for(const [x,y,label] of labelsOnMap){
        c.strokeText(label,x,y,gridSize*scale-3);
        c.fillText(label,x,y,gridSize*scale-3);
      }
      c.restore();
    }
    const distance=scale>15?5:scale>8?10:scale>3?20:scale>1?50:scale>0.5?100:250;
    c.fillStyle='#e9f3ff';c.font='12px Segoe UI';c.fillText(distance+' m',18,h-27);
    c.fillRect(18,h-20,distance*scale,2);
  }
  function refresh(){
    for(const [id,value] of [['Layer',layer],['Size',String(gridSize)],['Teams',String(team)],['Time',String(duration)]]){
      el(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===value)));
    }
    el('Resolution').hidden=layer==='routes'||layer==='geometry';
    el('Geometry').hidden=layer!=='geometry';
    el('Density').hidden=layer!=='density'; el('Opening').hidden=layer!=='routes'&&layer!=='effect';
    el('Compare').hidden=layer!=='effect';
    el('Hint').innerHTML=layer==='effect'?'Later ground kills on that life per start<br><span style="color:#fb826d">0</span> · <span style="color:#ffd573">&lt;1</span> · <span style="color:#58cfff">1–&lt;2</span> · <span style="color:#43f3ad">2+</span> · White border = Jon<br>Faded under 3 starts · W = wins / known':'Rings mark starts · Dots mark ends · White lines show BPA_Jon';
    el('Combat').hidden=layer==='effect'||layer==='density'||layer==='routes'||layer==='geometry';
    el('Read').textContent='Scroll to zoom · Drag to pan';
    draw();
  }
  function fit(){shiftX=shiftY=0;zoom=1;refresh();}
  function changeZoom(factor:number,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
    const next=Math.min(48,Math.max(1,zoom*factor));
    if(next===1){fit();return;}
    shiftX+=(x-ox)*(1-next/zoom);shiftY+=(y-oy)*(1-next/zoom);
    zoom=next;draw();
  }
  async function load(){
    controller?.abort();
    controller=new AbortController();
    const {signal}=controller;
    clearTimeout(detailTimer);detail=undefined;data=undefined; canvas.width=1; el('Summary').textContent=el('Count').textContent='';
    const status=el('Status');status.hidden=false; status.textContent='Reading ground index…';
    try {
      const url='/api/ground-map/'+encodeURIComponent(target)+'?scope='+scope.value;
      const res=await fetch(url,{signal});
      if(!res.ok)throw Error();
      const result:MapData=await res.json();
      if(signal.aborted)return;
      const terrain=level===original.levelName?original.terrain:await loadTerrain(level,true);
      if(signal.aborted)return;
      s={...original,terrain};
      result.Objectives=(briefing as Record<string,number[][]>)[mission]||result.Objectives||[];
      result.Routes ||= [];
      el('Teams').querySelectorAll('button').forEach((b,i)=>{if(i)b.textContent=result.Sides?.[i-1]||'Team '+i;});
      sourceSize=result.CellMetres;
      let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
      function include(x:number,z:number) {
        left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,z);top=Math.max(top,z);
      }
      for(const [i,j] of result.Cells||[]){include(i*sourceSize,j*sourceSize);include((i+1)*sourceSize,(j+1)*sourceSize);}
      for(const [i,j] of result.Combat||[]){include(i*sourceSize,j*sourceSize);include((i+1)*sourceSize,(j+1)*sourceSize);}
      for(const [x,z] of result.Objectives||[])include(x,z);
      for(const r of result.Routes||[])for(const [x,z] of r.Points)include(x/100,z/100);
      if(!Number.isFinite(left))throw Error();
      cx=(left+right)/2; cz=(bottom+top)/2; span=Math.max(right-left,top-bottom,300)*1.12;
      base=relief(s,cx,cz,span*1.8);
      status.hidden=true;
      el('Count').textContent=result.Matches+' indexed match'+(result.Matches===1?'':'es')+(s.terrain?'':' · No terrain')+(result.Objectives.length?'':' · No objectives');
      data=result; fit();
    } catch {
      if(signal.aborted)return;
      status.textContent='Ground data unavailable. Indexing may still be running. ';
      const retry=document.createElement('button');retry.textContent='Retry';retry.onclick=load;status.append(retry);
    }
  }
  el('Layer').querySelectorAll('button').forEach(b=>b.onclick=()=>{layer=b.value;gridSize=layer==='effect'?50:layer==='density'?densitySize:combatSize;refresh();});
  el('Size').querySelectorAll('button').forEach(b=>b.onclick=()=>{gridSize=+b.value;if(layer==='density')densitySize=gridSize;else if(layer!=='effect')combatSize=gridSize;refresh();});
  quality.onchange=duel.onchange=minThree.onchange=refresh;
  el('Teams').querySelectorAll('button').forEach(b=>b.onclick=()=>{team=+b.value;refresh();});
  el('Time').querySelectorAll('button').forEach(b=>b.onclick=()=>{duration=+b.value;refresh();});
  el('Zoom').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>i===2?fit():changeZoom(i?1/1.5:1.5));
  canvas.onwheel=e=>{e.preventDefault();changeZoom(e.deltaY<0?1.25:0.8,e.offsetX,e.offsetY);};
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{
    if(!data)return;
    if(canvas.hasPointerCapture(e.pointerId)){
      const max=span*scale*0.4;
      shiftX=Math.min(max,Math.max(-max,shiftX+e.movementX));
      shiftY=Math.min(max,Math.max(-max,shiftY+e.movementY));draw();
    }
    const x=cx+(e.offsetX-ox)/scale,z=cz-(e.offsetY-oy)/scale;
    if(layer==='geometry'){
      let best=8,read='Hover a path · Scroll to zoom';
      for(const p of lines){
        const u=e.offsetX-p.x,v=e.offsetY-p.y;
        const f=Math.max(0,Math.min(1,(u*p.dx+v*p.dy)/(p.dx*p.dx+p.dy*p.dy||1)));
        const distance=Math.hypot(u-f*p.dx,v-f*p.dy);
        if(distance<best){read=p.label;best=distance;}
      }
      el('Read').textContent=read;return;
    }
    if(layer==='effect'){
      const rows=openingCells.get(Math.floor(x/gridSize)+','+Math.floor(z/gridSize))||[];
      const jon=rows.filter(r=>r.Jon);
      el('Read').textContent=rows.length?(jon.length?'BPA_Jon · '+stats(jon)+'\nOthers · '+stats(rows.filter(r=>!r.Jon)):stats(rows))+' · '+new Set(rows.map(r=>r.Match)).size+' match(es)':'Hover a colored cell · Scroll to zoom';
      return;
    }
    const ms=cellTimes.get(Math.floor(x/gridSize)+','+Math.floor(z/gridSize))||0;
    const cell=combatCells.get(Math.floor(x/gridSize)+','+Math.floor(z/gridSize));
    const detail=layer==='routes'?'':layer==='density'?seconds(ms):cell?
      layer==='kills'?cell.aligned+' aligned · '+(cell.kills-cell.aligned-cell.fallback)+' inferred · '+cell.fallback+' fallback':cell.kills+' K · '+cell.deaths+' D · '+(cell.deaths?'K/D '+(cell.kills/cell.deaths).toFixed(2):'No deaths'):'No events shown';
    el('Read').textContent=(detail?detail+'  ·  ':'')+Math.round(x)+' E   '+Math.round(z)+' N';
  };
  canvas.onpointerleave=()=>el('Read').textContent='Scroll to zoom · Drag to pan';
  rayMode.onchange=edges.onchange=refresh;
  scope.onchange=load; caps.onchange=draw;
  el('Close').onclick=()=>dlg.close();
  const observer=new ResizeObserver(draw);observer.observe(canvas);
  dlg.onclose=()=>{clearTimeout(detailTimer);controller.abort();observer.disconnect();dlg.innerHTML='';dlg.onclose=null;};
  refresh();load();void listLayouts().catch(()=>layout.disabled=true);
}
