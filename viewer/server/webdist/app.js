(()=>{var zd=Object.defineProperty;var Hd=(i,t,e)=>t in i?zd(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var X=(i,t,e)=>Hd(i,typeof t!="symbol"?t+"":t,e);var Vd=/[␀-➿-]/g;function Gd(i){return(i||"").replace(Vd,"").trim()}var Sr;function sh(i,t,e,n){if(!i||!n)return null;let s=i.byAircraft[t.toLowerCase()]||[],r=[n,n.replace(/^radar/,"").replace(/^./,o=>o.toLowerCase())],a=null;for(let o of s){let l=i.sensors[o];if(l){for(let c of r){let h=l.patterns[c];if(h&&(!a||l.name===e)){a=h;break}}if(a&&l.name===e)break}}return a}async function ks(i){let t=await fetch(i);if(!t.ok)throw new Error(i+" \u2192 "+t.status);return t.json()}async function rh(i,t){let e="/api/session/"+encodeURIComponent(i)+"/";t("Reading match\u2026");let[n,s,r,a,o,l]=await Promise.all([ks(e+"manifest.json"),ks(e+"players.json"),ks(e+"units.json"),ks(e+"events.json"),ks(e+"states.json"),fetch(e+"tracks.bin").then(x=>{if(!x.ok)throw new Error("tracks.bin \u2192 "+x.status);return x.arrayBuffer()})]);t("Building tracks\u2026");let c=r.map(x=>{let S=P=>{let E=x.columns.find(M=>M.name===P);if(E)return E.type==="u32"?new Uint32Array(l,E.offset,E.count):E.type==="f32"?new Float32Array(l,E.offset,E.count):new Uint8Array(l,E.offset,E.count)};return{id:x.id,kind:x.kind,name:Gd(x.name).replace(" (estimated)",""),cls:x.class||"",player:x.player===void 0?-1:x.player,ai:!!x.ai,team:x.team||0,parent:x.parent===void 0?-1:x.parent,tStart:x.tStart,tEnd:x.tEnd,destroyed:!!x.destroyed,estimated:!!x.estimated,isStatic:!!x.static,n:x.samples,t:S("t"),x:S("x"),y:S("y"),z:S("z"),heading:S("heading"),pitch:S("pitch"),roll:S("roll"),gunBearing:S("gunBearing"),gunElev:S("gunElev"),seekerMode:S("seekerMode"),seekerKind:S("seekerKind"),seekerRange:S("seekerRange"),tex:S("targetEstX"),tey:S("targetEstY"),tez:S("targetEstZ"),missile:x.missile,cmType:x.countermeasure?x.countermeasure.type:void 0,speed:S("speed"),g:S("g"),mach:S("mach"),agl:S("agl"),climb:S("climb"),owner:-1}});for(let x of c)x.kind==="aircraft"?(x.owner=x.player,x.speed||eh(x)):x.kind==="ground"&&x.player>=0&&(x.owner=x.player,x.speed||eh(x,6));for(let x of c)x.kind!=="aircraft"&&x.parent>=0&&c[x.parent]&&(x.owner=c[x.parent].owner,x.team||(x.team=c[x.parent].team));let h=s.map(x=>({slot:x.slot,name:x.name,clan:x.clan||"",team:x.team,units:[...x.units||[],...x.vehicles||[]].sort((S,A)=>c[S].tStart-c[A].tStart),vehicles:x.vehicles||[],results:x.results||{},hidden:!1,highlight:!1})),d=new Map;for(let x of h)d.set(x.slot,x);Wd(c,o);let f=String(n.match.level||"").split("/").pop().replace(/\.bin$/,"");t("Reading terrain\u2026");let u=await fa(f),y=a.filter(x=>x.type==="kill"),g=[];try{let x=await fetch(e+"launches.json");x.ok&&(g=await x.json())}catch{}g.sort((x,S)=>x.t-S.t);let m=null;try{let x=await fetch(e+"map.json");x.ok&&(m=await x.json())}catch{}let p=new Map;try{let x=await fetch(e+"stats.json");if(x.ok)for(let S of await x.json())p.set(S.slot,S)}catch{}if(Sr===void 0){Sr=null;try{let x=await fetch("/api/catalog/radars.json");x.ok&&(Sr=await x.json())}catch{}}let _=new Map;for(let x of g)_.set(x.missile,x);let b=null;try{let x=await fetch(e+"shots.json");x.ok&&(b=Xd(await x.json(),l))}catch{}let v=c.some(x=>x.kind==="ground"&&x.player>=0);return{id:i,manifest:n,players:h,playerBySlot:d,units:c,events:a,kills:y,launches:g,launchByMissile:_,map:m,stats:p,radars:Sr,t0:n.match.tFirstMs,t1:n.match.tLastMs,terrain:u,levelName:f,shots:b,ground:v}}async function fa(i){try{let t="/api/terrain/"+encodeURIComponent(i)+"/",e=await fetch(t+"terrain.json");if(!e.ok)return null;let n=await e.json(),s=await(await fetch(t+"height.u16")).arrayBuffer(),r=new Uint16Array(s),a=n.gridSize,o=new Float32Array(a*a),l=(n.hMax-n.hMin)/65535;for(let f=0;f<a*a;f++)o[f]=n.hMin+r[f]*l;let c=null,h=n.detail;if(h&&h.w>1&&h.h>1)try{let f=await fetch(t+"detail.u16");if(f.ok){let u=new Uint16Array(await f.arrayBuffer());if(u.length===h.w*h.h){let y=new Float32Array(u.length),g=(h.hMax-h.hMin)/65535;for(let m=0;m<u.length;m++)y[m]=h.hMin+u[m]*g;c={w:h.w,h:h.h,x0:h.x0,z0:h.z0,cell:h.cellM,hMin:h.hMin,hMax:h.hMax,v:y}}}}catch{}let d=null;if(n.objects&&n.objects.count>0)try{let f=await fetch(t+"objects.bin");if(f.ok){let u=await f.arrayBuffer(),y=new DataView(u),g=Math.floor(u.byteLength/52),m=new Uint16Array(g),p=new Float32Array(g*3),_=new Float32Array(g*9);for(let b=0;b<g;b++){let v=b*52;m[b]=y.getUint16(v,!0);for(let x=0;x<3;x++)p[b*3+x]=y.getFloat32(v+4+4*x,!0);for(let x=0;x<9;x++)_[b*9+x]=y.getFloat32(v+16+4*x,!0)}d={n:g,types:n.objects.types||[],t:m,p,r:_}}}catch{}return{n:a,x0:n.x0,z0:n.z0,x1:n.x1,z1:n.z1,cell:n.cellM,hMin:n.hMin,hMax:n.hMax,water:n.waterLevel,h:o,detail:c,objects:d}}catch{return null}}function on(i,t,e){if(!i)return 0;let n=i.detail;if(n){let b=(t-n.x0)/n.cell,v=(e-n.z0)/n.cell;if(b>=0&&v>=0&&b<n.w-1&&v<n.h-1){let x=Math.floor(b),S=Math.floor(v),A=b-x,P=v-S,E=n.w,M=n.v,T=M[S*E+x],L=M[S*E+x+1],I=M[(S+1)*E+x],D=M[(S+1)*E+x+1];return Math.max((T*(1-A)+L*A)*(1-P)+(I*(1-A)+D*A)*P,i.water)}}let s=(t-i.x0)/i.cell-.5,r=(e-i.z0)/i.cell-.5,a=i.n,o=Math.max(0,Math.min(a-1.001,s)),l=Math.max(0,Math.min(a-1.001,r)),c=Math.floor(o),h=Math.floor(l),d=o-c,f=l-h,u=i.h,y=u[h*a+c],g=u[h*a+c+1],m=u[(h+1)*a+c],p=u[(h+1)*a+c+1],_=(y*(1-d)+g*d)*(1-f)+(m*(1-d)+p*d)*f;return Math.max(_,i.water)}function eh(i,t=1){let e=i.n,n=new Float32Array(e),s=new Float32Array(e),r=new Float32Array(e),a=new Float32Array(e),o=new Float32Array(e);for(let l=0;l<e;l++){let c=Math.max(0,l-t),h=Math.min(e-1,l+t),d=(i.t[h]-i.t[c])/1e3;d<=0||(r[l]=(i.x[h]-i.x[c])/d,a[l]=(i.y[h]-i.y[c])/d,o[l]=(i.z[h]-i.z[c])/d,n[l]=Math.hypot(r[l],a[l],o[l]))}for(let l=0;l<e;l++){let c=Math.max(0,l-2),h=Math.min(e-1,l+2),d=(i.t[h]-i.t[c])/1e3;if(d<=0){s[l]=1;continue}let f=(r[h]-r[c])/d,u=(a[h]-a[c])/d+9.81,y=(o[h]-o[c])/d;s[l]=Math.hypot(f,u,y)/9.81}i.speed=n,i.g=s}function Wd(i,t){let e=new Map;for(let n of t){let s=i[n.unit];if(!s)continue;let r=e.get(n.unit);r||(r={},e.set(n.unit,r)),Object.assign(r,n.set);let a=[];for(let c=1;c<=8;c++){let h=r["target"+c];if(h!==void 0&&h!==""){let d=parseInt(h,10);isNaN(d)||a.push(d)}}let o={t:n.t,on:r.radarOn==="1",state:r.radarState||"off",pattern:r.radarPattern||"",label:r.radarLabel||"",sensor:r.radarSensor||"",az:parseFloat(r.antennaAzimuth)||0,el:parseFloat(r.antennaElevation)||0,targets:a,targetRange:parseFloat(r.targetRange)||0};s.radar||(s.radar=[]);let l=s.radar[s.radar.length-1];l&&l.t===n.t?s.radar[s.radar.length-1]=o:s.radar.push(o)}}function si(i,t){let e=i.radar;if(!e||!e.length||t<e[0].t)return null;let n=0,s=e.length-1;for(;n<s;){let r=n+s+1>>1;e[r].t<=t?n=r:s=r-1}return e[n]}function Fe(i,t){let e=i.t,n=0,s=i.n-1;if(t<=e[0])return 0;if(t>=e[s])return s;for(;n<s;){let r=n+s+1>>1;e[r]<=t?n=r:s=r-1}return n}function nh(i,t,e){let n=(t-i+540)%360-180;return i+n*e}function Le(i,t,e){let n=Fe(i,t),s=Math.min(i.n-1,n+1),r=i.t[n],a=i.t[s],o=a>r?(t-r)/(a-r):0;o<0?o=0:o>1&&(o=1),e.i=n,e.f=o;let l=a-r;if(i.kind==="aircraft"&&l>0&&l<2e3&&n>0&&s<i.n-1){let c=n-1,h=s+1,d=i.t[s]-i.t[c],f=i.t[h]-i.t[n],u=o*o,y=u*o,g=2*y-3*u+1,m=y-2*u+o,p=-2*y+3*u,_=y-u,b=v=>{let x=d>0?(v[s]-v[c])/d*l:0,S=f>0?(v[h]-v[n])/f*l:0;return g*v[n]+m*x+p*v[s]+_*S};e.x=b(i.x),e.y=b(i.y),e.z=b(i.z)}else e.x=i.x[n]+(i.x[s]-i.x[n])*o,e.y=i.y[n]+(i.y[s]-i.y[n])*o,e.z=i.z[n]+(i.z[s]-i.z[n])*o;if(i.heading)e.heading=nh(i.heading[n],i.heading[s],o),e.pitch=i.pitch[n]+(i.pitch[s]-i.pitch[n])*o,e.roll=nh(i.roll[n],i.roll[s],o);else{let c=Math.max(0,n-1),h=Math.min(i.n-1,n+1),d=i.x[h]-i.x[c],f=i.y[h]-i.y[c],u=i.z[h]-i.z[c],y=Math.hypot(d,u);e.heading=y>.01?Math.atan2(d,u)*180/Math.PI:0,e.pitch=Math.atan2(f,y)*180/Math.PI,e.roll=0}return e}function On(i,t,e){if(!i)return NaN;let n=Math.min(e-1,t.i+1);return i[t.i]+(i[n]-i[t.i])*t.f}function je(i){let t=Math.max(0,Math.floor(i/1e3));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}var ih={target_down:"target was already destroyed",decoyed:"decoyed by flares or chaff",out_of_energy:"ran out of energy",no_lock:"seeker never locked the target",lost_lock:"seeker lost the target"};function Er(i){return i?i.outcome==="kill"?"Kill":i.outcome==="close"?"Passed within "+i.missDistanceM+" m, no kill recorded":i.outcome==="miss"?"Missed"+(ih[i.reason]?": "+ih[i.reason]:"")+(i.missDistanceM!==void 0?" (closest "+(i.missDistanceM>=1e3?(i.missDistanceM/1e3).toFixed(1)+" km":i.missDistanceM+" m")+")":""):"Target not identified":""}function Xd(i,t){if(!i||!i.columns||!i.columns.x)return null;let e=r=>new Float32Array(t,r.offset,r.count),n=(i.shots||[]).map(r=>({t:r.t,unit:r.unit,weapon:r.weapon,cls:r.class||"unknown",caliberMm:r.caliberMm||0,weaponName:r.weaponName||"",shell:r.shell||"",shellType:r.shellType||"",shellSource:r.shellSource||"",ammoSlot:r.ammoSlot,ammoLeft:r.ammoLeft,reloadS:r.reloadS||0,speedMs:r.speedMs||0,bearing:r.bearingDeg,elev:r.elevDeg,elevAdj:r.elevAdjDeg||0,p0:r.p0,n:r.n,tEnd:r.tEnd||r.t,end:r.end||"none",hit:r.hit===void 0?-1:r.hit,kill:!!r.kill,missM:r.missM===void 0?-1:r.missM}));n.sort((r,a)=>r.t-a.t);let s=new Map;for(let r of n){let a=s.get(r.unit);a||(a=[],s.set(r.unit,a)),a.push(r)}return{dt:i.pathDtMs||40,x:e(i.columns.x),y:e(i.columns.y),z:e(i.columns.z),list:n,byUnit:s}}function Os(i){if(!i)return"";let t=i.replace(/^\d+(\.\d+)?mm_/i,"");return t=t.replace(/_ball/i,"").replace(/^(ap|i|t|he|apcr)_(?=[a-z])/i,e=>e.toUpperCase()),t.replace(/_/g," ").toUpperCase()}var pa=["#254a99","#16b7df","#39e0b1","#ffe36a","#ff8641","#ff395c"],ma=["","#52ddff","#ffa45c"],ga=i=>(i/1e3).toLocaleString("en",{maximumFractionDigits:2})+" s",Yd=`
<aside>
  <div class="gmKicker">GROUND RB &nbsp; / &nbsp; FIELD MAPS</div>
  <h2 id="gmTitle"></h2>
  <select id="gmScope" aria-label="Match scope"><option value="match">This match</option><option value="mission">All matches on this mission</option></select>
  <div id="gmCount"></div>
  <div class="gmLabel">Map layer</div>
  <div id="gmLayer">
    <button value="density"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>Player density</button>
    <button value="routes"><svg viewBox="0 0 24 24"><circle cx="5" cy="18" r="2"/><path d="M7 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h11m-4-4 4 4-4 4"/></svg>Opening routes</button>
    <button value="kills"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/></svg>Kill heatmap</button>
    <button value="deaths"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/><circle cx="12" cy="12" r="10"/></svg>Death heatmap</button>
    <button value="kd"><svg viewBox="0 0 24 24"><path d="M4 20V10m8 10V3m8 17V7" stroke-width="4"/></svg>Positional K/D</button>
  </div>
  <div class="gmLabel">Team</div>
  <div id="gmTeams"><button value="0">Both</button><button value="1">Team 1</button><button value="2">Team 2</button></div>
  <section id="gmDensity">
    <div class="gmLabel">Time in each 25 m square</div>
    <div class="gmRamp"></div><div class="gmEnds"><span>0 s</span><span id="gmMid"></span><span id="gmPeak"></span></div>
    <p>Warmer cells show more time across all ground spawns. Hover to see the total.</p>
  </section>
  <section id="gmOpening" hidden>
    <div class="gmLabel">From each first ground spawn</div>
    <div id="gmTime"><button value="30">30 s</button><button value="60">60 s</button><button value="120">120 s</button></div>
    <p>Rings mark starts. Dots mark the last position recorded in this window.</p>
  </section>
  <section id="gmCombat" hidden>
    <div class="gmLabel">Cell size</div>
    <div id="gmSize"><button value="50">50 m</button><button value="100">100 m</button><button value="200">200 m</button></div>
    <div id="gmMetric" class="gmLabel"></div>
    <div id="gmKey"></div>
    <p id="gmNote"></p>
    <label title="Only kills between opposing players in ground vehicles">Ground vs ground only<input type="checkbox" id="gmDuel"></label>
    <label title="At least three kills and deaths combined in this cell">Hide cells under 3 events<input type="checkbox" id="gmMin"></label>
  </section>
  <div id="gmSummary"></div>
  <label>Objective markers<input type="checkbox" id="gmCaps" checked></label>
</aside>
<div id="gmPlot">
  <canvas aria-label="Ground RB map, north up"></canvas>
  <div class="gmNorth">N<svg viewBox="0 0 20 22"><path d="M10 0 19 21 10 16 1 21Z"/></svg></div>
  <button id="gmClose" aria-label="Close ground maps">\xD7</button>
  <div id="gmZoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">\u2212</button><button>Fit</button></div>
  <div id="gmRead"></div>
  <div id="gmStatus" role="status"></div>
</div>`;function qd(i,t,e,n){let s=document.createElement("canvas"),r=1600;s.width=s.height=r;let a=s.getContext("2d"),o=i.terrain;if(!o)return s;let l=a.createImageData(r,r),c=new Float32Array(r*r),h=n/r;for(let f=0;f<r;f++)for(let u=0;u<r;u++)c[f*r+u]=on(o,t+(u-r/2)*h,e-(f-r/2)*h);for(let f=0;f<c.length;f++){let u=c[f],y=c[f-r]??u,g=c[f-1]??u,m=Math.floor(u/10)!==Math.floor(y/10)||Math.floor(u/10)!==Math.floor(g/10),p=Math.max(-24,Math.min(47,(2*u-y-g)*62/h))+(m?12:0),_=u<=o.water+.02,b=f*4;l.data[b]=_?16:37+p,l.data[b+1]=_?47:57+p,l.data[b+2]=_?71:65+p,l.data[b+3]=255}a.putImageData(l,0,0);let d=o.objects;if(d)for(let f=0;f<d.n;f++){let u=d.types[d.t[f]],y=r/2+(d.p[3*f]-t)/h,g=r/2-(d.p[3*f+2]-e)/h;if(!u||y<0||g<0||y>r||g>r)continue;if(u.kind==="tree"){a.fillStyle="#0a212a88",a.fillRect(y-1,g-1,3,3);continue}let m=f*9,p=u.min,_=u.max;a.setTransform(d.r[m]/h,-d.r[m+2]/h,d.r[m+6]/h,-d.r[m+8]/h,y,g),a.fillStyle=u.kind==="building"?"#83949c99":"#0d202877",a.fillRect(p[0],p[2],_[0]-p[0],_[2]-p[2]),a.resetTransform()}return s}function oh(i,t){let e=document.getElementById("groundMaps");e.innerHTML=Yd;let n=st=>e.querySelector("#gm"+st),s=e.querySelector("canvas"),r=s.getContext("2d"),a=n("Caps"),o=n("Scope");n("Title").textContent=t,e.showModal();let l,c,h=0,d=60,f="density",u=100,y=0,g=0,m=1,p=1,_=0,b=0,v=1,x=0,S=0,A,P=st=>x+(st-y)*v,E=st=>S-(st-g)*v,M=new Map,T=st=>h?st[h-1]:st[0]+st[1],L=document.createElement("canvas");L.width=256,L.height=1;let I=L.getContext("2d"),D=I.createLinearGradient(0,0,256,0);pa.forEach((st,mt)=>D.addColorStop(mt/(pa.length-1),st)),I.fillStyle=D,I.fillRect(0,0,256,1);let V=Array.from({length:256},(st,mt)=>"rgb("+I.getImageData(mt,0,1,1).data.slice(0,3).join(",")+")");e.querySelector(".gmRamp").style.background="linear-gradient(to right,"+pa.join(",")+")";let k=[],Y=new Map,z=n("Duel"),nt=n("Min"),at=["#218b85","#22c795","#66ec91","#bef562","#fff69a"],ht=["#ac466e","#e24c63","#ff7548","#ffa344","#ffdf89"],kt=["#f25169","#ff9c69","#e4ddaa","#55d6aa","#53c8ff"];function Gt(st){let mt=f==="kd",Tt=f==="kills",Ht=Tt?"kills":"deaths";Y.clear();for(let[R,w,H,Z,j,G]of st.Combat||[]){if(h&&H!==h)continue;let dt=z.checked?G:j;if(!dt)continue;let it=Math.floor(R*50/u),yt=Math.floor(w*50/u),Vt=it+","+yt,lt=Y.get(Vt)||{i:it,j:yt,kills:0,deaths:0};lt[Z===0?"kills":"deaths"]+=dt,Y.set(Vt,lt)}let U=0,$t=0,Pt=0,gt=0;for(let[R,w]of Y){if(nt.checked&&w.kills+w.deaths<3){Y.delete(R);continue}U+=w.kills,$t+=w.deaths,Pt=Math.max(Pt,w[Ht])}let pt=mt?kt:Tt?at:ht,Dt=mt?["0","< 1","= 1","> 1","0 D"]:["1","2","3","4","5+"];n("Key").innerHTML=pt.map((R,w)=>'<span style="border-color:'+R+'">'+Dt[w]+"</span>").join(""),n("Metric").textContent=mt?"Kills per death":Tt?"Kills by attacker location":"Deaths by victim location",n("Note").textContent=mt?"Cells show kills / deaths. Blue means no deaths. Faded cells have only 1\u20132 events.":Tt?"Ground vehicle position at kill time. Team kills excluded.":"Where player ground vehicles were destroyed.";let rt=u*v;r.save();for(let R of Y.values()){let{i:w,j:H,kills:Z,deaths:j}=R;if(!mt&&!R[Ht])continue;let G=j?Z>j?3:Z===j?2:Z?1:0:4,dt=P(w*u),it=E((H+1)*u);r.globalAlpha=mt&&Z+j<3?.58:.88,r.fillStyle=pt[mt?G:Math.min(4,R[Ht]-1)],r.fillRect(dt+.6,it+.6,rt-1.2,rt-1.2),gt++,rt>=(mt?24:20)&&k.push([dt+rt/2,it+rt/2,mt?Z+"/"+j:String(R[Ht])])}r.restore(),n("Summary").textContent=gt?(mt?U+" kills \xB7 "+$t+" deaths":(Tt?U:$t)+" "+Ht+" \xB7 Peak "+Pt)+" \xB7 "+gt+" cells":"No matching cells"}function K(){if(!l||!e.open)return;let st=s.clientWidth,mt=s.clientHeight,Tt=window.devicePixelRatio;s.width=st*Tt,s.height=mt*Tt,r.scale(Tt,Tt);let Ht=!n("Combat").hidden;if(v=Math.min(st,Ht?mt-65:mt)/m*p,x=st/2+_,S=mt/2+b,!st||mt<=65)return;let U=m*v*1.8;r.drawImage(c,x-U/2,S-U/2,U,U),r.strokeStyle="#adcbd525",r.lineWidth=1;let $t=v>1.2?100:250;r.beginPath();for(let gt=Math.floor((y-x/v)/$t)*$t;P(gt)<st;gt+=$t)r.moveTo(P(gt),0),r.lineTo(P(gt),mt);for(let gt=Math.floor((g+(S-mt)/v)/$t)*$t;E(gt)>0;gt+=$t)r.moveTo(0,E(gt)),r.lineTo(st,E(gt));if(r.stroke(),k.length=0,f==="density"){let gt=0;M.clear();for(let[pt,Dt,rt,R]of l.Cells||[]){let w=T([rt,R]);gt=Math.max(gt,w),M.set(pt+","+Dt,w)}n("Peak").textContent=ga(gt),n("Mid").textContent=ga(gt/4),r.globalAlpha=.86;for(let[pt,Dt,rt,R]of l.Cells||[]){let w=T([rt,R]);w&&(r.fillStyle=V[Math.round(255*Math.sqrt(w/gt))],r.fillRect(P(pt*25),E((Dt+1)*25),v*25,v*25))}r.globalAlpha=1,n("Summary").textContent=T(l.Spawns)+" ground spawns \xB7 "+T(l.Samples).toLocaleString("en")+" samples"}else if(f==="routes"){let gt=l.Routes.filter(pt=>!h||pt.Team===h);n("Summary").textContent=gt.length+" first-spawn routes",r.lineJoin=r.lineCap="round";for(let pt of gt){let Dt=pt.Points.filter(rt=>rt[2]<=d*1e3);r.beginPath(),Dt.forEach(([rt,R,w],H)=>{H===0||w-Dt[H-1][2]>2e3?r.moveTo(P(rt/100),E(R/100)):r.lineTo(P(rt/100),E(R/100))}),r.strokeStyle="#091623aa",r.lineWidth=4,r.stroke(),r.strokeStyle=ma[pt.Team],r.lineWidth=1.9,r.stroke();for(let[rt,R]of[Dt[0],Dt[Dt.length-1]].entries())r.beginPath(),r.arc(P(R[0]/100),E(R[1]/100),rt?3.6:4.2,0,Math.PI*2),r.fillStyle=rt?ma[pt.Team]:"#091727",r.fill(),r.strokeStyle=rt?"#081729":ma[pt.Team],r.lineWidth=1.6,r.stroke()}}else Gt(l);if(a.checked)for(let[gt,[pt,Dt]]of(l.Objectives||[]).entries()){r.save();let rt=P(pt),R=E(Dt),w=rt,H=R,Z=(j,G)=>!k.some(([dt,it])=>Math.abs(dt-j)<23&&Math.abs(it-G)<19);if(Ht&&!Z(rt,R)){t:for(let j=20;j<=96;j+=6)for(let G=0;G<16;G++){let dt=rt+j*Math.sin(G*Math.PI/8),it=R-j*Math.cos(G*Math.PI/8);if(Z(dt,it)){w=dt,H=it;break t}}r.beginPath(),r.moveTo(rt,R),r.lineTo(w,H),r.lineWidth=3,r.strokeStyle="#101728",r.stroke(),r.lineWidth=1,r.strokeStyle="white",r.stroke(),r.fillStyle="white",r.fillRect(rt-2,R-2,4,4)}r.translate(w,H),r.rotate(Math.PI/4),r.fillStyle="#0c1629ee",r.strokeStyle="#f6f6e1",r.lineWidth=1.5,r.fillRect(-10,-10,20,20),r.strokeRect(-10,-10,20,20),r.rotate(-Math.PI/4),r.textAlign="center",r.fillStyle="white",r.font="bold 12px Segoe UI",r.fillText(String.fromCharCode(65+gt),0,4),r.restore()}if(k.length){r.save(),r.textAlign="center",r.textBaseline="middle",r.font="bold "+(u*v<34?10:12)+"px Segoe UI",r.fillStyle="#fff",r.strokeStyle="#071623",r.lineWidth=3;for(let[gt,pt,Dt]of k)r.strokeText(Dt,gt,pt,u*v-3),r.fillText(Dt,gt,pt,u*v-3);r.restore()}let Pt=v>1?50:v>.5?100:250;r.fillStyle="#e9f3ff",r.font="12px Segoe UI",r.fillText(Pt+" m",18,mt-27),r.fillRect(18,mt-20,Pt*v,2)}function tt(){for(let[st,mt]of[["Layer",f],["Size",String(u)],["Teams",String(h)],["Time",String(d)]])n(st).querySelectorAll("button").forEach(Tt=>Tt.setAttribute("aria-pressed",String(Tt.value===mt)));n("Density").hidden=f!=="density",n("Opening").hidden=f!=="routes",n("Combat").hidden=f==="density"||f==="routes",n("Read").textContent="Scroll to zoom \xB7 Drag to pan",K()}function bt(){_=b=0,p=1,tt()}function ft(st,mt=s.clientWidth/2,Tt=s.clientHeight/2){let Ht=Math.min(8,Math.max(1,p*st));if(Ht===1){bt();return}_+=(mt-x)*(1-Ht/p),b+=(Tt-S)*(1-Ht/p),p=Ht,K()}async function Lt(){A?.abort(),A=new AbortController;let{signal:st}=A;l=void 0,s.width=1,n("Summary").textContent=n("Count").textContent="";let mt=n("Status");mt.hidden=!1,mt.textContent="Reading ground index\u2026";try{let Dt=function(rt,R){$t=Math.min($t,rt),Pt=Math.max(Pt,rt),gt=Math.min(gt,R),pt=Math.max(pt,R)},Tt="/api/ground-map/"+encodeURIComponent(i.manifest.source.sessionId)+"?scope="+o.value,Ht=await fetch(Tt,{signal:st});if(!Ht.ok)throw Error();let U=await Ht.json();if(st.aborted)return;let $t=1/0,Pt=-1/0,gt=1/0,pt=-1/0;for(let[rt,R]of U.Cells||[])Dt(rt*25,R*25),Dt((rt+1)*25,(R+1)*25);for(let[rt,R]of U.Combat||[])Dt(rt*50,R*50),Dt((rt+1)*50,(R+1)*50);for(let[rt,R]of U.Objectives||[])Dt(rt,R);for(let rt of U.Routes||[])for(let[R,w]of rt.Points)Dt(R/100,w/100);if(!Number.isFinite($t))throw Error();y=($t+Pt)/2,g=(gt+pt)/2,m=Math.max(Pt-$t,pt-gt,300)*1.12,c=qd(i,y,g,m*1.8),mt.hidden=!0,n("Count").textContent=U.Matches+" indexed match"+(U.Matches===1?"":"es")+(i.terrain?"":" \xB7 No terrain"),l=U,bt()}catch{if(st.aborted)return;mt.textContent="Ground data unavailable. Indexing may still be running. ";let Tt=document.createElement("button");Tt.textContent="Retry",Tt.onclick=Lt,mt.append(Tt)}}n("Layer").querySelectorAll("button").forEach(st=>st.onclick=()=>{f=st.value,tt()}),n("Size").querySelectorAll("button").forEach(st=>st.onclick=()=>{u=+st.value,tt()}),z.onchange=nt.onchange=tt,n("Teams").querySelectorAll("button").forEach(st=>st.onclick=()=>{h=+st.value,tt()}),n("Time").querySelectorAll("button").forEach(st=>st.onclick=()=>{d=+st.value,tt()}),n("Zoom").querySelectorAll("button").forEach((st,mt)=>st.onclick=()=>mt===2?bt():ft(mt?1/1.5:1.5)),s.onwheel=st=>{st.preventDefault(),ft(st.deltaY<0?1.25:.8,st.offsetX,st.offsetY)},s.onpointerdown=st=>s.setPointerCapture(st.pointerId),s.onpointermove=st=>{if(!l)return;if(s.hasPointerCapture(st.pointerId)){let Pt=m*v*.4;_=Math.min(Pt,Math.max(-Pt,_+st.movementX)),b=Math.min(Pt,Math.max(-Pt,b+st.movementY)),K()}let mt=y+(st.offsetX-x)/v,Tt=g-(st.offsetY-S)/v,Ht=M.get(Math.floor(mt/25)+","+Math.floor(Tt/25))||0,U=Y.get(Math.floor(mt/u)+","+Math.floor(Tt/u)),$t=f==="routes"?"":f==="density"?ga(Ht):U?U.kills+" K \xB7 "+U.deaths+" D \xB7 "+(U.deaths?"K/D "+(U.kills/U.deaths).toFixed(2):"No deaths"):"No events shown";n("Read").textContent=($t?$t+"  \xB7  ":"")+Math.round(mt)+" E   "+Math.round(Tt)+" N"},s.onpointerleave=()=>n("Read").textContent="Scroll to zoom \xB7 Drag to pan",o.onchange=Lt,a.onchange=K,n("Close").onclick=()=>e.close();let Bt=new ResizeObserver(K);Bt.observe(s),e.onclose=()=>{A.abort(),Bt.disconnect(),e.innerHTML="",e.onclose=null},tt(),Lt()}var Fi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},ki={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Zd=0,ah=1,Kd=2;var bu=1,Jd=2,Wn=3,mi=0,Ze=1,Ae=2,fi=0,ls=1,lh=2,ch=3,hh=4,$d=5,Ci=100,jd=101,Qd=102,tf=103,ef=104,nf=200,sf=201,rf=202,of=203,Za=204,Ka=205,af=206,lf=207,cf=208,hf=209,uf=210,df=211,ff=212,pf=213,mf=214,Ja=0,$a=1,ja=2,ds=3,Qa=4,tl=5,el=6,nl=7,pc=0,gf=1,yf=2,pi=0,vf=1,xf=2,_f=3,bf=4,Mf=5,Sf=6,Ef=7;var Mu=300,fs=301,ps=302,il=303,sl=304,Bo=306,rl=1e3,Pi=1001,ol=1002,en=1003,wf=1004;var wr=1005;var An=1006,ya=1007;var Ii=1008;var Zn=1009,Su=1010,Eu=1011,tr=1012,mc=1013,Li=1014,Cn=1015,lr=1016,gc=1017,yc=1018,ms=1020,wu=35902,Tu=1021,Au=1022,xn=1023,Cu=1024,Ru=1025,cs=1026,gs=1027,vc=1028,xc=1029,Pu=1030,_c=1031;var bc=1033,eo=33776,no=33777,io=33778,so=33779,al=35840,ll=35841,cl=35842,hl=35843,ul=36196,dl=37492,fl=37496,pl=37808,ml=37809,gl=37810,yl=37811,vl=37812,xl=37813,_l=37814,bl=37815,Ml=37816,Sl=37817,El=37818,wl=37819,Tl=37820,Al=37821,ro=36492,Cl=36494,Rl=36495,Iu=36283,Pl=36284,Il=36285,Ll=36286;var oo=2300,Dl=2301,va=2302,uh=2400,dh=2401,fh=2402;var Tf=3200,Af=3201;var Lu=0,Cf=1,ui="",Xe="srgb",Ms="srgb-linear",zo="linear",pe="srgb";var Vi=7680;var ph=519,Rf=512,Pf=513,If=514,Du=515,Lf=516,Df=517,Uf=518,Nf=519,Ul=35044,Ss=35048;var mh="300 es",Xn=2e3,ao=2001,Kn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],gh=1234567,$s=Math.PI/180,er=180/Math.PI;function Yn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]).toLowerCase()}function Be(i,t,e){return Math.max(t,Math.min(e,i))}function Mc(i,t){return(i%t+t)%t}function Ff(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function kf(i,t,e){return i!==t?(e-i)/(t-i):0}function js(i,t,e){return(1-e)*i+e*t}function Of(i,t,e,n){return js(i,t,1-Math.exp(-e*n))}function Bf(i,t=1){return t-Math.abs(Mc(i,t*2)-t)}function zf(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Hf(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Vf(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Gf(i,t){return i+Math.random()*(t-i)}function Wf(i){return i*(.5-Math.random())}function Xf(i){i!==void 0&&(gh=i);let t=gh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Yf(i){return i*$s}function qf(i){return i*er}function Zf(i){return(i&i-1)===0&&i!==0}function Kf(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Jf(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function $f(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),d=r((t-n)/2),f=a((t-n)/2),u=r((n-t)/2),y=a((n-t)/2);switch(s){case"XYX":i.set(o*h,l*d,l*f,o*c);break;case"YZY":i.set(l*f,o*h,l*d,o*c);break;case"ZXZ":i.set(l*d,l*f,o*h,o*c);break;case"XZX":i.set(o*h,l*y,l*u,o*c);break;case"YXY":i.set(l*u,o*h,l*y,o*c);break;case"ZYZ":i.set(l*y,l*u,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function vn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function de(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Uu={DEG2RAD:$s,RAD2DEG:er,generateUUID:Yn,clamp:Be,euclideanModulo:Mc,mapLinear:Ff,inverseLerp:kf,lerp:js,damp:Of,pingpong:Bf,smoothstep:zf,smootherstep:Hf,randInt:Vf,randFloat:Gf,randFloatSpread:Wf,seededRandom:Xf,degToRad:Yf,radToDeg:qf,isPowerOfTwo:Zf,ceilPowerOfTwo:Kf,floorPowerOfTwo:Jf,setQuaternionFromProperEuler:$f,normalize:de,denormalize:vn},Rt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Be(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Kt=class i{constructor(t,e,n,s,r,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],u=n[5],y=n[8],g=s[0],m=s[3],p=s[6],_=s[1],b=s[4],v=s[7],x=s[2],S=s[5],A=s[8];return r[0]=a*g+o*_+l*x,r[3]=a*m+o*b+l*S,r[6]=a*p+o*v+l*A,r[1]=c*g+h*_+d*x,r[4]=c*m+h*b+d*S,r[7]=c*p+h*v+d*A,r[2]=f*g+u*_+y*x,r[5]=f*m+u*b+y*S,r[8]=f*p+u*v+y*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,f=o*l-h*r,u=c*r-a*l,y=e*d+n*f+s*u;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/y;return t[0]=d*g,t[1]=(s*c-h*n)*g,t[2]=(o*n-s*a)*g,t[3]=f*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-o*e)*g,t[6]=u*g,t[7]=(n*l-c*e)*g,t[8]=(a*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(xa.makeScale(t,e)),this}rotate(t){return this.premultiply(xa.makeRotation(-t)),this}translate(t,e){return this.premultiply(xa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},xa=new Kt;function Nu(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function lo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function jf(){let i=lo("canvas");return i.style.display="block",i}var yh={};function Ks(i){i in yh||(yh[i]=!0,console.warn(i))}function Qf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function tp(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ep(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ie={enabled:!0,workingColorSpace:Ms,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===pe&&(i.r=qn(i.r),i.g=qn(i.g),i.b=qn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===pe&&(i.r=hs(i.r),i.g=hs(i.g),i.b=hs(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===ui?zo:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function qn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function hs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var vh=[.64,.33,.3,.6,.15,.06],xh=[.2126,.7152,.0722],_h=[.3127,.329],bh=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mh=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);ie.define({[Ms]:{primaries:vh,whitePoint:_h,transfer:zo,toXYZ:bh,fromXYZ:Mh,luminanceCoefficients:xh,workingColorSpaceConfig:{unpackColorSpace:Xe},outputColorSpaceConfig:{drawingBufferColorSpace:Xe}},[Xe]:{primaries:vh,whitePoint:_h,transfer:pe,toXYZ:bh,fromXYZ:Mh,luminanceCoefficients:xh,outputColorSpaceConfig:{drawingBufferColorSpace:Xe}}});var Gi,Nl=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Gi===void 0&&(Gi=lo("canvas")),Gi.width=t.width,Gi.height=t.height;let n=Gi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Gi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=lo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=qn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(qn(e[n]/255)*255):e[n]=qn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},np=0,co=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:np++}),this.uuid=Yn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(_a(s[a].image)):r.push(_a(s[a]))}else r=_a(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function _a(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Nl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var ip=0,Ke=class i extends Kn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Pi,s=Pi,r=An,a=Ii,o=xn,l=Zn,c=i.DEFAULT_ANISOTROPY,h=ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=Yn(),this.name="",this.source=new co(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Rt(0,0),this.repeat=new Rt(1,1),this.center=new Rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Mu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case rl:t.x=t.x-Math.floor(t.x);break;case Pi:t.x=t.x<0?0:1;break;case ol:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case rl:t.y=t.y-Math.floor(t.y);break;case Pi:t.y=t.y<0?0:1;break;case ol:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=Mu;Ke.DEFAULT_ANISOTROPY=1;var Ee=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],u=l[5],y=l[9],g=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-g)<.01&&Math.abs(y-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+g)<.1&&Math.abs(y+m)<.1&&Math.abs(c+u+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,v=(u+1)/2,x=(p+1)/2,S=(h+f)/4,A=(d+g)/4,P=(y+m)/4;return b>v&&b>x?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=S/n,r=A/n):v>x?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=S/s,r=P/s):x<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(x),n=A/r,s=P/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-y)*(m-y)+(d-g)*(d-g)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-y)/_,this.y=(d-g)/_,this.z=(f-h)/_,this.w=Math.acos((c+u+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Fl=class extends Kn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:An,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Ke(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new co(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Jn=class extends Fl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ho=class extends Ke{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var kl=class extends Ke{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var bn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],f=r[a+0],u=r[a+1],y=r[a+2],g=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(o===1){t[e+0]=f,t[e+1]=u,t[e+2]=y,t[e+3]=g;return}if(d!==g||l!==f||c!==u||h!==y){let m=1-o,p=l*f+c*u+h*y+d*g,_=p>=0?1:-1,b=1-p*p;if(b>Number.EPSILON){let x=Math.sqrt(b),S=Math.atan2(x,p*_);m=Math.sin(m*S)/x,o=Math.sin(o*S)/x}let v=o*_;if(l=l*m+f*v,c=c*m+u*v,h=h*m+y*v,d=d*m+g*v,m===1-o){let x=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=x,c*=x,h*=x,d*=x}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],f=r[a+1],u=r[a+2],y=r[a+3];return t[e]=o*y+h*d+l*u-c*f,t[e+1]=l*y+h*f+c*d-o*u,t[e+2]=c*y+h*u+o*f-l*d,t[e+3]=h*y-o*d-l*f-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),f=l(n/2),u=l(s/2),y=l(r/2);switch(a){case"XYZ":this._x=f*h*d+c*u*y,this._y=c*u*d-f*h*y,this._z=c*h*y+f*u*d,this._w=c*h*d-f*u*y;break;case"YXZ":this._x=f*h*d+c*u*y,this._y=c*u*d-f*h*y,this._z=c*h*y-f*u*d,this._w=c*h*d+f*u*y;break;case"ZXY":this._x=f*h*d-c*u*y,this._y=c*u*d+f*h*y,this._z=c*h*y+f*u*d,this._w=c*h*d-f*u*y;break;case"ZYX":this._x=f*h*d-c*u*y,this._y=c*u*d+f*h*y,this._z=c*h*y-f*u*d,this._w=c*h*d+f*u*y;break;case"YZX":this._x=f*h*d+c*u*y,this._y=c*u*d+f*h*y,this._z=c*h*y-f*u*d,this._w=c*h*d-f*u*y;break;case"XZY":this._x=f*h*d-c*u*y,this._y=c*u*d-f*h*y,this._z=c*h*y+f*u*d,this._w=c*h*d+f*u*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=n+o+d;if(f>0){let u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(a-s)*u}else if(n>o&&n>d){let u=2*Math.sqrt(1+n-o-d);this._w=(h-l)/u,this._x=.25*u,this._y=(s+a)/u,this._z=(r+c)/u}else if(o>d){let u=2*Math.sqrt(1+o-n-d);this._w=(r-c)/u,this._x=(s+a)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+d-n-o);this._w=(a-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Be(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let u=1-e;return this._w=u*a+e*this._w,this._x=u*n+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Sh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Sh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ba.copy(this).projectOnVector(t),this.sub(ba)}reflect(t){return this.sub(ba.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Be(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ba=new N,Sh=new bn,$n=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(pn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(pn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=pn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,pn):pn.fromBufferAttribute(r,a),pn.applyMatrix4(t.matrixWorld),this.expandByPoint(pn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Tr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Tr.copy(n.boundingBox)),Tr.applyMatrix4(t.matrixWorld),this.union(Tr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,pn),pn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bs),Ar.subVectors(this.max,Bs),Wi.subVectors(t.a,Bs),Xi.subVectors(t.b,Bs),Yi.subVectors(t.c,Bs),ri.subVectors(Xi,Wi),oi.subVectors(Yi,Xi),bi.subVectors(Wi,Yi);let e=[0,-ri.z,ri.y,0,-oi.z,oi.y,0,-bi.z,bi.y,ri.z,0,-ri.x,oi.z,0,-oi.x,bi.z,0,-bi.x,-ri.y,ri.x,0,-oi.y,oi.x,0,-bi.y,bi.x,0];return!Ma(e,Wi,Xi,Yi,Ar)||(e=[1,0,0,0,1,0,0,0,1],!Ma(e,Wi,Xi,Yi,Ar))?!1:(Cr.crossVectors(ri,oi),e=[Cr.x,Cr.y,Cr.z],Ma(e,Wi,Xi,Yi,Ar))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,pn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(pn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Bn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Bn=[new N,new N,new N,new N,new N,new N,new N,new N],pn=new N,Tr=new $n,Wi=new N,Xi=new N,Yi=new N,ri=new N,oi=new N,bi=new N,Bs=new N,Ar=new N,Cr=new N,Mi=new N;function Ma(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Mi.fromArray(i,r);let o=s.x*Math.abs(Mi.x)+s.y*Math.abs(Mi.y)+s.z*Math.abs(Mi.z),l=t.dot(Mi),c=e.dot(Mi),h=n.dot(Mi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var sp=new $n,zs=new N,Sa=new N,jn=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):sp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zs.subVectors(t,this.center);let e=zs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(zs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Sa.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zs.copy(t.center).add(Sa)),this.expandByPoint(zs.copy(t.center).sub(Sa))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},zn=new N,Ea=new N,Rr=new N,ai=new N,wa=new N,Pr=new N,Ta=new N,gi=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,zn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=zn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(zn.copy(this.origin).addScaledVector(this.direction,e),zn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Ea.copy(t).add(e).multiplyScalar(.5),Rr.copy(e).sub(t).normalize(),ai.copy(this.origin).sub(Ea);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Rr),o=ai.dot(this.direction),l=-ai.dot(Rr),c=ai.lengthSq(),h=Math.abs(1-a*a),d,f,u,y;if(h>0)if(d=a*l-o,f=a*o-l,y=r*h,d>=0)if(f>=-y)if(f<=y){let g=1/h;d*=g,f*=g,u=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;else f<=-y?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c):f<=y?(d=0,f=Math.min(Math.max(-r,-l),r),u=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),u=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Ea).addScaledVector(Rr,f),u}intersectSphere(t,e){zn.subVectors(t.center,this.origin);let n=zn.dot(this.direction),s=zn.dot(zn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(o=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,zn)!==null}intersectTriangle(t,e,n,s,r){wa.subVectors(e,t),Pr.subVectors(n,t),Ta.crossVectors(wa,Pr);let a=this.direction.dot(Ta),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ai.subVectors(this.origin,t);let l=o*this.direction.dot(Pr.crossVectors(ai,Pr));if(l<0)return null;let c=o*this.direction.dot(wa.cross(ai));if(c<0||l+c>a)return null;let h=-o*ai.dot(Ta);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},oe=class i{constructor(t,e,n,s,r,a,o,l,c,h,d,f,u,y,g,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,d,f,u,y,g,m)}set(t,e,n,s,r,a,o,l,c,h,d,f,u,y,g,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=d,p[14]=f,p[3]=u,p[7]=y,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/qi.setFromMatrixColumn(t,0).length(),r=1/qi.setFromMatrixColumn(t,1).length(),a=1/qi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let f=a*h,u=a*d,y=o*h,g=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=u+y*c,e[5]=f-g*c,e[9]=-o*l,e[2]=g-f*c,e[6]=y+u*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,u=l*d,y=c*h,g=c*d;e[0]=f+g*o,e[4]=y*o-u,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=u*o-y,e[6]=g+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,u=l*d,y=c*h,g=c*d;e[0]=f-g*o,e[4]=-a*d,e[8]=y+u*o,e[1]=u+y*o,e[5]=a*h,e[9]=g-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,u=a*d,y=o*h,g=o*d;e[0]=l*h,e[4]=y*c-u,e[8]=f*c+g,e[1]=l*d,e[5]=g*c+f,e[9]=u*c-y,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,u=a*c,y=o*l,g=o*c;e[0]=l*h,e[4]=g-f*d,e[8]=y*d+u,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=u*d+y,e[10]=f-g*d}else if(t.order==="XZY"){let f=a*l,u=a*c,y=o*l,g=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+g,e[5]=a*h,e[9]=u*d-y,e[2]=y*d-u,e[6]=o*h,e[10]=g*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(rp,t,op)}lookAt(t,e,n){let s=this.elements;return Qe.subVectors(t,e),Qe.lengthSq()===0&&(Qe.z=1),Qe.normalize(),li.crossVectors(n,Qe),li.lengthSq()===0&&(Math.abs(n.z)===1?Qe.x+=1e-4:Qe.z+=1e-4,Qe.normalize(),li.crossVectors(n,Qe)),li.normalize(),Ir.crossVectors(Qe,li),s[0]=li.x,s[4]=Ir.x,s[8]=Qe.x,s[1]=li.y,s[5]=Ir.y,s[9]=Qe.y,s[2]=li.z,s[6]=Ir.z,s[10]=Qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],u=n[13],y=n[2],g=n[6],m=n[10],p=n[14],_=n[3],b=n[7],v=n[11],x=n[15],S=s[0],A=s[4],P=s[8],E=s[12],M=s[1],T=s[5],L=s[9],I=s[13],D=s[2],V=s[6],k=s[10],Y=s[14],z=s[3],nt=s[7],at=s[11],ht=s[15];return r[0]=a*S+o*M+l*D+c*z,r[4]=a*A+o*T+l*V+c*nt,r[8]=a*P+o*L+l*k+c*at,r[12]=a*E+o*I+l*Y+c*ht,r[1]=h*S+d*M+f*D+u*z,r[5]=h*A+d*T+f*V+u*nt,r[9]=h*P+d*L+f*k+u*at,r[13]=h*E+d*I+f*Y+u*ht,r[2]=y*S+g*M+m*D+p*z,r[6]=y*A+g*T+m*V+p*nt,r[10]=y*P+g*L+m*k+p*at,r[14]=y*E+g*I+m*Y+p*ht,r[3]=_*S+b*M+v*D+x*z,r[7]=_*A+b*T+v*V+x*nt,r[11]=_*P+b*L+v*k+x*at,r[15]=_*E+b*I+v*Y+x*ht,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],u=t[14],y=t[3],g=t[7],m=t[11],p=t[15];return y*(+r*l*d-s*c*d-r*o*f+n*c*f+s*o*u-n*l*u)+g*(+e*l*u-e*c*f+r*a*f-s*a*u+s*c*h-r*l*h)+m*(+e*c*d-e*o*u-r*a*d+n*a*u+r*o*h-n*c*h)+p*(-s*o*h-e*l*d+e*o*f+s*a*d-n*a*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],u=t[11],y=t[12],g=t[13],m=t[14],p=t[15],_=d*m*c-g*f*c+g*l*u-o*m*u-d*l*p+o*f*p,b=y*f*c-h*m*c-y*l*u+a*m*u+h*l*p-a*f*p,v=h*g*c-y*d*c+y*o*u-a*g*u-h*o*p+a*d*p,x=y*d*l-h*g*l-y*o*f+a*g*f+h*o*m-a*d*m,S=e*_+n*b+s*v+r*x;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/S;return t[0]=_*A,t[1]=(g*f*r-d*m*r-g*s*u+n*m*u+d*s*p-n*f*p)*A,t[2]=(o*m*r-g*l*r+g*s*c-n*m*c-o*s*p+n*l*p)*A,t[3]=(d*l*r-o*f*r-d*s*c+n*f*c+o*s*u-n*l*u)*A,t[4]=b*A,t[5]=(h*m*r-y*f*r+y*s*u-e*m*u-h*s*p+e*f*p)*A,t[6]=(y*l*r-a*m*r-y*s*c+e*m*c+a*s*p-e*l*p)*A,t[7]=(a*f*r-h*l*r+h*s*c-e*f*c-a*s*u+e*l*u)*A,t[8]=v*A,t[9]=(y*d*r-h*g*r-y*n*u+e*g*u+h*n*p-e*d*p)*A,t[10]=(a*g*r-y*o*r+y*n*c-e*g*c-a*n*p+e*o*p)*A,t[11]=(h*o*r-a*d*r-h*n*c+e*d*c+a*n*u-e*o*u)*A,t[12]=x*A,t[13]=(h*g*s-y*d*s+y*n*f-e*g*f-h*n*m+e*d*m)*A,t[14]=(y*o*s-a*g*s-y*n*l+e*g*l+a*n*m-e*o*m)*A,t[15]=(a*d*s-h*o*s+h*n*l-e*d*l-a*n*f+e*o*f)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,f=r*c,u=r*h,y=r*d,g=a*h,m=a*d,p=o*d,_=l*c,b=l*h,v=l*d,x=n.x,S=n.y,A=n.z;return s[0]=(1-(g+p))*x,s[1]=(u+v)*x,s[2]=(y-b)*x,s[3]=0,s[4]=(u-v)*S,s[5]=(1-(f+p))*S,s[6]=(m+_)*S,s[7]=0,s[8]=(y+b)*A,s[9]=(m-_)*A,s[10]=(1-(f+g))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=qi.set(s[0],s[1],s[2]).length(),a=qi.set(s[4],s[5],s[6]).length(),o=qi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],mn.copy(this);let c=1/r,h=1/a,d=1/o;return mn.elements[0]*=c,mn.elements[1]*=c,mn.elements[2]*=c,mn.elements[4]*=h,mn.elements[5]*=h,mn.elements[6]*=h,mn.elements[8]*=d,mn.elements[9]*=d,mn.elements[10]*=d,e.setFromRotationMatrix(mn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=Xn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),u,y;if(o===Xn)u=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===ao)u=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=u,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Xn){let l=this.elements,c=1/(e-t),h=1/(n-s),d=1/(a-r),f=(e+t)*c,u=(n+s)*h,y,g;if(o===Xn)y=(a+r)*d,g=-2*d;else if(o===ao)y=r*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-u,l[2]=0,l[6]=0,l[10]=g,l[14]=-y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},qi=new N,mn=new oe,rp=new N(0,0,0),op=new N(1,1,1),li=new N,Ir=new N,Qe=new N,Eh=new oe,wh=new bn,Rn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(Be(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Be(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Be(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Be(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Be(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,u));break;case"XZY":this._z=Math.asin(-Be(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Eh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Eh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return wh.setFromEuler(this),this.setFromQuaternion(wh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Rn.DEFAULT_ORDER="XYZ";var nr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},ap=0,Th=new N,Zi=new bn,Hn=new oe,Lr=new N,Hs=new N,lp=new N,cp=new bn,Ah=new N(1,0,0),Ch=new N(0,1,0),Rh=new N(0,0,1),Ph={type:"added"},hp={type:"removed"},Ki={type:"childadded",child:null},Aa={type:"childremoved",child:null},De=class i extends Kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ap++}),this.uuid=Yn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new N,e=new Rn,n=new bn,s=new N(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new oe},normalMatrix:{value:new Kt}}),this.matrix=new oe,this.matrixWorld=new oe,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new nr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Zi.setFromAxisAngle(t,e),this.quaternion.multiply(Zi),this}rotateOnWorldAxis(t,e){return Zi.setFromAxisAngle(t,e),this.quaternion.premultiply(Zi),this}rotateX(t){return this.rotateOnAxis(Ah,t)}rotateY(t){return this.rotateOnAxis(Ch,t)}rotateZ(t){return this.rotateOnAxis(Rh,t)}translateOnAxis(t,e){return Th.copy(t).applyQuaternion(this.quaternion),this.position.add(Th.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ah,t)}translateY(t){return this.translateOnAxis(Ch,t)}translateZ(t){return this.translateOnAxis(Rh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Lr.copy(t):Lr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Hs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt(Hs,Lr,this.up):Hn.lookAt(Lr,Hs,this.up),this.quaternion.setFromRotationMatrix(Hn),s&&(Hn.extractRotation(s.matrixWorld),Zi.setFromRotationMatrix(Hn),this.quaternion.premultiply(Zi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ph),Ki.child=t,this.dispatchEvent(Ki),Ki.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(hp),Aa.child=t,this.dispatchEvent(Aa),Aa.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Hn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Hn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ph),Ki.child=t,this.dispatchEvent(Ki),Ki.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hs,t,lp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Hs,cp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),f=a(t.skeletons),u=a(t.animations),y=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),u.length>0&&(n.animations=u),y.length>0&&(n.nodes=y)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};De.DEFAULT_UP=new N(0,1,0);De.DEFAULT_MATRIX_AUTO_UPDATE=!0;De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var gn=new N,Vn=new N,Ca=new N,Gn=new N,Ji=new N,$i=new N,Ih=new N,Ra=new N,Pa=new N,Ia=new N,La=new Ee,Da=new Ee,Ua=new Ee,di=class i{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),gn.subVectors(t,e),s.cross(gn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){gn.subVectors(s,e),Vn.subVectors(n,e),Ca.subVectors(t,e);let a=gn.dot(gn),o=gn.dot(Vn),l=gn.dot(Ca),c=Vn.dot(Vn),h=Vn.dot(Ca),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let f=1/d,u=(c*l-o*h)*f,y=(a*h-o*l)*f;return r.set(1-u-y,y,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Gn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Gn.x),l.addScaledVector(a,Gn.y),l.addScaledVector(o,Gn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return La.setScalar(0),Da.setScalar(0),Ua.setScalar(0),La.fromBufferAttribute(t,e),Da.fromBufferAttribute(t,n),Ua.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(La,r.x),a.addScaledVector(Da,r.y),a.addScaledVector(Ua,r.z),a}static isFrontFacing(t,e,n,s){return gn.subVectors(n,e),Vn.subVectors(t,e),gn.cross(Vn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return gn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),gn.cross(Vn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Ji.subVectors(s,n),$i.subVectors(r,n),Ra.subVectors(t,n);let l=Ji.dot(Ra),c=$i.dot(Ra);if(l<=0&&c<=0)return e.copy(n);Pa.subVectors(t,s);let h=Ji.dot(Pa),d=$i.dot(Pa);if(h>=0&&d<=h)return e.copy(s);let f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(Ji,a);Ia.subVectors(t,r);let u=Ji.dot(Ia),y=$i.dot(Ia);if(y>=0&&u<=y)return e.copy(r);let g=u*c-l*y;if(g<=0&&c>=0&&y<=0)return o=c/(c-y),e.copy(n).addScaledVector($i,o);let m=h*y-u*d;if(m<=0&&d-h>=0&&u-y>=0)return Ih.subVectors(r,s),o=(d-h)/(d-h+(u-y)),e.copy(s).addScaledVector(Ih,o);let p=1/(m+g+f);return a=g*p,o=f*p,e.copy(n).addScaledVector(Ji,a).addScaledVector($i,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Fu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ci={h:0,s:0,l:0},Dr={h:0,s:0,l:0};function Na(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var It=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ie.workingColorSpace){if(t=Mc(t,1),e=Be(e,0,1),n=Be(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Na(a,r,t+1/3),this.g=Na(a,r,t),this.b=Na(a,r,t-1/3)}return ie.toWorkingColorSpace(this,s),this}setStyle(t,e=Xe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Xe){let n=Fu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=qn(t.r),this.g=qn(t.g),this.b=qn(t.b),this}copyLinearToSRGB(t){return this.r=hs(t.r),this.g=hs(t.g),this.b=hs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Xe){return ie.fromWorkingColorSpace(Oe.copy(this),t),Math.round(Be(Oe.r*255,0,255))*65536+Math.round(Be(Oe.g*255,0,255))*256+Math.round(Be(Oe.b*255,0,255))}getHexString(t=Xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.fromWorkingColorSpace(Oe.copy(this),e);let n=Oe.r,s=Oe.g,r=Oe.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ie.workingColorSpace){return ie.fromWorkingColorSpace(Oe.copy(this),e),t.r=Oe.r,t.g=Oe.g,t.b=Oe.b,t}getStyle(t=Xe){ie.fromWorkingColorSpace(Oe.copy(this),t);let e=Oe.r,n=Oe.g,s=Oe.b;return t!==Xe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ci),this.setHSL(ci.h+t,ci.s+e,ci.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ci),t.getHSL(Dr);let n=js(ci.h,Dr.h,e),s=js(ci.s,Dr.s,e),r=js(ci.l,Dr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Oe=new It;It.NAMES=Fu;var up=0,Pn=class extends Kn{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:up++}),this.uuid=Yn(),this.name="",this.blending=ls,this.side=mi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Za,this.blendDst=Ka,this.blendEquation=Ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=ds,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ph,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Vi,this.stencilZFail=Vi,this.stencilZPass=Vi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ls&&(n.blending=this.blending),this.side!==mi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Za&&(n.blendSrc=this.blendSrc),this.blendDst!==Ka&&(n.blendDst=this.blendDst),this.blendEquation!==Ci&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ds&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ph&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Vi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Vi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Vi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ze=class extends Pn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.combine=pc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Te=new N,Ur=new Rt,ee=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ul,this.updateRanges=[],this.gpuType=Cn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ur.fromBufferAttribute(this,e),Ur.applyMatrix3(t),this.setXY(e,Ur.x,Ur.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.applyMatrix3(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.applyMatrix4(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.applyNormalMatrix(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Te.fromBufferAttribute(this,e),Te.transformDirection(t),this.setXYZ(e,Te.x,Te.y,Te.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=vn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=de(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=vn(e,this.array)),e}setX(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=vn(e,this.array)),e}setY(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=vn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=vn(e,this.array)),e}setW(t,e){return this.normalized&&(e=de(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),n=de(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),n=de(n,this.array),s=de(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=de(e,this.array),n=de(n,this.array),s=de(s,this.array),r=de(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ul&&(t.usage=this.usage),t}};var uo=class extends ee{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var fo=class extends ee{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ye=class extends ee{constructor(t,e,n){super(new Float32Array(t),e,n)}},dp=0,an=new oe,Fa=new De,ji=new N,tn=new $n,Vs=new $n,Ie=new N,me=class i extends Kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dp++}),this.uuid=Yn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Nu(t)?fo:uo)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return an.makeRotationFromQuaternion(t),this.applyMatrix4(an),this}rotateX(t){return an.makeRotationX(t),this.applyMatrix4(an),this}rotateY(t){return an.makeRotationY(t),this.applyMatrix4(an),this}rotateZ(t){return an.makeRotationZ(t),this.applyMatrix4(an),this}translate(t,e,n){return an.makeTranslation(t,e,n),this.applyMatrix4(an),this}scale(t,e,n){return an.makeScale(t,e,n),this.applyMatrix4(an),this}lookAt(t){return Fa.lookAt(t),Fa.updateMatrix(),this.applyMatrix4(Fa.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ji).negate(),this.translate(ji.x,ji.y,ji.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ye(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $n);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];tn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ie.addVectors(this.boundingBox.min,tn.min),this.boundingBox.expandByPoint(Ie),Ie.addVectors(this.boundingBox.max,tn.max),this.boundingBox.expandByPoint(Ie)):(this.boundingBox.expandByPoint(tn.min),this.boundingBox.expandByPoint(tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let n=this.boundingSphere.center;if(tn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Vs.setFromBufferAttribute(o),this.morphTargetsRelative?(Ie.addVectors(tn.min,Vs.min),tn.expandByPoint(Ie),Ie.addVectors(tn.max,Vs.max),tn.expandByPoint(Ie)):(tn.expandByPoint(Vs.min),tn.expandByPoint(Vs.max))}tn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ie.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ie));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ie.fromBufferAttribute(o,c),l&&(ji.fromBufferAttribute(t,c),Ie.add(ji)),s=Math.max(s,n.distanceToSquared(Ie))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ee(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new N,l[P]=new N;let c=new N,h=new N,d=new N,f=new Rt,u=new Rt,y=new Rt,g=new N,m=new N;function p(P,E,M){c.fromBufferAttribute(n,P),h.fromBufferAttribute(n,E),d.fromBufferAttribute(n,M),f.fromBufferAttribute(r,P),u.fromBufferAttribute(r,E),y.fromBufferAttribute(r,M),h.sub(c),d.sub(c),u.sub(f),y.sub(f);let T=1/(u.x*y.y-y.x*u.y);isFinite(T)&&(g.copy(h).multiplyScalar(y.y).addScaledVector(d,-u.y).multiplyScalar(T),m.copy(d).multiplyScalar(u.x).addScaledVector(h,-y.x).multiplyScalar(T),o[P].add(g),o[E].add(g),o[M].add(g),l[P].add(m),l[E].add(m),l[M].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let P=0,E=_.length;P<E;++P){let M=_[P],T=M.start,L=M.count;for(let I=T,D=T+L;I<D;I+=3)p(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let b=new N,v=new N,x=new N,S=new N;function A(P){x.fromBufferAttribute(s,P),S.copy(x);let E=o[P];b.copy(E),b.sub(x.multiplyScalar(x.dot(E))).normalize(),v.crossVectors(S,E);let T=v.dot(l[P])<0?-1:1;a.setXYZW(P,b.x,b.y,b.z,T)}for(let P=0,E=_.length;P<E;++P){let M=_[P],T=M.start,L=M.count;for(let I=T,D=T+L;I<D;I+=3)A(t.getX(I+0)),A(t.getX(I+1)),A(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ee(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,u=n.count;f<u;f++)n.setXYZ(f,0,0,0);let s=new N,r=new N,a=new N,o=new N,l=new N,c=new N,h=new N,d=new N;if(t)for(let f=0,u=t.count;f<u;f+=3){let y=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,y),r.fromBufferAttribute(e,g),a.fromBufferAttribute(e,m),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,y),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(y,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,u=e.count;f<u;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ie.fromBufferAttribute(t,e),Ie.normalize(),t.setXYZ(e,Ie.x,Ie.y,Ie.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,d=o.normalized,f=new c.constructor(l.length*h),u=0,y=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?u=l[g]*o.data.stride+o.offset:u=l[g]*h;for(let p=0;p<h;p++)f[y++]=c[u++]}return new ee(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let f=c[h],u=t(f,n);l.push(u)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){let u=c[d];h.push(u.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Lh=new oe,Si=new gi,Nr=new jn,Dh=new N,Fr=new N,kr=new N,Or=new N,ka=new N,Br=new N,Uh=new N,zr=new N,re=class extends De{constructor(t=new me,e=new ze){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Br.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],d=r[l];h!==0&&(ka.fromBufferAttribute(d,t),a?Br.addScaledVector(ka,h):Br.addScaledVector(ka.sub(e),h))}e.add(Br)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Nr.copy(n.boundingSphere),Nr.applyMatrix4(r),Si.copy(t.ray).recast(t.near),!(Nr.containsPoint(Si.origin)===!1&&(Si.intersectSphere(Nr,Dh)===null||Si.origin.distanceToSquared(Dh)>(t.far-t.near)**2))&&(Lh.copy(r).invert(),Si.copy(t.ray).applyMatrix4(Lh),!(n.boundingBox!==null&&Si.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Si)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,u=r.drawRange;if(o!==null)if(Array.isArray(a))for(let y=0,g=f.length;y<g;y++){let m=f[y],p=a[m.materialIndex],_=Math.max(m.start,u.start),b=Math.min(o.count,Math.min(m.start+m.count,u.start+u.count));for(let v=_,x=b;v<x;v+=3){let S=o.getX(v),A=o.getX(v+1),P=o.getX(v+2);s=Hr(this,p,t,n,c,h,d,S,A,P),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let y=Math.max(0,u.start),g=Math.min(o.count,u.start+u.count);for(let m=y,p=g;m<p;m+=3){let _=o.getX(m),b=o.getX(m+1),v=o.getX(m+2);s=Hr(this,a,t,n,c,h,d,_,b,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let y=0,g=f.length;y<g;y++){let m=f[y],p=a[m.materialIndex],_=Math.max(m.start,u.start),b=Math.min(l.count,Math.min(m.start+m.count,u.start+u.count));for(let v=_,x=b;v<x;v+=3){let S=v,A=v+1,P=v+2;s=Hr(this,p,t,n,c,h,d,S,A,P),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let y=Math.max(0,u.start),g=Math.min(l.count,u.start+u.count);for(let m=y,p=g;m<p;m+=3){let _=m,b=m+1,v=m+2;s=Hr(this,a,t,n,c,h,d,_,b,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function fp(i,t,e,n,s,r,a,o){let l;if(t.side===Ze?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===mi,o),l===null)return null;zr.copy(o),zr.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(zr);return c<e.near||c>e.far?null:{distance:c,point:zr.clone(),object:i}}function Hr(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Fr),i.getVertexPosition(l,kr),i.getVertexPosition(c,Or);let h=fp(i,t,e,n,Fr,kr,Or,Uh);if(h){let d=new N;di.getBarycoord(Uh,Fr,kr,Or,d),s&&(h.uv=di.getInterpolatedAttribute(s,o,l,c,d,new Rt)),r&&(h.uv1=di.getInterpolatedAttribute(r,o,l,c,d,new Rt)),a&&(h.normal=di.getInterpolatedAttribute(a,o,l,c,d,new N),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new N,materialIndex:0};di.getNormal(Fr,kr,Or,f.normal),h.face=f,h.barycoord=d}return h}var Qn=class i extends me{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],f=0,u=0;y("z","y","x",-1,-1,n,e,t,a,r,0),y("z","y","x",1,-1,n,e,-t,a,r,1),y("x","z","y",1,1,t,n,e,s,a,2),y("x","z","y",1,-1,t,n,-e,s,a,3),y("x","y","z",1,-1,t,e,n,s,r,4),y("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ye(c,3)),this.setAttribute("normal",new ye(h,3)),this.setAttribute("uv",new ye(d,2));function y(g,m,p,_,b,v,x,S,A,P,E){let M=v/A,T=x/P,L=v/2,I=x/2,D=S/2,V=A+1,k=P+1,Y=0,z=0,nt=new N;for(let at=0;at<k;at++){let ht=at*T-I;for(let kt=0;kt<V;kt++){let Gt=kt*M-L;nt[g]=Gt*_,nt[m]=ht*b,nt[p]=D,c.push(nt.x,nt.y,nt.z),nt[g]=0,nt[m]=0,nt[p]=S>0?1:-1,h.push(nt.x,nt.y,nt.z),d.push(kt/A),d.push(1-at/P),Y+=1}}for(let at=0;at<P;at++)for(let ht=0;ht<A;ht++){let kt=f+ht+V*at,Gt=f+ht+V*(at+1),K=f+(ht+1)+V*(at+1),tt=f+(ht+1)+V*at;l.push(kt,Gt,tt),l.push(Gt,K,tt),z+=6}o.addGroup(u,z,E),u+=z,f+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ys(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function We(i){let t={};for(let e=0;e<i.length;e++){let n=ys(i[e]);for(let s in n)t[s]=n[s]}return t}function pp(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function ku(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}var mp={clone:ys,merge:We},gp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nn=class extends Pn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gp,this.fragmentShader=yp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ys(t.uniforms),this.uniformsGroups=pp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},po=class extends De{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new oe,this.projectionMatrix=new oe,this.projectionMatrixInverse=new oe,this.coordinateSystem=Xn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},hi=new N,Nh=new Rt,Fh=new Rt,Ye=class extends po{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=er*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan($s*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return er*2*Math.atan(Math.tan($s*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(hi.x,hi.y).multiplyScalar(-t/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hi.x,hi.y).multiplyScalar(-t/hi.z)}getViewSize(t,e){return this.getViewBounds(t,Nh,Fh),e.subVectors(Fh,Nh)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan($s*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qi=-90,ts=1,Ol=class extends De{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ye(Qi,ts,t,e);s.layers=this.layers,this.add(s);let r=new Ye(Qi,ts,t,e);r.layers=this.layers,this.add(r);let a=new Ye(Qi,ts,t,e);a.layers=this.layers,this.add(a);let o=new Ye(Qi,ts,t,e);o.layers=this.layers,this.add(o);let l=new Ye(Qi,ts,t,e);l.layers=this.layers,this.add(l);let c=new Ye(Qi,ts,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Xn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ao)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),y=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,f,u),t.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},mo=class extends Ke{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:fs,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Bl=class extends Jn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new mo(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:An}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Qn(5,5,5),r=new nn({name:"CubemapFromEquirect",uniforms:ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ze,blending:fi});r.uniforms.tEquirect.value=e;let a=new re(s,r),o=e.minFilter;return e.minFilter===Ii&&(e.minFilter=An),new Ol(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Oa=new N,vp=new N,xp=new Kt,yn=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Oa.subVectors(n,e).cross(vp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Oa),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||xp.getNormalMatrix(t),s=this.coplanarPoint(Oa).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ei=new jn,Vr=new N,ir=class{constructor(t=new yn,e=new yn,n=new yn,s=new yn,r=new yn,a=new yn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Xn){let n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],d=s[6],f=s[7],u=s[8],y=s[9],g=s[10],m=s[11],p=s[12],_=s[13],b=s[14],v=s[15];if(n[0].setComponents(l-r,f-c,m-u,v-p).normalize(),n[1].setComponents(l+r,f+c,m+u,v+p).normalize(),n[2].setComponents(l+a,f+h,m+y,v+_).normalize(),n[3].setComponents(l-a,f-h,m-y,v-_).normalize(),n[4].setComponents(l-o,f-d,m-g,v-b).normalize(),e===Xn)n[5].setComponents(l+o,f+d,m+g,v+b).normalize();else if(e===ao)n[5].setComponents(o,d,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ei.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ei.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ei)}intersectsSprite(t){return Ei.center.set(0,0,0),Ei.radius=.7071067811865476,Ei.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ei)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Vr.x=s.normal.x>0?t.max.x:t.min.x,Vr.y=s.normal.y>0?t.max.y:t.min.y,Vr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Vr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Ou(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function _p(i){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,d=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),o.onUploadCallback();let u;if(c instanceof Float32Array)u=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)u=i.SHORT;else if(c instanceof Uint32Array)u=i.UNSIGNED_INT;else if(c instanceof Int32Array)u=i.INT;else if(c instanceof Int8Array)u=i.BYTE;else if(c instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:u,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,o),d.length===0)i.bufferSubData(c,0,h);else{d.sort((u,y)=>u.start-y.start);let f=0;for(let u=1;u<d.length;u++){let y=d[f],g=d[u];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++f,d[f]=g)}d.length=f+1;for(let u=0,y=d.length;u<y;u++){let g=d[u];i.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var vs=class i extends me{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=t/o,f=e/l,u=[],y=[],g=[],m=[];for(let p=0;p<h;p++){let _=p*f-a;for(let b=0;b<c;b++){let v=b*d-r;y.push(v,-_,0),g.push(0,0,1),m.push(b/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let _=0;_<o;_++){let b=_+c*p,v=_+c*(p+1),x=_+1+c*(p+1),S=_+1+c*p;u.push(b,v,S),u.push(v,x,S)}this.setIndex(u),this.setAttribute("position",new ye(y,3)),this.setAttribute("normal",new ye(g,3)),this.setAttribute("uv",new ye(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},bp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Sp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ep=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Tp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ap=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Cp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Rp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Pp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ip=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Dp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Up=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Np=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Fp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Op=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Hp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Vp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Gp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Wp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Xp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Yp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,qp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Zp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$p="gl_FragColor = linearToOutputTexel( gl_FragColor );",jp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Qp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,tm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,em=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,nm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,im=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,sm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,om=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,am=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,lm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,cm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,um=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,dm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,fm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,pm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,mm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,gm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ym=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,xm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,_m=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,bm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Mm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Em=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Tm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Am=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Cm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Rm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Pm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Im=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Lm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Um=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Nm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,km=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Om=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Bm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,zm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Gm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Wm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ym=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,qm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Km=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Jm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,$m=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,jm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,tg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,eg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ng=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ig=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,sg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,rg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,og=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ag=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,lg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ug=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,mg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,xg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,_g=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Eg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ag=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Rg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Pg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ig=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Dg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ug=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ng=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Og=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Hg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Vg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Kg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,$g=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,jg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jt={alphahash_fragment:bp,alphahash_pars_fragment:Mp,alphamap_fragment:Sp,alphamap_pars_fragment:Ep,alphatest_fragment:wp,alphatest_pars_fragment:Tp,aomap_fragment:Ap,aomap_pars_fragment:Cp,batching_pars_vertex:Rp,batching_vertex:Pp,begin_vertex:Ip,beginnormal_vertex:Lp,bsdfs:Dp,iridescence_fragment:Up,bumpmap_pars_fragment:Np,clipping_planes_fragment:Fp,clipping_planes_pars_fragment:kp,clipping_planes_pars_vertex:Op,clipping_planes_vertex:Bp,color_fragment:zp,color_pars_fragment:Hp,color_pars_vertex:Vp,color_vertex:Gp,common:Wp,cube_uv_reflection_fragment:Xp,defaultnormal_vertex:Yp,displacementmap_pars_vertex:qp,displacementmap_vertex:Zp,emissivemap_fragment:Kp,emissivemap_pars_fragment:Jp,colorspace_fragment:$p,colorspace_pars_fragment:jp,envmap_fragment:Qp,envmap_common_pars_fragment:tm,envmap_pars_fragment:em,envmap_pars_vertex:nm,envmap_physical_pars_fragment:fm,envmap_vertex:im,fog_vertex:sm,fog_pars_vertex:rm,fog_fragment:om,fog_pars_fragment:am,gradientmap_pars_fragment:lm,lightmap_pars_fragment:cm,lights_lambert_fragment:hm,lights_lambert_pars_fragment:um,lights_pars_begin:dm,lights_toon_fragment:pm,lights_toon_pars_fragment:mm,lights_phong_fragment:gm,lights_phong_pars_fragment:ym,lights_physical_fragment:vm,lights_physical_pars_fragment:xm,lights_fragment_begin:_m,lights_fragment_maps:bm,lights_fragment_end:Mm,logdepthbuf_fragment:Sm,logdepthbuf_pars_fragment:Em,logdepthbuf_pars_vertex:wm,logdepthbuf_vertex:Tm,map_fragment:Am,map_pars_fragment:Cm,map_particle_fragment:Rm,map_particle_pars_fragment:Pm,metalnessmap_fragment:Im,metalnessmap_pars_fragment:Lm,morphinstance_vertex:Dm,morphcolor_vertex:Um,morphnormal_vertex:Nm,morphtarget_pars_vertex:Fm,morphtarget_vertex:km,normal_fragment_begin:Om,normal_fragment_maps:Bm,normal_pars_fragment:zm,normal_pars_vertex:Hm,normal_vertex:Vm,normalmap_pars_fragment:Gm,clearcoat_normal_fragment_begin:Wm,clearcoat_normal_fragment_maps:Xm,clearcoat_pars_fragment:Ym,iridescence_pars_fragment:qm,opaque_fragment:Zm,packing:Km,premultiplied_alpha_fragment:Jm,project_vertex:$m,dithering_fragment:jm,dithering_pars_fragment:Qm,roughnessmap_fragment:tg,roughnessmap_pars_fragment:eg,shadowmap_pars_fragment:ng,shadowmap_pars_vertex:ig,shadowmap_vertex:sg,shadowmask_pars_fragment:rg,skinbase_vertex:og,skinning_pars_vertex:ag,skinning_vertex:lg,skinnormal_vertex:cg,specularmap_fragment:hg,specularmap_pars_fragment:ug,tonemapping_fragment:dg,tonemapping_pars_fragment:fg,transmission_fragment:pg,transmission_pars_fragment:mg,uv_pars_fragment:gg,uv_pars_vertex:yg,uv_vertex:vg,worldpos_vertex:xg,background_vert:_g,background_frag:bg,backgroundCube_vert:Mg,backgroundCube_frag:Sg,cube_vert:Eg,cube_frag:wg,depth_vert:Tg,depth_frag:Ag,distanceRGBA_vert:Cg,distanceRGBA_frag:Rg,equirect_vert:Pg,equirect_frag:Ig,linedashed_vert:Lg,linedashed_frag:Dg,meshbasic_vert:Ug,meshbasic_frag:Ng,meshlambert_vert:Fg,meshlambert_frag:kg,meshmatcap_vert:Og,meshmatcap_frag:Bg,meshnormal_vert:zg,meshnormal_frag:Hg,meshphong_vert:Vg,meshphong_frag:Gg,meshphysical_vert:Wg,meshphysical_frag:Xg,meshtoon_vert:Yg,meshtoon_frag:qg,points_vert:Zg,points_frag:Kg,shadow_vert:Jg,shadow_frag:$g,sprite_vert:jg,sprite_frag:Qg},vt={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new Rt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},Tn={basic:{uniforms:We([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:We([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new It(0)}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:We([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:We([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:We([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new It(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:We([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:We([vt.points,vt.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:We([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:We([vt.common,vt.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:We([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:We([vt.sprite,vt.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distanceRGBA:{uniforms:We([vt.common,vt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distanceRGBA_vert,fragmentShader:Jt.distanceRGBA_frag},shadow:{uniforms:We([vt.lights,vt.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};Tn.physical={uniforms:We([Tn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};var Gr={r:0,b:0,g:0},wi=new Rn,t0=new oe;function e0(i,t,e,n,s,r,a){let o=new It(0),l=r===!0?0:1,c,h,d=null,f=0,u=null;function y(_){let b=_.isScene===!0?_.background:null;return b&&b.isTexture&&(b=(_.backgroundBlurriness>0?e:t).get(b)),b}function g(_){let b=!1,v=y(_);v===null?p(o,l):v&&v.isColor&&(p(v,1),b=!0);let x=i.xr.getEnvironmentBlendMode();x==="additive"?n.buffers.color.setClear(0,0,0,1,a):x==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,b){let v=y(b);v&&(v.isCubeTexture||v.mapping===Bo)?(h===void 0&&(h=new re(new Qn(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:ys(Tn.backgroundCube.uniforms),vertexShader:Tn.backgroundCube.vertexShader,fragmentShader:Tn.backgroundCube.fragmentShader,side:Ze,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(x,S,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),wi.copy(b.backgroundRotation),wi.x*=-1,wi.y*=-1,wi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(wi.y*=-1,wi.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(t0.makeRotationFromEuler(wi)),h.material.toneMapped=ie.getTransfer(v.colorSpace)!==pe,(d!==v||f!==v.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,d=v,f=v.version,u=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new re(new vs(2,2),new nn({name:"BackgroundMaterial",uniforms:ys(Tn.background.uniforms),vertexShader:Tn.background.vertexShader,fragmentShader:Tn.background.fragmentShader,side:mi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=ie.getTransfer(v.colorSpace)!==pe,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(d!==v||f!==v.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=v,f=v.version,u=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,b){_.getRGB(Gr,ku(i)),n.buffers.color.setClear(Gr.r,Gr.g,Gr.b,b,a)}return{getClearColor:function(){return o},setClearColor:function(_,b=1){o.set(_),l=b,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(o,l)},render:g,addToRenderList:m}}function n0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,a=!1;function o(M,T,L,I,D){let V=!1,k=d(I,L,T);r!==k&&(r=k,c(r.object)),V=u(M,I,L,D),V&&y(M,I,L,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,v(M,T,L,I),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function d(M,T,L){let I=L.wireframe===!0,D=n[M.id];D===void 0&&(D={},n[M.id]=D);let V=D[T.id];V===void 0&&(V={},D[T.id]=V);let k=V[I];return k===void 0&&(k=f(l()),V[I]=k),k}function f(M){let T=[],L=[],I=[];for(let D=0;D<e;D++)T[D]=0,L[D]=0,I[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:T,enabledAttributes:L,attributeDivisors:I,object:M,attributes:{},index:null}}function u(M,T,L,I){let D=r.attributes,V=T.attributes,k=0,Y=L.getAttributes();for(let z in Y)if(Y[z].location>=0){let at=D[z],ht=V[z];if(ht===void 0&&(z==="instanceMatrix"&&M.instanceMatrix&&(ht=M.instanceMatrix),z==="instanceColor"&&M.instanceColor&&(ht=M.instanceColor)),at===void 0||at.attribute!==ht||ht&&at.data!==ht.data)return!0;k++}return r.attributesNum!==k||r.index!==I}function y(M,T,L,I){let D={},V=T.attributes,k=0,Y=L.getAttributes();for(let z in Y)if(Y[z].location>=0){let at=V[z];at===void 0&&(z==="instanceMatrix"&&M.instanceMatrix&&(at=M.instanceMatrix),z==="instanceColor"&&M.instanceColor&&(at=M.instanceColor));let ht={};ht.attribute=at,at&&at.data&&(ht.data=at.data),D[z]=ht,k++}r.attributes=D,r.attributesNum=k,r.index=I}function g(){let M=r.newAttributes;for(let T=0,L=M.length;T<L;T++)M[T]=0}function m(M){p(M,0)}function p(M,T){let L=r.newAttributes,I=r.enabledAttributes,D=r.attributeDivisors;L[M]=1,I[M]===0&&(i.enableVertexAttribArray(M),I[M]=1),D[M]!==T&&(i.vertexAttribDivisor(M,T),D[M]=T)}function _(){let M=r.newAttributes,T=r.enabledAttributes;for(let L=0,I=T.length;L<I;L++)T[L]!==M[L]&&(i.disableVertexAttribArray(L),T[L]=0)}function b(M,T,L,I,D,V,k){k===!0?i.vertexAttribIPointer(M,T,L,D,V):i.vertexAttribPointer(M,T,L,I,D,V)}function v(M,T,L,I){g();let D=I.attributes,V=L.getAttributes(),k=T.defaultAttributeValues;for(let Y in V){let z=V[Y];if(z.location>=0){let nt=D[Y];if(nt===void 0&&(Y==="instanceMatrix"&&M.instanceMatrix&&(nt=M.instanceMatrix),Y==="instanceColor"&&M.instanceColor&&(nt=M.instanceColor)),nt!==void 0){let at=nt.normalized,ht=nt.itemSize,kt=t.get(nt);if(kt===void 0)continue;let Gt=kt.buffer,K=kt.type,tt=kt.bytesPerElement,bt=K===i.INT||K===i.UNSIGNED_INT||nt.gpuType===mc;if(nt.isInterleavedBufferAttribute){let ft=nt.data,Lt=ft.stride,Bt=nt.offset;if(ft.isInstancedInterleavedBuffer){for(let st=0;st<z.locationSize;st++)p(z.location+st,ft.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ft.meshPerAttribute*ft.count)}else for(let st=0;st<z.locationSize;st++)m(z.location+st);i.bindBuffer(i.ARRAY_BUFFER,Gt);for(let st=0;st<z.locationSize;st++)b(z.location+st,ht/z.locationSize,K,at,Lt*tt,(Bt+ht/z.locationSize*st)*tt,bt)}else{if(nt.isInstancedBufferAttribute){for(let ft=0;ft<z.locationSize;ft++)p(z.location+ft,nt.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let ft=0;ft<z.locationSize;ft++)m(z.location+ft);i.bindBuffer(i.ARRAY_BUFFER,Gt);for(let ft=0;ft<z.locationSize;ft++)b(z.location+ft,ht/z.locationSize,K,at,ht*tt,ht/z.locationSize*ft*tt,bt)}}else if(k!==void 0){let at=k[Y];if(at!==void 0)switch(at.length){case 2:i.vertexAttrib2fv(z.location,at);break;case 3:i.vertexAttrib3fv(z.location,at);break;case 4:i.vertexAttrib4fv(z.location,at);break;default:i.vertexAttrib1fv(z.location,at)}}}}_()}function x(){P();for(let M in n){let T=n[M];for(let L in T){let I=T[L];for(let D in I)h(I[D].object),delete I[D];delete T[L]}delete n[M]}}function S(M){if(n[M.id]===void 0)return;let T=n[M.id];for(let L in T){let I=T[L];for(let D in I)h(I[D].object),delete I[D];delete T[L]}delete n[M.id]}function A(M){for(let T in n){let L=n[T];if(L[M.id]===void 0)continue;let I=L[M.id];for(let D in I)h(I[D].object),delete I[D];delete L[M.id]}}function P(){E(),a=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:m,disableUnusedAttributes:_}}function i0(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function o(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let u=0;for(let y=0;y<d;y++)u+=h[y];e.update(u,n,1)}function l(c,h,d,f){if(d===0)return;let u=t.get("WEBGL_multi_draw");if(u===null)for(let y=0;y<c.length;y++)a(c[y],h[y],f[y]);else{u.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,d);let y=0;for(let g=0;g<d;g++)y+=h[g]*f[g];e.update(y,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function s0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(A){return!(A!==xn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){let P=A===lr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Zn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Cn&&!P)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),b=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),x=y>0,S=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:u,maxVertexTextures:y,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:_,maxVaryings:b,maxFragmentUniforms:v,vertexTextures:x,maxSamples:S}}function r0(i){let t=this,e=null,n=0,s=!1,r=!1,a=new yn,o=new Kt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let u=d.length!==0||f||n!==0||s;return s=f,n=d.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,u){let y=d.clippingPlanes,g=d.clipIntersection,m=d.clipShadows,p=i.get(d);if(!s||y===null||y.length===0||r&&!m)r?h(null):c();else{let _=r?0:n,b=_*4,v=p.clippingState||null;l.value=v,v=h(y,f,b,u);for(let x=0;x!==b;++x)v[x]=e[x];p.clippingState=v,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,f,u,y){let g=d!==null?d.length:0,m=null;if(g!==0){if(m=l.value,y!==!0||m===null){let p=u+g*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<p)&&(m=new Float32Array(p));for(let b=0,v=u;b!==g;++b,v+=4)a.copy(d[b]).applyMatrix4(_,o),a.normal.toArray(m,v),m[v+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function o0(i){let t=new WeakMap;function e(a,o){return o===il?a.mapping=fs:o===sl&&(a.mapping=ps),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===il||o===sl)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Bl(l.height);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var xs=class extends po{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},as=4,kh=[.125,.215,.35,.446,.526,.582],Ri=20,Ba=new xs,Oh=new It,za=null,Ha=0,Va=0,Ga=!1,Ai=(1+Math.sqrt(5))/2,es=1/Ai,Bh=[new N(-Ai,es,0),new N(Ai,es,0),new N(-es,0,Ai),new N(es,0,Ai),new N(0,Ai,-es),new N(0,Ai,es),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)],go=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){za=this._renderer.getRenderTarget(),Ha=this._renderer.getActiveCubeFace(),Va=this._renderer.getActiveMipmapLevel(),Ga=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Vh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Hh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(za,Ha,Va),this._renderer.xr.enabled=Ga,t.scissorTest=!1,Wr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===fs||t.mapping===ps?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),za=this._renderer.getRenderTarget(),Ha=this._renderer.getActiveCubeFace(),Va=this._renderer.getActiveMipmapLevel(),Ga=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:An,minFilter:An,generateMipmaps:!1,type:lr,format:xn,colorSpace:Ms,depthBuffer:!1},s=zh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=zh(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=a0(r)),this._blurMaterial=l0(r,t,e)}return s}_compileMaterial(t){let e=new re(this._lodPlanes[0],t);this._renderer.compile(e,Ba)}_sceneToCubeUV(t,e,n,s){let o=new Ye(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Oh),h.toneMapping=pi,h.autoClear=!1;let u=new ze({name:"PMREM.Background",side:Ze,depthWrite:!1,depthTest:!1}),y=new re(new Qn,u),g=!1,m=t.background;m?m.isColor&&(u.color.copy(m),t.background=null,g=!0):(u.color.copy(Oh),g=!0);for(let p=0;p<6;p++){let _=p%3;_===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):_===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let b=this._cubeSize;Wr(s,_*b,p>2?b:0,b,b),h.setRenderTarget(s),g&&h.render(y,o),h.render(t,o)}y.geometry.dispose(),y.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===fs||t.mapping===ps;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Vh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Hh());let r=s?this._cubemapMaterial:this._equirectMaterial,a=new re(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Wr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Ba)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Bh[(s-r-1)%Bh.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new re(this._lodPlanes[s],c),f=c.uniforms,u=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*Ri-1),g=r/y,m=isFinite(r)?1+Math.floor(h*g):Ri;m>Ri&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ri}`);let p=[],_=0;for(let A=0;A<Ri;++A){let P=A/g,E=Math.exp(-P*P/2);p.push(E),A===0?_+=E:A<m&&(_+=2*E)}for(let A=0;A<p.length;A++)p[A]=p[A]/_;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:b}=this;f.dTheta.value=y,f.mipInt.value=b-n;let v=this._sizeLods[s],x=3*v*(s>b-as?s-b+as:0),S=4*(this._cubeSize-v);Wr(e,x,S,3*v,2*v),l.setRenderTarget(e),l.render(d,Ba)}};function a0(i){let t=[],e=[],n=[],s=i,r=i-as+1+kh.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>i-as?l=kh[a-i+as-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],u=6,y=6,g=3,m=2,p=1,_=new Float32Array(g*y*u),b=new Float32Array(m*y*u),v=new Float32Array(p*y*u);for(let S=0;S<u;S++){let A=S%3*2/3-1,P=S>2?0:-1,E=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];_.set(E,g*y*S),b.set(f,m*y*S);let M=[S,S,S,S,S,S];v.set(M,p*y*S)}let x=new me;x.setAttribute("position",new ee(_,g)),x.setAttribute("uv",new ee(b,m)),x.setAttribute("faceIndex",new ee(v,p)),t.push(x),s>as&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function zh(i,t,e){let n=new Jn(i,t,e);return n.texture.mapping=Bo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Wr(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function l0(i,t,e){let n=new Float32Array(Ri),s=new N(0,1,0);return new nn({name:"SphericalGaussianBlur",defines:{n:Ri,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Sc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Hh(){return new nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Sc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Vh(){return new nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Sc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:fi,depthTest:!1,depthWrite:!1})}function Sc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function c0(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===il||l===sl,h=l===fs||l===ps;if(c||h){let d=t.get(o),f=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new go(i)),d=c?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{let u=o.image;return c&&u&&u.height>0||h&&u&&s(u)?(e===null&&(e=new go(i)),d=c?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function s(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function h0(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Ks("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function u0(i,t,e,n){let s={},r=new WeakMap;function a(d){let f=d.target;f.index!==null&&t.remove(f.index);for(let y in f.attributes)t.remove(f.attributes[y]);for(let y in f.morphAttributes){let g=f.morphAttributes[y];for(let m=0,p=g.length;m<p;m++)t.remove(g[m])}f.removeEventListener("dispose",a),delete s[f.id];let u=r.get(f);u&&(t.remove(u),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(d,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(d){let f=d.attributes;for(let y in f)t.update(f[y],i.ARRAY_BUFFER);let u=d.morphAttributes;for(let y in u){let g=u[y];for(let m=0,p=g.length;m<p;m++)t.update(g[m],i.ARRAY_BUFFER)}}function c(d){let f=[],u=d.index,y=d.attributes.position,g=0;if(u!==null){let _=u.array;g=u.version;for(let b=0,v=_.length;b<v;b+=3){let x=_[b+0],S=_[b+1],A=_[b+2];f.push(x,S,S,A,A,x)}}else if(y!==void 0){let _=y.array;g=y.version;for(let b=0,v=_.length/3-1;b<v;b+=3){let x=b+0,S=b+1,A=b+2;f.push(x,S,S,A,A,x)}}else return;let m=new(Nu(f)?fo:uo)(f,1);m.version=g;let p=r.get(d);p&&t.remove(p),r.set(d,m)}function h(d){let f=r.get(d);if(f){let u=d.index;u!==null&&f.version<u.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function d0(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*a),e.update(u,n,1)}function c(f,u,y){y!==0&&(i.drawElementsInstanced(n,u,r,f*a,y),e.update(u,n,y))}function h(f,u,y){if(y===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,y);let m=0;for(let p=0;p<y;p++)m+=u[p];e.update(m,n,1)}function d(f,u,y,g){if(y===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/a,u[p],g[p]);else{m.multiDrawElementsInstancedWEBGL(n,u,0,r,f,0,g,0,y);let p=0;for(let _=0;_<y;_++)p+=u[_]*g[_];e.update(p,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function f0(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function p0(i,t,e){let n=new WeakMap,s=new Ee;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==d){let E=function(){A.dispose(),n.delete(o),o.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let u=o.morphAttributes.position!==void 0,y=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],b=0;u===!0&&(b=1),y===!0&&(b=2),g===!0&&(b=3);let v=o.attributes.position.count*b,x=1;v>t.maxTextureSize&&(x=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let S=new Float32Array(v*x*4*d),A=new ho(S,v,x,d);A.type=Cn,A.needsUpdate=!0;let P=b*4;for(let M=0;M<d;M++){let T=m[M],L=p[M],I=_[M],D=v*x*4*M;for(let V=0;V<T.count;V++){let k=V*P;u===!0&&(s.fromBufferAttribute(T,V),S[D+k+0]=s.x,S[D+k+1]=s.y,S[D+k+2]=s.z,S[D+k+3]=0),y===!0&&(s.fromBufferAttribute(L,V),S[D+k+4]=s.x,S[D+k+5]=s.y,S[D+k+6]=s.z,S[D+k+7]=0),g===!0&&(s.fromBufferAttribute(I,V),S[D+k+8]=s.x,S[D+k+9]=s.y,S[D+k+10]=s.z,S[D+k+11]=I.itemSize===4?s.w:1)}}f={count:d,texture:A,size:new Rt(v,x)},n.set(o,f),o.addEventListener("dispose",E)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let u=0;for(let g=0;g<c.length;g++)u+=c[g];let y=o.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function m0(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,d=t.get(l,h);if(s.get(d)!==c&&(t.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var yo=class extends Ke{constructor(t,e,n,s,r,a,o,l,c,h=cs){if(h!==cs&&h!==gs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===cs&&(n=Li),n===void 0&&h===gs&&(n=ms),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:en,this.minFilter=l!==void 0?l:en,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Bu=new Ke,Gh=new yo(1,1),zu=new ho,Hu=new kl,Vu=new mo,Wh=[],Xh=[],Yh=new Float32Array(16),qh=new Float32Array(9),Zh=new Float32Array(4);function Es(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Wh[s];if(r===void 0&&(r=new Float32Array(s),Wh[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ce(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Re(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ho(i,t){let e=Xh[t];e===void 0&&(e=new Int32Array(t),Xh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function g0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function y0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2fv(this.addr,t),Re(e,t)}}function v0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ce(e,t))return;i.uniform3fv(this.addr,t),Re(e,t)}}function x0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4fv(this.addr,t),Re(e,t)}}function _0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Zh.set(n),i.uniformMatrix2fv(this.addr,!1,Zh),Re(e,n)}}function b0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;qh.set(n),i.uniformMatrix3fv(this.addr,!1,qh),Re(e,n)}}function M0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Yh.set(n),i.uniformMatrix4fv(this.addr,!1,Yh),Re(e,n)}}function S0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function E0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2iv(this.addr,t),Re(e,t)}}function w0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;i.uniform3iv(this.addr,t),Re(e,t)}}function T0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4iv(this.addr,t),Re(e,t)}}function A0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function C0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2uiv(this.addr,t),Re(e,t)}}function R0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;i.uniform3uiv(this.addr,t),Re(e,t)}}function P0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4uiv(this.addr,t),Re(e,t)}}function I0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Gh.compareFunction=Du,r=Gh):r=Bu,e.setTexture2D(t||r,s)}function L0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Hu,s)}function D0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Vu,s)}function U0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||zu,s)}function N0(i){switch(i){case 5126:return g0;case 35664:return y0;case 35665:return v0;case 35666:return x0;case 35674:return _0;case 35675:return b0;case 35676:return M0;case 5124:case 35670:return S0;case 35667:case 35671:return E0;case 35668:case 35672:return w0;case 35669:case 35673:return T0;case 5125:return A0;case 36294:return C0;case 36295:return R0;case 36296:return P0;case 35678:case 36198:case 36298:case 36306:case 35682:return I0;case 35679:case 36299:case 36307:return L0;case 35680:case 36300:case 36308:case 36293:return D0;case 36289:case 36303:case 36311:case 36292:return U0}}function F0(i,t){i.uniform1fv(this.addr,t)}function k0(i,t){let e=Es(t,this.size,2);i.uniform2fv(this.addr,e)}function O0(i,t){let e=Es(t,this.size,3);i.uniform3fv(this.addr,e)}function B0(i,t){let e=Es(t,this.size,4);i.uniform4fv(this.addr,e)}function z0(i,t){let e=Es(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function H0(i,t){let e=Es(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function V0(i,t){let e=Es(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function G0(i,t){i.uniform1iv(this.addr,t)}function W0(i,t){i.uniform2iv(this.addr,t)}function X0(i,t){i.uniform3iv(this.addr,t)}function Y0(i,t){i.uniform4iv(this.addr,t)}function q0(i,t){i.uniform1uiv(this.addr,t)}function Z0(i,t){i.uniform2uiv(this.addr,t)}function K0(i,t){i.uniform3uiv(this.addr,t)}function J0(i,t){i.uniform4uiv(this.addr,t)}function $0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||Bu,r[a])}function j0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Hu,r[a])}function Q0(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||Vu,r[a])}function ty(i,t,e){let n=this.cache,s=t.length,r=Ho(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||zu,r[a])}function ey(i){switch(i){case 5126:return F0;case 35664:return k0;case 35665:return O0;case 35666:return B0;case 35674:return z0;case 35675:return H0;case 35676:return V0;case 5124:case 35670:return G0;case 35667:case 35671:return W0;case 35668:case 35672:return X0;case 35669:case 35673:return Y0;case 5125:return q0;case 36294:return Z0;case 36295:return K0;case 36296:return J0;case 35678:case 36198:case 36298:case 36306:case 35682:return $0;case 35679:case 36299:case 36307:return j0;case 35680:case 36300:case 36308:case 36293:return Q0;case 36289:case 36303:case 36311:case 36292:return ty}}var zl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=N0(e.type)}},Hl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ey(e.type)}},Vl=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Wa=/(\w+)(\])?(\[|\.)?/g;function Kh(i,t){i.seq.push(t),i.map[t.id]=t}function ny(i,t,e){let n=i.name,s=n.length;for(Wa.lastIndex=0;;){let r=Wa.exec(n),a=Wa.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Kh(e,c===void 0?new zl(o,i,t):new Hl(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new Vl(o),Kh(e,d)),e=d}}}var us=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);ny(r,a,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Jh(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var iy=37297,sy=0;function ry(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var $h=new Kt;function oy(i){ie._getMatrix($h,ie.workingColorSpace,i);let t=`mat3( ${$h.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(i)){case zo:return[t,"LinearTransferOETF"];case pe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function jh(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+ry(i.getShaderSource(t),a)}else return s}function ay(i,t){let e=oy(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ly(i,t){let e;switch(t){case vf:e="Linear";break;case xf:e="Reinhard";break;case _f:e="Cineon";break;case bf:e="ACESFilmic";break;case Sf:e="AgX";break;case Ef:e="Neutral";break;case Mf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Xr=new N;function cy(){ie.getLuminanceCoefficients(Xr);let i=Xr.x.toFixed(4),t=Xr.y.toFixed(4),e=Xr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function hy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Js).join(`
`)}function uy(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function dy(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Js(i){return i!==""}function Qh(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function tu(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var fy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Gl(i){return i.replace(fy,my)}var py=new Map;function my(i,t){let e=Jt[t];if(e===void 0){let n=py.get(t);if(n!==void 0)e=Jt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Gl(e)}var gy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function eu(i){return i.replace(gy,yy)}function yy(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function nu(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function vy(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===bu?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Jd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Wn&&(t="SHADOWMAP_TYPE_VSM"),t}function xy(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case fs:case ps:t="ENVMAP_TYPE_CUBE";break;case Bo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function _y(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ps:t="ENVMAP_MODE_REFRACTION";break}return t}function by(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case pc:t="ENVMAP_BLENDING_MULTIPLY";break;case gf:t="ENVMAP_BLENDING_MIX";break;case yf:t="ENVMAP_BLENDING_ADD";break}return t}function My(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function Sy(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=vy(e),c=xy(e),h=_y(e),d=by(e),f=My(e),u=hy(e),y=uy(r),g=s.createProgram(),m,p,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Js).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Js).join(`
`),p.length>0&&(p+=`
`)):(m=[nu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Js).join(`
`),p=[nu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==pi?"#define TONE_MAPPING":"",e.toneMapping!==pi?Jt.tonemapping_pars_fragment:"",e.toneMapping!==pi?ly("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,ay("linearToOutputTexel",e.outputColorSpace),cy(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Js).join(`
`)),a=Gl(a),a=Qh(a,e),a=tu(a,e),o=Gl(o),o=Qh(o,e),o=tu(o,e),a=eu(a),o=eu(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===mh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===mh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let b=_+m+a,v=_+p+o,x=Jh(s,s.VERTEX_SHADER,b),S=Jh(s,s.FRAGMENT_SHADER,v);s.attachShader(g,x),s.attachShader(g,S),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(T){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(g).trim(),I=s.getShaderInfoLog(x).trim(),D=s.getShaderInfoLog(S).trim(),V=!0,k=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,x,S);else{let Y=jh(s,x,"vertex"),z=jh(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+L+`
`+Y+`
`+z)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(I===""||D==="")&&(k=!1);k&&(T.diagnostics={runnable:V,programLog:L,vertexShader:{log:I,prefix:m},fragmentShader:{log:D,prefix:p}})}s.deleteShader(x),s.deleteShader(S),P=new us(s,g),E=dy(s,g)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let E;this.getAttributes=function(){return E===void 0&&A(this),E};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(g,iy)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=sy++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=x,this.fragmentShader=S,this}var Ey=0,Wl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Xl(t),e.set(t,n)),n}},Xl=class{constructor(t){this.id=Ey++,this.code=t,this.usedTimes=0}};function wy(i,t,e,n,s,r,a){let o=new nr,l=new Wl,c=new Set,h=[],d=s.logarithmicDepthBuffer,f=s.vertexTextures,u=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(E){return c.add(E),E===0?"uv":`uv${E}`}function m(E,M,T,L,I){let D=L.fog,V=I.geometry,k=E.isMeshStandardMaterial?L.environment:null,Y=(E.isMeshStandardMaterial?e:t).get(E.envMap||k),z=Y&&Y.mapping===Bo?Y.image.height:null,nt=y[E.type];E.precision!==null&&(u=s.getMaxPrecision(E.precision),u!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",u,"instead."));let at=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ht=at!==void 0?at.length:0,kt=0;V.morphAttributes.position!==void 0&&(kt=1),V.morphAttributes.normal!==void 0&&(kt=2),V.morphAttributes.color!==void 0&&(kt=3);let Gt,K,tt,bt;if(nt){let ue=Tn[nt];Gt=ue.vertexShader,K=ue.fragmentShader}else Gt=E.vertexShader,K=E.fragmentShader,l.update(E),tt=l.getVertexShaderID(E),bt=l.getFragmentShaderID(E);let ft=i.getRenderTarget(),Lt=i.state.buffers.depth.getReversed(),Bt=I.isInstancedMesh===!0,st=I.isBatchedMesh===!0,mt=!!E.map,Tt=!!E.matcap,Ht=!!Y,U=!!E.aoMap,$t=!!E.lightMap,Pt=!!E.bumpMap,gt=!!E.normalMap,pt=!!E.displacementMap,Dt=!!E.emissiveMap,rt=!!E.metalnessMap,R=!!E.roughnessMap,w=E.anisotropy>0,H=E.clearcoat>0,Z=E.dispersion>0,j=E.iridescence>0,G=E.sheen>0,dt=E.transmission>0,it=w&&!!E.anisotropyMap,yt=H&&!!E.clearcoatMap,Vt=H&&!!E.clearcoatNormalMap,lt=H&&!!E.clearcoatRoughnessMap,wt=j&&!!E.iridescenceMap,zt=j&&!!E.iridescenceThicknessMap,Ct=G&&!!E.sheenColorMap,At=G&&!!E.sheenRoughnessMap,Qt=!!E.specularMap,Xt=!!E.specularColorMap,ne=!!E.specularIntensityMap,F=dt&&!!E.transmissionMap,_t=dt&&!!E.thicknessMap,$=!!E.gradientMap,et=!!E.alphaMap,Et=E.alphaTest>0,Mt=!!E.alphaHash,qt=!!E.extensions,Se=pi;E.toneMapped&&(ft===null||ft.isXRRenderTarget===!0)&&(Se=i.toneMapping);let Ne={shaderID:nt,shaderType:E.type,shaderName:E.name,vertexShader:Gt,fragmentShader:K,defines:E.defines,customVertexShaderID:tt,customFragmentShaderID:bt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:u,batching:st,batchingColor:st&&I._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&I.instanceColor!==null,instancingMorph:Bt&&I.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ft===null?i.outputColorSpace:ft.isXRRenderTarget===!0?ft.texture.colorSpace:Ms,alphaToCoverage:!!E.alphaToCoverage,map:mt,matcap:Tt,envMap:Ht,envMapMode:Ht&&Y.mapping,envMapCubeUVHeight:z,aoMap:U,lightMap:$t,bumpMap:Pt,normalMap:gt,displacementMap:f&&pt,emissiveMap:Dt,normalMapObjectSpace:gt&&E.normalMapType===Cf,normalMapTangentSpace:gt&&E.normalMapType===Lu,metalnessMap:rt,roughnessMap:R,anisotropy:w,anisotropyMap:it,clearcoat:H,clearcoatMap:yt,clearcoatNormalMap:Vt,clearcoatRoughnessMap:lt,dispersion:Z,iridescence:j,iridescenceMap:wt,iridescenceThicknessMap:zt,sheen:G,sheenColorMap:Ct,sheenRoughnessMap:At,specularMap:Qt,specularColorMap:Xt,specularIntensityMap:ne,transmission:dt,transmissionMap:F,thicknessMap:_t,gradientMap:$,opaque:E.transparent===!1&&E.blending===ls&&E.alphaToCoverage===!1,alphaMap:et,alphaTest:Et,alphaHash:Mt,combine:E.combine,mapUv:mt&&g(E.map.channel),aoMapUv:U&&g(E.aoMap.channel),lightMapUv:$t&&g(E.lightMap.channel),bumpMapUv:Pt&&g(E.bumpMap.channel),normalMapUv:gt&&g(E.normalMap.channel),displacementMapUv:pt&&g(E.displacementMap.channel),emissiveMapUv:Dt&&g(E.emissiveMap.channel),metalnessMapUv:rt&&g(E.metalnessMap.channel),roughnessMapUv:R&&g(E.roughnessMap.channel),anisotropyMapUv:it&&g(E.anisotropyMap.channel),clearcoatMapUv:yt&&g(E.clearcoatMap.channel),clearcoatNormalMapUv:Vt&&g(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:lt&&g(E.clearcoatRoughnessMap.channel),iridescenceMapUv:wt&&g(E.iridescenceMap.channel),iridescenceThicknessMapUv:zt&&g(E.iridescenceThicknessMap.channel),sheenColorMapUv:Ct&&g(E.sheenColorMap.channel),sheenRoughnessMapUv:At&&g(E.sheenRoughnessMap.channel),specularMapUv:Qt&&g(E.specularMap.channel),specularColorMapUv:Xt&&g(E.specularColorMap.channel),specularIntensityMapUv:ne&&g(E.specularIntensityMap.channel),transmissionMapUv:F&&g(E.transmissionMap.channel),thicknessMapUv:_t&&g(E.thicknessMap.channel),alphaMapUv:et&&g(E.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(gt||w),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!V.attributes.uv&&(mt||et),fog:!!D,useFog:E.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Lt,skinning:I.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:ht,morphTextureStride:kt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:Se,decodeVideoTexture:mt&&E.map.isVideoTexture===!0&&ie.getTransfer(E.map.colorSpace)===pe,decodeVideoTextureEmissive:Dt&&E.emissiveMap.isVideoTexture===!0&&ie.getTransfer(E.emissiveMap.colorSpace)===pe,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Ae,flipSided:E.side===Ze,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:qt&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(qt&&E.extensions.multiDraw===!0||st)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function p(E){let M=[];if(E.shaderID?M.push(E.shaderID):(M.push(E.customVertexShaderID),M.push(E.customFragmentShaderID)),E.defines!==void 0)for(let T in E.defines)M.push(T),M.push(E.defines[T]);return E.isRawShaderMaterial===!1&&(_(M,E),b(M,E),M.push(i.outputColorSpace)),M.push(E.customProgramCacheKey),M.join()}function _(E,M){E.push(M.precision),E.push(M.outputColorSpace),E.push(M.envMapMode),E.push(M.envMapCubeUVHeight),E.push(M.mapUv),E.push(M.alphaMapUv),E.push(M.lightMapUv),E.push(M.aoMapUv),E.push(M.bumpMapUv),E.push(M.normalMapUv),E.push(M.displacementMapUv),E.push(M.emissiveMapUv),E.push(M.metalnessMapUv),E.push(M.roughnessMapUv),E.push(M.anisotropyMapUv),E.push(M.clearcoatMapUv),E.push(M.clearcoatNormalMapUv),E.push(M.clearcoatRoughnessMapUv),E.push(M.iridescenceMapUv),E.push(M.iridescenceThicknessMapUv),E.push(M.sheenColorMapUv),E.push(M.sheenRoughnessMapUv),E.push(M.specularMapUv),E.push(M.specularColorMapUv),E.push(M.specularIntensityMapUv),E.push(M.transmissionMapUv),E.push(M.thicknessMapUv),E.push(M.combine),E.push(M.fogExp2),E.push(M.sizeAttenuation),E.push(M.morphTargetsCount),E.push(M.morphAttributeCount),E.push(M.numDirLights),E.push(M.numPointLights),E.push(M.numSpotLights),E.push(M.numSpotLightMaps),E.push(M.numHemiLights),E.push(M.numRectAreaLights),E.push(M.numDirLightShadows),E.push(M.numPointLightShadows),E.push(M.numSpotLightShadows),E.push(M.numSpotLightShadowsWithMaps),E.push(M.numLightProbes),E.push(M.shadowMapType),E.push(M.toneMapping),E.push(M.numClippingPlanes),E.push(M.numClipIntersection),E.push(M.depthPacking)}function b(E,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reverseDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),E.push(o.mask)}function v(E){let M=y[E.type],T;if(M){let L=Tn[M];T=mp.clone(L.uniforms)}else T=E.uniforms;return T}function x(E,M){let T;for(let L=0,I=h.length;L<I;L++){let D=h[L];if(D.cacheKey===M){T=D,++T.usedTimes;break}}return T===void 0&&(T=new Sy(i,M,E,r),h.push(T)),T}function S(E){if(--E.usedTimes===0){let M=h.indexOf(E);h[M]=h[h.length-1],h.pop(),E.destroy()}}function A(E){l.remove(E)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:x,releaseProgram:S,releaseShaderCache:A,programs:h,dispose:P}}function Ty(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Ay(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function iu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function su(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d,f,u,y,g,m){let p=i[t];return p===void 0?(p={id:d.id,object:d,geometry:f,material:u,groupOrder:y,renderOrder:d.renderOrder,z:g,group:m},i[t]=p):(p.id=d.id,p.object=d,p.geometry=f,p.material=u,p.groupOrder=y,p.renderOrder=d.renderOrder,p.z=g,p.group=m),t++,p}function o(d,f,u,y,g,m){let p=a(d,f,u,y,g,m);u.transmission>0?n.push(p):u.transparent===!0?s.push(p):e.push(p)}function l(d,f,u,y,g,m){let p=a(d,f,u,y,g,m);u.transmission>0?n.unshift(p):u.transparent===!0?s.unshift(p):e.unshift(p)}function c(d,f){e.length>1&&e.sort(d||Ay),n.length>1&&n.sort(f||iu),s.length>1&&s.sort(f||iu)}function h(){for(let d=t,f=i.length;d<f;d++){let u=i[d];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Cy(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new su,i.set(n,[a])):s>=r.length?(a=new su,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ry(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new It};break;case"SpotLight":e={position:new N,direction:new N,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new It,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new It,groundColor:new It};break;case"RectAreaLight":e={color:new It,position:new N,halfWidth:new N,halfHeight:new N};break}return i[t.id]=e,e}}}function Py(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Rt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Iy=0;function Ly(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Dy(i){let t=new Ry,e=Py(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);let s=new N,r=new oe,a=new oe;function o(c){let h=0,d=0,f=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let u=0,y=0,g=0,m=0,p=0,_=0,b=0,v=0,x=0,S=0,A=0;c.sort(Ly);for(let E=0,M=c.length;E<M;E++){let T=c[E],L=T.color,I=T.intensity,D=T.distance,V=T.shadow&&T.shadow.map?T.shadow.map.texture:null;if(T.isAmbientLight)h+=L.r*I,d+=L.g*I,f+=L.b*I;else if(T.isLightProbe){for(let k=0;k<9;k++)n.probe[k].addScaledVector(T.sh.coefficients[k],I);A++}else if(T.isDirectionalLight){let k=t.get(T);if(k.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){let Y=T.shadow,z=e.get(T);z.shadowIntensity=Y.intensity,z.shadowBias=Y.bias,z.shadowNormalBias=Y.normalBias,z.shadowRadius=Y.radius,z.shadowMapSize=Y.mapSize,n.directionalShadow[u]=z,n.directionalShadowMap[u]=V,n.directionalShadowMatrix[u]=T.shadow.matrix,_++}n.directional[u]=k,u++}else if(T.isSpotLight){let k=t.get(T);k.position.setFromMatrixPosition(T.matrixWorld),k.color.copy(L).multiplyScalar(I),k.distance=D,k.coneCos=Math.cos(T.angle),k.penumbraCos=Math.cos(T.angle*(1-T.penumbra)),k.decay=T.decay,n.spot[g]=k;let Y=T.shadow;if(T.map&&(n.spotLightMap[x]=T.map,x++,Y.updateMatrices(T),T.castShadow&&S++),n.spotLightMatrix[g]=Y.matrix,T.castShadow){let z=e.get(T);z.shadowIntensity=Y.intensity,z.shadowBias=Y.bias,z.shadowNormalBias=Y.normalBias,z.shadowRadius=Y.radius,z.shadowMapSize=Y.mapSize,n.spotShadow[g]=z,n.spotShadowMap[g]=V,v++}g++}else if(T.isRectAreaLight){let k=t.get(T);k.color.copy(L).multiplyScalar(I),k.halfWidth.set(T.width*.5,0,0),k.halfHeight.set(0,T.height*.5,0),n.rectArea[m]=k,m++}else if(T.isPointLight){let k=t.get(T);if(k.color.copy(T.color).multiplyScalar(T.intensity),k.distance=T.distance,k.decay=T.decay,T.castShadow){let Y=T.shadow,z=e.get(T);z.shadowIntensity=Y.intensity,z.shadowBias=Y.bias,z.shadowNormalBias=Y.normalBias,z.shadowRadius=Y.radius,z.shadowMapSize=Y.mapSize,z.shadowCameraNear=Y.camera.near,z.shadowCameraFar=Y.camera.far,n.pointShadow[y]=z,n.pointShadowMap[y]=V,n.pointShadowMatrix[y]=T.shadow.matrix,b++}n.point[y]=k,y++}else if(T.isHemisphereLight){let k=t.get(T);k.skyColor.copy(T.color).multiplyScalar(I),k.groundColor.copy(T.groundColor).multiplyScalar(I),n.hemi[p]=k,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=vt.LTC_FLOAT_1,n.rectAreaLTC2=vt.LTC_FLOAT_2):(n.rectAreaLTC1=vt.LTC_HALF_1,n.rectAreaLTC2=vt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let P=n.hash;(P.directionalLength!==u||P.pointLength!==y||P.spotLength!==g||P.rectAreaLength!==m||P.hemiLength!==p||P.numDirectionalShadows!==_||P.numPointShadows!==b||P.numSpotShadows!==v||P.numSpotMaps!==x||P.numLightProbes!==A)&&(n.directional.length=u,n.spot.length=g,n.rectArea.length=m,n.point.length=y,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=v+x-S,n.spotLightMap.length=x,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=A,P.directionalLength=u,P.pointLength=y,P.spotLength=g,P.rectAreaLength=m,P.hemiLength=p,P.numDirectionalShadows=_,P.numPointShadows=b,P.numSpotShadows=v,P.numSpotMaps=x,P.numLightProbes=A,n.version=Iy++)}function l(c,h){let d=0,f=0,u=0,y=0,g=0,m=h.matrixWorldInverse;for(let p=0,_=c.length;p<_;p++){let b=c[p];if(b.isDirectionalLight){let v=n.directional[d];v.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),d++}else if(b.isSpotLight){let v=n.spot[u];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(b.isRectAreaLight){let v=n.rectArea[y];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(m),a.identity(),r.copy(b.matrixWorld),r.premultiply(m),a.extractRotation(r),v.halfWidth.set(b.width*.5,0,0),v.halfHeight.set(0,b.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),y++}else if(b.isPointLight){let v=n.point[f];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(m),f++}else if(b.isHemisphereLight){let v=n.hemi[g];v.direction.setFromMatrixPosition(b.matrixWorld),v.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function ru(i){let t=new Dy(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Uy(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new ru(i),t.set(s,[o])):r>=a.length?(o=new ru(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Yl=class extends Pn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Tf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ql=class extends Pn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Ny=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Fy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function ky(i,t,e){let n=new ir,s=new Rt,r=new Rt,a=new Ee,o=new Yl({depthPacking:Af}),l=new ql,c={},h=e.maxTextureSize,d={[mi]:Ze,[Ze]:mi,[Ae]:Ae},f=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Rt},radius:{value:4}},vertexShader:Ny,fragmentShader:Fy}),u=f.clone();u.defines.HORIZONTAL_PASS=1;let y=new me;y.setAttribute("position",new ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new re(y,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=bu;let p=this.type;this.render=function(S,A,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;let E=i.getRenderTarget(),M=i.getActiveCubeFace(),T=i.getActiveMipmapLevel(),L=i.state;L.setBlending(fi),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=p!==Wn&&this.type===Wn,D=p===Wn&&this.type!==Wn;for(let V=0,k=S.length;V<k;V++){let Y=S[V],z=Y.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",Y,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let nt=z.getFrameExtents();if(s.multiply(nt),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/nt.x),s.x=r.x*nt.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/nt.y),s.y=r.y*nt.y,z.mapSize.y=r.y)),z.map===null||I===!0||D===!0){let ht=this.type!==Wn?{minFilter:en,magFilter:en}:{};z.map!==null&&z.map.dispose(),z.map=new Jn(s.x,s.y,ht),z.map.texture.name=Y.name+".shadowMap",z.camera.updateProjectionMatrix()}i.setRenderTarget(z.map),i.clear();let at=z.getViewportCount();for(let ht=0;ht<at;ht++){let kt=z.getViewport(ht);a.set(r.x*kt.x,r.y*kt.y,r.x*kt.z,r.y*kt.w),L.viewport(a),z.updateMatrices(Y,ht),n=z.getFrustum(),v(A,P,z.camera,Y,this.type)}z.isPointLightShadow!==!0&&this.type===Wn&&_(z,P),z.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(E,M,T)};function _(S,A){let P=t.update(g);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,u.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Jn(s.x,s.y)),f.uniforms.shadow_pass.value=S.map.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(A,null,P,f,g,null),u.uniforms.shadow_pass.value=S.mapPass.texture,u.uniforms.resolution.value=S.mapSize,u.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(A,null,P,u,g,null)}function b(S,A,P,E){let M=null,T=P.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(T!==void 0)M=T;else if(M=P.isPointLight===!0?l:o,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let L=M.uuid,I=A.uuid,D=c[L];D===void 0&&(D={},c[L]=D);let V=D[I];V===void 0&&(V=M.clone(),D[I]=V,A.addEventListener("dispose",x)),M=V}if(M.visible=A.visible,M.wireframe=A.wireframe,E===Wn?M.side=A.shadowSide!==null?A.shadowSide:A.side:M.side=A.shadowSide!==null?A.shadowSide:d[A.side],M.alphaMap=A.alphaMap,M.alphaTest=A.alphaTest,M.map=A.map,M.clipShadows=A.clipShadows,M.clippingPlanes=A.clippingPlanes,M.clipIntersection=A.clipIntersection,M.displacementMap=A.displacementMap,M.displacementScale=A.displacementScale,M.displacementBias=A.displacementBias,M.wireframeLinewidth=A.wireframeLinewidth,M.linewidth=A.linewidth,P.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let L=i.properties.get(M);L.light=P}return M}function v(S,A,P,E,M){if(S.visible===!1)return;if(S.layers.test(A.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&M===Wn)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,S.matrixWorld);let I=t.update(S),D=S.material;if(Array.isArray(D)){let V=I.groups;for(let k=0,Y=V.length;k<Y;k++){let z=V[k],nt=D[z.materialIndex];if(nt&&nt.visible){let at=b(S,nt,E,M);S.onBeforeShadow(i,S,A,P,I,at,z),i.renderBufferDirect(P,null,I,at,S,z),S.onAfterShadow(i,S,A,P,I,at,z)}}}else if(D.visible){let V=b(S,D,E,M);S.onBeforeShadow(i,S,A,P,I,V,null),i.renderBufferDirect(P,null,I,V,S,null),S.onAfterShadow(i,S,A,P,I,V,null)}}let L=S.children;for(let I=0,D=L.length;I<D;I++)v(L[I],A,P,E,M)}function x(S){S.target.removeEventListener("dispose",x);for(let P in c){let E=c[P],M=S.target.uuid;M in E&&(E[M].dispose(),delete E[M])}}}var Oy={[Ja]:$a,[ja]:el,[Qa]:nl,[ds]:tl,[$a]:Ja,[el]:ja,[nl]:Qa,[tl]:ds};function By(i,t){function e(){let F=!1,_t=new Ee,$=null,et=new Ee(0,0,0,0);return{setMask:function(Et){$!==Et&&!F&&(i.colorMask(Et,Et,Et,Et),$=Et)},setLocked:function(Et){F=Et},setClear:function(Et,Mt,qt,Se,Ne){Ne===!0&&(Et*=Se,Mt*=Se,qt*=Se),_t.set(Et,Mt,qt,Se),et.equals(_t)===!1&&(i.clearColor(Et,Mt,qt,Se),et.copy(_t))},reset:function(){F=!1,$=null,et.set(-1,0,0,0)}}}function n(){let F=!1,_t=!1,$=null,et=null,Et=null;return{setReversed:function(Mt){if(_t!==Mt){let qt=t.get("EXT_clip_control");_t?qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.ZERO_TO_ONE_EXT):qt.clipControlEXT(qt.LOWER_LEFT_EXT,qt.NEGATIVE_ONE_TO_ONE_EXT);let Se=Et;Et=null,this.setClear(Se)}_t=Mt},getReversed:function(){return _t},setTest:function(Mt){Mt?ft(i.DEPTH_TEST):Lt(i.DEPTH_TEST)},setMask:function(Mt){$!==Mt&&!F&&(i.depthMask(Mt),$=Mt)},setFunc:function(Mt){if(_t&&(Mt=Oy[Mt]),et!==Mt){switch(Mt){case Ja:i.depthFunc(i.NEVER);break;case $a:i.depthFunc(i.ALWAYS);break;case ja:i.depthFunc(i.LESS);break;case ds:i.depthFunc(i.LEQUAL);break;case Qa:i.depthFunc(i.EQUAL);break;case tl:i.depthFunc(i.GEQUAL);break;case el:i.depthFunc(i.GREATER);break;case nl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}et=Mt}},setLocked:function(Mt){F=Mt},setClear:function(Mt){Et!==Mt&&(_t&&(Mt=1-Mt),i.clearDepth(Mt),Et=Mt)},reset:function(){F=!1,$=null,et=null,Et=null,_t=!1}}}function s(){let F=!1,_t=null,$=null,et=null,Et=null,Mt=null,qt=null,Se=null,Ne=null;return{setTest:function(ue){F||(ue?ft(i.STENCIL_TEST):Lt(i.STENCIL_TEST))},setMask:function(ue){_t!==ue&&!F&&(i.stencilMask(ue),_t=ue)},setFunc:function(ue,dn,Fn){($!==ue||et!==dn||Et!==Fn)&&(i.stencilFunc(ue,dn,Fn),$=ue,et=dn,Et=Fn)},setOp:function(ue,dn,Fn){(Mt!==ue||qt!==dn||Se!==Fn)&&(i.stencilOp(ue,dn,Fn),Mt=ue,qt=dn,Se=Fn)},setLocked:function(ue){F=ue},setClear:function(ue){Ne!==ue&&(i.clearStencil(ue),Ne=ue)},reset:function(){F=!1,_t=null,$=null,et=null,Et=null,Mt=null,qt=null,Se=null,Ne=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,h={},d={},f=new WeakMap,u=[],y=null,g=!1,m=null,p=null,_=null,b=null,v=null,x=null,S=null,A=new It(0,0,0),P=0,E=!1,M=null,T=null,L=null,I=null,D=null,V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,Y=0,z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(z)[1]),k=Y>=1):z.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),k=Y>=2);let nt=null,at={},ht=i.getParameter(i.SCISSOR_BOX),kt=i.getParameter(i.VIEWPORT),Gt=new Ee().fromArray(ht),K=new Ee().fromArray(kt);function tt(F,_t,$,et){let Et=new Uint8Array(4),Mt=i.createTexture();i.bindTexture(F,Mt),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let qt=0;qt<$;qt++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(_t,0,i.RGBA,1,1,et,0,i.RGBA,i.UNSIGNED_BYTE,Et):i.texImage2D(_t+qt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Et);return Mt}let bt={};bt[i.TEXTURE_2D]=tt(i.TEXTURE_2D,i.TEXTURE_2D,1),bt[i.TEXTURE_CUBE_MAP]=tt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),bt[i.TEXTURE_2D_ARRAY]=tt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),bt[i.TEXTURE_3D]=tt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ft(i.DEPTH_TEST),a.setFunc(ds),Pt(!1),gt(ah),ft(i.CULL_FACE),U(fi);function ft(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Lt(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function Bt(F,_t){return d[F]!==_t?(i.bindFramebuffer(F,_t),d[F]=_t,F===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=_t),F===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=_t),!0):!1}function st(F,_t){let $=u,et=!1;if(F){$=f.get(_t),$===void 0&&($=[],f.set(_t,$));let Et=F.textures;if($.length!==Et.length||$[0]!==i.COLOR_ATTACHMENT0){for(let Mt=0,qt=Et.length;Mt<qt;Mt++)$[Mt]=i.COLOR_ATTACHMENT0+Mt;$.length=Et.length,et=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,et=!0);et&&i.drawBuffers($)}function mt(F){return y!==F?(i.useProgram(F),y=F,!0):!1}let Tt={[Ci]:i.FUNC_ADD,[jd]:i.FUNC_SUBTRACT,[Qd]:i.FUNC_REVERSE_SUBTRACT};Tt[tf]=i.MIN,Tt[ef]=i.MAX;let Ht={[nf]:i.ZERO,[sf]:i.ONE,[rf]:i.SRC_COLOR,[Za]:i.SRC_ALPHA,[uf]:i.SRC_ALPHA_SATURATE,[cf]:i.DST_COLOR,[af]:i.DST_ALPHA,[of]:i.ONE_MINUS_SRC_COLOR,[Ka]:i.ONE_MINUS_SRC_ALPHA,[hf]:i.ONE_MINUS_DST_COLOR,[lf]:i.ONE_MINUS_DST_ALPHA,[df]:i.CONSTANT_COLOR,[ff]:i.ONE_MINUS_CONSTANT_COLOR,[pf]:i.CONSTANT_ALPHA,[mf]:i.ONE_MINUS_CONSTANT_ALPHA};function U(F,_t,$,et,Et,Mt,qt,Se,Ne,ue){if(F===fi){g===!0&&(Lt(i.BLEND),g=!1);return}if(g===!1&&(ft(i.BLEND),g=!0),F!==$d){if(F!==m||ue!==E){if((p!==Ci||v!==Ci)&&(i.blendEquation(i.FUNC_ADD),p=Ci,v=Ci),ue)switch(F){case ls:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case lh:i.blendFunc(i.ONE,i.ONE);break;case ch:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case hh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case ls:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case lh:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case ch:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case hh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}_=null,b=null,x=null,S=null,A.set(0,0,0),P=0,m=F,E=ue}return}Et=Et||_t,Mt=Mt||$,qt=qt||et,(_t!==p||Et!==v)&&(i.blendEquationSeparate(Tt[_t],Tt[Et]),p=_t,v=Et),($!==_||et!==b||Mt!==x||qt!==S)&&(i.blendFuncSeparate(Ht[$],Ht[et],Ht[Mt],Ht[qt]),_=$,b=et,x=Mt,S=qt),(Se.equals(A)===!1||Ne!==P)&&(i.blendColor(Se.r,Se.g,Se.b,Ne),A.copy(Se),P=Ne),m=F,E=!1}function $t(F,_t){F.side===Ae?Lt(i.CULL_FACE):ft(i.CULL_FACE);let $=F.side===Ze;_t&&($=!$),Pt($),F.blending===ls&&F.transparent===!1?U(fi):U(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);let et=F.stencilWrite;o.setTest(et),et&&(o.setMask(F.stencilWriteMask),o.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),o.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),Dt(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ft(i.SAMPLE_ALPHA_TO_COVERAGE):Lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Pt(F){M!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),M=F)}function gt(F){F!==Zd?(ft(i.CULL_FACE),F!==T&&(F===ah?i.cullFace(i.BACK):F===Kd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Lt(i.CULL_FACE),T=F}function pt(F){F!==L&&(k&&i.lineWidth(F),L=F)}function Dt(F,_t,$){F?(ft(i.POLYGON_OFFSET_FILL),(I!==_t||D!==$)&&(i.polygonOffset(_t,$),I=_t,D=$)):Lt(i.POLYGON_OFFSET_FILL)}function rt(F){F?ft(i.SCISSOR_TEST):Lt(i.SCISSOR_TEST)}function R(F){F===void 0&&(F=i.TEXTURE0+V-1),nt!==F&&(i.activeTexture(F),nt=F)}function w(F,_t,$){$===void 0&&(nt===null?$=i.TEXTURE0+V-1:$=nt);let et=at[$];et===void 0&&(et={type:void 0,texture:void 0},at[$]=et),(et.type!==F||et.texture!==_t)&&(nt!==$&&(i.activeTexture($),nt=$),i.bindTexture(F,_t||bt[F]),et.type=F,et.texture=_t)}function H(){let F=at[nt];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function j(){try{i.compressedTexImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function G(){try{i.texSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function dt(){try{i.texSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function it(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function yt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Vt(){try{i.texStorage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function lt(){try{i.texStorage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function wt(){try{i.texImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function zt(){try{i.texImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ct(F){Gt.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),Gt.copy(F))}function At(F){K.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),K.copy(F))}function Qt(F,_t){let $=c.get(_t);$===void 0&&($=new WeakMap,c.set(_t,$));let et=$.get(F);et===void 0&&(et=i.getUniformBlockIndex(_t,F.name),$.set(F,et))}function Xt(F,_t){let et=c.get(_t).get(F);l.get(_t)!==et&&(i.uniformBlockBinding(_t,et,F.__bindingPointIndex),l.set(_t,et))}function ne(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},nt=null,at={},d={},f=new WeakMap,u=[],y=null,g=!1,m=null,p=null,_=null,b=null,v=null,x=null,S=null,A=new It(0,0,0),P=0,E=!1,M=null,T=null,L=null,I=null,D=null,Gt.set(0,0,i.canvas.width,i.canvas.height),K.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ft,disable:Lt,bindFramebuffer:Bt,drawBuffers:st,useProgram:mt,setBlending:U,setMaterial:$t,setFlipSided:Pt,setCullFace:gt,setLineWidth:pt,setPolygonOffset:Dt,setScissorTest:rt,activeTexture:R,bindTexture:w,unbindTexture:H,compressedTexImage2D:Z,compressedTexImage3D:j,texImage2D:wt,texImage3D:zt,updateUBOMapping:Qt,uniformBlockBinding:Xt,texStorage2D:Vt,texStorage3D:lt,texSubImage2D:G,texSubImage3D:dt,compressedTexSubImage2D:it,compressedTexSubImage3D:yt,scissor:Ct,viewport:At,reset:ne}}function ou(i,t,e,n){let s=zy(n);switch(e){case Tu:return i*t;case Cu:return i*t;case Ru:return i*t*2;case vc:return i*t/s.components*s.byteLength;case xc:return i*t/s.components*s.byteLength;case Pu:return i*t*2/s.components*s.byteLength;case _c:return i*t*2/s.components*s.byteLength;case Au:return i*t*3/s.components*s.byteLength;case xn:return i*t*4/s.components*s.byteLength;case bc:return i*t*4/s.components*s.byteLength;case eo:case no:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case io:case so:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ll:case hl:return Math.max(i,16)*Math.max(t,8)/4;case al:case cl:return Math.max(i,8)*Math.max(t,8)/2;case ul:case dl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case fl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case pl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ml:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case gl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case yl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case vl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case xl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case _l:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case bl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ml:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Sl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case El:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case wl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Tl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Al:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ro:case Cl:case Rl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Iu:case Pl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Il:case Ll:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function zy(i){switch(i){case Zn:case Su:return{byteLength:1,components:1};case tr:case Eu:case lr:return{byteLength:2,components:1};case gc:case yc:return{byteLength:2,components:4};case Li:case mc:case Cn:return{byteLength:4,components:1};case wu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Hy(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Rt,h=new WeakMap,d,f=new WeakMap,u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(R,w){return u?new OffscreenCanvas(R,w):lo("canvas")}function g(R,w,H){let Z=1,j=rt(R);if((j.width>H||j.height>H)&&(Z=H/Math.max(j.width,j.height)),Z<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let G=Math.floor(Z*j.width),dt=Math.floor(Z*j.height);d===void 0&&(d=y(G,dt));let it=w?y(G,dt):d;return it.width=G,it.height=dt,it.getContext("2d").drawImage(R,0,0,G,dt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+G+"x"+dt+")."),it}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),R;return R}function m(R){return R.generateMipmaps}function p(R){i.generateMipmap(R)}function _(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(R,w,H,Z,j=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let G=w;if(w===i.RED&&(H===i.FLOAT&&(G=i.R32F),H===i.HALF_FLOAT&&(G=i.R16F),H===i.UNSIGNED_BYTE&&(G=i.R8)),w===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(G=i.R8UI),H===i.UNSIGNED_SHORT&&(G=i.R16UI),H===i.UNSIGNED_INT&&(G=i.R32UI),H===i.BYTE&&(G=i.R8I),H===i.SHORT&&(G=i.R16I),H===i.INT&&(G=i.R32I)),w===i.RG&&(H===i.FLOAT&&(G=i.RG32F),H===i.HALF_FLOAT&&(G=i.RG16F),H===i.UNSIGNED_BYTE&&(G=i.RG8)),w===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(G=i.RG8UI),H===i.UNSIGNED_SHORT&&(G=i.RG16UI),H===i.UNSIGNED_INT&&(G=i.RG32UI),H===i.BYTE&&(G=i.RG8I),H===i.SHORT&&(G=i.RG16I),H===i.INT&&(G=i.RG32I)),w===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(G=i.RGB8UI),H===i.UNSIGNED_SHORT&&(G=i.RGB16UI),H===i.UNSIGNED_INT&&(G=i.RGB32UI),H===i.BYTE&&(G=i.RGB8I),H===i.SHORT&&(G=i.RGB16I),H===i.INT&&(G=i.RGB32I)),w===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(G=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(G=i.RGBA16UI),H===i.UNSIGNED_INT&&(G=i.RGBA32UI),H===i.BYTE&&(G=i.RGBA8I),H===i.SHORT&&(G=i.RGBA16I),H===i.INT&&(G=i.RGBA32I)),w===i.RGB&&H===i.UNSIGNED_INT_5_9_9_9_REV&&(G=i.RGB9_E5),w===i.RGBA){let dt=j?zo:ie.getTransfer(Z);H===i.FLOAT&&(G=i.RGBA32F),H===i.HALF_FLOAT&&(G=i.RGBA16F),H===i.UNSIGNED_BYTE&&(G=dt===pe?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&(G=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(G=i.RGB5_A1)}return(G===i.R16F||G===i.R32F||G===i.RG16F||G===i.RG32F||G===i.RGBA16F||G===i.RGBA32F)&&t.get("EXT_color_buffer_float"),G}function v(R,w){let H;return R?w===null||w===Li||w===ms?H=i.DEPTH24_STENCIL8:w===Cn?H=i.DEPTH32F_STENCIL8:w===tr&&(H=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Li||w===ms?H=i.DEPTH_COMPONENT24:w===Cn?H=i.DEPTH_COMPONENT32F:w===tr&&(H=i.DEPTH_COMPONENT16),H}function x(R,w){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==en&&R.minFilter!==An?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function S(R){let w=R.target;w.removeEventListener("dispose",S),P(w),w.isVideoTexture&&h.delete(w)}function A(R){let w=R.target;w.removeEventListener("dispose",A),M(w)}function P(R){let w=n.get(R);if(w.__webglInit===void 0)return;let H=R.source,Z=f.get(H);if(Z){let j=Z[w.__cacheKey];j.usedTimes--,j.usedTimes===0&&E(R),Object.keys(Z).length===0&&f.delete(H)}n.remove(R)}function E(R){let w=n.get(R);i.deleteTexture(w.__webglTexture);let H=R.source,Z=f.get(H);delete Z[w.__cacheKey],a.memory.textures--}function M(R){let w=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(w.__webglFramebuffer[Z]))for(let j=0;j<w.__webglFramebuffer[Z].length;j++)i.deleteFramebuffer(w.__webglFramebuffer[Z][j]);else i.deleteFramebuffer(w.__webglFramebuffer[Z]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[Z])}else{if(Array.isArray(w.__webglFramebuffer))for(let Z=0;Z<w.__webglFramebuffer.length;Z++)i.deleteFramebuffer(w.__webglFramebuffer[Z]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let Z=0;Z<w.__webglColorRenderbuffer.length;Z++)w.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[Z]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let H=R.textures;for(let Z=0,j=H.length;Z<j;Z++){let G=n.get(H[Z]);G.__webglTexture&&(i.deleteTexture(G.__webglTexture),a.memory.textures--),n.remove(H[Z])}n.remove(R)}let T=0;function L(){T=0}function I(){let R=T;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),T+=1,R}function D(R){let w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function V(R,w){let H=n.get(R);if(R.isVideoTexture&&pt(R),R.isRenderTargetTexture===!1&&R.version>0&&H.__version!==R.version){let Z=R.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(H,R,w);return}}e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+w)}function k(R,w){let H=n.get(R);if(R.version>0&&H.__version!==R.version){K(H,R,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+w)}function Y(R,w){let H=n.get(R);if(R.version>0&&H.__version!==R.version){K(H,R,w);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+w)}function z(R,w){let H=n.get(R);if(R.version>0&&H.__version!==R.version){tt(H,R,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+w)}let nt={[rl]:i.REPEAT,[Pi]:i.CLAMP_TO_EDGE,[ol]:i.MIRRORED_REPEAT},at={[en]:i.NEAREST,[wf]:i.NEAREST_MIPMAP_NEAREST,[wr]:i.NEAREST_MIPMAP_LINEAR,[An]:i.LINEAR,[ya]:i.LINEAR_MIPMAP_NEAREST,[Ii]:i.LINEAR_MIPMAP_LINEAR},ht={[Rf]:i.NEVER,[Nf]:i.ALWAYS,[Pf]:i.LESS,[Du]:i.LEQUAL,[If]:i.EQUAL,[Uf]:i.GEQUAL,[Lf]:i.GREATER,[Df]:i.NOTEQUAL};function kt(R,w){if(w.type===Cn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===An||w.magFilter===ya||w.magFilter===wr||w.magFilter===Ii||w.minFilter===An||w.minFilter===ya||w.minFilter===wr||w.minFilter===Ii)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,nt[w.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,nt[w.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,nt[w.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,at[w.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,at[w.minFilter]),w.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,ht[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===en||w.minFilter!==wr&&w.minFilter!==Ii||w.type===Cn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Gt(R,w){let H=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",S));let Z=w.source,j=f.get(Z);j===void 0&&(j={},f.set(Z,j));let G=D(w);if(G!==R.__cacheKey){j[G]===void 0&&(j[G]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,H=!0),j[G].usedTimes++;let dt=j[R.__cacheKey];dt!==void 0&&(j[R.__cacheKey].usedTimes--,dt.usedTimes===0&&E(w)),R.__cacheKey=G,R.__webglTexture=j[G].texture}return H}function K(R,w,H){let Z=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Z=i.TEXTURE_3D);let j=Gt(R,w),G=w.source;e.bindTexture(Z,R.__webglTexture,i.TEXTURE0+H);let dt=n.get(G);if(G.version!==dt.__version||j===!0){e.activeTexture(i.TEXTURE0+H);let it=ie.getPrimaries(ie.workingColorSpace),yt=w.colorSpace===ui?null:ie.getPrimaries(w.colorSpace),Vt=w.colorSpace===ui||it===yt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Vt);let lt=g(w.image,!1,s.maxTextureSize);lt=Dt(w,lt);let wt=r.convert(w.format,w.colorSpace),zt=r.convert(w.type),Ct=b(w.internalFormat,wt,zt,w.colorSpace,w.isVideoTexture);kt(Z,w);let At,Qt=w.mipmaps,Xt=w.isVideoTexture!==!0,ne=dt.__version===void 0||j===!0,F=G.dataReady,_t=x(w,lt);if(w.isDepthTexture)Ct=v(w.format===gs,w.type),ne&&(Xt?e.texStorage2D(i.TEXTURE_2D,1,Ct,lt.width,lt.height):e.texImage2D(i.TEXTURE_2D,0,Ct,lt.width,lt.height,0,wt,zt,null));else if(w.isDataTexture)if(Qt.length>0){Xt&&ne&&e.texStorage2D(i.TEXTURE_2D,_t,Ct,Qt[0].width,Qt[0].height);for(let $=0,et=Qt.length;$<et;$++)At=Qt[$],Xt?F&&e.texSubImage2D(i.TEXTURE_2D,$,0,0,At.width,At.height,wt,zt,At.data):e.texImage2D(i.TEXTURE_2D,$,Ct,At.width,At.height,0,wt,zt,At.data);w.generateMipmaps=!1}else Xt?(ne&&e.texStorage2D(i.TEXTURE_2D,_t,Ct,lt.width,lt.height),F&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,lt.width,lt.height,wt,zt,lt.data)):e.texImage2D(i.TEXTURE_2D,0,Ct,lt.width,lt.height,0,wt,zt,lt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){Xt&&ne&&e.texStorage3D(i.TEXTURE_2D_ARRAY,_t,Ct,Qt[0].width,Qt[0].height,lt.depth);for(let $=0,et=Qt.length;$<et;$++)if(At=Qt[$],w.format!==xn)if(wt!==null)if(Xt){if(F)if(w.layerUpdates.size>0){let Et=ou(At.width,At.height,w.format,w.type);for(let Mt of w.layerUpdates){let qt=At.data.subarray(Mt*Et/At.data.BYTES_PER_ELEMENT,(Mt+1)*Et/At.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,Mt,At.width,At.height,1,wt,qt)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,At.width,At.height,lt.depth,wt,At.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,$,Ct,At.width,At.height,lt.depth,0,At.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?F&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,At.width,At.height,lt.depth,wt,zt,At.data):e.texImage3D(i.TEXTURE_2D_ARRAY,$,Ct,At.width,At.height,lt.depth,0,wt,zt,At.data)}else{Xt&&ne&&e.texStorage2D(i.TEXTURE_2D,_t,Ct,Qt[0].width,Qt[0].height);for(let $=0,et=Qt.length;$<et;$++)At=Qt[$],w.format!==xn?wt!==null?Xt?F&&e.compressedTexSubImage2D(i.TEXTURE_2D,$,0,0,At.width,At.height,wt,At.data):e.compressedTexImage2D(i.TEXTURE_2D,$,Ct,At.width,At.height,0,At.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?F&&e.texSubImage2D(i.TEXTURE_2D,$,0,0,At.width,At.height,wt,zt,At.data):e.texImage2D(i.TEXTURE_2D,$,Ct,At.width,At.height,0,wt,zt,At.data)}else if(w.isDataArrayTexture)if(Xt){if(ne&&e.texStorage3D(i.TEXTURE_2D_ARRAY,_t,Ct,lt.width,lt.height,lt.depth),F)if(w.layerUpdates.size>0){let $=ou(lt.width,lt.height,w.format,w.type);for(let et of w.layerUpdates){let Et=lt.data.subarray(et*$/lt.data.BYTES_PER_ELEMENT,(et+1)*$/lt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,et,lt.width,lt.height,1,wt,zt,Et)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,lt.width,lt.height,lt.depth,wt,zt,lt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ct,lt.width,lt.height,lt.depth,0,wt,zt,lt.data);else if(w.isData3DTexture)Xt?(ne&&e.texStorage3D(i.TEXTURE_3D,_t,Ct,lt.width,lt.height,lt.depth),F&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,lt.width,lt.height,lt.depth,wt,zt,lt.data)):e.texImage3D(i.TEXTURE_3D,0,Ct,lt.width,lt.height,lt.depth,0,wt,zt,lt.data);else if(w.isFramebufferTexture){if(ne)if(Xt)e.texStorage2D(i.TEXTURE_2D,_t,Ct,lt.width,lt.height);else{let $=lt.width,et=lt.height;for(let Et=0;Et<_t;Et++)e.texImage2D(i.TEXTURE_2D,Et,Ct,$,et,0,wt,zt,null),$>>=1,et>>=1}}else if(Qt.length>0){if(Xt&&ne){let $=rt(Qt[0]);e.texStorage2D(i.TEXTURE_2D,_t,Ct,$.width,$.height)}for(let $=0,et=Qt.length;$<et;$++)At=Qt[$],Xt?F&&e.texSubImage2D(i.TEXTURE_2D,$,0,0,wt,zt,At):e.texImage2D(i.TEXTURE_2D,$,Ct,wt,zt,At);w.generateMipmaps=!1}else if(Xt){if(ne){let $=rt(lt);e.texStorage2D(i.TEXTURE_2D,_t,Ct,$.width,$.height)}F&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,wt,zt,lt)}else e.texImage2D(i.TEXTURE_2D,0,Ct,wt,zt,lt);m(w)&&p(Z),dt.__version=G.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function tt(R,w,H){if(w.image.length!==6)return;let Z=Gt(R,w),j=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+H);let G=n.get(j);if(j.version!==G.__version||Z===!0){e.activeTexture(i.TEXTURE0+H);let dt=ie.getPrimaries(ie.workingColorSpace),it=w.colorSpace===ui?null:ie.getPrimaries(w.colorSpace),yt=w.colorSpace===ui||dt===it?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt);let Vt=w.isCompressedTexture||w.image[0].isCompressedTexture,lt=w.image[0]&&w.image[0].isDataTexture,wt=[];for(let et=0;et<6;et++)!Vt&&!lt?wt[et]=g(w.image[et],!0,s.maxCubemapSize):wt[et]=lt?w.image[et].image:w.image[et],wt[et]=Dt(w,wt[et]);let zt=wt[0],Ct=r.convert(w.format,w.colorSpace),At=r.convert(w.type),Qt=b(w.internalFormat,Ct,At,w.colorSpace),Xt=w.isVideoTexture!==!0,ne=G.__version===void 0||Z===!0,F=j.dataReady,_t=x(w,zt);kt(i.TEXTURE_CUBE_MAP,w);let $;if(Vt){Xt&&ne&&e.texStorage2D(i.TEXTURE_CUBE_MAP,_t,Qt,zt.width,zt.height);for(let et=0;et<6;et++){$=wt[et].mipmaps;for(let Et=0;Et<$.length;Et++){let Mt=$[Et];w.format!==xn?Ct!==null?Xt?F&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et,0,0,Mt.width,Mt.height,Ct,Mt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et,Qt,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et,0,0,Mt.width,Mt.height,Ct,At,Mt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et,Qt,Mt.width,Mt.height,0,Ct,At,Mt.data)}}}else{if($=w.mipmaps,Xt&&ne){$.length>0&&_t++;let et=rt(wt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,_t,Qt,et.width,et.height)}for(let et=0;et<6;et++)if(lt){Xt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,wt[et].width,wt[et].height,Ct,At,wt[et].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,Qt,wt[et].width,wt[et].height,0,Ct,At,wt[et].data);for(let Et=0;Et<$.length;Et++){let qt=$[Et].image[et].image;Xt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et+1,0,0,qt.width,qt.height,Ct,At,qt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et+1,Qt,qt.width,qt.height,0,Ct,At,qt.data)}}else{Xt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Ct,At,wt[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,Qt,Ct,At,wt[et]);for(let Et=0;Et<$.length;Et++){let Mt=$[Et];Xt?F&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et+1,0,0,Ct,At,Mt.image[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,Et+1,Qt,Ct,At,Mt.image[et])}}}m(w)&&p(i.TEXTURE_CUBE_MAP),G.__version=j.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function bt(R,w,H,Z,j,G){let dt=r.convert(H.format,H.colorSpace),it=r.convert(H.type),yt=b(H.internalFormat,dt,it,H.colorSpace),Vt=n.get(w),lt=n.get(H);if(lt.__renderTarget=w,!Vt.__hasExternalTextures){let wt=Math.max(1,w.width>>G),zt=Math.max(1,w.height>>G);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?e.texImage3D(j,G,yt,wt,zt,w.depth,0,dt,it,null):e.texImage2D(j,G,yt,wt,zt,0,dt,it,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),gt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,j,lt.__webglTexture,0,Pt(w)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,j,lt.__webglTexture,G),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ft(R,w,H){if(i.bindRenderbuffer(i.RENDERBUFFER,R),w.depthBuffer){let Z=w.depthTexture,j=Z&&Z.isDepthTexture?Z.type:null,G=v(w.stencilBuffer,j),dt=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,it=Pt(w);gt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,it,G,w.width,w.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,it,G,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,G,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,dt,i.RENDERBUFFER,R)}else{let Z=w.textures;for(let j=0;j<Z.length;j++){let G=Z[j],dt=r.convert(G.format,G.colorSpace),it=r.convert(G.type),yt=b(G.internalFormat,dt,it,G.colorSpace),Vt=Pt(w);H&&gt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Vt,yt,w.width,w.height):gt(w)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Vt,yt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,yt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Lt(R,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Z=n.get(w.depthTexture);Z.__renderTarget=w,(!Z.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),V(w.depthTexture,0);let j=Z.__webglTexture,G=Pt(w);if(w.depthTexture.format===cs)gt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,j,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,j,0);else if(w.depthTexture.format===gs)gt(w)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,j,0,G):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,j,0);else throw new Error("Unknown depthTexture format")}function Bt(R){let w=n.get(R),H=R.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==R.depthTexture){let Z=R.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),Z){let j=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,Z.removeEventListener("dispose",j)};Z.addEventListener("dispose",j),w.__depthDisposeCallback=j}w.__boundDepthTexture=Z}if(R.depthTexture&&!w.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");Lt(w.__webglFramebuffer,R)}else if(H){w.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[Z]),w.__webglDepthbuffer[Z]===void 0)w.__webglDepthbuffer[Z]=i.createRenderbuffer(),ft(w.__webglDepthbuffer[Z],R,!1);else{let j=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,G=w.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,G),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,G)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ft(w.__webglDepthbuffer,R,!1);else{let Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,j),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,j)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function st(R,w,H){let Z=n.get(R);w!==void 0&&bt(Z.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Bt(R)}function mt(R){let w=R.texture,H=n.get(R),Z=n.get(w);R.addEventListener("dispose",A);let j=R.textures,G=R.isWebGLCubeRenderTarget===!0,dt=j.length>1;if(dt||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=w.version,a.memory.textures++),G){H.__webglFramebuffer=[];for(let it=0;it<6;it++)if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer[it]=[];for(let yt=0;yt<w.mipmaps.length;yt++)H.__webglFramebuffer[it][yt]=i.createFramebuffer()}else H.__webglFramebuffer[it]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer=[];for(let it=0;it<w.mipmaps.length;it++)H.__webglFramebuffer[it]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(dt)for(let it=0,yt=j.length;it<yt;it++){let Vt=n.get(j[it]);Vt.__webglTexture===void 0&&(Vt.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&gt(R)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let it=0;it<j.length;it++){let yt=j[it];H.__webglColorRenderbuffer[it]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[it]);let Vt=r.convert(yt.format,yt.colorSpace),lt=r.convert(yt.type),wt=b(yt.internalFormat,Vt,lt,yt.colorSpace,R.isXRRenderTarget===!0),zt=Pt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,zt,wt,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+it,i.RENDERBUFFER,H.__webglColorRenderbuffer[it])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),ft(H.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(G){e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),kt(i.TEXTURE_CUBE_MAP,w);for(let it=0;it<6;it++)if(w.mipmaps&&w.mipmaps.length>0)for(let yt=0;yt<w.mipmaps.length;yt++)bt(H.__webglFramebuffer[it][yt],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,yt);else bt(H.__webglFramebuffer[it],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);m(w)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(dt){for(let it=0,yt=j.length;it<yt;it++){let Vt=j[it],lt=n.get(Vt);e.bindTexture(i.TEXTURE_2D,lt.__webglTexture),kt(i.TEXTURE_2D,Vt),bt(H.__webglFramebuffer,R,Vt,i.COLOR_ATTACHMENT0+it,i.TEXTURE_2D,0),m(Vt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let it=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(it=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(it,Z.__webglTexture),kt(it,w),w.mipmaps&&w.mipmaps.length>0)for(let yt=0;yt<w.mipmaps.length;yt++)bt(H.__webglFramebuffer[yt],R,w,i.COLOR_ATTACHMENT0,it,yt);else bt(H.__webglFramebuffer,R,w,i.COLOR_ATTACHMENT0,it,0);m(w)&&p(it),e.unbindTexture()}R.depthBuffer&&Bt(R)}function Tt(R){let w=R.textures;for(let H=0,Z=w.length;H<Z;H++){let j=w[H];if(m(j)){let G=_(R),dt=n.get(j).__webglTexture;e.bindTexture(G,dt),p(G),e.unbindTexture()}}}let Ht=[],U=[];function $t(R){if(R.samples>0){if(gt(R)===!1){let w=R.textures,H=R.width,Z=R.height,j=i.COLOR_BUFFER_BIT,G=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=n.get(R),it=w.length>1;if(it)for(let yt=0;yt<w.length;yt++)e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,dt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let yt=0;yt<w.length;yt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),it){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,dt.__webglColorRenderbuffer[yt]);let Vt=n.get(w[yt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Vt,0)}i.blitFramebuffer(0,0,H,Z,0,0,H,Z,j,i.NEAREST),l===!0&&(Ht.length=0,U.length=0,Ht.push(i.COLOR_ATTACHMENT0+yt),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Ht.push(G),U.push(G),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,U)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ht))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),it)for(let yt=0;yt<w.length;yt++){e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,dt.__webglColorRenderbuffer[yt]);let Vt=n.get(w[yt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,Vt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,dt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){let w=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Pt(R){return Math.min(s.maxSamples,R.samples)}function gt(R){let w=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function pt(R){let w=a.render.frame;h.get(R)!==w&&(h.set(R,w),R.update())}function Dt(R,w){let H=R.colorSpace,Z=R.format,j=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||H!==Ms&&H!==ui&&(ie.getTransfer(H)===pe?(Z!==xn||j!==Zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),w}function rt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=L,this.setTexture2D=V,this.setTexture2DArray=k,this.setTexture3D=Y,this.setTextureCube=z,this.rebindTextures=st,this.setupRenderTarget=mt,this.updateRenderTargetMipmap=Tt,this.updateMultisampleRenderTarget=$t,this.setupDepthRenderbuffer=Bt,this.setupFrameBufferTexture=bt,this.useMultisampledRTT=gt}function Vy(i,t){function e(n,s=ui){let r,a=ie.getTransfer(s);if(n===Zn)return i.UNSIGNED_BYTE;if(n===gc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===yc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===wu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Su)return i.BYTE;if(n===Eu)return i.SHORT;if(n===tr)return i.UNSIGNED_SHORT;if(n===mc)return i.INT;if(n===Li)return i.UNSIGNED_INT;if(n===Cn)return i.FLOAT;if(n===lr)return i.HALF_FLOAT;if(n===Tu)return i.ALPHA;if(n===Au)return i.RGB;if(n===xn)return i.RGBA;if(n===Cu)return i.LUMINANCE;if(n===Ru)return i.LUMINANCE_ALPHA;if(n===cs)return i.DEPTH_COMPONENT;if(n===gs)return i.DEPTH_STENCIL;if(n===vc)return i.RED;if(n===xc)return i.RED_INTEGER;if(n===Pu)return i.RG;if(n===_c)return i.RG_INTEGER;if(n===bc)return i.RGBA_INTEGER;if(n===eo||n===no||n===io||n===so)if(a===pe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===eo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===no)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===so)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===eo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===no)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===io)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===so)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===al||n===ll||n===cl||n===hl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===al)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ll)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===cl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===hl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ul||n===dl||n===fl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ul||n===dl)return a===pe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===fl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===pl||n===ml||n===gl||n===yl||n===vl||n===xl||n===_l||n===bl||n===Ml||n===Sl||n===El||n===wl||n===Tl||n===Al)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===pl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ml)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===gl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===yl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===vl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===xl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===_l)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===bl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ml)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Sl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===El)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Tl)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Al)return a===pe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ro||n===Cl||n===Rl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ro)return a===pe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Cl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Iu||n===Pl||n===Il||n===Ll)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===ro)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Pl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Il)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ll)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ms?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Zl=class extends Ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},_n=class extends De{constructor(){super(),this.isGroup=!0,this.type="Group"}},Gy={type:"move"},Qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _n,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _n,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _n,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let g of t.hand.values()){let m=e.getJointPose(g,n),p=this._getHandJoint(c,g);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,y=.005;c.inputState.pinching&&f>u+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=u-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Gy)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new _n;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Wy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Xy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Kl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Ke,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new nn({vertexShader:Wy,fragmentShader:Xy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new re(new vs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Jl=class extends Kn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,f=null,u=null,y=null,g=new Kl,m=e.getContextAttributes(),p=null,_=null,b=[],v=[],x=new Rt,S=null,A=new Ye;A.viewport=new Ee;let P=new Ye;P.viewport=new Ee;let E=[A,P],M=new Zl,T=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let tt=b[K];return tt===void 0&&(tt=new Qs,b[K]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(K){let tt=b[K];return tt===void 0&&(tt=new Qs,b[K]=tt),tt.getGripSpace()},this.getHand=function(K){let tt=b[K];return tt===void 0&&(tt=new Qs,b[K]=tt),tt.getHandSpace()};function I(K){let tt=v.indexOf(K.inputSource);if(tt===-1)return;let bt=b[tt];bt!==void 0&&(bt.update(K.inputSource,K.frame,c||a),bt.dispatchEvent({type:K.type,data:K.inputSource}))}function D(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",V);for(let K=0;K<b.length;K++){let tt=v[K];tt!==null&&(v[K]=null,b[K].disconnect(tt))}T=null,L=null,g.reset(),t.setRenderTarget(p),u=null,f=null,d=null,s=null,_=null,Gt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(x.width,x.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",D),s.addEventListener("inputsourceschange",V),m.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(x),s.renderState.layers===void 0){let tt={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,tt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),_=new Jn(u.framebufferWidth,u.framebufferHeight,{format:xn,type:Zn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let tt=null,bt=null,ft=null;m.depth&&(ft=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=m.stencil?gs:cs,bt=m.stencil?ms:Li);let Lt={colorFormat:e.RGBA8,depthFormat:ft,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(Lt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new Jn(f.textureWidth,f.textureHeight,{format:xn,type:Zn,depthTexture:new yo(f.textureWidth,f.textureHeight,bt,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Gt.setContext(s),Gt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function V(K){for(let tt=0;tt<K.removed.length;tt++){let bt=K.removed[tt],ft=v.indexOf(bt);ft>=0&&(v[ft]=null,b[ft].disconnect(bt))}for(let tt=0;tt<K.added.length;tt++){let bt=K.added[tt],ft=v.indexOf(bt);if(ft===-1){for(let Bt=0;Bt<b.length;Bt++)if(Bt>=v.length){v.push(bt),ft=Bt;break}else if(v[Bt]===null){v[Bt]=bt,ft=Bt;break}if(ft===-1)break}let Lt=b[ft];Lt&&Lt.connect(bt)}}let k=new N,Y=new N;function z(K,tt,bt){k.setFromMatrixPosition(tt.matrixWorld),Y.setFromMatrixPosition(bt.matrixWorld);let ft=k.distanceTo(Y),Lt=tt.projectionMatrix.elements,Bt=bt.projectionMatrix.elements,st=Lt[14]/(Lt[10]-1),mt=Lt[14]/(Lt[10]+1),Tt=(Lt[9]+1)/Lt[5],Ht=(Lt[9]-1)/Lt[5],U=(Lt[8]-1)/Lt[0],$t=(Bt[8]+1)/Bt[0],Pt=st*U,gt=st*$t,pt=ft/(-U+$t),Dt=pt*-U;if(tt.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Dt),K.translateZ(pt),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Lt[10]===-1)K.projectionMatrix.copy(tt.projectionMatrix),K.projectionMatrixInverse.copy(tt.projectionMatrixInverse);else{let rt=st+pt,R=mt+pt,w=Pt-Dt,H=gt+(ft-Dt),Z=Tt*mt/R*rt,j=Ht*mt/R*rt;K.projectionMatrix.makePerspective(w,H,Z,j,rt,R),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function nt(K,tt){tt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(tt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let tt=K.near,bt=K.far;g.texture!==null&&(g.depthNear>0&&(tt=g.depthNear),g.depthFar>0&&(bt=g.depthFar)),M.near=P.near=A.near=tt,M.far=P.far=A.far=bt,(T!==M.near||L!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),T=M.near,L=M.far),A.layers.mask=K.layers.mask|2,P.layers.mask=K.layers.mask|4,M.layers.mask=A.layers.mask|P.layers.mask;let ft=K.parent,Lt=M.cameras;nt(M,ft);for(let Bt=0;Bt<Lt.length;Bt++)nt(Lt[Bt],ft);Lt.length===2?z(M,A,P):M.projectionMatrix.copy(A.projectionMatrix),at(K,M,ft)};function at(K,tt,bt){bt===null?K.matrix.copy(tt.matrixWorld):(K.matrix.copy(bt.matrixWorld),K.matrix.invert(),K.matrix.multiply(tt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(tt.projectionMatrix),K.projectionMatrixInverse.copy(tt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=er*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&u===null))return l},this.setFoveation=function(K){l=K,f!==null&&(f.fixedFoveation=K),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=K)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(M)};let ht=null;function kt(K,tt){if(h=tt.getViewerPose(c||a),y=tt,h!==null){let bt=h.views;u!==null&&(t.setRenderTargetFramebuffer(_,u.framebuffer),t.setRenderTarget(_));let ft=!1;bt.length!==M.cameras.length&&(M.cameras.length=0,ft=!0);for(let Bt=0;Bt<bt.length;Bt++){let st=bt[Bt],mt=null;if(u!==null)mt=u.getViewport(st);else{let Ht=d.getViewSubImage(f,st);mt=Ht.viewport,Bt===0&&(t.setRenderTargetTextures(_,Ht.colorTexture,f.ignoreDepthValues?void 0:Ht.depthStencilTexture),t.setRenderTarget(_))}let Tt=E[Bt];Tt===void 0&&(Tt=new Ye,Tt.layers.enable(Bt),Tt.viewport=new Ee,E[Bt]=Tt),Tt.matrix.fromArray(st.transform.matrix),Tt.matrix.decompose(Tt.position,Tt.quaternion,Tt.scale),Tt.projectionMatrix.fromArray(st.projectionMatrix),Tt.projectionMatrixInverse.copy(Tt.projectionMatrix).invert(),Tt.viewport.set(mt.x,mt.y,mt.width,mt.height),Bt===0&&(M.matrix.copy(Tt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ft===!0&&M.cameras.push(Tt)}let Lt=s.enabledFeatures;if(Lt&&Lt.includes("depth-sensing")){let Bt=d.getDepthInformation(bt[0]);Bt&&Bt.isValid&&Bt.texture&&g.init(t,Bt,s.renderState)}}for(let bt=0;bt<b.length;bt++){let ft=v[bt],Lt=b[bt];ft!==null&&Lt!==void 0&&Lt.update(ft,tt,c||a)}ht&&ht(K,tt),tt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:tt}),y=null}let Gt=new Ou;Gt.setAnimationLoop(kt),this.setAnimationLoop=function(K){ht=K},this.dispose=function(){}}},Ti=new Rn,Yy=new oe;function qy(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,ku(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,_,b,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),d(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&u(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),y(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),g(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,_,b):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ze&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ze&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let _=t.get(p),b=_.envMap,v=_.envMapRotation;b&&(m.envMap.value=b,Ti.copy(v),Ti.x*=-1,Ti.y*=-1,Ti.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Ti.y*=-1,Ti.z*=-1),m.envMapRotation.value.setFromMatrix4(Yy.makeRotationFromEuler(Ti)),m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,_,b){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*_,m.scale.value=b*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function u(m,p,_){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ze&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function y(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){let _=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Zy(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,b){let v=b.program;n.uniformBlockBinding(_,v)}function c(_,b){let v=s[_.id];v===void 0&&(y(_),v=h(_),s[_.id]=v,_.addEventListener("dispose",m));let x=b.program;n.updateUBOMapping(_,x);let S=t.render.frame;r[_.id]!==S&&(f(_),r[_.id]=S)}function h(_){let b=d();_.__bindingPointIndex=b;let v=i.createBuffer(),x=_.__size,S=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,x,S),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,v),v}function d(){for(let _=0;_<o;_++)if(a.indexOf(_)===-1)return a.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let b=s[_.id],v=_.uniforms,x=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let S=0,A=v.length;S<A;S++){let P=Array.isArray(v[S])?v[S]:[v[S]];for(let E=0,M=P.length;E<M;E++){let T=P[E];if(u(T,S,E,x)===!0){let L=T.__offset,I=Array.isArray(T.value)?T.value:[T.value],D=0;for(let V=0;V<I.length;V++){let k=I[V],Y=g(k);typeof k=="number"||typeof k=="boolean"?(T.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,L+D,T.__data)):k.isMatrix3?(T.__data[0]=k.elements[0],T.__data[1]=k.elements[1],T.__data[2]=k.elements[2],T.__data[3]=0,T.__data[4]=k.elements[3],T.__data[5]=k.elements[4],T.__data[6]=k.elements[5],T.__data[7]=0,T.__data[8]=k.elements[6],T.__data[9]=k.elements[7],T.__data[10]=k.elements[8],T.__data[11]=0):(k.toArray(T.__data,D),D+=Y.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,T.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(_,b,v,x){let S=_.value,A=b+"_"+v;if(x[A]===void 0)return typeof S=="number"||typeof S=="boolean"?x[A]=S:x[A]=S.clone(),!0;{let P=x[A];if(typeof S=="number"||typeof S=="boolean"){if(P!==S)return x[A]=S,!0}else if(P.equals(S)===!1)return P.copy(S),!0}return!1}function y(_){let b=_.uniforms,v=0,x=16;for(let A=0,P=b.length;A<P;A++){let E=Array.isArray(b[A])?b[A]:[b[A]];for(let M=0,T=E.length;M<T;M++){let L=E[M],I=Array.isArray(L.value)?L.value:[L.value];for(let D=0,V=I.length;D<V;D++){let k=I[D],Y=g(k),z=v%x,nt=z%Y.boundary,at=z+nt;v+=nt,at!==0&&x-at<Y.storage&&(v+=x-at),L.__data=new Float32Array(Y.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=Y.storage}}}let S=v%x;return S>0&&(v+=x-S),_.__size=v,_.__cache={},this}function g(_){let b={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(b.boundary=4,b.storage=4):_.isVector2?(b.boundary=8,b.storage=8):_.isVector3||_.isColor?(b.boundary=16,b.storage=12):_.isVector4?(b.boundary=16,b.storage=16):_.isMatrix3?(b.boundary=48,b.storage=48):_.isMatrix4?(b.boundary=64,b.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),b}function m(_){let b=_.target;b.removeEventListener("dispose",m);let v=a.indexOf(b.__bindingPointIndex);a.splice(v,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);a=[],s={},r={}}return{bind:l,update:c,dispose:p}}var vo=class{constructor(t={}){let{canvas:e=jf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let u;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=n.getContextAttributes().alpha}else u=a;let y=new Uint32Array(4),g=new Int32Array(4),m=null,p=null,_=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Xe,this.toneMapping=pi,this.toneMappingExposure=1;let v=this,x=!1,S=0,A=0,P=null,E=-1,M=null,T=new Ee,L=new Ee,I=null,D=new It(0),V=0,k=e.width,Y=e.height,z=1,nt=null,at=null,ht=new Ee(0,0,k,Y),kt=new Ee(0,0,k,Y),Gt=!1,K=new ir,tt=!1,bt=!1,ft=new oe,Lt=new oe,Bt=new N,st=new Ee,mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Tt=!1;function Ht(){return P===null?z:1}let U=n;function $t(C,O){return e.getContext(C,O)}try{let C={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",et,!1),e.addEventListener("webglcontextrestored",Et,!1),e.addEventListener("webglcontextcreationerror",Mt,!1),U===null){let O="webgl2";if(U=$t(O,C),U===null)throw $t(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let Pt,gt,pt,Dt,rt,R,w,H,Z,j,G,dt,it,yt,Vt,lt,wt,zt,Ct,At,Qt,Xt,ne,F;function _t(){Pt=new h0(U),Pt.init(),Xt=new Vy(U,Pt),gt=new s0(U,Pt,t,Xt),pt=new By(U,Pt),gt.reverseDepthBuffer&&f&&pt.buffers.depth.setReversed(!0),Dt=new f0(U),rt=new Ty,R=new Hy(U,Pt,pt,rt,gt,Xt,Dt),w=new o0(v),H=new c0(v),Z=new _p(U),ne=new n0(U,Z),j=new u0(U,Z,Dt,ne),G=new m0(U,j,Z,Dt),Ct=new p0(U,gt,R),lt=new r0(rt),dt=new wy(v,w,H,Pt,gt,ne,lt),it=new qy(v,rt),yt=new Cy,Vt=new Uy(Pt),zt=new e0(v,w,H,pt,G,u,l),wt=new ky(v,G,gt),F=new Zy(U,Dt,gt,pt),At=new i0(U,Pt,Dt),Qt=new d0(U,Pt,Dt),Dt.programs=dt.programs,v.capabilities=gt,v.extensions=Pt,v.properties=rt,v.renderLists=yt,v.shadowMap=wt,v.state=pt,v.info=Dt}_t();let $=new Jl(v,U);this.xr=$,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let C=Pt.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=Pt.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(C){C!==void 0&&(z=C,this.setSize(k,Y,!1))},this.getSize=function(C){return C.set(k,Y)},this.setSize=function(C,O,W=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=C,Y=O,e.width=Math.floor(C*z),e.height=Math.floor(O*z),W===!0&&(e.style.width=C+"px",e.style.height=O+"px"),this.setViewport(0,0,C,O)},this.getDrawingBufferSize=function(C){return C.set(k*z,Y*z).floor()},this.setDrawingBufferSize=function(C,O,W){k=C,Y=O,z=W,e.width=Math.floor(C*W),e.height=Math.floor(O*W),this.setViewport(0,0,C,O)},this.getCurrentViewport=function(C){return C.copy(T)},this.getViewport=function(C){return C.copy(ht)},this.setViewport=function(C,O,W,q){C.isVector4?ht.set(C.x,C.y,C.z,C.w):ht.set(C,O,W,q),pt.viewport(T.copy(ht).multiplyScalar(z).round())},this.getScissor=function(C){return C.copy(kt)},this.setScissor=function(C,O,W,q){C.isVector4?kt.set(C.x,C.y,C.z,C.w):kt.set(C,O,W,q),pt.scissor(L.copy(kt).multiplyScalar(z).round())},this.getScissorTest=function(){return Gt},this.setScissorTest=function(C){pt.setScissorTest(Gt=C)},this.setOpaqueSort=function(C){nt=C},this.setTransparentSort=function(C){at=C},this.getClearColor=function(C){return C.copy(zt.getClearColor())},this.setClearColor=function(){zt.setClearColor.apply(zt,arguments)},this.getClearAlpha=function(){return zt.getClearAlpha()},this.setClearAlpha=function(){zt.setClearAlpha.apply(zt,arguments)},this.clear=function(C=!0,O=!0,W=!0){let q=0;if(C){let B=!1;if(P!==null){let ut=P.texture.format;B=ut===bc||ut===_c||ut===xc}if(B){let ut=P.texture.type,St=ut===Zn||ut===Li||ut===tr||ut===ms||ut===gc||ut===yc,Ut=zt.getClearColor(),Nt=zt.getClearAlpha(),Wt=Ut.r,Zt=Ut.g,Ft=Ut.b;St?(y[0]=Wt,y[1]=Zt,y[2]=Ft,y[3]=Nt,U.clearBufferuiv(U.COLOR,0,y)):(g[0]=Wt,g[1]=Zt,g[2]=Ft,g[3]=Nt,U.clearBufferiv(U.COLOR,0,g))}else q|=U.COLOR_BUFFER_BIT}O&&(q|=U.DEPTH_BUFFER_BIT),W&&(q|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",et,!1),e.removeEventListener("webglcontextrestored",Et,!1),e.removeEventListener("webglcontextcreationerror",Mt,!1),yt.dispose(),Vt.dispose(),rt.dispose(),w.dispose(),H.dispose(),G.dispose(),ne.dispose(),F.dispose(),dt.dispose(),$.dispose(),$.removeEventListener("sessionstart",qc),$.removeEventListener("sessionend",Zc),_i.stop()};function et(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),x=!0}function Et(){console.log("THREE.WebGLRenderer: Context Restored."),x=!1;let C=Dt.autoReset,O=wt.enabled,W=wt.autoUpdate,q=wt.needsUpdate,B=wt.type;_t(),Dt.autoReset=C,wt.enabled=O,wt.autoUpdate=W,wt.needsUpdate=q,wt.type=B}function Mt(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function qt(C){let O=C.target;O.removeEventListener("dispose",qt),Se(O)}function Se(C){Ne(C),rt.remove(C)}function Ne(C){let O=rt.get(C).programs;O!==void 0&&(O.forEach(function(W){dt.releaseProgram(W)}),C.isShaderMaterial&&dt.releaseShaderCache(C))}this.renderBufferDirect=function(C,O,W,q,B,ut){O===null&&(O=mt);let St=B.isMesh&&B.matrixWorld.determinant()<0,Ut=kd(C,O,W,q,B);pt.setMaterial(q,St);let Nt=W.index,Wt=1;if(q.wireframe===!0){if(Nt=j.getWireframeAttribute(W),Nt===void 0)return;Wt=2}let Zt=W.drawRange,Ft=W.attributes.position,se=Zt.start*Wt,ve=(Zt.start+Zt.count)*Wt;ut!==null&&(se=Math.max(se,ut.start*Wt),ve=Math.min(ve,(ut.start+ut.count)*Wt)),Nt!==null?(se=Math.max(se,0),ve=Math.min(ve,Nt.count)):Ft!=null&&(se=Math.max(se,0),ve=Math.min(ve,Ft.count));let xe=ve-se;if(xe<0||xe===1/0)return;ne.setup(B,q,Ut,W,Nt);let qe,le=At;if(Nt!==null&&(qe=Z.get(Nt),le=Qt,le.setIndex(qe)),B.isMesh)q.wireframe===!0?(pt.setLineWidth(q.wireframeLinewidth*Ht()),le.setMode(U.LINES)):le.setMode(U.TRIANGLES);else if(B.isLine){let Ot=q.linewidth;Ot===void 0&&(Ot=1),pt.setLineWidth(Ot*Ht()),B.isLineSegments?le.setMode(U.LINES):B.isLineLoop?le.setMode(U.LINE_LOOP):le.setMode(U.LINE_STRIP)}else B.isPoints?le.setMode(U.POINTS):B.isSprite&&le.setMode(U.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)le.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(Pt.get("WEBGL_multi_draw"))le.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Ot=B._multiDrawStarts,kn=B._multiDrawCounts,ce=B._multiDrawCount,fn=Nt?Z.get(Nt).bytesPerElement:1,Hi=rt.get(q).currentProgram.getUniforms();for(let $e=0;$e<ce;$e++)Hi.setValue(U,"_gl_DrawID",$e),le.render(Ot[$e]/fn,kn[$e])}else if(B.isInstancedMesh)le.renderInstances(se,xe,B.count);else if(W.isInstancedBufferGeometry){let Ot=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,kn=Math.min(W.instanceCount,Ot);le.renderInstances(se,xe,kn)}else le.render(se,xe)};function ue(C,O,W){C.transparent===!0&&C.side===Ae&&C.forceSinglePass===!1?(C.side=Ze,C.needsUpdate=!0,Mr(C,O,W),C.side=mi,C.needsUpdate=!0,Mr(C,O,W),C.side=Ae):Mr(C,O,W)}this.compile=function(C,O,W=null){W===null&&(W=C),p=Vt.get(W),p.init(O),b.push(p),W.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),C!==W&&C.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights();let q=new Set;return C.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let ut=B.material;if(ut)if(Array.isArray(ut))for(let St=0;St<ut.length;St++){let Ut=ut[St];ue(Ut,W,B),q.add(Ut)}else ue(ut,W,B),q.add(ut)}),b.pop(),p=null,q},this.compileAsync=function(C,O,W=null){let q=this.compile(C,O,W);return new Promise(B=>{function ut(){if(q.forEach(function(St){rt.get(St).currentProgram.isReady()&&q.delete(St)}),q.size===0){B(C);return}setTimeout(ut,10)}Pt.get("KHR_parallel_shader_compile")!==null?ut():setTimeout(ut,10)})};let dn=null;function Fn(C){dn&&dn(C)}function qc(){_i.stop()}function Zc(){_i.start()}let _i=new Ou;_i.setAnimationLoop(Fn),typeof self<"u"&&_i.setContext(self),this.setAnimationLoop=function(C){dn=C,$.setAnimationLoop(C),C===null?_i.stop():_i.start()},$.addEventListener("sessionstart",qc),$.addEventListener("sessionend",Zc),this.render=function(C,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(x===!0)return;if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(O),O=$.getCamera()),C.isScene===!0&&C.onBeforeRender(v,C,O,P),p=Vt.get(C,b.length),p.init(O),b.push(p),Lt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),K.setFromProjectionMatrix(Lt),bt=this.localClippingEnabled,tt=lt.init(this.clippingPlanes,bt),m=yt.get(C,_.length),m.init(),_.push(m),$.enabled===!0&&$.isPresenting===!0){let ut=v.xr.getDepthSensingMesh();ut!==null&&da(ut,O,-1/0,v.sortObjects)}da(C,O,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(nt,at),Tt=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,Tt&&zt.addToRenderList(m,C),this.info.render.frame++,tt===!0&&lt.beginShadows();let W=p.state.shadowsArray;wt.render(W,C,O),tt===!0&&lt.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,B=m.transmissive;if(p.setupLights(),O.isArrayCamera){let ut=O.cameras;if(B.length>0)for(let St=0,Ut=ut.length;St<Ut;St++){let Nt=ut[St];Jc(q,B,C,Nt)}Tt&&zt.render(C);for(let St=0,Ut=ut.length;St<Ut;St++){let Nt=ut[St];Kc(m,C,Nt,Nt.viewport)}}else B.length>0&&Jc(q,B,C,O),Tt&&zt.render(C),Kc(m,C,O);P!==null&&(R.updateMultisampleRenderTarget(P),R.updateRenderTargetMipmap(P)),C.isScene===!0&&C.onAfterRender(v,C,O),ne.resetDefaultState(),E=-1,M=null,b.pop(),b.length>0?(p=b[b.length-1],tt===!0&&lt.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function da(C,O,W,q){if(C.visible===!1)return;if(C.layers.test(O.layers)){if(C.isGroup)W=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(O);else if(C.isLight)p.pushLight(C),C.castShadow&&p.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||K.intersectsSprite(C)){q&&st.setFromMatrixPosition(C.matrixWorld).applyMatrix4(Lt);let St=G.update(C),Ut=C.material;Ut.visible&&m.push(C,St,Ut,W,st.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||K.intersectsObject(C))){let St=G.update(C),Ut=C.material;if(q&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),st.copy(C.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),st.copy(St.boundingSphere.center)),st.applyMatrix4(C.matrixWorld).applyMatrix4(Lt)),Array.isArray(Ut)){let Nt=St.groups;for(let Wt=0,Zt=Nt.length;Wt<Zt;Wt++){let Ft=Nt[Wt],se=Ut[Ft.materialIndex];se&&se.visible&&m.push(C,St,se,W,st.z,Ft)}}else Ut.visible&&m.push(C,St,Ut,W,st.z,null)}}let ut=C.children;for(let St=0,Ut=ut.length;St<Ut;St++)da(ut[St],O,W,q)}function Kc(C,O,W,q){let B=C.opaque,ut=C.transmissive,St=C.transparent;p.setupLightsView(W),tt===!0&&lt.setGlobalState(v.clippingPlanes,W),q&&pt.viewport(T.copy(q)),B.length>0&&br(B,O,W),ut.length>0&&br(ut,O,W),St.length>0&&br(St,O,W),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function Jc(C,O,W,q){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[q.id]===void 0&&(p.state.transmissionRenderTarget[q.id]=new Jn(1,1,{generateMipmaps:!0,type:Pt.has("EXT_color_buffer_half_float")||Pt.has("EXT_color_buffer_float")?lr:Zn,minFilter:Ii,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace}));let ut=p.state.transmissionRenderTarget[q.id],St=q.viewport||T;ut.setSize(St.z,St.w);let Ut=v.getRenderTarget();v.setRenderTarget(ut),v.getClearColor(D),V=v.getClearAlpha(),V<1&&v.setClearColor(16777215,.5),v.clear(),Tt&&zt.render(W);let Nt=v.toneMapping;v.toneMapping=pi;let Wt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),p.setupLightsView(q),tt===!0&&lt.setGlobalState(v.clippingPlanes,q),br(C,W,q),R.updateMultisampleRenderTarget(ut),R.updateRenderTargetMipmap(ut),Pt.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let Ft=0,se=O.length;Ft<se;Ft++){let ve=O[Ft],xe=ve.object,qe=ve.geometry,le=ve.material,Ot=ve.group;if(le.side===Ae&&xe.layers.test(q.layers)){let kn=le.side;le.side=Ze,le.needsUpdate=!0,$c(xe,W,q,qe,le,Ot),le.side=kn,le.needsUpdate=!0,Zt=!0}}Zt===!0&&(R.updateMultisampleRenderTarget(ut),R.updateRenderTargetMipmap(ut))}v.setRenderTarget(Ut),v.setClearColor(D,V),Wt!==void 0&&(q.viewport=Wt),v.toneMapping=Nt}function br(C,O,W){let q=O.isScene===!0?O.overrideMaterial:null;for(let B=0,ut=C.length;B<ut;B++){let St=C[B],Ut=St.object,Nt=St.geometry,Wt=q===null?St.material:q,Zt=St.group;Ut.layers.test(W.layers)&&$c(Ut,O,W,Nt,Wt,Zt)}}function $c(C,O,W,q,B,ut){C.onBeforeRender(v,O,W,q,B,ut),C.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),B.onBeforeRender(v,O,W,q,C,ut),B.transparent===!0&&B.side===Ae&&B.forceSinglePass===!1?(B.side=Ze,B.needsUpdate=!0,v.renderBufferDirect(W,O,q,B,C,ut),B.side=mi,B.needsUpdate=!0,v.renderBufferDirect(W,O,q,B,C,ut),B.side=Ae):v.renderBufferDirect(W,O,q,B,C,ut),C.onAfterRender(v,O,W,q,B,ut)}function Mr(C,O,W){O.isScene!==!0&&(O=mt);let q=rt.get(C),B=p.state.lights,ut=p.state.shadowsArray,St=B.state.version,Ut=dt.getParameters(C,B.state,ut,O,W),Nt=dt.getProgramCacheKey(Ut),Wt=q.programs;q.environment=C.isMeshStandardMaterial?O.environment:null,q.fog=O.fog,q.envMap=(C.isMeshStandardMaterial?H:w).get(C.envMap||q.environment),q.envMapRotation=q.environment!==null&&C.envMap===null?O.environmentRotation:C.envMapRotation,Wt===void 0&&(C.addEventListener("dispose",qt),Wt=new Map,q.programs=Wt);let Zt=Wt.get(Nt);if(Zt!==void 0){if(q.currentProgram===Zt&&q.lightsStateVersion===St)return Qc(C,Ut),Zt}else Ut.uniforms=dt.getUniforms(C),C.onBeforeCompile(Ut,v),Zt=dt.acquireProgram(Ut,Nt),Wt.set(Nt,Zt),q.uniforms=Ut.uniforms;let Ft=q.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ft.clippingPlanes=lt.uniform),Qc(C,Ut),q.needsLights=Bd(C),q.lightsStateVersion=St,q.needsLights&&(Ft.ambientLightColor.value=B.state.ambient,Ft.lightProbe.value=B.state.probe,Ft.directionalLights.value=B.state.directional,Ft.directionalLightShadows.value=B.state.directionalShadow,Ft.spotLights.value=B.state.spot,Ft.spotLightShadows.value=B.state.spotShadow,Ft.rectAreaLights.value=B.state.rectArea,Ft.ltc_1.value=B.state.rectAreaLTC1,Ft.ltc_2.value=B.state.rectAreaLTC2,Ft.pointLights.value=B.state.point,Ft.pointLightShadows.value=B.state.pointShadow,Ft.hemisphereLights.value=B.state.hemi,Ft.directionalShadowMap.value=B.state.directionalShadowMap,Ft.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Ft.spotShadowMap.value=B.state.spotShadowMap,Ft.spotLightMatrix.value=B.state.spotLightMatrix,Ft.spotLightMap.value=B.state.spotLightMap,Ft.pointShadowMap.value=B.state.pointShadowMap,Ft.pointShadowMatrix.value=B.state.pointShadowMatrix),q.currentProgram=Zt,q.uniformsList=null,Zt}function jc(C){if(C.uniformsList===null){let O=C.currentProgram.getUniforms();C.uniformsList=us.seqWithValue(O.seq,C.uniforms)}return C.uniformsList}function Qc(C,O){let W=rt.get(C);W.outputColorSpace=O.outputColorSpace,W.batching=O.batching,W.batchingColor=O.batchingColor,W.instancing=O.instancing,W.instancingColor=O.instancingColor,W.instancingMorph=O.instancingMorph,W.skinning=O.skinning,W.morphTargets=O.morphTargets,W.morphNormals=O.morphNormals,W.morphColors=O.morphColors,W.morphTargetsCount=O.morphTargetsCount,W.numClippingPlanes=O.numClippingPlanes,W.numIntersection=O.numClipIntersection,W.vertexAlphas=O.vertexAlphas,W.vertexTangents=O.vertexTangents,W.toneMapping=O.toneMapping}function kd(C,O,W,q,B){O.isScene!==!0&&(O=mt),R.resetTextureUnits();let ut=O.fog,St=q.isMeshStandardMaterial?O.environment:null,Ut=P===null?v.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:Ms,Nt=(q.isMeshStandardMaterial?H:w).get(q.envMap||St),Wt=q.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Zt=!!W.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Ft=!!W.morphAttributes.position,se=!!W.morphAttributes.normal,ve=!!W.morphAttributes.color,xe=pi;q.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(xe=v.toneMapping);let qe=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,le=qe!==void 0?qe.length:0,Ot=rt.get(q),kn=p.state.lights;if(tt===!0&&(bt===!0||C!==M)){let rn=C===M&&q.id===E;lt.setState(q,C,rn)}let ce=!1;q.version===Ot.__version?(Ot.needsLights&&Ot.lightsStateVersion!==kn.state.version||Ot.outputColorSpace!==Ut||B.isBatchedMesh&&Ot.batching===!1||!B.isBatchedMesh&&Ot.batching===!0||B.isBatchedMesh&&Ot.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Ot.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Ot.instancing===!1||!B.isInstancedMesh&&Ot.instancing===!0||B.isSkinnedMesh&&Ot.skinning===!1||!B.isSkinnedMesh&&Ot.skinning===!0||B.isInstancedMesh&&Ot.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Ot.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Ot.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Ot.instancingMorph===!1&&B.morphTexture!==null||Ot.envMap!==Nt||q.fog===!0&&Ot.fog!==ut||Ot.numClippingPlanes!==void 0&&(Ot.numClippingPlanes!==lt.numPlanes||Ot.numIntersection!==lt.numIntersection)||Ot.vertexAlphas!==Wt||Ot.vertexTangents!==Zt||Ot.morphTargets!==Ft||Ot.morphNormals!==se||Ot.morphColors!==ve||Ot.toneMapping!==xe||Ot.morphTargetsCount!==le)&&(ce=!0):(ce=!0,Ot.__version=q.version);let fn=Ot.currentProgram;ce===!0&&(fn=Mr(q,O,B));let Hi=!1,$e=!1,Ns=!1,_e=fn.getUniforms(),wn=Ot.uniforms;if(pt.useProgram(fn.program)&&(Hi=!0,$e=!0,Ns=!0),q.id!==E&&(E=q.id,$e=!0),Hi||M!==C){pt.buffers.depth.getReversed()?(ft.copy(C.projectionMatrix),tp(ft),ep(ft),_e.setValue(U,"projectionMatrix",ft)):_e.setValue(U,"projectionMatrix",C.projectionMatrix),_e.setValue(U,"viewMatrix",C.matrixWorldInverse);let ni=_e.map.cameraPosition;ni!==void 0&&ni.setValue(U,Bt.setFromMatrixPosition(C.matrixWorld)),gt.logarithmicDepthBuffer&&_e.setValue(U,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&_e.setValue(U,"isOrthographic",C.isOrthographicCamera===!0),M!==C&&(M=C,$e=!0,Ns=!0)}if(B.isSkinnedMesh){_e.setOptional(U,B,"bindMatrix"),_e.setOptional(U,B,"bindMatrixInverse");let rn=B.skeleton;rn&&(rn.boneTexture===null&&rn.computeBoneTexture(),_e.setValue(U,"boneTexture",rn.boneTexture,R))}B.isBatchedMesh&&(_e.setOptional(U,B,"batchingTexture"),_e.setValue(U,"batchingTexture",B._matricesTexture,R),_e.setOptional(U,B,"batchingIdTexture"),_e.setValue(U,"batchingIdTexture",B._indirectTexture,R),_e.setOptional(U,B,"batchingColorTexture"),B._colorsTexture!==null&&_e.setValue(U,"batchingColorTexture",B._colorsTexture,R));let Fs=W.morphAttributes;if((Fs.position!==void 0||Fs.normal!==void 0||Fs.color!==void 0)&&Ct.update(B,W,fn),($e||Ot.receiveShadow!==B.receiveShadow)&&(Ot.receiveShadow=B.receiveShadow,_e.setValue(U,"receiveShadow",B.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(wn.envMap.value=Nt,wn.flipEnvMap.value=Nt.isCubeTexture&&Nt.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&O.environment!==null&&(wn.envMapIntensity.value=O.environmentIntensity),$e&&(_e.setValue(U,"toneMappingExposure",v.toneMappingExposure),Ot.needsLights&&Od(wn,Ns),ut&&q.fog===!0&&it.refreshFogUniforms(wn,ut),it.refreshMaterialUniforms(wn,q,z,Y,p.state.transmissionRenderTarget[C.id]),us.upload(U,jc(Ot),wn,R)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(us.upload(U,jc(Ot),wn,R),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&_e.setValue(U,"center",B.center),_e.setValue(U,"modelViewMatrix",B.modelViewMatrix),_e.setValue(U,"normalMatrix",B.normalMatrix),_e.setValue(U,"modelMatrix",B.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let rn=q.uniformsGroups;for(let ni=0,ii=rn.length;ni<ii;ni++){let th=rn[ni];F.update(th,fn),F.bind(th,fn)}}return fn}function Od(C,O){C.ambientLightColor.needsUpdate=O,C.lightProbe.needsUpdate=O,C.directionalLights.needsUpdate=O,C.directionalLightShadows.needsUpdate=O,C.pointLights.needsUpdate=O,C.pointLightShadows.needsUpdate=O,C.spotLights.needsUpdate=O,C.spotLightShadows.needsUpdate=O,C.rectAreaLights.needsUpdate=O,C.hemisphereLights.needsUpdate=O}function Bd(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(C,O,W){rt.get(C.texture).__webglTexture=O,rt.get(C.depthTexture).__webglTexture=W;let q=rt.get(C);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=W===void 0,q.__autoAllocateDepthBuffer||Pt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(C,O){let W=rt.get(C);W.__webglFramebuffer=O,W.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(C,O=0,W=0){P=C,S=O,A=W;let q=!0,B=null,ut=!1,St=!1;if(C){let Nt=rt.get(C);if(Nt.__useDefaultFramebuffer!==void 0)pt.bindFramebuffer(U.FRAMEBUFFER,null),q=!1;else if(Nt.__webglFramebuffer===void 0)R.setupRenderTarget(C);else if(Nt.__hasExternalTextures)R.rebindTextures(C,rt.get(C.texture).__webglTexture,rt.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Ft=C.depthTexture;if(Nt.__boundDepthTexture!==Ft){if(Ft!==null&&rt.has(Ft)&&(C.width!==Ft.image.width||C.height!==Ft.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(C)}}let Wt=C.texture;(Wt.isData3DTexture||Wt.isDataArrayTexture||Wt.isCompressedArrayTexture)&&(St=!0);let Zt=rt.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Zt[O])?B=Zt[O][W]:B=Zt[O],ut=!0):C.samples>0&&R.useMultisampledRTT(C)===!1?B=rt.get(C).__webglMultisampledFramebuffer:Array.isArray(Zt)?B=Zt[W]:B=Zt,T.copy(C.viewport),L.copy(C.scissor),I=C.scissorTest}else T.copy(ht).multiplyScalar(z).floor(),L.copy(kt).multiplyScalar(z).floor(),I=Gt;if(pt.bindFramebuffer(U.FRAMEBUFFER,B)&&q&&pt.drawBuffers(C,B),pt.viewport(T),pt.scissor(L),pt.setScissorTest(I),ut){let Nt=rt.get(C.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+O,Nt.__webglTexture,W)}else if(St){let Nt=rt.get(C.texture),Wt=O||0;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,Nt.__webglTexture,W||0,Wt)}E=-1},this.readRenderTargetPixels=function(C,O,W,q,B,ut,St){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=rt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&St!==void 0&&(Ut=Ut[St]),Ut){pt.bindFramebuffer(U.FRAMEBUFFER,Ut);try{let Nt=C.texture,Wt=Nt.format,Zt=Nt.type;if(!gt.textureFormatReadable(Wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!gt.textureTypeReadable(Zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=C.width-q&&W>=0&&W<=C.height-B&&U.readPixels(O,W,q,B,Xt.convert(Wt),Xt.convert(Zt),ut)}finally{let Nt=P!==null?rt.get(P).__webglFramebuffer:null;pt.bindFramebuffer(U.FRAMEBUFFER,Nt)}}},this.readRenderTargetPixelsAsync=async function(C,O,W,q,B,ut,St){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=rt.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&St!==void 0&&(Ut=Ut[St]),Ut){let Nt=C.texture,Wt=Nt.format,Zt=Nt.type;if(!gt.textureFormatReadable(Wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!gt.textureTypeReadable(Zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=C.width-q&&W>=0&&W<=C.height-B){pt.bindFramebuffer(U.FRAMEBUFFER,Ut);let Ft=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Ft),U.bufferData(U.PIXEL_PACK_BUFFER,ut.byteLength,U.STREAM_READ),U.readPixels(O,W,q,B,Xt.convert(Wt),Xt.convert(Zt),0);let se=P!==null?rt.get(P).__webglFramebuffer:null;pt.bindFramebuffer(U.FRAMEBUFFER,se);let ve=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Qf(U,ve,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Ft),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,ut),U.deleteBuffer(Ft),U.deleteSync(ve),ut}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(C,O=null,W=0){C.isTexture!==!0&&(Ks("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,C=arguments[1]);let q=Math.pow(2,-W),B=Math.floor(C.image.width*q),ut=Math.floor(C.image.height*q),St=O!==null?O.x:0,Ut=O!==null?O.y:0;R.setTexture2D(C,0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,St,Ut,B,ut),pt.unbindTexture()},this.copyTextureToTexture=function(C,O,W=null,q=null,B=0){C.isTexture!==!0&&(Ks("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,C=arguments[1],O=arguments[2],B=arguments[3]||0,W=null);let ut,St,Ut,Nt,Wt,Zt,Ft,se,ve,xe=C.isCompressedTexture?C.mipmaps[B]:C.image;W!==null?(ut=W.max.x-W.min.x,St=W.max.y-W.min.y,Ut=W.isBox3?W.max.z-W.min.z:1,Nt=W.min.x,Wt=W.min.y,Zt=W.isBox3?W.min.z:0):(ut=xe.width,St=xe.height,Ut=xe.depth||1,Nt=0,Wt=0,Zt=0),q!==null?(Ft=q.x,se=q.y,ve=q.z):(Ft=0,se=0,ve=0);let qe=Xt.convert(O.format),le=Xt.convert(O.type),Ot;O.isData3DTexture?(R.setTexture3D(O,0),Ot=U.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(R.setTexture2DArray(O,0),Ot=U.TEXTURE_2D_ARRAY):(R.setTexture2D(O,0),Ot=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,O.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,O.unpackAlignment);let kn=U.getParameter(U.UNPACK_ROW_LENGTH),ce=U.getParameter(U.UNPACK_IMAGE_HEIGHT),fn=U.getParameter(U.UNPACK_SKIP_PIXELS),Hi=U.getParameter(U.UNPACK_SKIP_ROWS),$e=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,xe.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,xe.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Nt),U.pixelStorei(U.UNPACK_SKIP_ROWS,Wt),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Zt);let Ns=C.isDataArrayTexture||C.isData3DTexture,_e=O.isDataArrayTexture||O.isData3DTexture;if(C.isRenderTargetTexture||C.isDepthTexture){let wn=rt.get(C),Fs=rt.get(O),rn=rt.get(wn.__renderTarget),ni=rt.get(Fs.__renderTarget);pt.bindFramebuffer(U.READ_FRAMEBUFFER,rn.__webglFramebuffer),pt.bindFramebuffer(U.DRAW_FRAMEBUFFER,ni.__webglFramebuffer);for(let ii=0;ii<Ut;ii++)Ns&&U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,rt.get(C).__webglTexture,B,Zt+ii),C.isDepthTexture?(_e&&U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,rt.get(O).__webglTexture,B,ve+ii),U.blitFramebuffer(Nt,Wt,ut,St,Ft,se,ut,St,U.DEPTH_BUFFER_BIT,U.NEAREST)):_e?U.copyTexSubImage3D(Ot,B,Ft,se,ve+ii,Nt,Wt,ut,St):U.copyTexSubImage2D(Ot,B,Ft,se,ve+ii,Nt,Wt,ut,St);pt.bindFramebuffer(U.READ_FRAMEBUFFER,null),pt.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else _e?C.isDataTexture||C.isData3DTexture?U.texSubImage3D(Ot,B,Ft,se,ve,ut,St,Ut,qe,le,xe.data):O.isCompressedArrayTexture?U.compressedTexSubImage3D(Ot,B,Ft,se,ve,ut,St,Ut,qe,xe.data):U.texSubImage3D(Ot,B,Ft,se,ve,ut,St,Ut,qe,le,xe):C.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,B,Ft,se,ut,St,qe,le,xe.data):C.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,B,Ft,se,xe.width,xe.height,qe,xe.data):U.texSubImage2D(U.TEXTURE_2D,B,Ft,se,ut,St,qe,le,xe);U.pixelStorei(U.UNPACK_ROW_LENGTH,kn),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ce),U.pixelStorei(U.UNPACK_SKIP_PIXELS,fn),U.pixelStorei(U.UNPACK_SKIP_ROWS,Hi),U.pixelStorei(U.UNPACK_SKIP_IMAGES,$e),B===0&&O.generateMipmaps&&U.generateMipmap(Ot),pt.unbindTexture()},this.copyTextureToTexture3D=function(C,O,W=null,q=null,B=0){return C.isTexture!==!0&&(Ks("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,q=arguments[1]||null,C=arguments[2],O=arguments[3],B=arguments[4]||0),Ks('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(C,O,W,q,B)},this.initRenderTarget=function(C){rt.get(C).__webglFramebuffer===void 0&&R.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?R.setTextureCube(C,0):C.isData3DTexture?R.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?R.setTexture2DArray(C,0):R.setTexture2D(C,0),pt.unbindTexture()},this.resetState=function(){S=0,A=0,P=null,pt.reset(),ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}};var xo=class extends De{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Rn,this.environmentIntensity=1,this.environmentRotation=new Rn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},$l=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ul,this.updateRanges=[],this.version=0,this.uuid=Yn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Yn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Yn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ge=new N,_o=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=vn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=de(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=de(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=vn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=vn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=vn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=vn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=de(e,this.array),n=de(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=de(e,this.array),n=de(n,this.array),s=de(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=de(e,this.array),n=de(n,this.array),s=de(s,this.array),r=de(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new ee(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},sr=class extends Pn{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new It(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ns,Gs=new N,is=new N,ss=new N,rs=new Rt,Ws=new Rt,Gu=new oe,Yr=new N,Xs=new N,qr=new N,au=new Rt,Xa=new Rt,lu=new Rt,bo=class extends De{constructor(t=new sr){if(super(),this.isSprite=!0,this.type="Sprite",ns===void 0){ns=new me;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new $l(e,5);ns.setIndex([0,1,2,0,2,3]),ns.setAttribute("position",new _o(n,3,0,!1)),ns.setAttribute("uv",new _o(n,2,3,!1))}this.geometry=ns,this.material=t,this.center=new Rt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),is.setFromMatrixScale(this.matrixWorld),Gu.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ss.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&is.multiplyScalar(-ss.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;Zr(Yr.set(-.5,-.5,0),ss,a,is,s,r),Zr(Xs.set(.5,-.5,0),ss,a,is,s,r),Zr(qr.set(.5,.5,0),ss,a,is,s,r),au.set(0,0),Xa.set(1,0),lu.set(1,1);let o=t.ray.intersectTriangle(Yr,Xs,qr,!1,Gs);if(o===null&&(Zr(Xs.set(-.5,.5,0),ss,a,is,s,r),Xa.set(0,1),o=t.ray.intersectTriangle(Yr,qr,Xs,!1,Gs),o===null))return;let l=t.ray.origin.distanceTo(Gs);l<t.near||l>t.far||e.push({distance:l,point:Gs.clone(),uv:di.getInterpolation(Gs,Yr,Xs,qr,au,Xa,lu,new Rt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Zr(i,t,e,n,s,r){rs.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Ws.x=r*rs.x-s*rs.y,Ws.y=s*rs.x+r*rs.y):Ws.copy(rs),i.copy(t),i.x+=Ws.x,i.y+=Ws.y,i.applyMatrix4(Gu)}var jl=class extends Ke{constructor(t=null,e=1,n=1,s,r,a,o,l,c=en,h=en,d,f){super(null,a,o,l,c,h,s,r,d,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Mo=class extends ee{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},os=new oe,cu=new oe,Kr=[],hu=new $n,Ky=new oe,Ys=new re,qs=new jn,So=class extends re{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Mo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ky)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new $n),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,os),hu.copy(t.boundingBox).applyMatrix4(os),this.boundingBox.union(hu)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new jn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,os),qs.copy(t.boundingSphere).applyMatrix4(os),this.boundingSphere.union(qs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Ys.geometry=this.geometry,Ys.material=this.material,Ys.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qs.copy(this.boundingSphere),qs.applyMatrix4(n),t.ray.intersectsSphere(qs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,os),cu.multiplyMatrices(n,os),Ys.matrixWorld=cu,Ys.raycast(t,Kr);for(let a=0,o=Kr.length;a<o;a++){let l=Kr[a];l.instanceId=r,l.object=this,e.push(l)}Kr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Mo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new jl(new Float32Array(s*this.count),s,this.count,vc,Cn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var rr=class extends Pn{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new It(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Eo=new N,wo=new N,uu=new oe,Zs=new gi,Jr=new jn,Ya=new N,du=new N,Ql=class extends De{constructor(t=new me,e=new rr){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Eo.fromBufferAttribute(e,s-1),wo.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Eo.distanceTo(wo);t.setAttribute("lineDistance",new ye(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Jr.copy(n.boundingSphere),Jr.applyMatrix4(s),Jr.radius+=r,t.ray.intersectsSphere(Jr)===!1)return;uu.copy(s).invert(),Zs.copy(t.ray).applyMatrix4(uu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let u=Math.max(0,a.start),y=Math.min(h.count,a.start+a.count);for(let g=u,m=y-1;g<m;g+=c){let p=h.getX(g),_=h.getX(g+1),b=$r(this,t,Zs,l,p,_);b&&e.push(b)}if(this.isLineLoop){let g=h.getX(y-1),m=h.getX(u),p=$r(this,t,Zs,l,g,m);p&&e.push(p)}}else{let u=Math.max(0,a.start),y=Math.min(f.count,a.start+a.count);for(let g=u,m=y-1;g<m;g+=c){let p=$r(this,t,Zs,l,g,g+1);p&&e.push(p)}if(this.isLineLoop){let g=$r(this,t,Zs,l,y-1,u);g&&e.push(g)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function $r(i,t,e,n,s,r){let a=i.geometry.attributes.position;if(Eo.fromBufferAttribute(a,s),wo.fromBufferAttribute(a,r),e.distanceSqToSegment(Eo,wo,Ya,du)>n)return;Ya.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Ya);if(!(l<t.near||l>t.far))return{distance:l,point:du.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var fu=new N,pu=new N,To=class extends Ql{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)fu.fromBufferAttribute(e,s),pu.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+fu.distanceTo(pu);t.setAttribute("lineDistance",new ye(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var or=class extends Pn{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new It(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},mu=new oe,tc=new gi,jr=new jn,Qr=new N,Ao=class extends De{constructor(t=new me,e=new or){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(s),jr.radius+=r,t.ray.intersectsSphere(jr)===!1)return;mu.copy(s).invert(),tc.copy(t.ray).applyMatrix4(mu);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),u=Math.min(c.count,a.start+a.count);for(let y=f,g=u;y<g;y++){let m=c.getX(y);Qr.fromBufferAttribute(d,m),gu(Qr,m,l,s,t,e,this)}}else{let f=Math.max(0,a.start),u=Math.min(d.count,a.start+a.count);for(let y=f,g=u;y<g;y++)Qr.fromBufferAttribute(d,y),gu(Qr,y,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function gu(i,t,e,n,s,r,a){let o=tc.distanceSqToPoint(i);if(o<e){let l=new N;tc.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var ti=class extends Ke{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Di=class i extends me{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],u=[],y=0,g=[],m=n/2,p=0;_(),a===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new ye(d,3)),this.setAttribute("normal",new ye(f,3)),this.setAttribute("uv",new ye(u,2));function _(){let v=new N,x=new N,S=0,A=(e-t)/n;for(let P=0;P<=r;P++){let E=[],M=P/r,T=M*(e-t)+t;for(let L=0;L<=s;L++){let I=L/s,D=I*l+o,V=Math.sin(D),k=Math.cos(D);x.x=T*V,x.y=-M*n+m,x.z=T*k,d.push(x.x,x.y,x.z),v.set(V,A,k).normalize(),f.push(v.x,v.y,v.z),u.push(I,1-M),E.push(y++)}g.push(E)}for(let P=0;P<s;P++)for(let E=0;E<r;E++){let M=g[E][P],T=g[E+1][P],L=g[E+1][P+1],I=g[E][P+1];(t>0||E!==0)&&(h.push(M,T,I),S+=3),(e>0||E!==r-1)&&(h.push(T,L,I),S+=3)}c.addGroup(p,S,0),p+=S}function b(v){let x=y,S=new Rt,A=new N,P=0,E=v===!0?t:e,M=v===!0?1:-1;for(let L=1;L<=s;L++)d.push(0,m*M,0),f.push(0,M,0),u.push(.5,.5),y++;let T=y;for(let L=0;L<=s;L++){let D=L/s*l+o,V=Math.cos(D),k=Math.sin(D);A.x=E*k,A.y=m*M,A.z=E*V,d.push(A.x,A.y,A.z),f.push(0,M,0),S.x=V*.5+.5,S.y=k*.5*M+.5,u.push(S.x,S.y),y++}for(let L=0;L<s;L++){let I=x+L,D=T+L;v===!0?h.push(D,D+1,I):h.push(D+1,D,I),P+=3}c.addGroup(p,P,v===!0?1:2),p+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},yi=class i extends Di{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Co=class i extends me{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new ye(r,3)),this.setAttribute("normal",new ye(r.slice(),3)),this.setAttribute("uv",new ye(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let b=new N,v=new N,x=new N;for(let S=0;S<e.length;S+=3)u(e[S+0],b),u(e[S+1],v),u(e[S+2],x),l(b,v,x,_)}function l(_,b,v,x){let S=x+1,A=[];for(let P=0;P<=S;P++){A[P]=[];let E=_.clone().lerp(v,P/S),M=b.clone().lerp(v,P/S),T=S-P;for(let L=0;L<=T;L++)L===0&&P===S?A[P][L]=E:A[P][L]=E.clone().lerp(M,L/T)}for(let P=0;P<S;P++)for(let E=0;E<2*(S-P)-1;E++){let M=Math.floor(E/2);E%2===0?(f(A[P][M+1]),f(A[P+1][M]),f(A[P][M])):(f(A[P][M+1]),f(A[P+1][M+1]),f(A[P+1][M]))}}function c(_){let b=new N;for(let v=0;v<r.length;v+=3)b.x=r[v+0],b.y=r[v+1],b.z=r[v+2],b.normalize().multiplyScalar(_),r[v+0]=b.x,r[v+1]=b.y,r[v+2]=b.z}function h(){let _=new N;for(let b=0;b<r.length;b+=3){_.x=r[b+0],_.y=r[b+1],_.z=r[b+2];let v=m(_)/2/Math.PI+.5,x=p(_)/Math.PI+.5;a.push(v,1-x)}y(),d()}function d(){for(let _=0;_<a.length;_+=6){let b=a[_+0],v=a[_+2],x=a[_+4],S=Math.max(b,v,x),A=Math.min(b,v,x);S>.9&&A<.1&&(b<.2&&(a[_+0]+=1),v<.2&&(a[_+2]+=1),x<.2&&(a[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function u(_,b){let v=_*3;b.x=t[v+0],b.y=t[v+1],b.z=t[v+2]}function y(){let _=new N,b=new N,v=new N,x=new N,S=new Rt,A=new Rt,P=new Rt;for(let E=0,M=0;E<r.length;E+=9,M+=6){_.set(r[E+0],r[E+1],r[E+2]),b.set(r[E+3],r[E+4],r[E+5]),v.set(r[E+6],r[E+7],r[E+8]),S.set(a[M+0],a[M+1]),A.set(a[M+2],a[M+3]),P.set(a[M+4],a[M+5]),x.copy(_).add(b).add(v).divideScalar(3);let T=m(x);g(S,M+0,_,T),g(A,M+2,b,T),g(P,M+4,v,T)}}function g(_,b,v,x){x<0&&_.x===1&&(a[b]=_.x-1),v.x===0&&v.z===0&&(a[b]=x/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.details)}},Ro=class i extends Co{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Po=class i extends Co{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Io=class i extends me{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],d=t,f=(e-t)/s,u=new N,y=new Rt;for(let g=0;g<=s;g++){for(let m=0;m<=n;m++){let p=r+m/n*a;u.x=d*Math.cos(p),u.y=d*Math.sin(p),l.push(u.x,u.y,u.z),c.push(0,0,1),y.x=(u.x/e+1)/2,y.y=(u.y/e+1)/2,h.push(y.x,y.y)}d+=f}for(let g=0;g<s;g++){let m=g*(n+1);for(let p=0;p<n;p++){let _=p+m,b=_,v=_+n+1,x=_+n+2,S=_+1;o.push(b,v,S),o.push(v,x,S)}}this.setIndex(o),this.setAttribute("position",new ye(l,3)),this.setAttribute("normal",new ye(c,3)),this.setAttribute("uv",new ye(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Lo=class i extends me{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let a=[],o=[],l=[],c=[],h=new N,d=new N,f=new N;for(let u=0;u<=n;u++)for(let y=0;y<=s;y++){let g=y/s*r,m=u/n*Math.PI*2;d.x=(t+e*Math.cos(m))*Math.cos(g),d.y=(t+e*Math.cos(m))*Math.sin(g),d.z=e*Math.sin(m),o.push(d.x,d.y,d.z),h.x=t*Math.cos(g),h.y=t*Math.sin(g),f.subVectors(d,h).normalize(),l.push(f.x,f.y,f.z),c.push(y/s),c.push(u/n)}for(let u=1;u<=n;u++)for(let y=1;y<=s;y++){let g=(s+1)*u+y-1,m=(s+1)*(u-1)+y-1,p=(s+1)*(u-1)+y,_=(s+1)*u+y;a.push(g,m,_),a.push(m,p,_)}this.setIndex(a),this.setAttribute("position",new ye(o,3)),this.setAttribute("normal",new ye(l,3)),this.setAttribute("uv",new ye(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var _s=class extends Pn{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new It(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Lu,this.normalScale=new Rt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.combine=pc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function to(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Jy(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var bs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ec=class extends bs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:uh,endingEnd:uh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case dh:r=t,o=2*e-n;break;case fh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case dh:a=t,l=2*n-e;break;case fh:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,u=this._weightNext,y=(n-e)/(s-e),g=y*y,m=g*y,p=-f*m+2*f*g-f*y,_=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*y+1,b=(-1-u)*m+(1.5+u)*g+.5*y,v=u*m-u*g;for(let x=0;x!==o;++x)r[x]=p*a[h+x]+_*a[c+x]+b*a[l+x]+v*a[d+x];return r}},nc=class extends bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),d=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*d+a[l+f]*h;return r}},ic=class extends bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Mn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=to(e,this.TimeBufferType),this.values=to(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:to(t.times,Array),values:to(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ic(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new nc(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ec(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case oo:e=this.InterpolantFactoryMethodDiscrete;break;case Dl:e=this.InterpolantFactoryMethodLinear;break;case va:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return oo;case this.InterpolantFactoryMethodLinear:return Dl;case this.InterpolantFactoryMethodSmooth:return va}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&Jy(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===va,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let d=o*n,f=d-n,u=d+n;for(let y=0;y!==n;++y){let g=e[d+y];if(g!==e[f+y]||g!==e[u+y]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,f=a*n;for(let u=0;u!==n;++u)e[f+u]=e[d+u]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Mn.prototype.TimeBufferType=Float32Array;Mn.prototype.ValueBufferType=Float32Array;Mn.prototype.DefaultInterpolation=Dl;var Ui=class extends Mn{constructor(t,e,n){super(t,e,n)}};Ui.prototype.ValueTypeName="bool";Ui.prototype.ValueBufferType=Array;Ui.prototype.DefaultInterpolation=oo;Ui.prototype.InterpolantFactoryMethodLinear=void 0;Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var sc=class extends Mn{};sc.prototype.ValueTypeName="color";var rc=class extends Mn{};rc.prototype.ValueTypeName="number";var oc=class extends bs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)bn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Do=class extends Mn{InterpolantFactoryMethodLinear(t){return new oc(this.times,this.values,this.getValueSize(),t)}};Do.prototype.ValueTypeName="quaternion";Do.prototype.InterpolantFactoryMethodSmooth=void 0;var Ni=class extends Mn{constructor(t,e,n){super(t,e,n)}};Ni.prototype.ValueTypeName="string";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=oo;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var ac=class extends Mn{};ac.prototype.ValueTypeName="vector";var lc=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){let u=c[d],y=c[d+1];if(u.global&&(u.lastIndex=0),u.test(h))return y}return null}}},$y=new lc,cc=class{constructor(t){this.manager=t!==void 0?t:$y,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};cc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Uo=class extends De{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new It(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var qa=new oe,yu=new N,vu=new N,hc=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Rt(512,512),this.map=null,this.mapPass=null,this.matrix=new oe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ir,this._frameExtents=new Rt(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;yu.setFromMatrixPosition(t.matrixWorld),e.position.copy(yu),vu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(vu),e.updateMatrixWorld(),qa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(qa),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(qa)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var uc=class extends hc{constructor(){super(new xs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},No=class extends Uo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.shadow=new uc}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Fo=class extends Uo{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}};var Ec="\\[\\]\\.:\\/",jy=new RegExp("["+Ec+"]","g"),wc="[^"+Ec+"]",Qy="[^"+Ec.replace("\\.","")+"]",tv=/((?:WC+[\/:])*)/.source.replace("WC",wc),ev=/(WCOD+)?/.source.replace("WCOD",Qy),nv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",wc),iv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",wc),sv=new RegExp("^"+tv+ev+nv+iv+"$"),rv=["material","materials","bones","map"],dc=class{constructor(t,e,n){let s=n||be.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},be=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(jy,"")}static parseTrackName(t){let e=sv.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);rv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};be.Composite=dc;be.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};be.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};be.prototype.GetterByBindingType=[be.prototype._getValue_direct,be.prototype._getValue_array,be.prototype._getValue_arrayElement,be.prototype._getValue_toArray];be.prototype.SetterByBindingTypeAndVersioning=[[be.prototype._setValue_direct,be.prototype._setValue_direct_setNeedsUpdate,be.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[be.prototype._setValue_array,be.prototype._setValue_array_setNeedsUpdate,be.prototype._setValue_array_setMatrixWorldNeedsUpdate],[be.prototype._setValue_arrayElement,be.prototype._setValue_arrayElement_setNeedsUpdate,be.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[be.prototype._setValue_fromArray,be.prototype._setValue_fromArray_setNeedsUpdate,be.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var dx=new Float32Array(1);var xu=new oe,ko=class{constructor(t,e,n=0,s=1/0){this.ray=new gi(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new nr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return xu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(xu),this}intersectObject(t,e=!0,n=[]){return fc(t,this,n,e),n.sort(_u),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)fc(t[s],this,n,e);return n.sort(_u),n}};function _u(i,t){return i.distance-t.distance}function fc(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)fc(r[a],t,e,!0)}}var ar=class{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Be(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Oo=class extends Kn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var Wu={type:"change"},Cc={type:"start"},Yu={type:"end"},Vo=new gi,Xu=new yn,ov=Math.cos(70*Uu.DEG2RAD),Pe=new N,Je=2*Math.PI,ge={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Ac=1e-6,Go=class extends Oo{constructor(t,e=null){super(t,e),this.state=ge.NONE,this.enabled=!0,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fi.ROTATE,MIDDLE:Fi.DOLLY,RIGHT:Fi.PAN},this.touches={ONE:ki.ROTATE,TWO:ki.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new bn,this._lastTargetPosition=new N,this._quat=new bn().setFromUnitVectors(t.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ar,this._sphericalDelta=new ar,this._scale=1,this._panOffset=new N,this._rotateStart=new Rt,this._rotateEnd=new Rt,this._rotateDelta=new Rt,this._panStart=new Rt,this._panEnd=new Rt,this._panDelta=new Rt,this._dollyStart=new Rt,this._dollyEnd=new Rt,this._dollyDelta=new Rt,this._dollyDirection=new N,this._mouse=new Rt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=lv.bind(this),this._onPointerDown=av.bind(this),this._onPointerUp=cv.bind(this),this._onContextMenu=gv.bind(this),this._onMouseWheel=dv.bind(this),this._onKeyDown=fv.bind(this),this._onTouchStart=pv.bind(this),this._onTouchMove=mv.bind(this),this._onMouseDown=hv.bind(this),this._onMouseMove=uv.bind(this),this._interceptControlDown=yv.bind(this),this._interceptControlUp=vv.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Wu),this.update(),this.state=ge.NONE}update(t=null){let e=this.object.position;Pe.copy(e).sub(this.target),Pe.applyQuaternion(this._quat),this._spherical.setFromVector3(Pe),this.autoRotate&&this.state===ge.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Je:n>Math.PI&&(n-=Je),s<-Math.PI?s+=Je:s>Math.PI&&(s-=Je),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(Pe.setFromSpherical(this._spherical),Pe.applyQuaternion(this._quatInverse),e.copy(this.target).add(Pe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=Pe.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new N(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=Pe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Vo.origin.copy(this.object.position),Vo.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Vo.direction))<ov?this.object.lookAt(this.target):(Xu.setFromNormalAndCoplanarPoint(this.object.up,this.target),Vo.intersectPlane(Xu,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Ac||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Ac||this._lastTargetPosition.distanceToSquared(this.target)>Ac?(this.dispatchEvent(Wu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Je/60*this.autoRotateSpeed*t:Je/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Pe.setFromMatrixColumn(e,0),Pe.multiplyScalar(-t),this._panOffset.add(Pe)}_panUp(t,e){this.screenSpacePanning===!0?Pe.setFromMatrixColumn(e,1):(Pe.setFromMatrixColumn(e,0),Pe.crossVectors(this.object.up,Pe)),Pe.multiplyScalar(t),this._panOffset.add(Pe)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Pe.copy(s).sub(this.target);let r=Pe.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Je*this._rotateDelta.x/e.clientHeight),this._rotateUp(Je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Je*this._rotateDelta.x/e.clientHeight),this._rotateUp(Je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Rt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function av(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function lv(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function cv(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Yu),this.state=ge.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function hv(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Fi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ge.DOLLY;break;case Fi.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ge.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ge.ROTATE}break;case Fi.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ge.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ge.PAN}break;default:this.state=ge.NONE}this.state!==ge.NONE&&this.dispatchEvent(Cc)}function uv(i){switch(this.state){case ge.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ge.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ge.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function dv(i){this.enabled===!1||this.enableZoom===!1||this.state!==ge.NONE||(i.preventDefault(),this.dispatchEvent(Cc),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Yu))}function fv(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function pv(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case ki.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=ge.TOUCH_ROTATE;break;case ki.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=ge.TOUCH_PAN;break;default:this.state=ge.NONE}break;case 2:switch(this.touches.TWO){case ki.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ge.TOUCH_DOLLY_PAN;break;case ki.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ge.TOUCH_DOLLY_ROTATE;break;default:this.state=ge.NONE}break;default:this.state=ge.NONE}this.state!==ge.NONE&&this.dispatchEvent(Cc)}function mv(i){switch(this._trackPointer(i),this.state){case ge.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ge.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ge.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ge.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ge.NONE}}function gv(i){this.enabled!==!1&&i.preventDefault()}function yv(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function vv(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var xv=`
#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 prev;
attribute vec3 next;
attribute float side;
attribute vec3 wing;
attribute float upy;
attribute float tsec;
uniform float uWidth;
uniform float uRibbon;
uniform float uHalf;
uniform vec2 uRes;
varying float vShade;
varying float vT;
vec2 toScreen(vec4 c) { return c.xy / max(abs(c.w), 1e-6) * sign(c.w + 1e-9) * uRes * 0.5; }
void main() {
  vShade = 1.0; vT = tsec;
  if (uRibbon > 0.5) {
    vec3 p = position + wing * side * uHalf;
    vShade = 0.55 + 0.45 * clamp(upy, -1.0, 1.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  } else {
    mat4 m = projectionMatrix * modelViewMatrix;
    vec4 c = m * vec4(position, 1.0);
    vec4 a = m * vec4(prev, 1.0);
    vec4 b = m * vec4(next, 1.0);
    vec2 sc = toScreen(c), sa = toScreen(a), sb = toScreen(b);
    vec2 d1 = sc - sa, d2 = sb - sc;
    vec2 dir = length(d1) > 0.001 ? normalize(d1) : vec2(1.0, 0.0);
    if (length(d2) > 0.001) dir = normalize(length(d1) > 0.001 ? normalize(d1) + normalize(d2) : d2);
    vec2 nrm = vec2(-dir.y, dir.x);
    c.xy += nrm * side * uWidth / uRes * 2.0 * c.w * 0.5;
    gl_Position = c;
  }
  #include <logdepthbuf_vertex>
}`,_v=`
#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 uColor;
uniform float uOpacity;
uniform float uHead;
uniform float uFade;
varying float vShade;
varying float vT;
void main() {
  #include <logdepthbuf_fragment>
  float a = uOpacity;
  if (uFade > 0.0) a *= clamp(1.0 - (uHead - vT) / uFade, 0.12, 1.0);
  float s = gl_FrontFacing ? vShade : vShade * 0.8;
  gl_FragColor = vec4(uColor * s, a);
}`;function bv(){return new nn({vertexShader:xv,fragmentShader:_v,transparent:!0,depthWrite:!1,side:Ae,uniforms:{uWidth:{value:2},uRibbon:{value:0},uHalf:{value:10},uRes:{value:new Rt(800,600)},uColor:{value:new It(1,1,1)},uOpacity:{value:.8},uHead:{value:0},uFade:{value:0}}})}var cr=class{constructor(t,e,n,s){X(this,"mesh");X(this,"geo");X(this,"mat");X(this,"n");X(this,"cen");X(this,"prv");X(this,"nxt");X(this,"wng");X(this,"upy");X(this,"orig");X(this,"origW");X(this,"origU");X(this,"patched",-1);let r=t.length/3;this.n=r;let a=r*2;this.cen=new Float32Array(a*3),this.prv=new Float32Array(a*3),this.nxt=new Float32Array(a*3),this.wng=new Float32Array(a*3),this.upy=new Float32Array(a);let o=new Float32Array(a),l=new Float32Array(a);this.orig=t,this.origW=e||new Float32Array(r*3),this.origU=n||new Float32Array(r).fill(1);for(let f=0;f<r;f++){for(let u=0;u<2;u++){let y=f*2+u;o[y]=u?1:-1,l[y]=s[f]}this.writeCenter(f,t[f*3],t[f*3+1],t[f*3+2]),this.writeWing(f,this.origW[f*3],this.origW[f*3+1],this.origW[f*3+2],this.origU[f])}let c=new Uint32Array(Math.max(1,r-1)*6);for(let f=0;f<r-1;f++){let u=f*2;c.set([u,u+1,u+2,u+1,u+3,u+2],f*6)}let h=new me,d=(f,u)=>new ee(f,u).setUsage(Ss);h.setAttribute("position",d(this.cen,3)),h.setAttribute("prev",d(this.prv,3)),h.setAttribute("next",d(this.nxt,3)),h.setAttribute("wing",d(this.wng,3)),h.setAttribute("upy",d(this.upy,1)),h.setAttribute("side",new ee(o,1)),h.setAttribute("tsec",new ee(l,1)),h.setIndex(new ee(c,1)),this.geo=h,this.mat=bv(),this.mesh=new re(h,this.mat),this.mesh.frustumCulled=!1,this.mesh.visible=!1}setV(t,e,n,s,r){if(e<0||e>=this.n)return;let a=e*6;t[a]=n,t[a+1]=s,t[a+2]=r,t[a+3]=n,t[a+4]=s,t[a+5]=r}writeCenter(t,e,n,s){this.setV(this.cen,t,e,n,s),this.setV(this.prv,t+1,e,n,s),this.setV(this.nxt,t-1,e,n,s),t===0&&this.setV(this.prv,0,e,n,s),t===this.n-1&&this.setV(this.nxt,t,e,n,s)}writeWing(t,e,n,s,r){this.setV(this.wng,t,e,n,s),this.upy[t*2]=r,this.upy[t*2+1]=r}touch(){for(let t of["position","prev","next","wing","upy"])this.geo.getAttribute(t).needsUpdate=!0}update(t,e,n,s,r){let a=n?e+1:-1,o=!1;if(this.patched!==a&&this.patched>=0&&this.patched<this.n){let c=this.patched,h=this.orig;this.writeCenter(c,h[c*3],h[c*3+1],h[c*3+2]),this.writeWing(c,this.origW[c*3],this.origW[c*3+1],this.origW[c*3+2],this.origU[c]),o=!0}this.patched=a;let l=e-t+1;if(a>=0&&a<this.n&&n&&(this.writeCenter(a,n[0],n[1],n[2]),s&&this.writeWing(a,s[0],s[1],s[2],r),l+=1,o=!0),o&&this.touch(),l<2){this.mesh.visible=!1;return}this.geo.setDrawRange(t*6,(l-1)*6),this.mesh.visible=!0}dispose(){this.geo.dispose(),this.mat.dispose()}},Mv=`
#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec3 other;
attribute float side;
attribute vec3 color;
uniform float uWidth;
uniform vec2 uRes;
varying vec3 vColor;
vec2 toScreen(vec4 c) { return c.xy / max(abs(c.w), 1e-6) * sign(c.w + 1e-9) * uRes * 0.5; }
void main() {
  vColor = color;
  mat4 m = projectionMatrix * modelViewMatrix;
  vec4 c = m * vec4(position, 1.0);
  vec4 o = m * vec4(other, 1.0);
  vec2 d = toScreen(o) - toScreen(c);
  vec2 dir = length(d) > 0.001 ? normalize(d) : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  c.xy += nrm * side * uWidth / uRes * c.w;
  gl_Position = c;
  #include <logdepthbuf_vertex>
}`,Sv=`
#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uOpacity;
varying vec3 vColor;
void main() {
  #include <logdepthbuf_fragment>
  gl_FragColor = vec4(vColor, uOpacity);
}`,hr=class{constructor(t,e=2,n=.9){X(this,"mesh");X(this,"mat");X(this,"pos");X(this,"oth");X(this,"col");X(this,"geo");X(this,"cap");X(this,"count",0);t=Math.max(1,t),this.cap=t;let s=t*4;this.pos=new Float32Array(s*3),this.oth=new Float32Array(s*3),this.col=new Float32Array(s*3);let r=new Float32Array(s),a=new Uint32Array(t*6);for(let c=0;c<t;c++){r.set([-1,1,1,-1],c*4);let h=c*4;a.set([h,h+1,h+3,h,h+3,h+2],c*6)}let o=new me,l=c=>new ee(c,3).setUsage(Ss);o.setAttribute("position",l(this.pos)),o.setAttribute("other",l(this.oth)),o.setAttribute("color",l(this.col)),o.setAttribute("side",new ee(r,1)),o.setIndex(new ee(a,1)),o.setDrawRange(0,0),this.geo=o,this.mat=new nn({vertexShader:Mv,fragmentShader:Sv,transparent:!0,depthWrite:!1,side:Ae,uniforms:{uWidth:{value:e},uRes:{value:new Rt(800,600)},uOpacity:{value:n}}}),this.mesh=new re(o,this.mat),this.mesh.frustumCulled=!1}begin(){this.count=0}add(t,e,n,s,r,a,o,l=o){if(this.count>=this.cap)return;let c=this.count*4,h=this.pos,d=this.oth,f=this.col,u=(y,g,m,p,_)=>{y[g*3]=m,y[g*3+1]=p,y[g*3+2]=_};u(h,c,t,e,n),u(h,c+1,t,e,n),u(h,c+2,s,r,a),u(h,c+3,s,r,a),u(d,c,s,r,a),u(d,c+1,s,r,a),u(d,c+2,t,e,n),u(d,c+3,t,e,n),u(f,c,o.r,o.g,o.b),u(f,c+1,o.r,o.g,o.b),u(f,c+2,l.r,l.g,l.b),u(f,c+3,l.r,l.g,l.b),this.count++}end(){this.geo.setDrawRange(0,this.count*6);for(let t of["position","other","color"])this.geo.getAttribute(t).needsUpdate=!0}};var ws=[[0,.3],[.8,.32],[1,.55],[1.2,.62],[1.4,.58],[1.8,.48],[2.2,.43],[2.7,.37],[3.2,.34],[3.7,.32],[5,.29]];function Ev(i){for(let t=0;t<ws.length-1;t++)if(i<=ws[t+1][0]){let e=ws[t],n=ws[t+1];return e[1]+(n[1]-e[1])*(i-e[0])/(n[0]-e[0])}return ws[ws.length-1][1]}function wv(i){i=Math.max(0,i);let t,e;return i<=11e3?(t=288.15-.0065*i,e=101325*Math.pow(t/288.15,5.2559)):(t=216.65,e=22632*Math.exp(-(i-11e3)/6341.6)),[e/(287.05*t),Math.sqrt(1.4*287.05*t)]}function Tv(i,t){return i.burn<=0&&i.burn1<=0?[0,i.mass]:t<i.burn?[i.thrust,i.mass-(i.mass-i.massEnd)*t/i.burn]:i.burn1>0&&t<i.burn+i.burn1?[i.thrust1,i.massEnd-(i.massEnd-i.massEnd1)*(t-i.burn)/i.burn1]:[0,i.burn1>0?i.massEnd1:i.massEnd]}function qu(i,t,e,n,s,r,a,o){let l=Math.PI*i.caliber*i.caliber/4,c=(e+n)/2;i.loft&&(c+=Math.min(5e3,.08*t));let[h,d]=wv(c),f=n-e,u=Math.hypot(t,f),y=u>0?f/u:0,g=Math.max(280,1.1*o),m=Math.min(i.life,i.guidanceTime);m<=0&&(m=60);let p=i.burn+i.burn1,_=Math.max(s,50),b=0,v=0,x=.1;for(;v<m;){let[S,A]=Tv(i,v),P=1.4*.5*h*_*_*l*i.cxK*Ev(_/d);_+=((S-P)/A-9.81*y)*x,i.machMax>0&&(_=Math.min(_,i.machMax*d)),b+=_*x,v+=x;let E=t+r*v,M=a*v;if(b>=Math.sqrt(E*E+M*M+f*f))return _>=g||v<p;if(_<g&&v>p)return!1}return!1}function Zu(i,t){let e=i.multipath;if(!e||e.length!==4||t==null)return 0;let[n,s,r,a]=e;return r<=n?0:t<=n?s:t>=r?a:s+(a-s)*(t-n)/(r-n)}function Ku(i,t){let e=i*i-t*t;return e<0?null:Math.sqrt(e)}function Wo(i,t,e,n,s,r){if(!i||i.thrust<=0||i.caliber<=0||i.mass<=0)return[0,0];let a=r*Math.PI/180,o=(l,c)=>{let h=1e3,d=25e4;if(!qu(i,h,t,n,e,l,c,s))return 0;for(let f=0;f<22&&d-h>100;f++){let u=(h+d)/2;qu(i,u,t,n,e,l,c,s)?h=u:d=u}return h};return[Math.round(o(-s*Math.cos(a),s*Math.sin(a))),Math.round(o(s,0))]}var ln,Ts=null;async function Xo(){if(ln!==void 0)return ln;ln=null;try{let i=await fetch("/api/catalog/weapons.json");i.ok&&(ln=(await i.json()).missiles)}catch{}if(ln){Ts=new Map;for(let i of Object.keys(ln).sort()){let t=String(ln[i].name||"").toLowerCase();!Ts.has(t)&&ln[i].physics&&Ts.set(t,i)}}return ln}function ur(i,t){if(!ln||!Ts)return null;let e=i&&ln[i]?i:Ts.get(t.toLowerCase())||"";if(!e){let r=t.toLowerCase(),a="";for(let[o,l]of Ts)o.length>r.length&&o.startsWith(r)&&(!a||o<a)&&(a=o,e=l)}let n=e?ln[e]:null;if(!n||!n.physics)return null;let s=n.physics;return{name:n.name,caliber:s.caliberM||0,cxK:s.cxK||1,thrust:s.thrustN||0,burn:s.burnS||0,mass:s.massKg||0,massEnd:s.massEndKg||s.massKg||0,thrust1:s.thrust1N||0,burn1:s.burn1S||0,massEnd1:s.massEnd1Kg||s.massEndKg||s.massKg||0,machMax:s.machMax||0,life:s.lifeS||60,guidanceTime:s.guidanceTimeS||60,loft:!!s.loft,multipath:s.multipath||null,guidance:n.guidance||""}}var He={me:16769357,friend:5088255,enemy:16738877,neutral:11055292,flare:16765514,chaff:14015974,bomb:16757575,dead:9081760},Me=Math.PI/180,Ju=18,$u=5,nd=9.5;function Av(){let i=new me,t=nd/2,e=1.8,n=1.7,s=t-1.4,r=[[-e,.35,-s],[e,.35,-s],[e,.35,t],[-e,.35,t],[-e,n,-s+.9],[e,n,-s+.9],[e,n,t],[-e,n,t],[-e,.8,-t],[e,.8,-t]],a=[],o=(l,c,h,d)=>{for(let f of[l,c,h,l,h,d])a.push(...r[f])};return o(4,5,6,7),o(3,2,1,0),o(7,6,2,3),o(0,1,9,8),o(8,9,5,4),o(0,8,4,7),o(7,3,0,7),o(1,2,6,5),o(5,9,1,5),i.setAttribute("position",new ye(a,3)),i.computeVertexNormals(),i}function Cv(){let i=new Qn(3,.9,3.6);i.translate(0,.45,.3);let t=new Di(.16,.2,5.6,6);t.rotateX(Math.PI/2),t.translate(0,.5,-4.3);let e=new me,n=i.toNonIndexed().getAttribute("position").array,s=t.toNonIndexed().getAttribute("position").array,r=new Float32Array(n.length+s.length);return r.set(n,0),r.set(s,n.length),e.setAttribute("position",new ee(r,3)),e.computeVertexNormals(),e}function Rv(){let i=[],t=(c,h,d)=>i.push(...c,...h,...d),e=[0,0,-9],n=[0,.2,8.5],s=[0,1.3,.5],r=[0,-.9,.5],a=[-1.3,0,1],o=[1.3,0,1];t(e,s,o),t(e,a,s),t(e,o,r),t(e,r,a),t(n,o,s),t(n,s,a),t(n,r,o),t(n,a,r),t([1,0,-2.5],[6.5,0,4.5],[1,0,5.5]),t([-1,0,-2.5],[-1,0,5.5],[-6.5,0,4.5]),t([.8,0,6],[3.4,0,9],[.8,0,9]),t([-.8,0,6],[-.8,0,9],[-3.4,0,9]),t([0,.9,4.5],[0,4.2,8.6],[0,.6,8.6]);let l=new me;return l.setAttribute("position",new ye(i,3)),l.computeVertexNormals(),l}var ju=new Map;function Qu(i,t,e){let n=i+"_"+t+"_"+e,s=ju.get(n);if(s)return s;let r=Math.max(4,Math.ceil(i/6)),a=[],o=(d,f)=>[Math.sin(d*Me)*Math.cos(f*Me),Math.sin(f*Me),-Math.cos(d*Me)*Math.cos(f*Me)],l=(d,f,u)=>a.push(...d,...f,...u),c=[0,0,0];for(let d=0;d<r;d++){let f=-i+2*i*d/r,u=-i+2*i*(d+1)/r,y=o(f,e),g=o(u,e),m=o(f,t),p=o(u,t);l(c,y,g),l(c,p,m),l(y,m,p),l(y,p,g)}l(c,o(-i,t),o(-i,e)),l(c,o(i,e),o(i,t));let h=new me;return h.setAttribute("position",new ye(a,3)),ju.set(n,h),h}function td(i,t,e){let n=i*Me,s=t*Me,r=e*Me,a=Math.sin(n),o=Math.cos(n),l=Math.sin(s),c=Math.cos(s),h=Math.sin(r),d=Math.cos(r),f=o,u=-a,y=-a*l,g=c,m=-o*l,p=f*d-y*h,_=-g*h,b=u*d-m*h;return[p,_,-b,g*d]}function Pv(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");return t.strokeStyle="#fff",t.lineWidth=4,t.lineJoin="round",t.beginPath(),t.moveTo(16,3),t.lineTo(29,16),t.lineTo(16,29),t.lineTo(3,16),t.closePath(),t.stroke(),new ti(i)}function Iv(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");return t.strokeStyle="#fff",t.lineWidth=5,t.lineCap="round",t.beginPath(),t.moveTo(6,6),t.lineTo(26,26),t.moveTo(26,6),t.lineTo(6,26),t.stroke(),new ti(i)}var Yo=class{constructor(t,e,n){X(this,"renderer");X(this,"scene",new xo);X(this,"camera");X(this,"cam2d");X(this,"mode","3d");X(this,"controls");X(this,"session",null);X(this,"settings");X(this,"vis",[]);X(this,"notchRingTarget",-1);X(this,"updateNotch");X(this,"byKind",{});X(this,"meSlot",-1);X(this,"myTeam",0);X(this,"selected",-1);X(this,"measure",-1);X(this,"follow",-1);X(this,"onSelect",()=>{});X(this,"t",0);X(this,"root",new _n);X(this,"terrainMesh",null);X(this,"terrainTex",null);X(this,"acGeo",Rv());X(this,"hullGeo",Av());X(this,"turretGeo",Cv());X(this,"shellSeg");X(this,"mgSeg");X(this,"gunSeg");X(this,"impactPts");X(this,"headPts");X(this,"detailMesh",null);X(this,"detailTex",null);X(this,"objMeshes",[]);X(this,"msGeo");X(this,"beamGeo");X(this,"cmPts");X(this,"bombPts");X(this,"groundPts");X(this,"deadPts");X(this,"activePts");X(this,"activeAt",new Map);X(this,"sticks");X(this,"desig");X(this,"seeker");X(this,"measureSeg");X(this,"vectors");X(this,"dlzSeg");X(this,"res",new Rt(800,600));X(this,"dlzInfo",null);X(this,"dlzCache",null);X(this,"onHover",()=>{});X(this,"onFollowChange",()=>{});X(this,"selRing");X(this,"labelLayer");X(this,"container");X(this,"s",{x:0,y:0,z:0,heading:0,pitch:0,roll:0,i:0,f:0});X(this,"lastLabelText",0);X(this,"followPrev",new N);X(this,"followHas",!1);X(this,"tmpM",new oe);X(this,"vX",new N);X(this,"vY",new N);X(this,"vZ",new N);X(this,"vP",new N);X(this,"downAt",null);X(this,"nStaticGround",0);X(this,"airfieldLines",null);X(this,"areaLines",null);X(this,"mapLabels",[]);this.container=t,this.labelLayer=e,this.settings=n,this.renderer=new vo({antialias:!0,logarithmicDepthBuffer:!0}),this.renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),this.renderer.setClearColor(1448999),t.appendChild(this.renderer.domElement),this.camera=new Ye(45,1,5,9e5),this.camera.position.set(0,4e4,6e4),this.controls=new Go(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.12,this.controls.maxPolarAngle=Math.PI*.495,this.controls.minDistance=30,this.controls.maxDistance=4e5,this.controls.zoomToCursor=!0,this.controls.screenSpacePanning=!1,this.controls.zoomSpeed=1.6,this.controls.rotateSpeed=.8,this.cam2d=new xs(-1,1,1,-1,10,9e5),this.cam2d.up.set(0,0,-1),this.cam2d.position.set(0,3e5,0),this.cam2d.lookAt(0,0,0),this.cam2d.zoom=.006,this.scene.add(this.root),this.scene.add(new Fo(16777215,1.5));let s=new No(16777215,2);s.position.set(-.4,1,.5),this.scene.add(s),this.msGeo=new yi(.7,$u,6),this.msGeo.rotateX(-Math.PI/2),this.beamGeo=new yi(1,1,20,1,!0),this.beamGeo.translate(0,-.5,0),this.beamGeo.rotateX(Math.PI/2);let r=this.renderer.domElement,a=null;r.addEventListener("pointerdown",o=>{if(this.mode!=="3d")return;(o.button===2||o.button===0&&(o.ctrlKey||o.metaKey))&&this.follow>=0&&(this.setFollow(-1),this.onFollowChange()),this.follow<0&&this.anchorPivot()},{capture:!0}),r.addEventListener("wheel",()=>{this.mode==="3d"&&this.follow<0&&this.anchorPivot()},{capture:!0,passive:!0}),r.addEventListener("pointerdown",o=>{this.downAt={x:o.clientX,y:o.clientY},this.mode==="2d"&&(a={x:o.clientX,y:o.clientY},r.setPointerCapture(o.pointerId))}),r.addEventListener("pointermove",o=>{if(!a&&!(o.buttons&7)){let c=r.getBoundingClientRect(),h=o.clientX-c.left,d=o.clientY-c.top;this.onHover(this.pick(h,d),h,d)}if(this.mode!=="2d"||!a)return;let l=1/this.cam2d.zoom;this.follow<0&&(this.cam2d.position.x-=(o.clientX-a.x)*l,this.cam2d.position.z-=(o.clientY-a.y)*l),a={x:o.clientX,y:o.clientY}}),r.addEventListener("pointercancel",()=>{a=null}),r.addEventListener("pointerleave",()=>this.onHover(-1,0,0)),r.addEventListener("wheel",o=>{if(this.mode!=="2d")return;o.preventDefault();let l=r.getBoundingClientRect(),c=this.cam2d,h=o.clientX-l.left-l.width/2,d=o.clientY-l.top-l.height/2,f=c.zoom,u=Math.min(2,Math.max(.002,f*Math.pow(1.0015,-o.deltaY)));this.follow<0&&(c.position.x+=h/f-h/u,c.position.z+=d/f-d/u),c.zoom=u,c.updateProjectionMatrix()},{passive:!1}),r.addEventListener("pointerup",o=>{if(a=null,!this.downAt)return;let l=Math.hypot(o.clientX-this.downAt.x,o.clientY-this.downAt.y);if(this.downAt=null,l<5&&o.button===0){let c=r.getBoundingClientRect(),h=this.pick(o.clientX-c.left,o.clientY-c.top);h>=0&&this.onSelect(h,o.shiftKey)}}),r.addEventListener("dblclick",o=>{let l=r.getBoundingClientRect(),c=this.pick(o.clientX-l.left,o.clientY-l.top);if(c>=0){this.onSelect(c,!1),this.setFollow(c),this.onFollowChange();return}if(this.mode!=="3d")return;let h=this.groundUnder(o.clientX-l.left,o.clientY-l.top);if(h){this.follow>=0&&(this.setFollow(-1),this.onFollowChange());let d=h.clone().sub(this.controls.target);this.controls.target.add(d),this.camera.position.add(d),this.controls.update()}}),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}groundUnder(t,e){let n=this.container.clientWidth||800,s=this.container.clientHeight||600,r=new ko;return r.setFromCamera(new Rt(t/n*2-1,-(e/s)*2+1),this.camera),this.marchGround(r.ray.origin,r.ray.direction)}marchGround(t,e){let n=this.session?this.session.terrain:null,s=l=>l.y-on(n,l.x,-l.z),r=t.clone(),a=0,o=0;if(s(r)<=0)return null;for(let l=0;l<400&&o<4e5;l++){let c=s(r);if(c<=0){let h=a,d=o;for(let f=0;f<20;f++){let u=(h+d)/2;r.copy(t).addScaledVector(e,u),s(r)>0?h=u:d=u}return r.copy(t).addScaledVector(e,d)}a=o,o+=Math.max(20,c*.5),r.copy(t).addScaledVector(e,o)}return null}anchorPivot(){let t=new N;this.camera.getWorldDirection(t);let e=this.marchGround(this.camera.position,t);e&&e.distanceTo(this.camera.position)>this.controls.minDistance*1.5&&this.controls.target.copy(e)}resize(){let t=this.container.clientWidth||800,e=this.container.clientHeight||600;this.renderer.setSize(t,e,!1),this.renderer.domElement.style.width=t+"px",this.renderer.domElement.style.height=e+"px",this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.res.set(t,e);let n=this.cam2d;n.left=-t/2,n.right=t/2,n.top=e/2,n.bottom=-e/2,n.updateProjectionMatrix()}setSession(t){this.session=t,this.controls.minDistance=t.ground?6:30,this.root.clear(),this.labelLayer.innerHTML="",this.vis=[],this.byKind={aircraft:[],missile:[],countermeasure:[],bomb:[],ground:[]},this.selected=this.measure=this.follow=-1,this.followHas=!1,this.resolveMe(),this.buildTerrain(t.terrain);for(let o of t.units){let l={u:o,mesh:null,turret:null,trail:null,wing:null,beam:null,scan:null,scanKey:"",label:null,labelText:"",alive:!1,shown:!1,px:0,py:0,pz:0,sx:0,sy:0,onScreen:!1,color:16777215,focus:!1};if(this.vis.push(l),this.byKind[o.kind].push(l),o.kind==="aircraft"||o.kind==="missile"){let c=new _s({color:16777215,side:Ae,flatShading:!0});l.mesh=new re(o.kind==="aircraft"?this.acGeo:this.msGeo,c),l.mesh.matrixAutoUpdate=!1,l.mesh.frustumCulled=!1,l.mesh.visible=!1,this.root.add(l.mesh);let h=o.n+1,d=new Float32Array(h*3),f=new Float32Array(h),u=o.heading?new Float32Array(h*3):null,y=o.heading?new Float32Array(h):null;for(let g=0;g<h;g++){let m=Math.min(g,o.n-1);if(d[g*3]=o.x[m],d[g*3+1]=o.y[m],d[g*3+2]=-o.z[m],f[g]=(o.t[m]-t.t0)/1e3,u&&y){let p=td(o.heading[m],o.pitch[m],o.roll[m]);u[g*3]=p[0],u[g*3+1]=p[1],u[g*3+2]=p[2],y[g]=p[3]}}l.trail=new cr(d,u,y,f),l.trail.mat.uniforms.uRes.value=this.res,this.root.add(l.trail.mesh)}else if(o.kind==="ground"&&!o.isStatic){let c=new _s({color:16777215,side:Ae,flatShading:!0});l.mesh=new re(this.hullGeo,c),l.turret=new re(this.turretGeo,c);for(let u of[l.mesh,l.turret])u.matrixAutoUpdate=!1,u.frustumCulled=!1,u.visible=!1,this.root.add(u);let h=o.n+1,d=new Float32Array(h*3),f=new Float32Array(h);for(let u=0;u<h;u++){let y=Math.min(u,o.n-1);d[u*3]=o.x[y],d[u*3+1]=o.y[y]+.6,d[u*3+2]=-o.z[y],f[u]=(o.t[y]-t.t0)/1e3}l.trail=new cr(d,null,null,f),l.trail.mat.uniforms.uRes.value=this.res,this.root.add(l.trail.mesh)}}let e=(o,l,c)=>{let h=new me;h.setAttribute("position",new ee(new Float32Array(Math.max(1,o)*3),3).setUsage(Ss)),h.setAttribute("color",new ee(new Float32Array(Math.max(1,o)*3),3).setUsage(Ss));let d=new or({size:l,sizeAttenuation:!1,vertexColors:!0,map:c||null,alphaTest:c?.3:0,transparent:!!c}),f=new Ao(h,d);return f.frustumCulled=!1,h.setDrawRange(0,0),this.root.add(f),f};this.cmPts=e(this.byKind.countermeasure.length,3.5),this.bombPts=e(this.byKind.bomb.length,4.5),this.groundPts=e(this.byKind.ground.length,5),this.deadPts=e(this.byKind.aircraft.length+this.byKind.ground.length,11,Iv()),this.impactPts=e(4096,7),this.headPts=e(8192,4),this.activeAt.clear();for(let o of this.byKind.missile){let l=o.u;if(!l.seekerMode||!l.missile||l.missile.guidance!=="ARH")continue;let c=Array.from(l.seekerMode).indexOf(2);c>=0&&this.activeAt.set(l.id,c)}this.activePts=e(Math.max(1,this.activeAt.size),13,Pv());let n=(o,l,c)=>{let h=new hr(o,l,c);return h.mat.uniforms.uRes.value=this.res,this.root.add(h.mesh),h};this.sticks=n(this.byKind.aircraft.length,1,.35),this.desig=n(this.byKind.aircraft.length*8,1.6,.9),this.seeker=n(this.byKind.missile.length,1.4,.85),this.measureSeg=n(1,2,.95),this.vectors=n(this.byKind.aircraft.length,1.5,.8),this.dlzSeg=n(256,2,.85);let s=1,r=1;if(t.shots)for(let o of t.shots.list)o.cls==="mg"?r+=o.n+1:s+=o.n+1;this.shellSeg=n(Math.min(s,4e5),2.4,.95),this.mgSeg=n(Math.min(r,4e5),1,.75),this.gunSeg=n(this.byKind.ground.length,1.2,.7),this.dlzCache=null,this.dlzInfo=null;let a=new Io(.82,1,40);this.selRing=new re(a,new ze({color:16777215,side:Ae,transparent:!0,opacity:.9,depthTest:!1})),this.selRing.visible=!1,this.selRing.renderOrder=10,this.root.add(this.selRing),this.buildMapOverlays(),this.restyle(),this.homeCamera()}resolveMe(){let t=this.session,e=(this.settings.me||"").trim().toLowerCase();if(this.meSlot=-1,this.myTeam=0,e)for(let n of t.players)n.name.toLowerCase()===e&&(this.meSlot=n.slot,this.myTeam=n.team);if(this.meSlot<0&&e){for(let n of t.players)if(n.name.toLowerCase().includes(e)){this.meSlot=n.slot,this.myTeam=n.team;break}}}colorFor(t){if(t.owner>=0&&t.owner===this.meSlot)return He.me;if(!t.team)return He.neutral;let e=this.myTeam||1;return t.team===e?He.friend:He.enemy}isFocus(t){if(t.id===this.selected||t.id===this.measure)return!0;let e=this.session;if(t.owner>=0){let n=e.playerBySlot.get(t.owner);if(n&&n.highlight)return!0;let s=this.selected>=0?e.units[this.selected]:null;if(s&&s.owner===t.owner)return!0}return!1}restyle(){if(!this.session)return;let t=new It,e=new It(16777215);for(let a of this.vis){if(a.color=this.colorFor(a.u),a.focus=this.isFocus(a.u),a.mesh){t.set(a.color),a.u.kind==="missile"&&t.lerp(e,.35),a.u.kind==="ground"&&a.u.player<0&&t.multiplyScalar(.7),a.mesh.material.color.copy(t);let o=a.trail.mat.uniforms;o.uColor.value.copy(t),o.uOpacity.value=a.focus?1:a.u.kind==="missile"?.8:.55}a.label&&a.label.classList.toggle("focus",a.focus)}let n=this.byKind.ground.filter(a=>!a.mesh),s=this.groundPts.geometry.getAttribute("position"),r=this.groundPts.geometry.getAttribute("color");for(let a=0;a<n.length;a++){let o=n[a].u;t.set(this.colorFor(o)).multiplyScalar(.75),r.setXYZ(a,t.r,t.g,t.b),s.setXYZ(a,o.x[0],Math.max(o.y[0],on(this.session.terrain,o.x[0],o.z[0]))+(this.session.ground?3:8),-o.z[0])}this.nStaticGround=n.length,s.needsUpdate=!0,r.needsUpdate=!0}buildMapOverlays(){let t=this.session;this.mapLabels=[],this.airfieldLines=null,this.areaLines=null;let e=t.map;if(!e)return;let n=(d,f)=>on(t.terrain,d,f),s=(d,f,u)=>{let y=d.length/6,g=new hr(y,1.6,u);g.mat.uniforms.uRes.value=this.res;let m=new It;g.begin();for(let p=0;p<y;p++)m.setRGB(f[p*6],f[p*6+1],f[p*6+2]),g.add(d[p*6],d[p*6+1],d[p*6+2],d[p*6+3],d[p*6+4],d[p*6+5],m);return g.end(),this.root.add(g.mesh),g},r=(d,f,u,y,g)=>{let m=document.createElement("div");m.className="lbl map",m.textContent=d,m.style.display="none",this.labelLayer.appendChild(m),this.mapLabels.push({x:f,y:u,z:-y,div:m,kind:g})},a=new It,o=[],l=[],c=(d,f,u,y,g)=>{o.push(d,n(d,f)+g,-f,u,n(u,y)+g,-y),l.push(a.r,a.g,a.b,a.r,a.g,a.b)},h=this.myTeam||1;for(let d of e.airfields||[]){a.set(d.team===h?He.friend:d.team?He.enemy:He.neutral).lerp(new It(16777215),.35);let f=(d.lengthM||0)/2,u=Math.max(60,(d.widthM||0)/2),y=(d.headingDeg||0)*Me;if(f>0){let g=Math.sin(y),m=Math.cos(y),p=Math.cos(y),_=-Math.sin(y),b=[[-f,-u],[f,-u],[f,u],[-f,u]].map(([v,x])=>[d.x+g*v+p*x,d.z+m*v+_*x]);for(let v=0;v<4;v++)c(b[v][0],b[v][1],b[(v+1)%4][0],b[(v+1)%4][1],6);c(d.x-g*f,d.z-m*f,d.x+g*f,d.z+m*f,6)}else for(let g=0;g<16;g++){let m=g/16*6.2832,p=(g+1)/16*6.2832;c(d.x+800*Math.cos(m),d.z+800*Math.sin(m),d.x+800*Math.cos(p),d.z+800*Math.sin(p),6)}r(d.team===h?"My team airfield":"Enemy airfield",d.x,n(d.x,d.z)+6,d.z,"airfield")}o.length&&(this.airfieldLines=s(o,l,.95)),o=[],l=[];for(let d of e.areas||[])if(d.role!=="airSpawn"){if(a.set(d.role==="missionBorder"?16777215:d.role==="reloadArea"?10475176:14272511),d.type==="Sphere"||d.type==="Cylinder"){let f=d.sizeX/2,u=96;for(let y=0;y<u;y++){let g=y/u*6.2832,m=(y+1)/u*6.2832;c(d.x+f*Math.cos(g),d.z+f*Math.sin(g),d.x+f*Math.cos(m),d.z+f*Math.sin(m),40)}r(d.name.replace(/_/g," "),d.x,n(d.x,d.z+f)+40,d.z+f,"area")}else if(d.type==="Box"){let f=(d.rotationDeg||0)*Me,u=Math.sin(f),y=Math.cos(f),g=Math.cos(f),m=-Math.sin(f),p=d.sizeX/2,_=d.sizeZ/2,b=[[-p,-_],[p,-_],[p,_],[-p,_]].map(([v,x])=>[d.x+u*v+g*x,d.z+y*v+m*x]);for(let v=0;v<4;v++)for(let x=0;x<16;x++){let S=b[v],A=b[(v+1)%4];c(S[0]+(A[0]-S[0])*x/16,S[1]+(A[1]-S[1])*x/16,S[0]+(A[0]-S[0])*(x+1)/16,S[1]+(A[1]-S[1])*(x+1)/16,40)}r(d.name.replace(/_/g," "),b[2][0],n(b[2][0],b[2][1])+40,b[2][1],"area")}}o.length&&(this.areaLines=s(o,l,.6))}updateMapOverlays(t,e){let n=this.settings;this.airfieldLines&&(this.airfieldLines.mesh.visible=n.airfields),this.areaLines&&(this.areaLines.mesh.visible=n.areas);for(let s of this.mapLabels){let r=s.kind==="airfield"?n.airfields:n.areas,a=!1;r&&(this.vP.set(s.x,s.y,s.z).project(this.cam),a=this.vP.z<1&&Math.abs(this.vP.x)<1&&Math.abs(this.vP.y)<1,a&&(s.div.style.transform=`translate(${Math.round((this.vP.x*.5+.5)*t+6)}px, ${Math.round((-this.vP.y*.5+.5)*e-6)}px)`));let o=a?"":"none";s.div.style.display!==o&&(s.div.style.display=o)}}buildTerrain(t){let e=t?{x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1}:{x0:-65536,z0:-65536,x1:65536,z1:65536},n=513,s=new Float32Array(n*n*3),r=new Float32Array(n*n*2);for(let g=0;g<n;g++)for(let m=0;m<n;m++){let p=e.x0+(e.x1-e.x0)*m/(n-1),_=e.z0+(e.z1-e.z0)*g/(n-1),b=(g*n+m)*3;s[b]=p,s[b+1]=t?on(t,p,_):0,s[b+2]=-_,r[(g*n+m)*2]=m/(n-1),r[(g*n+m)*2+1]=g/(n-1)}let a=new Uint32Array((n-1)*(n-1)*6),o=0,l=t?t.detail:null,c=g=>!!l&&s[g*3]>l.x0&&s[g*3]<l.x0+(l.w-1)*l.cell&&-s[g*3+2]>l.z0&&-s[g*3+2]<l.z0+(l.h-1)*l.cell,h=(e.x1-e.x0)/(n-1),d=g=>!!l&&s[g*3]>l.x0-h&&s[g*3]<l.x0+(l.w-1)*l.cell+h&&-s[g*3+2]>l.z0-h&&-s[g*3+2]<l.z0+(l.h-1)*l.cell+h;if(l)for(let g=0;g<n*n;g++)d(g)&&(s[g*3+1]-=40);for(let g=0;g<n-1;g++)for(let m=0;m<n-1;m++){let p=g*n+m,_=p+1,b=p+n,v=b+1;l&&c(p)&&c(_)&&c(b)&&c(v)||(a[o++]=p,a[o++]=_,a[o++]=b,a[o++]=_,a[o++]=v,a[o++]=b)}let f=new me;f.setAttribute("position",new ee(s,3)),f.setAttribute("uv",new ee(r,2)),f.setIndex(new ee(a.subarray(0,o),1));let u=document.createElement("canvas");u.width=u.height=1024,this.terrainTex=new ti(u),this.terrainTex.colorSpace=Xe,this.terrainTex.anisotropy=8,this.terrainMesh=new re(f,new ze({map:this.terrainTex})),this.root.add(this.terrainMesh);let y=new re(new vs(2e6,2e6),new ze({color:1053981}));y.rotation.x=-Math.PI/2,y.position.y=(t?Math.min(t.hMin,t.water):0)-30,this.root.add(y),this.detailMesh=null,this.detailTex=null,l&&this.buildDetail(t),this.buildObjects(t),this.paintTerrain()}buildObjects(t){this.objMeshes=[];let e=t?t.objects:null;if(!e)return;let n={building:{color:13221806,geo:new Qn(1,1,1)},wall:{color:10130570,geo:new Qn(1,1,1)},rock:{color:9076848,geo:new Ro(.5,0)},tree:{color:5204794,geo:new yi(.5,1,7)}},s=new Map;for(let a=0;a<e.n;a++){let o=e.types[e.t[a]];if(!o)continue;let l=s.get(o.kind);l||(l=[],s.set(o.kind,l)),l.push(a)}let r=new oe;for(let[a,o]of s){let l=n[a];if(!l)continue;let c=new So(l.geo,new _s({color:l.color,flatShading:!0}),o.length);o.forEach((h,d)=>{let f=e.types[e.t[h]],u=e.r,y=h*9,g=e.p,m=f.max[0]-f.min[0],p=f.max[1]-f.min[1],_=f.max[2]-f.min[2],b=(f.max[0]+f.min[0])/2,v=(f.max[1]+f.min[1])/2,x=(f.max[2]+f.min[2])/2,S=[u[y],u[y+1],-u[y+2]],A=[u[y+3],u[y+4],-u[y+5]],P=[-u[y+6],-u[y+7],u[y+8]],E=g[h*3]+u[y]*b+u[y+3]*v+u[y+6]*x,M=g[h*3+1]+u[y+1]*b+u[y+4]*v+u[y+7]*x,T=-(g[h*3+2]+u[y+2]*b+u[y+5]*v+u[y+8]*x);r.set(S[0]*m,A[0]*p,P[0]*_,E,S[1]*m,A[1]*p,P[1]*_,M,S[2]*m,A[2]*p,P[2]*_,T,0,0,0,1),c.setMatrixAt(d,r)}),c.instanceMatrix.needsUpdate=!0,c.computeBoundingSphere(),this.root.add(c),this.objMeshes.push({kind:a,mesh:c})}}buildDetail(t){let e=t.detail,n=Math.max(1,Math.round(e.w/512)),s=Math.floor((e.w-1)/n)+1,r=Math.floor((e.h-1)/n)+1,a=new Float32Array(s*r*3),o=new Float32Array(s*r*2);for(let f=0;f<r;f++)for(let u=0;u<s;u++){let y=f*s+u,g=e.x0+u*n*e.cell,m=e.z0+f*n*e.cell;a[y*3]=g,a[y*3+1]=Math.max(e.v[f*n*e.w+u*n],t.water),a[y*3+2]=-m,o[y*2]=u*n/(e.w-1),o[y*2+1]=f*n/(e.h-1)}let l=new Uint32Array((s-1)*(r-1)*6),c=0;for(let f=0;f<r-1;f++)for(let u=0;u<s-1;u++){let y=f*s+u,g=y+1,m=y+s,p=m+1;l[c++]=y,l[c++]=g,l[c++]=m,l[c++]=g,l[c++]=p,l[c++]=m}let h=new me;h.setAttribute("position",new ee(a,3)),h.setAttribute("uv",new ee(o,2)),h.setIndex(new ee(l,1));let d=document.createElement("canvas");d.width=d.height=Math.min(2048,e.w),this.detailTex=new ti(d),this.detailTex.colorSpace=Xe,this.detailTex.anisotropy=8,this.detailMesh=new re(h,new ze({map:this.detailTex,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),this.root.add(this.detailMesh)}paintTerrain(){if(!this.terrainTex||!this.session)return;let t=this.session.terrain,e=this.terrainTex.image,n=e.width,s=e.getContext("2d"),r=s.createImageData(n,n),a=r.data,o=[[58,74,54],[92,104,72],[128,124,92],[150,140,118],[186,180,170],[225,224,220]];if(t){let l=t.detail?t.detail.hMin:t.hMin,c=t.detail?t.detail.hMax:t.hMax,h=t.n,d=t.h,f=Math.max(1,c-Math.max(l,t.water)),u=Math.max(l,t.water),y=-.6,g=.6,m=.55,p=Math.hypot(y,m,g);for(let _=0;_<h;_++)for(let b=0;b<h;b++){let v=d[_*h+b],x=((h-1-_)*n+b)*4;if(v<=t.water+.5){a[x]=38,a[x+1]=58,a[x+2]=82,a[x+3]=255;continue}let S=Math.min(.999,Math.max(0,(v-u)/f))*(o.length-1),A=Math.floor(S);S-=A;let P=o[A][0]+(o[A+1][0]-o[A][0])*S,E=o[A][1]+(o[A+1][1]-o[A][1])*S,M=o[A][2]+(o[A+1][2]-o[A][2])*S,T=1;if(this.settings.shade){let L=Math.max(0,b-1),I=Math.min(h-1,b+1),D=Math.max(0,_-1),V=Math.min(h-1,_+1),k=(d[_*h+I]-d[_*h+L])/((I-L)*t.cell)*1.6,Y=(d[V*h+b]-d[D*h+b])/((V-D)*t.cell)*1.6,z=Math.hypot(k,1,Y);T=.5+.62*Math.max(0,(-k*y+m-Y*g)/(z*p))/(m/p),T=Math.min(1.3,T)}a[x]=Math.min(255,P*T),a[x+1]=Math.min(255,E*T),a[x+2]=Math.min(255,M*T),a[x+3]=255}}else for(let l=0;l<a.length;l+=4)a[l]=44,a[l+1]=52,a[l+2]=60,a[l+3]=255;if(s.putImageData(r,0,0),this.settings.grid){let l=t?t.x0:-65536,c=t?t.x1:65536,h=t?t.z0:-65536,d=t?t.z1:65536;s.lineWidth=1;for(let f=Math.ceil(l/1e4)*10;f*1e3<=c;f+=10){let u=(f*1e3-l)/(c-l)*n;s.strokeStyle=f===0?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.16)",s.beginPath(),s.moveTo(u,0),s.lineTo(u,n),s.stroke()}for(let f=Math.ceil(h/1e4)*10;f*1e3<=d;f+=10){let u=n-(f*1e3-h)/(d-h)*n;s.strokeStyle=f===0?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.16)",s.beginPath(),s.moveTo(0,u),s.lineTo(n,u),s.stroke()}s.strokeStyle="rgba(255,255,255,0.5)",s.lineWidth=2,s.strokeRect(1,1,n-2,n-2)}this.terrainTex.needsUpdate=!0,this.detailTex&&t&&t.detail&&this.paintDetail(t)}paintDetail(t){let e=t.detail,n=this.detailTex.image,s=n.width,r=n.getContext("2d"),a=r.createImageData(s,s),o=a.data,l=[[58,74,54],[92,104,72],[128,124,92],[150,140,118],[186,180,170],[225,224,220]],c=Math.max(e.hMin,t.water),h=Math.max(1,e.hMax-c),d=-.6,f=.6,u=.55,y=Math.hypot(d,u,f),g=(e.w-1)/(s-1),m=e.v,p=e.w;for(let _=0;_<s;_++)for(let b=0;b<s;b++){let v=Math.min(e.w-2,Math.round(b*g)),x=Math.min(e.h-2,Math.round(_*g)),S=m[x*p+v],A=((s-1-_)*s+b)*4;if(S<=t.water+.3){o[A]=38,o[A+1]=58,o[A+2]=82,o[A+3]=255;continue}let P=Math.min(.999,Math.max(0,(S-c)/h))*(l.length-1),E=Math.floor(P);P-=E;let M=l[E][0]+(l[E+1][0]-l[E][0])*P,T=l[E][1]+(l[E+1][1]-l[E][1])*P,L=l[E][2]+(l[E+1][2]-l[E][2])*P,I=1;if(this.settings.shade){let D=Math.max(0,v-1),V=v+1,k=Math.max(0,x-1),Y=x+1,z=(m[x*p+V]-m[x*p+D])/((V-D)*e.cell)*1.6,nt=(m[Y*p+v]-m[k*p+v])/((Y-k)*e.cell)*1.6,at=Math.hypot(z,1,nt);I=Math.min(1.3,.5+.62*Math.max(0,(-z*d+u-nt*f)/(at*y))/(u/y))}o[A]=Math.min(255,M*I),o[A+1]=Math.min(255,T*I),o[A+2]=Math.min(255,L*I),o[A+3]=255}if(r.putImageData(a,0,0),this.settings.grid){let _=(e.w-1)*e.cell;r.lineWidth=1,r.strokeStyle="rgba(255,255,255,0.13)";for(let b=Math.ceil(e.x0/250)*250;b<=e.x0+_;b+=250){let v=(b-e.x0)/_*s;r.beginPath(),r.moveTo(v,0),r.lineTo(v,s),r.stroke()}for(let b=Math.ceil(e.z0/250)*250;b<=e.z0+_;b+=250){let v=s-(b-e.z0)/_*s;r.beginPath(),r.moveTo(0,v),r.lineTo(s,v),r.stroke()}}r.strokeStyle="rgba(255,255,255,0.45)",r.lineWidth=3,r.strokeRect(1.5,1.5,s-3,s-3),this.detailTex.needsUpdate=!0}get cam(){return this.mode==="2d"?this.cam2d:this.camera}setMode(t){if(t!==this.mode){if(t==="2d"){let e=this.controls.target;this.cam2d.position.set(e.x,3e5,e.z);let n=this.container.clientHeight||600,s=this.camera.position.distanceTo(e);this.cam2d.zoom=Math.min(.05,Math.max(.002,n/(2*s*Math.tan(this.camera.fov*Me/2)))),this.cam2d.updateProjectionMatrix()}else{let e=this.camera.position.clone().sub(this.controls.target);this.controls.target.set(this.cam2d.position.x,this.controls.target.y,this.cam2d.position.z),this.camera.position.copy(this.controls.target).add(e)}this.mode=t,this.controls.enabled=t==="3d",this.followHas=!1}}metresPerPx(){return 1/this.cam2d.zoom}homeCamera(){let t=this.session,e=0,n=0,s=0;if(t.ground){for(let f of this.byKind.ground)if(f.u.player>=0){let u=f.u.n>>1;e+=f.u.x[u],n+=f.u.z[u],s++}s&&(e/=s,n/=s);let l=t.terrain&&t.terrain.detail?t.terrain.detail:null;l&&(e=l.x0+l.w*l.cell/2,n=l.z0+l.h*l.cell/2);let c=on(t.terrain,e,n);this.controls.target.set(e,c,-n),this.camera.position.set(e-600,c+2600,-n+2400),this.follow=-1,this.followHas=!1,this.controls.zoomToCursor=!0,this.controls.update();let h=this.container.clientWidth||800,d=this.container.clientHeight||600;this.cam2d.position.set(e,3e5,-n),this.cam2d.zoom=Math.min(h,d)/5e3,this.cam2d.updateProjectionMatrix();return}for(let l of this.byKind.aircraft)if(l.u.player>=0){let c=l.u.n>>1;e+=l.u.x[c],n+=l.u.z[c],s++}s&&(e/=s,n/=s);let r=on(t.terrain,e,n);this.controls.target.set(e,r+2e3,-n),this.camera.position.set(e-15e3,r+55e3,-n+6e4),this.follow=-1,this.followHas=!1,this.controls.zoomToCursor=!0,this.controls.update();let a=this.container.clientWidth||800,o=this.container.clientHeight||600;this.cam2d.position.set(0,3e5,0),this.cam2d.zoom=Math.min(a,o)/14e4,this.cam2d.updateProjectionMatrix()}topView(){if(this.mode==="2d")return;let t=this.controls.target,e=Math.max(2e4,this.camera.position.distanceTo(t));this.camera.position.set(t.x,t.y+e,t.z+e*.02),this.controls.update()}setFollow(t){if(this.follow=t,this.followHas=!1,this.controls.zoomToCursor=t<0,t>=0&&this.mode==="2d"){this.unitPos(this.vis[t].u,this.t,this.vP),this.cam2d.position.x=this.vP.x,this.cam2d.position.z=this.vP.z;let e=this.vis[t].u.kind==="ground"?.3:.02;this.cam2d.zoom<e&&(this.cam2d.zoom=e,this.cam2d.updateProjectionMatrix())}else if(t>=0){let e=this.vis[t];this.unitPos(e.u,this.t,this.vP);let n=this.camera.position.clone().sub(this.controls.target),s=e.u.kind==="missile"?2500:e.u.kind==="ground"?250:6e3;n.length()>s*4&&n.setLength(s),this.controls.target.copy(this.vP),this.camera.position.copy(this.vP).add(n),this.followPrev.copy(this.vP),this.followHas=!0}}unitPos(t,e,n){let s=Math.min(Math.max(e,t.tStart),t.tEnd);return Le(t,s,this.s),n.set(this.s.x,this.s.y,-this.s.z)}playerHidden(t){if(t.owner<0)return!1;let e=this.session.playerBySlot.get(t.owner);return!!e&&e.hidden}update(t){let e=this.session;if(!e)return;this.t=t;let n=this.settings,s=this.cam,r=this.mode==="2d",a=this.container.clientHeight||600,o=this.container.clientWidth||800,l=r?1/this.cam2d.zoom:2*Math.tan(this.camera.fov*Me/2)/a,c=this.s;if(this.follow>=0){let _=this.vis[this.follow].u;if(this.unitPos(_,t,this.vP),r)this.cam2d.position.x=this.vP.x,this.cam2d.position.z=this.vP.z;else{if(this.followHas){let b=this.vP.clone().sub(this.followPrev);s.position.add(b)}this.controls.target.copy(this.vP),this.followPrev.copy(this.vP),this.followHas=!0}}if(!r){this.controls.update();let _=on(e.terrain,this.camera.position.x,-this.camera.position.z)+(e.ground?4:30);this.camera.position.y<_&&(this.camera.position.y=_)}s.updateMatrixWorld();let h=0;this.sticks.begin(),this.desig.begin(),this.vectors.begin();let d=new It,f=this.deadPts.geometry.getAttribute("position"),u=this.deadPts.geometry.getAttribute("color"),y=new It;for(let _ of["aircraft","missile"]){let b=_==="aircraft",v=b?n.acTrail:n.msTrail;for(let x of this.byKind[_]){let S=x.u,A=!this.playerHidden(S)&&(b?n.ai||!S.ai:n.missiles),P=t>=S.tStart&&t<=S.tEnd,E=t>S.tEnd;if(x.alive=P,x.shown=A&&P,x.onScreen=!1,!A||t<S.tStart){x.mesh.visible=!1,x.trail.mesh.visible=!1,x.beam&&(x.beam.visible=!1),x.scan&&(x.scan.visible=!1);continue}if(P){Le(S,t,c),x.px=c.x,x.py=c.y,x.pz=-c.z;let z=c.heading*Me,nt=r?0:c.pitch*Me,at=r?0:c.roll*Me,ht=Math.sin(z),kt=Math.cos(z),Gt=Math.sin(nt),K=Math.cos(nt),tt=Math.sin(at),bt=Math.cos(at),ft=ht*K,Lt=Gt,Bt=kt*K,st=kt,mt=-ht,Tt=-ht*Gt,Ht=K,U=-kt*Gt,$t=st*bt-Tt*tt,Pt=-Ht*tt,gt=mt*bt-U*tt,pt=Tt*bt+st*tt,Dt=Ht*bt,rt=U*bt+mt*tt;this.vX.set($t,Pt,-gt),this.vY.set(pt,Dt,-rt),this.vZ.set(-ft,-Lt,Bt);let R=r?1:Math.hypot(s.position.x-x.px,s.position.y-x.py,s.position.z-x.pz),w=(b?26:12)*(x.focus?1.3:1),H=Math.max(1,w*l*R/(b?Ju:$u));if(this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(H,H,H)),this.tmpM.setPosition(x.px,x.py,x.pz),x.mesh.matrix.copy(this.tmpM),x.mesh.visible=!0,x.wing=b&&S.heading?td(c.heading,c.pitch,c.roll):null,this.vP.set(x.px,x.py,x.pz).project(s),x.onScreen=this.vP.z<1&&Math.abs(this.vP.x)<1.05&&Math.abs(this.vP.y)<1.05,x.sx=(this.vP.x*.5+.5)*o,x.sy=(-this.vP.y*.5+.5)*a,b){if(n.sticks&&!r){let G=on(e.terrain,c.x,c.z);y.set(x.color),this.sticks.add(x.px,x.py,x.pz,x.px,G,x.pz,y)}if(n.vector){let G=Math.min(S.n-1,c.i+1),dt=Math.max(0,c.i-1),it=(S.t[G]-S.t[dt])/1e3;if(it>0){let yt=10/it;y.set(x.color),this.vectors.add(x.px,x.py,x.pz,x.px+(S.x[G]-S.x[dt])*yt,x.py+(S.y[G]-S.y[dt])*yt,x.pz-(S.z[G]-S.z[dt])*yt,y)}}let Z=si(S,t);if(Z&&Z.on&&(n.radar==="all"||n.radar==="focus"&&x.focus)){x.beam||(x.beam=new re(this.beamGeo,new ze({color:x.color,transparent:!0,opacity:.14,side:Ae,depthWrite:!1})),x.beam.matrixAutoUpdate=!1,x.beam.frustumCulled=!1,this.root.add(x.beam));let G=Z.az*Me,dt=Z.el*Me,it=Math.cos(dt),yt=ft*it*Math.cos(G)+$t*it*Math.sin(G)+pt*Math.sin(dt),Vt=Lt*it*Math.cos(G)+Pt*it*Math.sin(G)+Dt*Math.sin(dt),lt=Bt*it*Math.cos(G)+gt*it*Math.sin(G)+rt*Math.sin(dt),wt=Z.state==="track",zt=wt&&Z.targetRange>100?Z.targetRange:2e4,Ct=n.scanZone&&!wt?sh(e.radars,S.cls,Z.sensor,Z.pattern):null,At=Ct&&Ct.type==="pyramide"&&Ct.azHalfDeg>0&&Ct.elHalfDeg>0;if(At){let ne=Ct.centerElevationDeg||0,F=Ct.azHalfDeg+"_"+(ne-Ct.elHalfDeg)+"_"+(ne+Ct.elHalfDeg);x.scan?x.scanKey!==F&&(x.scan.geometry=Qu(Ct.azHalfDeg,ne-Ct.elHalfDeg,ne+Ct.elHalfDeg),x.scanKey=F):(x.scan=new re(Qu(Ct.azHalfDeg,ne-Ct.elHalfDeg,ne+Ct.elHalfDeg),new ze({color:x.color,transparent:!0,opacity:.08,side:Ae,depthWrite:!1})),x.scan.matrixAutoUpdate=!1,x.scan.frustumCulled=!1,this.root.add(x.scan),x.scanKey=F),(Ct.rollStabDeg||0)>=60?(this.vX.set(kt,0,ht),this.vY.set(0,1,0),this.vZ.set(-ht,0,kt)):(this.vX.set($t,Pt,-gt),this.vY.set(pt,Dt,-rt),this.vZ.set(-ft,-Lt,Bt)),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(3e4,3e4,3e4)),this.tmpM.setPosition(x.px,x.py,x.pz),x.scan.matrix.copy(this.tmpM),x.scan.visible=!0,x.scan.material.color.set(x.color)}else x.scan&&(x.scan.visible=!1);let Qt=zt*Math.tan((wt?1.5:At?1:3.5)*Me);this.vZ.set(-yt,-Vt,lt).normalize(),this.vX.set(0,1,0).cross(this.vZ),this.vX.lengthSq()<1e-6&&this.vX.set(1,0,0),this.vX.normalize(),this.vY.crossVectors(this.vZ,this.vX),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(Qt,Qt,zt)),this.tmpM.setPosition(x.px,x.py,x.pz),x.beam.matrix.copy(this.tmpM),x.beam.visible=!0;let Xt=x.beam.material;Xt.color.set(x.color),Xt.opacity=wt?.26:.09}else x.beam&&(x.beam.visible=!1),x.scan&&(x.scan.visible=!1);if(Z&&Z.targets.length&&(n.desig==="all"||n.desig==="focus"&&(x.focus||Z.targets.some(G=>this.vis[G]&&this.vis[G].focus))))for(let G of Z.targets){let dt=this.vis[G];if(!dt)continue;let it=dt.u;t<it.tStart||t>it.tEnd||this.playerHidden(it)||(Le(it,t,c),y.set(x.color),d.copy(y).multiplyScalar(.55),this.desig.add(x.px,x.py,x.pz,c.x,c.y,-c.z,y,d))}}}else if(x.mesh.visible=!1,x.beam&&(x.beam.visible=!1),x.scan&&(x.scan.visible=!1),b&&E&&S.destroyed&&n.dead){let z=S.n-1;f.setXYZ(h,S.x[z],S.y[z],-S.z[z]),y.set(x.color).lerp(new It(He.dead),.5),u.setXYZ(h,y.r,y.g,y.b),h++}let M=x.trail;if(!(v!==0&&(P||E&&(b?n.dead:n.msKeep==="all"||n.msKeep==="focus"&&x.focus||t-S.tEnd<4e3)))){M.mesh.visible=!1;continue}let L=P?Fe(S,t):S.n-1,I=0;v>0&&(I=Fe(S,Math.max(0,t-v*1e3))+(t-v*1e3>S.t[0]?1:0)),I=Math.min(I,L);let D=b&&n.trailStyle==="ribbon"&&!!S.heading,V=M.mat.uniforms;if(V.uRibbon.value=D?1:0,V.uWidth.value=(n.lineWidth||2)+(x.focus?1:0),V.uHead.value=(t-e.t0)/1e3,V.uFade.value=v>0?v:0,D){let z=r?1:Math.hypot(s.position.x-x.px,s.position.y-x.py,s.position.z-x.pz);V.uHalf.value=Math.max(4,26*(x.focus?1.3:1)*l*z/Ju*6.5*.8)}let k=null,Y=1;P&&x.wing&&(k=x.wing,Y=x.wing[3]),M.update(I,L,P?[x.px,x.py,x.pz]:null,k,Y)}}this.sticks.end(),this.sticks.mesh.visible=n.sticks&&!r,this.desig.end(),this.vectors.end();{let _=this.activePts.geometry.getAttribute("position"),b=this.activePts.geometry.getAttribute("color"),v=0;if(n.activeMark&&n.missiles)for(let x of this.byKind.missile){let S=this.activeAt.get(x.u.id),A=x.u;S===void 0||t<A.t[S]||this.playerHidden(A)||t>A.tEnd&&!(n.msKeep==="all"||n.msKeep==="focus"&&x.focus||t-A.tEnd<4e3)||(_.setXYZ(v,A.x[S],A.y[S],-A.z[S]),b.setXYZ(v,.45,1,.55),v++)}this.activePts.geometry.setDrawRange(0,v),_.needsUpdate=!0,b.needsUpdate=!0}if(this.seeker.begin(),n.seeker&&n.missiles){let _=new It(1,1,1),b=new It(1,.9,.3);for(let v of this.byKind.missile){if(!v.shown||!v.u.seekerMode)continue;let x=v.u,S=Fe(x,t);if(x.seekerMode[S]!==2)continue;let A=x.tex[S],P=x.tey[S],E=x.tez[S];!isFinite(A)||P<-500||Math.hypot(A-v.px,P-v.py,-E-v.pz)>8e4||this.seeker.add(v.px,v.py,v.pz,A,P,-E,_,b)}}this.seeker.end();let g=(_,b,v,x)=>{let S=0;if(v){let A=_.geometry.getAttribute("position"),P=_.geometry.getAttribute("color");for(let E of b){let M=E.u;t<M.tStart||t>M.tEnd||this.playerHidden(M)||(Le(M,t,c),A.setXYZ(S,c.x,c.y,-c.z),y.set(x(M)),P.setXYZ(S,y.r,y.g,y.b),S++)}A.needsUpdate=!0,P.needsUpdate=!0}_.geometry.setDrawRange(0,S)};g(this.cmPts,this.byKind.countermeasure,n.cms,_=>_.cmType==="Flare"?He.flare:He.chaff),g(this.bombPts,this.byKind.bomb,n.bombs,()=>He.bomb),this.groundPts.visible=n.ground,this.groundPts.geometry.setDrawRange(0,n.ground?this.nStaticGround:0),h=this.updateGround(t,h,l,f,u),this.updateShells(t);for(let _ of this.objMeshes)_.mesh.visible=_.kind==="tree"?n.trees:n.objects;this.deadPts.geometry.setDrawRange(0,h),f.needsUpdate=!0,u.needsUpdate=!0;let m=this.selected>=0?this.vis[this.selected]:null;if(m&&m.shown){let _=r?1:s.position.distanceTo(this.vP.set(m.px,m.py,m.pz)),b=22*l*_;this.selRing.position.set(m.px,m.py,m.pz),this.selRing.quaternion.copy(s.quaternion),this.selRing.scale.setScalar(b),this.selRing.visible=!0}else this.selRing.visible=!1;let p=this.measure>=0?this.vis[this.measure]:null;this.measureSeg.begin(),m&&p&&m.shown&&p.shown&&this.measureSeg.add(m.px,m.py,m.pz,p.px,p.py,p.pz,new It(1,1,1)),this.measureSeg.end(),this.updateDlz(t,m),this.updateMapOverlays(o,a),this.updateNotch?.(e,t),this.updateLabels(),this.renderer.render(this.scene,s)}updateGround(t,e,n,s,r){let a=this.session,o=this.settings,l=this.cam,c=this.mode==="2d",h=this.s,d=new It;this.gunSeg.begin();for(let f of this.byKind.ground){if(!f.mesh)continue;let u=f.u,y=o.ground&&!this.playerHidden(u)&&(o.ai||u.player>=0),g=t>=u.tStart&&t<=u.tEnd,m=t>u.tEnd;if(f.alive=g,f.shown=y&&g,f.onScreen=!1,!y||!g){if(f.mesh.visible=!1,f.turret.visible=!1,y&&m&&u.destroyed&&o.dead&&u.player>=0){let A=u.n-1;s.setXYZ(e,u.x[A],u.y[A]+2,-u.z[A]),d.set(f.color).lerp(new It(He.dead),.5),r.setXYZ(e,d.r,d.g,d.b),e++}let S=f.trail;if(!y||!m||!o.dead||o.acTrail===0){S.mesh.visible=!1;continue}}else{Le(u,t,h),f.px=h.x,f.py=h.y,f.pz=-h.z;let S=h.heading*Me,A=c?0:h.pitch*Me,P=c?0:h.roll*Me,E=Math.sin(S),M=Math.cos(S),T=Math.sin(A),L=Math.cos(A),I=Math.sin(P),D=Math.cos(P),V=E*L,k=T,Y=M*L,z=M,nt=-E,at=-E*T,ht=L,kt=-M*T,Gt=z*D-at*I,K=-ht*I,tt=nt*D-kt*I,bt=at*D+z*I,ft=ht*D,Lt=kt*D+nt*I,Bt=c?1:Math.hypot(l.position.x-f.px,l.position.y-f.py,l.position.z-f.pz),st=(u.player>=0?18:12)*(f.focus?1.3:1),mt=Math.max(1,st*n*Bt/nd);this.vX.set(Gt,K,-tt),this.vY.set(bt,ft,-Lt),this.vZ.set(-V,-k,Y),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(mt,mt,mt)),this.tmpM.setPosition(f.px,f.py,f.pz),f.mesh.matrix.copy(this.tmpM),f.mesh.visible=!0;let Tt=u.gunBearing?Lv(u.gunBearing,h.i,h.f,u.n):NaN,Ht=u.gunElev&&!c?On(u.gunElev,h,u.n):0,U=(isFinite(Tt)?Tt:h.heading)*Me,$t=(isFinite(Ht)?Ht:0)*Me,Pt=Math.sin(U),gt=Math.cos(U),pt=Math.sin($t),Dt=Math.cos($t),rt=f.px+bt*1.7*mt,R=f.py+ft*1.7*mt,w=f.pz-Lt*1.7*mt;if(this.vX.set(gt,0,Pt),this.vZ.set(-Pt*Dt,-pt,gt*Dt),this.vY.crossVectors(this.vZ,this.vX).normalize(),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(mt,mt,mt)),this.tmpM.setPosition(rt,R,w),f.turret.matrix.copy(this.tmpM),f.turret.visible=!0,isFinite(Tt)&&(o.gunLines==="all"||o.gunLines==="focus"&&f.focus)){let j=2e3,G=Pt*Dt,dt=pt,it=gt*Dt;for(let Vt=25;Vt<=2e3;Vt+=25)if(R+dt*Vt<on(a.terrain,rt+G*Vt,-w+it*Vt)){j=Vt;break}d.set(f.color);let yt=d.clone().multiplyScalar(.35);this.gunSeg.add(rt,R,w,rt+G*j,R+dt*j,w-it*j,d,yt)}this.vP.set(f.px,f.py,f.pz).project(l);let H=this.container.clientWidth||800,Z=this.container.clientHeight||600;f.onScreen=this.vP.z<1&&Math.abs(this.vP.x)<1.05&&Math.abs(this.vP.y)<1.05,f.sx=(this.vP.x*.5+.5)*H,f.sy=(-this.vP.y*.5+.5)*Z}let p=f.trail,_=o.acTrail;if(_===0){p.mesh.visible=!1;continue}let b=g?Fe(u,t):u.n-1,v=0;_>0&&(v=Fe(u,Math.max(0,t-_*1e3))+(t-_*1e3>u.t[0]?1:0)),v=Math.min(v,b);let x=p.mat.uniforms;x.uRibbon.value=0,x.uWidth.value=(o.lineWidth||2)+(f.focus?1:0),x.uHead.value=(t-a.t0)/1e3,x.uFade.value=_>0?_:0,p.update(v,b,g?[f.px,f.py+.6,f.pz]:null,null,1)}return this.gunSeg.end(),e}updateShells(t){let e=this.session,n=this.settings,s=e.shots;this.shellSeg.begin(),this.mgSeg.begin();let r=this.impactPts.geometry.getAttribute("position"),a=this.impactPts.geometry.getAttribute("color"),o=0,l=0,c=this.headPts.geometry.getAttribute("position"),h=this.headPts.geometry.getAttribute("color");if(s&&n.ground&&(n.shells||n.mgRounds)){let d=n.shellKeep<0?1/0:n.shellKeep*1e3,f=n.shellKeep<0?-1/0:t-d-8e3,u=0,y=s.list.length;if(isFinite(f))for(;u<y;){let A=u+y>>1;s.list[A].t<f?u=A+1:y=A}let g=new It,m=new It,p=new It(16777215),_=new It(16765562),b=this.shellSeg.cap,v=this.mgSeg.cap,x=0,S=0;for(let A=u;A<s.list.length;A++){let P=s.list[A];if(P.t>t)break;if(P.n<2)continue;let E=P.cls==="mg";if(E?!n.mgRounds:!n.shells||P.cls!=="cannon")continue;let M=this.vis[P.unit];if(!M||this.playerHidden(M.u)||!n.ai&&M.u.player<0)continue;let T=t>=P.tEnd;if(T&&t-P.tEnd>d)continue;let L=E?this.mgSeg:this.shellSeg,I=T?(t-P.tEnd)/Math.max(1,Math.min(d,3e4)):0,D=T?Math.max(.25,1-I*.75):1;g.set(M.color),E?g.lerp(_,.55):g.lerp(p,P.kill?.55:.25),g.multiplyScalar(D),m.copy(g).multiplyScalar(.8);let V=(t-P.t)/s.dt,k=Math.min(P.n-1,Math.floor(V)),Y=k+1;if(E?S+Y>v:x+Y>b)continue;let z=s.x,nt=s.y,at=s.z,ht=P.p0;for(let tt=0;tt<k;tt++)L.add(z[ht+tt],nt[ht+tt],-at[ht+tt],z[ht+tt+1],nt[ht+tt+1],-at[ht+tt+1],m,g);let kt=z[ht+k],Gt=nt[ht+k],K=at[ht+k];if(k<P.n-1){let tt=V-k;kt+=(z[ht+k+1]-kt)*tt,Gt+=(nt[ht+k+1]-Gt)*tt,K+=(at[ht+k+1]-K)*tt,L.add(z[ht+k],nt[ht+k],-at[ht+k],kt,Gt,-K,m,g),l<8192&&(c.setXYZ(l,kt,Gt,-K),E?h.setXYZ(l,1,.82,.45):h.setXYZ(l,1,1,.92),l++)}if(E?S+=Y:x+=Y,T&&t-P.tEnd<1200&&o<4096&&(P.end==="ground"||P.end==="vehicle"||P.end==="aircraft")){let tt=ht+P.n-1;r.setXYZ(o,z[tt],nt[tt]+.5,-at[tt]),P.end==="vehicle"||P.end==="aircraft"?g.set(P.kill?16728128:16777215):g.set(16756832),a.setXYZ(o,g.r,g.g,g.b),o++}}}this.shellSeg.end(),this.mgSeg.end(),this.impactPts.geometry.setDrawRange(0,o),r.needsUpdate=!0,a.needsUpdate=!0,this.headPts.geometry.setDrawRange(0,l),c.needsUpdate=!0,h.needsUpdate=!0}missileOf(t){let e=this.session,n=new Map,s="",r=0,a="";for(let o of e.launches){if(o.shooter!==t.id&&!(t.owner>=0&&o.shooterPlayer===t.owner))continue;let l=e.units[o.missile];if(!l||l.kind!=="missile")continue;let c=(n.get(l.name)||0)+1;n.set(l.name,c),c>r&&(!l.missile||l.missile.guidance!=="IR"||!s)&&(r=c,s=l.name,a=l.missile?l.missile.internalName:"")}return s?ur(a,s):null}updateDlz(t,e){if(this.dlzSeg.begin(),this.dlzInfo=null,this.settings.dlz&&e&&e.shown&&e.u.kind==="aircraft"){let s=this.measure>=0?this.vis[this.measure]:null;if(!s||!s.shown||s.u.kind!=="aircraft"){let a=si(e.u,t);if(s=null,a)for(let o of a.targets){let l=this.vis[o];if(l&&l.shown&&l.u.kind==="aircraft"){s=l;break}}}let r=s?this.missileOf(e.u):null;if(s&&r){let a=performance.now(),o=e.u.id+":"+s.u.id+":"+r.name;if(!this.dlzCache||this.dlzCache.key!==o||a-this.dlzCache.at>250){let f=ed(e.u,t),u=ed(s.u,t),y=e.px-s.px,g=e.py-s.py,m=e.pz-s.pz,p=id(s.u,t),_=Math.hypot(y,g,m),b=Math.hypot(p[0],p[1],p[2]),v=_>0&&b>0?Math.acos(Math.max(-1,Math.min(1,(p[0]*y+p[1]*g+p[2]*m)/(_*b))))*180/Math.PI:0,[x,S]=Wo(r,e.py,f,s.py,u,v);this.dlzCache={key:o,at:a,rmax:x,rne:S,missile:r.name}}let l=this.dlzCache;this.dlzInfo={missile:l.missile,rmax:l.rmax,rne:l.rne,range:Math.hypot(e.px-s.px,e.pz-s.pz)};let c=new It(e.color),h=c.clone().multiplyScalar(.6),d=(f,u,y)=>{if(f<=0)return;let g=96;for(let m=0;m<g;m++){if(y&&m%2)continue;let p=m/g*Math.PI*2,_=(m+1)/g*Math.PI*2;this.dlzSeg.add(e.px+f*Math.cos(p),e.py,e.pz+f*Math.sin(p),e.px+f*Math.cos(_),e.py,e.pz+f*Math.sin(_),u)}};d(l.rmax,h,!0),d(l.rne,c,!1)}}this.dlzSeg.end()}labelFor(t){let e=this.settings,n=t.u,s=this.session;if(n.kind==="missile")return n.name;let r=[],a=n.player>=0?s.playerBySlot.get(n.player):null;e.lblName&&a&&r.push(a.name),(e.lblType||!a)&&r.push(n.name);let o=[];return Le(n,this.t,this.s),e.lblAlt&&n.kind!=="ground"&&o.push(he(this.s.y,e.units)),e.lblSpeed&&o.push(Ue(On(n.speed,this.s,n.n),e.units)),r.join(" \xB7 ")+(o.length?`
`+o.join("  "):"")}updateLabels(){let t=this.settings,e=performance.now(),n=e-this.lastLabelText>200;n&&(this.lastLabelText=e);let s=[];for(let o of["aircraft","ground","missile"])for(let l of this.byKind[o]){if(!l.mesh)continue;let c=l.shown&&l.onScreen;c&&(o==="missile"?c=t.missileLabels&&(t.labels==="all"||t.labels==="focus"&&l.focus):c=t.labels==="all"||t.labels==="focus"&&l.focus),c?s.push(l):l.label&&l.label.style.display!=="none"&&(l.label.style.display="none")}let r=o=>o.u.id===this.selected?0:o.focus?1:o.u.kind==="aircraft"||o.u.kind==="ground"&&o.u.player>=0?o.u.ai?3:2:o.u.kind==="ground"?5:4;s.sort((o,l)=>r(o)-r(l));let a=[];for(let o of s){(n||!o.labelText)&&(o.labelText=this.labelFor(o));let l=o.labelText.split(`
`),c=0;for(let p of l)c=Math.max(c,p.length);let h=o.u.id===this.notchRingTarget,d=o.sx+(h?this.mode==="3d"?116:82:12),f=o.sy-(h?112:8),u=d+c*6.6+4,y=f+l.length*14,g=!1;if(r(o)>1||o.u.kind==="missile"){for(let p=0;p<a.length;p+=4)if(d<a[p+2]&&u>a[p]&&f<a[p+3]&&y>a[p+1]){g=!0;break}}if(g){o.label&&o.label.style.display!=="none"&&(o.label.style.display="none");continue}if(a.push(d,f,u,y),!o.label){let p=document.createElement("div");p.className="lbl "+o.u.kind+(o.focus?" focus":""),p.addEventListener("click",_=>{this.onSelect(o.u.id,_.shiftKey),_.stopPropagation()}),this.labelLayer.appendChild(p),o.label=p}let m=o.label;m.style.display==="none"&&(m.style.display=""),m.style.transform=`translate(${Math.round(d)}px, ${Math.round(f)}px)`,m.style.color="#"+new It(o.color).lerp(new It(16777215),.45).getHexString(),m.textContent!==o.labelText&&(m.textContent=o.labelText)}}pick(t,e){let n=-1,s=18;for(let r of["aircraft","ground","missile"])for(let a of this.byKind[r]){if(!a.shown||!a.onScreen||!a.mesh)continue;let o=Math.hypot(a.sx-t,a.sy-e)+(r==="missile"?4:0);o<s&&(s=o,n=a.u.id)}return n}viewHeading(){if(this.mode==="2d")return 0;let t=new N;return this.camera.getWorldDirection(t),(Math.atan2(t.x,-t.z)*180/Math.PI+360)%360}};function he(i,t){return t==="aviation"?Math.round(i*3.28084/100)*100+" ft":i>=1e3?(i/1e3).toFixed(1)+" km":Math.round(i)+" m"}function Ue(i,t){return isFinite(i)?t==="aviation"?Math.round(i*1.94384)+" kt":Math.round(i*3.6)+" km/h":""}function fe(i,t){return t==="aviation"?(i/1852).toFixed(1)+" nm":(i/1e3).toFixed(1)+" km"}function id(i,t){let e=Fe(i,t),n=Math.max(0,e-1),s=Math.min(i.n-1,e+1),r=(i.t[s]-i.t[n])/1e3;return r>0?[(i.x[s]-i.x[n])/r,(i.y[s]-i.y[n])/r,-(i.z[s]-i.z[n])/r]:[0,0,0]}function ed(i,t){let e=id(i,t);return Math.hypot(e[0],e[1],e[2])}function Lv(i,t,e,n){let s=Math.min(n-1,t+1),r=i[t],a=i[s];if(!isFinite(r))return a;if(!isFinite(a))return r;let o=(a-r+540)%360-180;return r+o*e}function sd(i,t,e,n,s){let r=[],a=l=>t>=0&&l===t;for(let l of i.kills){let c=i.units[l.victim],h=i.units[l.killer];if(!c||c.kind!=="aircraft"&&!(i.ground&&c.kind==="ground"&&c.player>=0))continue;let d=l.killerPlayer??h?.owner,f=i.playerBySlot.get(d)?.name||h&&n(h),u=a(c.owner),y=a(d),g="";if(h?.n&&c.n&&c.kind==="ground"){let m=Le(h,l.t,{}),p=Le(c,l.t,{});g=" \xB7 "+Math.round(Math.hypot(m.x-p.x,m.z-p.z))+" m"}r.push({t:l.t,kind:"kills",personal:u||y,color:u?"#ff645f":y?"#58e69c":"#99abc3",label:u?"Your death":y?"Your kill":"Loss",title:(f?f+" \u2192 ":"")+n(c)+(l.teamKill?" \xB7 team kill":""),detail:(h?h.name+" \xB7 ":"")+(s(l)||"Crash / unknown")+" \u2192 "+c.name+g,unit:i.units[l.missile]?.id??c.id,lead:8e3})}for(let l of i.launches){let c=i.units[l.missile];if(!c)continue;let h=i.units[l.shooter??c.parent],d=i.units[l.target],f=a(l.shooterPlayer??h?.owner),u=a(l.targetPlayer??d?.owner),y=(h?n(h):"?")+" \u2192 "+(d?n(d):"?"),g=l.model||c.name,m={t:l.t,kind:"shots",personal:f||u,color:u?"#ff9b45":f?"#4da3ff":"#7394c1",label:u?"Incoming missile":f?"Your launch":"Launch",title:y,detail:g+(l.rangeM!==void 0?" \xB7 "+fe(l.rangeM,e):"")+" \xB7 "+Er(l),unit:c.id,lead:2e3};r.push(m);let p=c.seekerMode?.indexOf(2)??-1;p>=0&&(l.guidance||c.missile?.guidance)==="ARH"&&r.push({...m,t:c.t[p],kind:"active",color:"#c499ff",label:"Radar active",detail:g})}let o=new Map;for(let l of i.shots?.list||[]){let c=i.units[l.unit];if(!c||l.cls!=="cannon"&&l.cls!=="atgm")continue;let h=o.get(l.unit);if(o.set(l.unit,l.t),h!==void 0&&l.t-h<1e3&&!l.kill)continue;let d=l.end==="vehicle"?i.units[l.hit]:void 0;r.push({t:l.t,kind:"ground",personal:a(c.owner)||a(d?.owner),color:"#ffcf58",label:l.cls==="atgm"?"ATGM":"Cannon",title:n(c)+" \xB7 "+c.name,detail:(l.shell?Os(l.shell):l.weaponName||l.cls)+(l.kill?" \xB7 kill shot":""),unit:c.id,lead:2e3})}return r.filter(l=>l.t>=i.t0&&l.t<=i.t1).sort((l,c)=>l.t-c.t)}var rd=["me","wingmen","pkScope","liveRecord","units","view"],od={acTrail:0,msTrail:0,sticks:!1,grid:!1,labels:"focus",missileLabels:!1,radar:"off",desig:"off",seeker:!1,dlz:!1,notchAssist:!1,cms:!1,activeMark:!1,gunLines:"off",mgRounds:!1,shells:!1,airfields:!1},ad={Tactical:{},Clean:od,Cinematic:{...od,labels:"off",missiles:!1,bombs:!1}},Rc={air:{...ad,BVR:{radar:"all",desig:"all",msKeep:"all",acTrail:60,lblSpeed:!0},Defensive:{labels:"focus",radar:"off",dlz:!1,sticks:!1,acTrail:10,msTrail:15,grid:!1}},ground:{...ad,Gunnery:{labels:"focus",mgRounds:!1,shellKeep:30,gunLines:"all",acTrail:0,radar:"off"},CAS:{shells:!1,mgRounds:!1,gunLines:"off",radar:"all",desig:"all",lblSpeed:!0}}},ld={"X-ThunderTac":"settings"},As=document.getElementById("preset"),Pc=document.getElementById("saveWarning"),cd=Array.from(document.querySelectorAll("[data-set]"));function hd(i,t){let e={air:{preset:"Tactical",custom:{}},ground:{preset:"Tactical",custom:{}}},n="air",s=Promise.resolve(),r=!1;function a(u){let y={};for(let g of cd){let m=g.dataset.set;if(m==="liveRecord")continue;let p=u[m];typeof p==typeof t[m]&&(g instanceof HTMLSelectElement&&!Array.from(g.options).some(_=>_.value===String(p))||Object.assign(y,{[m]:p}))}return y}async function o(){try{let u=await fetch("/api/preferences",{headers:ld});if(!u.ok)throw Error();let y=await u.json();for(let g of rd){let m=y.global?.[g];typeof m==typeof t[g]&&Object.assign(i,{[g]:m})}for(let g of["air","ground"]){let m=y[g];m&&(m.preset==="Custom"||Object.prototype.hasOwnProperty.call(Rc[g],m.preset))&&(e[g]={preset:m.preset,custom:a(m.custom||{})})}r=!0}catch{Pc.hidden=!1}}function l(){if(!r)return;let u=Object.fromEntries(rd.map(g=>[g,i[g]])),y=JSON.stringify({global:u,...e});s=s.then(async()=>{let g=await fetch("/api/preferences",{headers:ld,method:"PUT",body:y,keepalive:!0});Pc.hidden=g.ok}).catch(()=>{Pc.hidden=!1})}function c(){let{preset:u,custom:y}=e[n];Object.assign(i,a(t),u==="Custom"?y:Rc[n][u]),As.value=u;for(let g of cd){let m=i[g.dataset.set];g instanceof HTMLInputElement?g.checked=!!m:g.value=String(m)}}function h(u){n=u?"ground":"air",As.replaceChildren();for(let y of[...Object.keys(Rc[n]),"Custom"])As.add(new Option(y,y));c()}function d(){e[n]={preset:"Custom",custom:a(i)},As.value="Custom"}function f(u){As.onchange=()=>{e[n].preset=As.value,c(),u(),l()}}return{load:o,save:l,enter:h,customize:d,bind:f}}var In=i=>document.getElementById(i),ud=new Map(Array.from(document.querySelectorAll("#layerFields [data-set]"),i=>[i.dataset.set,i.closest("label")]));function dd(){let i=In("settingsDialog");In("settingsBtn").onclick=()=>i.showModal();for(let[t,e]of[["left","Players"],["right","Right"]]){let r=function(a){In(t).hidden=!a,n.hidden=a,(a?s:n).focus()},n=In("open"+e),s=In("close"+e);n.onclick=()=>r(!0),s.onclick=()=>r(!1)}}function fd(i){let t=In("battleMode");t.hidden=!1,t.textContent=i?"Ground RB":"Air RB",t.classList.toggle("ground",i);let e=In("groups");for(let a of ud.values())In("layerFields").append(a);e.replaceChildren();function n(a,...o){for(let l of o)a.append(ud.get(l))}function s(a,...o){let l=document.createElement("details"),c=document.createElement("summary");c.textContent=a,l.append(c),n(l,...o),e.append(l)}let r=["seeker","activeMark","cms","bombs","scanZone","desig","dlz"];i?(n(In("quick"),"shells","gunLines","shellKeep","labels"),s("Guns & ammunition","mgRounds"),s("Air support","missiles","radar","notchAssist",...r)):(n(In("quick"),"notchAssist","missiles","radar","labels"),s("Weapons & radar",...r)),s("Trails & labels","lblName","lblType","lblAlt","lblSpeed","missileLabels","acTrail","msTrail","msKeep","trailStyle","lineWidth"),s("Units & terrain","ai","ground","dead","sticks","vector","airfields","areas","objects","trees","shade","grid")}function pd(i){let t=x=>document.getElementById(x),e=x=>t(x),n=t("fetchBox"),s=t("fetchId"),r=t("battles"),a=t("scanInfo"),o=t("fetchMsg"),l=e("latestBattle"),c=e("rescan"),h=e("fetchGo"),d=new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),f=x=>location.assign(location.pathname+"?s="+encodeURIComponent(x)),u=(x,S=!1)=>{o.textContent=x,o.classList.toggle("err",S)},y=!1,g,m="";function p(x){y=x,l.disabled=h.disabled=s.disabled=c.disabled=x;for(let S of r.querySelectorAll("button"))S.disabled=x}async function _(){if(g)return g;g=(async()=>{try{let x=await fetch("/api/discovery",{cache:"no-store"});if(!x.ok)throw Error();let S=await x.json(),A=S.battles[0],P=JSON.stringify(S);if(m===P)return A;m=P,l.hidden=!A,A&&(l.textContent=A.libraryId?"Open latest":"Import latest",l.title=i(A.level)+" \xB7 "+d.format(new Date(A.start))),a.title=S.folders.join(`
`),a.textContent=S.folders.length?S.battles.length+(S.battles.length===1?" recent battle \xB7 ":" recent battles \xB7 ")+S.battles.filter(M=>M.libraryId).length+" in library"+(S.duplicates?" \xB7 "+S.duplicates+(S.duplicates===1?" duplicate grouped":" duplicates grouped"):"")+(S.skipped?" \xB7 "+S.skipped+" incomplete or unsupported":""):"No replay folder found. Set WTRV_REPLAYS to your War Thunder Replays folder or paste a link below.";let E=document.createDocumentFragment();for(let M of S.battles){let T=document.createElement("div"),L=document.createElement("span"),I=document.createElement("time"),D=document.createElement("button");T.className="battle",T.dataset.session=M.id,L.textContent=i(M.level),L.title=M.mission+" \xB7 "+M.id,I.dateTime=M.start,I.textContent=d.format(new Date(M.start)),D.textContent=M.libraryId?"Open":"Import",D.className=M.libraryId?"imported":"on",D.disabled=y,D.onclick=()=>M.libraryId?f(M.libraryId):b(M.id,i(M.level)),T.append(L,I,D),E.append(T)}return r.replaceChildren(E),A}catch{m="",l.hidden=!0,r.replaceChildren(),a.textContent="Could not scan replays. Refresh to retry.";return}})();try{return await g}finally{g=void 0}}async function b(x,S="Match"){if(!y){if(!x){u("Paste a replay link or session ID first.",!0);return}p(!0),n.hidden=!1,u("Checking "+S+"\u2026");try{let A=await fetch("/api/fetch?id="+encodeURIComponent(x),{method:"POST"});if(!A.ok)throw Error(await A.text());for(;;){let P=await A.json();if(P.state==="done"){if(!n.hidden){f(P.id);return}u(S+" is ready. Choose Open to view it."),await _();return}if(P.state==="failed"){let E=P.message||"Import failed.";if(E.startsWith("conversion failed")){let M=E.trim().split(`
`).pop();throw Error(S+` \xB7 Conversion failed. Downloaded pieces kept for retry. No match added.
`+M)}throw Error(E)}if(u(S+" \xB7 "+(P.state==="converting"?"Converting\u2026":"Downloading\u2026")+" "+P.pieces+" pieces \xB7 "+(P.bytes/1e6).toFixed(1)+" MB"),await new Promise(E=>setTimeout(E,700)),A=await fetch("/api/fetch/"+encodeURIComponent(P.id),{cache:"no-store"}),!A.ok)throw Error("Progress unavailable. Refresh to check the library.")}}catch(A){u(A instanceof Error?A.message:"Could not reach the viewer.",!0)}finally{p(!1)}}}l.onclick=async()=>{if(y)return;let x=await _();if(!x){n.hidden=!1;return}x.libraryId?f(x.libraryId):await b(x.id,i(x.level))},t("btnFetch").onclick=()=>{n.hidden=!1,_()},t("fetchClose").onclick=()=>{n.hidden=!0},c.onclick=()=>{y||(u(""),_())},s.onkeydown=x=>{x.key==="Enter"&&h.click()},h.onclick=()=>b(s.value.trim());let v=()=>{!y&&!document.hidden&&_()};window.addEventListener("focus",v),window.setInterval(v,6e4),_()}var ae={blue:"#2a78d6",orange:"#eb6834",aqua:"#1baf7a",ink:"#e6eaf0",ink2:"#a9b3c2",ink3:"#7b8696",grid:"#2f3948",yellow:"#ffe14d"};function Sn(i,t){let e=document.createElement("div");if(e.className="chartBox",t.legend!==!1&&t.series.length>1){let d=document.createElement("div");d.className="legendRow";for(let f of t.series){let u=document.createElement("span"),y=document.createElement("i");y.style.background=f.color,f.dashed&&(y.className="dash"),u.append(y,document.createTextNode(f.name)),d.appendChild(u)}e.appendChild(d)}let n=document.createElement("canvas");n.style.height=(t.height||120)+"px",e.appendChild(n);let s=document.createElement("div");s.className="readout",e.appendChild(s),i.appendChild(e);let r=70,a=10,o=8,l=20,c=null,h=d=>{let f=window.devicePixelRatio||1,u=n.clientWidth,y=n.clientHeight;if(!u)return;(n.width!==Math.round(u*f)||n.height!==Math.round(y*f))&&(n.width=Math.round(u*f),n.height=Math.round(y*f));let g=n.getContext("2d");g.setTransform(f,0,0,f,0,0),g.clearRect(0,0,u,y);let m=t.yMin,p=t.yMax;if(m===void 0||p===void 0){let T=1/0,L=-1/0;for(let I of t.series)for(let D of I.pts)isFinite(D[1])&&(T=Math.min(T,D[1]),L=Math.max(L,D[1]));for(let I of t.bands||[])T=Math.min(T,I.y0),L=Math.max(L,I.y1);isFinite(T)||(T=0,L=1),m===void 0&&(m=T),p===void 0&&(p=L)}p-m<1e-9&&(p=m+1);let _=(p-m)*.06,b=m-(t.yMin===void 0?_:0),v=p+(t.yMax===void 0?_:0),x=T=>r+(T-t.x0)/Math.max(1e-9,t.x1-t.x0)*(u-r-a),S=T=>o+(1-(T-b)/(v-b))*(y-o-l);c={X:x,Y:S,w:u,h:y,ix:T=>t.x0+(T-r)/(u-r-a)*(t.x1-t.x0)};for(let T of t.bands||[]){g.fillStyle=T.color;let L=S(Math.min(v,T.y1)),I=S(Math.max(b,T.y0));g.fillRect(r,L,u-r-a,I-L)}g.strokeStyle=ae.grid,g.lineWidth=1,g.fillStyle=ae.ink3,g.font="11px Segoe UI, system-ui, sans-serif";let A=t.yFmt||(T=>String(Math.round(T))),P=T=>A(Math.abs(T)<1e-9?0:T);for(let T of[b+(v-b)*.05,(b+v)/2,v-(v-b)*.05])g.beginPath(),g.moveTo(r,Math.round(S(T))+.5),g.lineTo(u-a,Math.round(S(T))+.5),g.stroke(),g.textAlign="right",g.fillText(P(T),r-5,S(T)+4);t.zeroLine&&b<0&&v>0&&(g.strokeStyle=ae.ink3,g.beginPath(),g.moveTo(r,S(0)),g.lineTo(u-a,S(0)),g.stroke());let E=t.xFmt||(T=>String(Math.round(T)));g.textAlign="left",g.fillText(E(t.x0),r,y-5),g.textAlign="right",g.fillText(E(t.x1),u-a,y-5);for(let T of t.markers||[]){let L=Math.round(x(T.x))+.5;L<r||L>u-a||(g.strokeStyle=T.color,g.setLineDash([3,3]),g.beginPath(),g.moveTo(L,o),g.lineTo(L,y-l),g.stroke(),g.setLineDash([]))}for(let T of t.series){g.strokeStyle=T.color,g.lineWidth=T.width||2,g.lineJoin="round",T.dashed&&g.setLineDash([5,4]),g.beginPath();let L=!0,I=0;for(let D of T.pts){if(!isFinite(D[1])){L=!0;continue}let V=x(D[0]),k=S(Math.max(b,Math.min(v,D[1])));L?(g.moveTo(V,k),L=!1):(T.step&&g.lineTo(V,I),g.lineTo(V,k)),I=k}g.stroke(),g.setLineDash([])}let M=d!==null?d:t.cursorX;if(M!=null&&M>=t.x0&&M<=t.x1&&(g.strokeStyle="rgba(255,255,255,.55)",g.lineWidth=1,g.beginPath(),g.moveTo(x(M)+.5,o),g.lineTo(x(M)+.5,y-l),g.stroke()),d!==null){let T=[E(d)];for(let I of t.series){let D=null;for(let V of I.pts)if(V[0]<=d)D=V;else break;D&&isFinite(D[1])&&T.push(I.name+" "+P(D[1]))}let L=(t.markers||[]).filter(I=>Math.abs(x(I.x)-x(d))<4).map(I=>I.label);s.textContent=T.concat(L).join(" \xB7 ")}else s.textContent=""};return n.addEventListener("mousemove",d=>{if(!c)return;let f=n.getBoundingClientRect(),u=c.ix(d.clientX-f.left);h(Math.max(t.x0,Math.min(t.x1,u)))}),n.addEventListener("mouseleave",()=>h(null)),t.onClick&&(n.style.cursor="pointer",n.addEventListener("click",d=>{if(!c)return;let f=n.getBoundingClientRect();t.onClick(c.ix(d.clientX-f.left))})),requestAnimationFrame(()=>h(null)),new ResizeObserver(()=>h(null)).observe(n),n}function md(i,t,e,n=ae.blue){let s=document.createElement("div");s.className="barList";for(let r of t){let a=document.createElement("div");a.className="barRow";let o=document.createElement("span");o.className="bl",o.textContent=r.label;let l=document.createElement("div");l.className="bt";let c=document.createElement("div");if(c.className="bf",c.style.width=Math.max(0,Math.min(100,r.value/e*100))+"%",c.style.background=n,l.appendChild(c),r.compare!==void 0){let d=document.createElement("div");d.className="bc",d.style.left=Math.max(0,Math.min(100,r.compare/e*100))+"%",l.appendChild(d)}let h=document.createElement("span");h.className="bv",h.textContent=r.text||String(r.value),a.append(o,l,h),s.appendChild(a)}i.appendChild(s)}var Ic=null;function qo(i=!1){return(!Ic||i)&&(Ic=fetch("/api/library").then(t=>t.ok?t.json():{matches:[]}).catch(()=>({matches:[]}))),Ic}function dr(i){let t=/^([A-Za-z]+[- ]?\d+)/.exec(i||"");return t?t[1].toUpperCase().replace(" ","-"):(i||"").toUpperCase()}function Zo(i,t){let e=[];for(let n of i.matches||[]){if(t&&!t.has(n.id))continue;let s=new Map;for(let r of n.players||[])s.set(r.slot,String(r.name||"").toLowerCase());for(let r of n.shots||[])r.range==null||r.aspect==null||r.shooterAlt==null||r.targetAlt==null||!["kill","miss","close"].includes(r.outcome)||r.reason==="target_down"||e.push({match:n.id,t:r.t,model:r.model,guidance:r.guidance,range:r.range,aspect:r.aspect,shooterAlt:r.shooterAlt,targetAlt:r.targetAlt,shooterMach:r.shooterMach??.9,targetMach:r.targetMach??.9,targetAgl:r.targetAgl??null,rangeRatio:r.rangeRatio??null,rmax:r.rmax??null,rne:r.rne??null,multipath:r.multipath||0,notch:!!r.notch,locked:!!r.locked,outcome:r.outcome,reason:r.reason||"",grade:r.grade,shooterSlot:r.shooterSlot,targetSlot:r.targetSlot,kill:r.outcome==="kill",shooterName:s.get(r.shooterSlot)||""})}return e}function Ko(i,t,e){if(i==="all")return null;let n=new Set,s=(t||"").trim().toLowerCase();if(s&&n.add(s),i==="squad")for(let r of(e||"").split(",")){let a=r.trim().toLowerCase();a&&n.add(a)}return n}function Dv(i,t){if(t===0)return[0,1];let e=1.645,n=i/t,s=1+e*e/t,r=(n+e*e/(2*t))/s,a=e*Math.sqrt(n*(1-n)/t+e*e/(4*t*t))/s;return[Math.max(0,r-a),Math.min(1,r+a)]}function fr(i,t,e,n){let s=dr(t.model),r=p=>!(e&&p.match===e.match&&Math.abs(p.t-e.t)<1);n&&(i=i.filter(p=>n.has(p.shooterName)));let a=i.filter(p=>p.model===t.model&&r(p)),o=t.model;if(a.length<25&&(a=i.filter(p=>dr(p.model)===s&&r(p)),o=s+" family"),a.length<25&&t.guidance&&(a=i.filter(p=>p.guidance===t.guidance&&r(p)),o="all "+t.guidance+" missiles"),a.length<8)return null;let l=(p,_)=>_??(p!=null&&p<60?1:0),c=l(t.targetAgl,t.multipath),h=p=>{let _=p.multipath!=null?p.multipath:l(p.targetAgl,void 0);return Math.hypot((p.range-t.range)/8e3,(p.aspect-t.aspect)/40,(p.shooterAlt-t.shooterAlt)/3e3,(p.targetAlt-t.targetAlt)/3e3,(p.targetMach-t.targetMach)/.3,(p.shooterMach-t.shooterMach)/.3)+(t.guidance!=="IR"?1.5*Math.abs(_-c):0)},d=a.map(p=>[h(p),p]).sort((p,_)=>p[0]-_[0]),f=Math.min(30,Math.max(8,Math.round(a.length/4))),u=d.slice(0,f).map(p=>p[1]),y=u.filter(p=>p.kill).length,[g,m]=Dv(y,u.length);return{pk:y/u.length,n:u.length,lo:g,hi:m,pool:o+(n?" (your shots)":""),poolSize:a.length,neighbours:u}}function J(i,t="",e=""){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}var Uv={good:"\u2713 Good",fair:"! Fair",poor:"\u2715 Poor",unknown:"? Unknown"};function gd(i){return J("span","chip g-"+(i||"unknown"),Uv[i]||i)}function En(i){return i==null?"\u2014":Math.round(i*100)+"%"}function Nv(i){return i==null?"none":i.toFixed(1)+" s"}var Fv=[["report","Report card"],["shots","My shots"],["incoming","Shots at me"],["deaths","Deaths"],["engage","Engagements"],["position","Threats & position"]],Jo=class{constructor(t,e){X(this,"host");X(this,"root");X(this,"body");X(this,"picker");X(this,"ana",null);X(this,"anaFor","");X(this,"slot",-1);X(this,"tab","report");X(this,"lib",null);this.root=t,this.host=e}async open(){let t=this.host.ses();if(t){if(this.root.hidden=!1,this.anaFor!==t.id){this.root.innerHTML="",this.root.appendChild(J("div","pageMsg","Analysing the match\u2026 (the first time takes a few seconds)"));try{let e=await fetch("/api/analysis/"+encodeURIComponent(t.id));if(!e.ok)throw new Error(await e.text());this.ana=await e.json(),this.anaFor=t.id}catch(e){this.root.innerHTML="",this.root.appendChild(J("div","pageMsg","Could not analyse this match: "+(e&&e.message||e)));return}this.slot=this.host.meSlot(),!this.ana.players.some(e=>e.slot===this.slot)&&this.ana.players.length&&(this.slot=this.ana.players[0].slot)}this.lib||qo().then(e=>{this.lib=Zo(e),!this.root.hidden&&this.tab==="shots"&&this.render()}),this.build()}}close(){this.root.hidden=!0}invalidate(){this.anaFor=""}player(){return this.ana.players.find(t=>t.slot===this.slot)}unit(t){let e=this.host.ses();return e&&t>=0&&e.units[t]||null}title(t){let e=this.unit(t);return e?this.host.unitTitle(e):"?"}clock(t){return je(t-this.ana.t0)}watchBtn(t,e,n,s=!0){let r=J("button","watch","\u25B6 "+t);return r.onclick=a=>{a.stopPropagation(),this.host.watch(e,n,s)},r}build(){let t=this.root;t.innerHTML="";let e=J("div","pageHead");e.appendChild(J("div","pageTitle","Debrief")),this.picker=document.createElement("select");let n=this.host.ses(),s=[...this.ana.players].sort((o,l)=>o.team-l.team||o.name.localeCompare(l.name));for(let o of s){let l=document.createElement("option");l.value=String(o.slot),l.textContent=o.name+" \u2014 "+(o.vehicles||[]).join(", ")+(o.slot===this.host.meSlot()?"  (me)":""),this.picker.appendChild(l)}this.picker.value=String(this.slot),this.picker.onchange=()=>{this.slot=Number(this.picker.value),this.render()},e.appendChild(this.picker);let r=J("div","pageTabs");for(let[o,l]of Fv){let c=J("button",o===this.tab?"on":"",l);c.dataset.tab=o,c.onclick=()=>{this.tab=o;for(let h of Array.from(r.children))h.classList.toggle("on",h.dataset.tab===o);this.render()},r.appendChild(c)}e.appendChild(r);let a=J("button","back","\u2190 Back to replay");a.onclick=()=>this.host.watch(-1,-1,!1),e.appendChild(a),t.appendChild(e),this.body=J("div","pageBody"),t.appendChild(this.body),this.render()}render(){let t=this.body;t.innerHTML="",t.scrollTop=0;let e=this.player();if(!e){t.appendChild(J("div","pageMsg","No data for this player."));return}for(let n of this.ana.notes||[])t.appendChild(J("div","note",n));switch(this.tab){case"report":this.report(t,e);break;case"shots":this.shots(t,e);break;case"incoming":this.incoming(t,e);break;case"deaths":this.deaths(t,e);break;case"engage":this.engagements(t,e);break;case"position":this.position(t,e);break}}report(t,e){let n=e.summary,s=this.host.settings.units,r=J("div","tiles"),a=(l,c,h="")=>{let d=J("div","tile");d.append(J("span","",l),J("b","",c)),h&&d.appendChild(J("small","",h)),r.appendChild(d)};a("Kills / deaths",(n.kills||0)+" / "+(n.deaths||0),n.teamKills?n.teamKills+" team kill"+(n.teamKills>1?"s":""):""),a("Missiles fired",String(n.shots||0),(n.missileKills||0)+" killed"),a("Shot quality",(n.shotsGood||0)+" \u2713  "+(n.shotsFair||0)+" !  "+(n.shotsPoor||0)+" \u2715","good \xB7 fair \xB7 poor"),a("Missiles at you",String(n.missilesAtMe||0),n.missilesAtMe?En(n.missilesSurvivedShare)+" survived":""),a("Reaction to launches",n.avgReactionS!=null?n.avgReactionS.toFixed(1)+" s":"\u2014","median"+(n.noReaction?" \xB7 "+n.noReaction+" with no reaction":"")),a("Notch held",En(n.avgNotchShare),"of the critical time, radar missiles"),a("Engagements",String(n.engagements||0),(n.engagementsWon||0)+" won \xB7 "+(n.engagementsLost||0)+" lost \xB7 first shot "+En(n.firstShotShare)),a("Average altitude",n.meanAltM!=null?he(n.meanAltM,s):"\u2014"),a("Flying alone",En(n.aloneShare),"no teammate within 20 km"),n.shots&&a("Average direct range",n.avgShotRangeM!=null?fe(n.avgShotRangeM,s):"\u2014",n.shotsWithRange+" of "+n.shots+" launches with range"+(n.avgRangeRatio!=null?" \xB7 "+Math.round(n.avgRangeRatio*100)+"% of horizontal max":"")),t.appendChild(r),t.appendChild(J("h3","","Biggest mistakes"));let o=e.mistakes||[];o.length||t.appendChild(J("div","muted","Nothing flagged in this match."));for(let l of o.slice(0,3))t.appendChild(this.mistakeCard(l,!0));if(o.length>3){t.appendChild(J("h3","","Everything else flagged"));for(let l of o.slice(3))t.appendChild(this.mistakeCard(l,!1))}t.appendChild(J("p","fine","Shot grades use an estimated launch envelope from the game's missile data and the multipath and notch rules from the game files. Miss reasons and reactions are worked out from the recording, not recorded by the game."))}mistakeCard(t,e){let n=J("div","mistake"+(e?" big":"")+" sev"+t.severity);return n.appendChild(J("div","mt",this.clock(t.t))),n.appendChild(J("div","mx",t.text)),t.select>=0&&n.appendChild(this.watchBtn("Watch",t.t-5e3,t.select)),n}shots(t,e){let n=(e.shots||[]).map(o=>this.ana.shots[o]);if(!n.length){t.appendChild(J("div","muted",this.ana.hasShots?"No missiles fired.":"No shot records in this file."));return}t.appendChild(J("p","fine","The bar shows horizontal range. Green is inside the estimated no-escape range, amber means the target can still outrun it, and red is beyond maximum range. Hover for direct range. Historical Pk is the share of similar shots that killed."));let s=J("div","tbl shots"),r=J("div","tr th");for(let o of["Time","Missile","Target","Range vs envelope","Aspect","Alt you / target","Target above ground","Pk (history)","Grade","Result"])r.appendChild(J("div","",o));s.appendChild(r);let a=this.host.settings.units;for(let o of n){let l=J("div","tr click");l.appendChild(J("div","num",this.clock(o.t))),l.appendChild(J("div","",o.model)),l.appendChild(J("div","",o.target>=0?this.title(o.target):"not identified")),l.appendChild(this.rangeBar(o)),l.appendChild(J("div","num",o.aspectDeg!=null?o.aspectDeg+"\xB0 "+(o.aspectDeg<60?"hot":o.aspectDeg>120?"cold":"beam"):"\u2014")),l.appendChild(J("div","num",o.shooterAltM!=null?he(o.shooterAltM,a)+" / "+he(o.targetAltM,a):"\u2014"));let c=J("div","num",o.targetAglM!=null?he(Math.max(0,o.targetAglM),a):"\u2014");o.multipathLaunch>0&&c.appendChild(J("span","tag warn","multipath")),l.appendChild(c),l.appendChild(this.pkCell(o));let h=J("div","");h.appendChild(gd(o.grade)),l.appendChild(h),l.appendChild(J("div","res "+(o.outcome==="kill"?"kill":""),this.outcome(o)));let d=J("div","detail");d.hidden=!0,l.onclick=()=>{d.hidden=!d.hidden,!d.hidden&&!d.childElementCount&&this.shotDetail(d,o)},s.append(l,d)}t.appendChild(s)}outcome(t){if(t.outcome==="kill")return"Kill";let e={target_down:"target already down",decoyed:"decoyed",out_of_energy:"out of energy",no_lock:"never locked",lost_lock:"lost the target"};return t.outcome==="close"?"Close pass, no kill":t.outcome==="miss"?"Miss"+(e[t.reason]?" \u2014 "+e[t.reason]:""):"Unknown"}rangeBar(t){let e=J("div","rb");if(t.rangeM==null)return e.textContent="\u2014",e;let n=this.host.settings.units;if(!t.rmaxM)return e.textContent=fe(t.rangeM,n)+" (no envelope)",e;let s=Math.max(t.horizontalRangeM,t.rmaxM)*1.1,r=J("div","rbar"),a=(l,c,h)=>{let d=J("div","rs "+h);d.style.left=l/s*100+"%",d.style.width=Math.max(0,c-l)/s*100+"%",r.appendChild(d)};a(0,t.rneM||0,"ok"),a(t.rneM||0,t.rmaxM,"mid"),a(t.rmaxM,s,"bad");let o=J("div","rdot");return o.style.left=t.horizontalRangeM/s*100+"%",r.appendChild(o),e.append(r,J("span","rtxt",fe(t.horizontalRangeM,n)+" \xB7 max "+fe(t.rmaxM,n)+" \xB7 NEZ "+fe(t.rneM||0,n))),e.title="Direct range "+fe(t.rangeM,n),e}pkFor(t,e="all"){if(!this.lib||t.rangeM==null||t.aspectDeg==null||t.shooterAltM==null||t.targetAltM==null)return null;let n=this.host.settings;return fr(this.lib,{model:t.model,guidance:t.guidance,range:t.rangeM,aspect:t.aspectDeg,shooterAlt:t.shooterAltM,targetAlt:t.targetAltM,shooterMach:t.shooterMach??.9,targetMach:t.targetMach??.9,targetAgl:t.targetAglM,multipath:t.multipathLaunch??void 0},{match:this.ana.session,t:t.t},Ko(e,n.me,n.wingmen))}pkCell(t){let e=J("div","num");if(!this.lib)return e.textContent="\u2026",e;let n=this.pkFor(t);return n?(e.textContent=Math.round(n.pk*100)+"%",e.title="Based on "+n.n+" similar shots ("+n.pool+"); 90% range "+Math.round(n.lo*100)+"\u2013"+Math.round(n.hi*100)+"%",n.pk<.15&&e.classList.add("bad"),e):(e.textContent="too few shots",e.className="muted",e)}factors(t,e){let n=J("ul","factors");for(let s of e||[]){let r=J("li","g-"+s.grade);r.append(J("span","fi",s.grade==="good"?"\u2713":s.grade==="fair"?"!":"\u2715"),document.createTextNode(" "+s.text)),n.appendChild(r)}t.appendChild(n)}shotDetail(t,e){let n=this.host.settings.units,s=J("div","cols"),r=J("div");r.appendChild(J("h4","","Why this grade")),this.factors(r,e.factors),e.targetGuessed&&r.appendChild(J("div","fine","The replay does not say what this missile was fired at; the target shown is a guess from its flight path (right about 9 times in 10).")),e.multipathTerminal>0&&e.targetAglMinM!=null&&r.appendChild(J("div","fine","Target's lowest height during the last 10 s of the flight: "+he(Math.max(0,e.targetAglMinM),n)));let a=this.pkFor(e);a&&r.appendChild(J("div","fine","Pk from history: "+Math.round(a.pk*100)+"% ("+a.n+" similar shots from "+a.pool+", 90% range "+Math.round(a.lo*100)+"\u2013"+Math.round(a.hi*100)+"%)"));for(let[d,f]of[["self","your own shots"],["squad","your and your wingman's shots"]]){if(d==="squad"&&!(this.host.settings.wingmen||"").trim())continue;let u=this.pkFor(e,d);u&&r.appendChild(J("div","fine","Pk from "+f+": "+Math.round(u.pk*100)+"% ("+u.n+" similar shots"+(a?"; everyone: "+Math.round(a.pk*100)+"%":"")+")"))}let o=J("div");o.appendChild(J("h4","","After the launch"));let l=J("div","kv2"),c=(d,f)=>{l.append(J("span","",d),J("b","",f))};c("Lock held (until the missile went active)",En(e.supportShare)),c("Most you turned away from the target (crank)",e.maxOffAngleDeg!=null?e.maxOffAngleDeg+"\xB0":"\u2014"),c("Your distance to the target when the missile went active",e.distAtActiveM!=null?fe(e.distAtActiveM,n):"\u2014"),c("Your distance to the target when the missile arrived",e.distAtEndM!=null?fe(e.distAtEndM,n):"\u2014"),c("You turned away (cold)",e.shooterTurnedColdT!=null?"+"+((e.shooterTurnedColdT-e.t)/1e3).toFixed(0)+" s after launch":"no"),c("Missile speed at the end",e.endSpeedMs!=null?Ue(e.endSpeedMs,n):"\u2014"),c("Closest pass",e.missDistanceM!=null?Math.round(e.missDistanceM)+" m":"\u2014"),o.appendChild(l),s.append(r,o),t.appendChild(s),t.appendChild(J("h4","","Missile energy")),this.energyChart(t,e);let h=J("div","btnRow");h.append(this.watchBtn("Watch the launch",e.t-3e3,e.missile),this.watchBtn("Watch the end",(e.tClosest||this.unit(e.missile)?.tEnd||e.t)-6e3,e.missile)),t.appendChild(h)}energyChart(t,e){if(!this.host.ses())return;let n=this.unit(e.missile),s=e.target>=0?this.unit(e.target):null;if(!n||n.n<3){t.appendChild(J("div","muted","No track for this missile."));return}let r=this.host.settings.units,a=y=>r==="aviation"?y*1.94384:y*3.6,o=[],l=[],c=[],h=NaN,d=Math.max(1,Math.floor(n.n/200)),f=(y,g)=>{let m=Fe(y,g);return[y.x[m],y.y[m],y.z[m]]};for(let y=0;y<n.n;y+=d){let g=n.t[y],m=(g-n.tStart)/1e3,p=Math.max(0,y-3),_=Math.min(n.n-1,y+3),b=(n.t[_]-n.t[p])/1e3,v=n.speed?n.speed[y]:b>0?Math.hypot(n.x[_]-n.x[p],n.y[_]-n.y[p],n.z[_]-n.z[p])/b:NaN;if(o.push([m,a(v)]),s&&g>=s.tStart&&g<=s.tEnd&&b>0){let x=Fe(s,g);l.push([m,a(s.speed?s.speed[x]:NaN)]);let S=f(s,n.t[p]),A=f(s,n.t[_]),P=Math.hypot(S[0]-n.x[p],S[1]-n.y[p],S[2]-n.z[p]),E=Math.hypot(A[0]-n.x[_],A[1]-n.y[_],A[2]-n.z[_]),M=(P-E)/b;c.push([m,a(M)]),M<0&&isNaN(h)&&m>3&&(h=m)}}let u=[];e.activeT!=null&&u.push({x:(e.activeT-n.tStart)/1e3,label:"seeker active",color:ae.ink2}),isNaN(h)||u.push({x:h,label:"stopped closing",color:ae.orange}),Sn(t,{x0:0,x1:(n.tEnd-n.tStart)/1e3,height:140,zeroLine:!0,markers:u,series:[{name:"Missile speed",color:ae.blue,pts:o},{name:"Target speed",color:ae.ink3,pts:l,dashed:!0},{name:"Closing speed",color:ae.aqua,pts:c}],xFmt:y=>y.toFixed(0)+" s",yFmt:y=>Math.round(y)+(r==="aviation"?" kt":" km/h")})}incoming(t,e){let n=e.incoming||[];if(!n.length){t.appendChild(J("div","muted","No missiles were identified as fired at this player."));return}t.appendChild(J("p","fine","Reaction = first turn of more than 30\xB0, dive of more than 600 m or countermeasure after the launch. Notch = your speed toward or away from the radar inside \xB120 m/s (game radars filter a 40 m/s band of ground-clutter speeds) while the radar looks down at you."));let s=J("div","tbl inc"),r=J("div","tr th");for(let o of["Time","Missile","From","Range / aspect","Reaction","Notch held","Chaff / flares","Grade","Result"])r.appendChild(J("div","",o));s.appendChild(r);let a=this.host.settings.units;for(let o of n){let l=J("div","tr click");l.appendChild(J("div","num",this.clock(o.t))),l.appendChild(J("div","",o.model+(o.guidance?" ("+o.guidance+")":""))),l.appendChild(J("div","",o.shooter>=0?this.title(o.shooter):"?")),l.appendChild(J("div","num",(o.rangeM!=null?fe(o.rangeM,a):"\u2014")+(o.aspectDeg!=null?" \xB7 "+o.aspectDeg+"\xB0":""))),l.appendChild(J("div","num",o.reactionS!=null?o.reactionS.toFixed(1)+" s ("+o.reactionKind+")":"none")),l.appendChild(J("div","num",o.notchApplies?En(o.notchShare):"n/a (IR)"));let c=(o.cms||[]).filter(u=>u.type==="chaff").length,h=(o.cms||[]).length-c;l.appendChild(J("div","num",c+" / "+h+(o.chaffInNotch?" \xB7 "+o.chaffInNotch+" chaff in notch":"")));let d=J("div","");d.appendChild(gd(o.grade)),l.appendChild(d),l.appendChild(J("div","res "+(o.killedMe?"dead":""),o.killedMe?"Killed you":this.outcome(o)));let f=J("div","detail");f.hidden=!0,l.onclick=()=>{f.hidden=!f.hidden,!f.hidden&&!f.childElementCount&&this.incomingDetail(f,o)},s.append(l,f)}t.appendChild(s)}incomingDetail(t,e){let n=J("div","cols"),s=J("div");s.appendChild(J("h4","","Your defence")),this.factors(s,e.factors),e.shooterLOS===!1&&s.appendChild(J("div","fine","Terrain was between you and the shooter at launch."));let r=J("div");r.appendChild(J("h4","","Timeline"));let a=J("div","kv2"),o=(c,h)=>{a.append(J("span","",c),J("b","",h))};if(o("Seeker went active",e.activeT!=null?"+"+((e.activeT-e.t)/1e3).toFixed(1)+" s":"\u2014"),o("Seeker lost you",e.lostT!=null?"+"+((e.lostT-e.t)/1e3).toFixed(1)+" s":"no"),o("Missile ended","+"+((e.tEnd-e.t)/1e3).toFixed(1)+" s"),o("Countermeasures",(e.cms||[]).map(c=>c.type+" +"+((c.t-e.t)/1e3).toFixed(1)).join(", ")||"none"),r.appendChild(a),n.append(s,r),t.appendChild(n),e.notchApplies&&e.notchSeries&&e.notchSeries.length){t.appendChild(J("h4","","Notch meter \u2014 your speed toward (\u2212) or away from (+) the radar"));let c=[],h=[];for(let u of e.notchSeries){let y=(u[0]-e.t)/1e3;c.push([y,u[2]?u[1]:NaN]),h.push([y,u[2]?NaN:u[1]])}let d=[];for(let u of e.cms||[])d.push({x:(u.t-e.t)/1e3,label:u.type,color:u.type==="chaff"?ae.aqua:ae.yellow});e.activeT!=null&&d.push({x:(e.activeT-e.t)/1e3,label:"seeker active",color:ae.ink}),e.lostT!=null&&d.push({x:(e.lostT-e.t)/1e3,label:"seeker lost you",color:ae.aqua});let f=Math.max(80,...e.notchSeries.map(u=>Math.min(400,Math.abs(u[1]))));Sn(t,{x0:0,x1:(e.notchSeries[e.notchSeries.length-1][0]-e.t)/1e3,height:170,yMin:-f,yMax:f,zeroLine:!0,markers:d,bands:[{y0:-40,y1:40,color:"rgba(27,175,122,.10)"},{y0:-20,y1:20,color:"rgba(27,175,122,.22)"}],series:[{name:"Radar looking down at you (notch possible)",color:ae.blue,pts:c},{name:"Radar looking up at you (no notch)",color:ae.ink3,pts:h,dashed:!0}],xFmt:u=>"+"+u.toFixed(0)+" s",yFmt:u=>Math.round(u)+" m/s",onClick:u=>this.host.seek(e.t+u*1e3)}),t.appendChild(J("div","fine","Dark green band: inside the notch (\xB120 m/s). Light band: \xB140 m/s. Click the chart to jump there in the replay."))}let l=J("div","btnRow");l.append(this.watchBtn("Watch from the launch",e.t-3e3,e.missile),this.watchBtn("Watch the end",e.tEnd-8e3,e.missile)),t.appendChild(l)}deaths(t,e){let n=e.deaths||[];if(!n.length){t.appendChild(J("div","muted","No deaths in this match."));return}let s=this.host.settings.units;for(let r of n){let a=J("div","card"),o=J("div","cardHead");o.append(J("span","mt",this.clock(r.t)),J("b","",r.crash?"Crashed / no recorded killer":"Killed by "+(r.killerName||"?")+(r.weapon?" \u2014 "+r.weapon:""))),o.appendChild(this.watchBtn("Watch the last 30 s",r.t-3e4,r.unit)),r.missile>=0&&o.appendChild(this.watchBtn("Follow the missile",r.t-15e3,r.missile)),a.appendChild(o);let l=J("div","tags");for(let d of r.tags||[])l.appendChild(J("span","tag",d));a.appendChild(l);let c=J("div","kv2 four"),h=(d,f)=>{c.append(J("span","",d),J("b","",f))};if(h("Altitude",r.altM!=null?he(r.altM,s)+(r.aglM!=null?" ("+he(Math.max(0,r.aglM),s)+" above ground)":""):"\u2014"),h("Speed",r.speedMs!=null?Ue(r.speedMs,s)+" \xB7 Mach "+(r.mach??0).toFixed(2):"\u2014"),h("In the last 30 s",(r.altLost30M!=null?(r.altLost30M>=0?"lost ":"gained ")+he(Math.abs(r.altLost30M),s):"")+(r.speedLost30Ms!=null?", "+(r.speedLost30Ms>=0?"lost ":"gained ")+Ue(Math.abs(r.speedLost30Ms),s):"")),h("Radar locks on you (last 30 s)",(r.lockedBy||[]).join(", ")||"none"),h("Missiles at you (last minute)",String(r.missilesAt60||0)),h("Reaction to the killing missile",r.missile>=0?Nv(r.reactionS):"\u2014"),h("Notch held",r.missile>=0?En(r.notchShare):"\u2014"),h("Nearest teammate",r.nearestTeammateKm!=null&&r.nearestTeammateKm>=0?fe(r.nearestTeammateKm*1e3,s):"none alive"),h("Enemies within 20 km",String(r.enemiesWithin20)),a.appendChild(c),r.series&&r.series.length>2){let d=J("div","cols"),f=J("div"),u=J("div");f.appendChild(J("div","cap","Altitude, last 30 s")),u.appendChild(J("div","cap","Speed, last 30 s"));let y=(r.series[0][0]-r.t)/1e3;Sn(f,{x0:y,x1:0,height:90,legend:!1,series:[{name:"Altitude",color:ae.blue,pts:r.series.map(g=>[(g[0]-r.t)/1e3,g[1]])}],xFmt:g=>g.toFixed(0)+" s",yFmt:g=>he(g,s)}),Sn(u,{x0:y,x1:0,height:90,legend:!1,series:[{name:"Speed",color:ae.blue,pts:r.series.map(g=>[(g[0]-r.t)/1e3,g[2]])}],xFmt:g=>g.toFixed(0)+" s",yFmt:g=>Ue(g,s)}),d.append(f,u),a.appendChild(d)}t.appendChild(a)}}engagements(t,e){let n=e.engagements||[];if(!n.length){t.appendChild(J("div","muted","No engagements (no shots, kills or deaths against an enemy)."));return}t.appendChild(J("p","fine","One row per enemy you exchanged shots with. Energy = altitude plus the height your speed is worth (h + v\xB2/2g): more energy means more missile range and more room to defend."));let s=this.host.settings.units,r=J("div","tbl eng"),a=J("div","tr th");for(let o of["Start","Enemy","First shot","Energy at first shot","Shots you / they","Result",""])a.appendChild(J("div","",o));r.appendChild(a);for(let o of n){let l=J("div","tr");l.appendChild(J("div","num",this.clock(o.start))),l.appendChild(J("div","",(o.opponentNames||[]).join(", "))),l.appendChild(J("div","",o.firstShotT!=null?(o.firstShotByMe?"You":"They")+" at "+(o.firstShotRangeM!=null?fe(o.firstShotRangeM,s):"?"):"\u2014"));let c="\u2014";if(o.myEnergyM!=null&&o.theirEnergyM!=null){let u=o.myEnergyM-o.theirEnergyM;c=(u>=0?"+":"\u2212")+he(Math.abs(u),s)+" "+(u>=0?"more":"less")+" than them",o.altDiffM!=null&&(c+=" (alt "+(o.altDiffM>=0?"+":"\u2212")+he(Math.abs(o.altDiffM),s)+", speed "+(o.speedDiffMs>=0?"+":"\u2212")+Ue(Math.abs(o.speedDiffMs),s)+")")}l.appendChild(J("div","num",c)),l.appendChild(J("div","num",(o.myShots||[]).length+" / "+(o.theirShots||[]).length)),l.appendChild(J("div","res "+(o.result==="won"?"kill":o.result==="lost"?"dead":""),o.result));let h=this.host.ses()?.playerBySlot.get(this.slot),d=-1;if(h)for(let u of h.units){let y=this.unit(u);y&&o.start>=y.tStart-1e3&&o.start<=y.tEnd&&(d=u)}let f=J("div","");f.appendChild(this.watchBtn("Watch",(o.firstShotT??o.start)-8e3,d)),l.appendChild(f),r.appendChild(l)}t.appendChild(r)}position(t,e){let n=e.threat,s=this.host.settings.units;if(!n||!n.t||!n.t.length){t.appendChild(J("div","muted","No flight data."));return}let r=this.ana.t0,a=v=>(v-r)/6e4,o=[];for(let v of e.kills||[])v.teamKill||o.push({x:a(v.t),label:"kill: "+v.victimName,color:ae.aqua});for(let v of e.deaths||[])o.push({x:a(v.t),label:"death",color:ae.orange});let l=a(n.t[0]),c=a(n.t[n.t.length-1]),h=v=>n.t.map((x,S)=>[a(x),v[S]]),d=v=>{let x=Math.max(0,v*60);return Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0")};t.appendChild(J("h3","","Threat picture")),t.appendChild(J("p","fine","Enemies within 40 km, enemy radars locked on you, and missiles in the air at you. Click to jump there.")),Sn(t,{x0:l,x1:c,height:170,markers:o,series:[{name:"Enemies within 40 km",color:ae.blue,pts:h(n.enemiesNear),step:!0},{name:"Radars locked on you",color:ae.orange,pts:h(n.radarsOnMe),step:!0},{name:"Missiles at you",color:ae.aqua,pts:h(n.missilesAtMe),step:!0}],xFmt:d,yFmt:v=>String(Math.round(v)),yMin:0,onClick:v=>this.host.seek(r+v*6e4)}),this.ana.terrain&&(t.appendChild(J("h3","","Terrain masking")),t.appendChild(J("p","fine","Enemies within 60 km that could see you over the terrain, against all enemies within 40 km."+(e.maskedShare!=null?" Hidden from every nearby enemy "+En(e.maskedShare)+" of the time they were near.":""))),Sn(t,{x0:l,x1:c,height:120,markers:o,series:[{name:"Enemies within 40 km",color:ae.blue,pts:h(n.enemiesNear),step:!0},{name:"Enemies with line of sight (60 km)",color:ae.orange,pts:h(n.enemiesLOS),step:!0}],xFmt:d,yMin:0,onClick:v=>this.host.seek(r+v*6e4)})),t.appendChild(J("h3","","Altitude and energy"));let f=[0,0,0,0,0],u=0;for(let v of this.ana.players)for(let x=0;x<5;x++)f[x]+=v.bands.timeS[x],u+=v.bands.timeS[x];let y=e.bands.timeS,g=y.reduce((v,x)=>v+x,0)||1,m=e.bands.edgesM,p=m.map((v,x)=>x<4?he(v,s)+"\u2013"+he(m[x+1],s):"above "+he(v,s)),_=[];for(let v=4;v>=0;v--){let x=y[v]/g,S=u?f[v]/u:0;_.push({label:p[v],value:x,compare:S,text:En(x)+" (lobby "+En(S)+") \xB7 "+e.bands.shots[v]+" shots \xB7 "+e.bands.kills[v]+" kills \xB7 "+e.bands.deaths[v]+" deaths"})}md(t,_,1),t.appendChild(J("div","fine","Bar: your share of flight time at that altitude. Tick: the whole lobby's share.")),Sn(t,{x0:l,x1:c,height:120,markers:o,legend:!1,series:[{name:"Altitude",color:ae.blue,pts:h(n.altM)}],xFmt:d,yFmt:v=>he(v,s),yMin:0,onClick:v=>this.host.seek(r+v*6e4)}),t.appendChild(J("h3","","Teammates")),t.appendChild(J("p","fine","Distance to the nearest teammate and the nearest enemy. Flying alone (no teammate within 20 km): "+En(e.aloneShare)+" of the time."+((e.kills||[]).length?" At your kills the nearest teammate was "+e.kills.filter(v=>!v.teamKill).map(v=>v.nearestTeammateKm!=null&&v.nearestTeammateKm>=0?v.nearestTeammateKm.toFixed(1)+" km":"none").join(", ")+" away.":"")+((e.deaths||[]).length?" At your deaths: "+e.deaths.map(v=>v.nearestTeammateKm!=null&&v.nearestTeammateKm>=0?v.nearestTeammateKm.toFixed(1)+" km":"none").join(", ")+".":"")));let b=v=>v.map(x=>x<0?NaN:x);Sn(t,{x0:l,x1:c,height:130,markers:o,bands:[{y0:0,y1:20,color:"rgba(42,120,214,.08)"}],series:[{name:"Nearest teammate (km)",color:ae.blue,pts:h(b(n.nearestTeammateKm))},{name:"Nearest enemy (km)",color:ae.orange,pts:h(b(n.nearestEnemyKm))}],xFmt:d,yFmt:v=>v.toFixed(0)+" km",yMin:0,onClick:v=>this.host.seek(r+v*6e4)})}};function xt(i,t="",e=""){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}var cn=i=>i==null||!isFinite(i)?"\u2014":Math.round(i*100)+"%",Ln=i=>{let t=i.filter(e=>e!=null&&isFinite(e));return t.length?t.reduce((e,n)=>e+n,0)/t.length:NaN},Lc=i=>(i||"").replace(/^(air|avg)_/,"").replace(/_/g," ").replace(/\b\w/g,t=>t.toUpperCase()),kv=[["overview","Overview & trends"],["pk","Pk calculator"],["heat","Heatmaps"],["compare","Compare with the best"]],$o=class{constructor(t,e){X(this,"root");X(this,"host");X(this,"lib",null);X(this,"rows",[]);X(this,"selected",new Set);X(this,"tab","overview");X(this,"body");X(this,"list");X(this,"fMap","");X(this,"fAc","");X(this,"pkState",null);X(this,"heatState",{level:"",layer:"fly"});X(this,"terrains",new Map);this.root=t,this.host=e}async open(t=!1){if(this.root.hidden=!1,(!this.lib||t)&&(this.root.innerHTML="",this.root.appendChild(xt("div","pageMsg","Reading the library\u2026 (new matches are analysed the first time, a few seconds each)")),this.lib=await qo(t),await Xo(),this.index(),!this.selected.size))for(let e of this.rows)this.selected.add(e.m.id);this.build()}close(){this.root.hidden=!0}reset(){this.lib=null,this.selected.clear(),this.pkState=null}meName(){return(this.host.settings.me||"").trim().toLowerCase()}index(){let t=this.meName();this.rows=(this.lib.matches||[]).map(e=>({m:e,me:t&&(e.players||[]).find(n=>n.name.toLowerCase()===t)||null,date:new Date(e.startUTC||0)})),this.rows.sort((e,n)=>e.date.getTime()-n.date.getTime())}sel(){return this.rows.filter(t=>this.selected.has(t.m.id))}build(){let t=this.root;t.innerHTML="";let e=xt("div","pageHead");e.appendChild(xt("div","pageTitle","Library")),e.appendChild(xt("div","muted",this.rows.length+" matches \xB7 me = "+(this.host.settings.me||"(set your name in the top bar)")));let n=xt("div","pageTabs");for(let[m,p]of kv){let _=xt("button",m===this.tab?"on":"",p);_.dataset.tab=m,_.onclick=()=>{this.tab=m;for(let b of Array.from(n.children))b.classList.toggle("on",b.dataset.tab===m);this.render()},n.appendChild(_)}e.appendChild(n);let s=xt("button","","Refresh");s.onclick=()=>this.open(!0);let r=xt("button","back","\u2190 Back to replay");r.onclick=()=>this.host.close(),e.append(s,r),t.appendChild(e);let a=xt("div","libSplit"),o=xt("div","libSide"),l=[...new Set(this.rows.map(m=>m.m.level))].sort(),c=[...new Set(this.rows.flatMap(m=>m.me?m.me.vehicles||[]:[]))].sort(),h=document.createElement("select");h.appendChild(new Option("All maps",""));for(let m of l)h.appendChild(new Option(Lc(m),m));h.value=this.fMap;let d=document.createElement("select");d.appendChild(new Option("All my aircraft",""));for(let m of c)d.appendChild(new Option(m,m));d.value=this.fAc;let f=()=>{this.fMap=h.value,this.fAc=d.value,this.selected.clear();for(let m of this.rows)(!this.fMap||m.m.level===this.fMap)&&(!this.fAc||m.me&&(m.me.vehicles||[]).includes(this.fAc))&&this.selected.add(m.m.id);this.renderList(),this.render()};h.onchange=f,d.onchange=f;let u=xt("div","filters");u.append(h,d);let y=xt("button","","All");y.onclick=()=>{for(let m of this.rows)this.selected.add(m.m.id);this.renderList(),this.render()};let g=xt("button","","None");g.onclick=()=>{this.selected.clear(),this.renderList(),this.render()},u.append(y,g),o.appendChild(u),this.list=xt("div","matchList"),o.appendChild(this.list),this.body=xt("div","pageBody"),a.append(o,this.body),t.appendChild(a),this.renderList(),this.render()}renderList(){let t=this.list;t.innerHTML="";for(let e of[...this.rows].reverse()){let n=xt("label","mrow"),s=document.createElement("input");s.type="checkbox",s.checked=this.selected.has(e.m.id),s.onchange=()=>{s.checked?this.selected.add(e.m.id):this.selected.delete(e.m.id),this.render()};let r=xt("div","");r.appendChild(xt("div","",Lc(e.m.level)+" \xB7 "+e.date.toLocaleDateString([],{month:"short",day:"numeric"})+" "+e.date.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}))),r.appendChild(xt("div","muted",e.me?(e.me.vehicles||[]).join(", ")+" \xB7 "+(e.me.summary.kills||0)+" / "+(e.me.summary.deaths||0):"you are not in this match"));let a=xt("button","mini","Open");a.onclick=o=>{o.preventDefault(),this.host.openMatch(e.m.id)},n.append(s,r,a),t.appendChild(n)}}render(){let t=this.body;if(t.innerHTML="",!this.rows.length){t.appendChild(xt("div","pageMsg","No converted matches yet."));return}if(!this.sel().length){t.appendChild(xt("div","pageMsg","Tick at least one match on the left."));return}switch(this.tab){case"overview":this.overview(t);break;case"pk":this.pk(t);break;case"heat":this.heat(t);break;case"compare":this.compare(t);break}}metrics(t){let e=t.summary||{};return{kills:e.kills||0,deaths:e.deaths||0,shots:e.shots||0,killRate:e.shots?(e.missileKills||0)/e.shots:NaN,poorShare:e.shots?(e.shotsPoor||0)/e.shots:NaN,shotRangeKm:e.avgShotRangeM!=null?e.avgShotRangeM/1e3:NaN,shotsWithRange:e.shotsWithRange||0,totalShotRangeM:e.totalShotRangeM||0,rangeRatio:e.avgRangeRatio??NaN,reaction:e.avgReactionS??NaN,notch:e.avgNotchShare??NaN,survived:e.missilesSurvivedShare??NaN,alone:e.aloneShare??NaN,alt:e.meanAltM??NaN,firstShot:e.engagements?e.firstShotShare:NaN}}overview(t){let e=this.sel().filter(m=>m.me);if(!e.length){t.appendChild(xt("div","pageMsg",'You are not in the selected matches. Check your name in the top bar ("Me").'));return}let n=this.host.settings.units,s=e.map(m=>this.metrics(m.me)),r=m=>s.reduce((p,_)=>p+(_[m]||0),0),a=e.reduce((m,p)=>m+(p.me.summary.teamKills||0),0),o=e.reduce((m,p)=>m+(p.me.summary.missileKills||0),0),l=e.reduce((m,p)=>m+(p.me.summary.shotsPoor||0),0),c=xt("div","tiles"),h=(m,p,_="")=>{let b=xt("div","tile");b.append(xt("span","",m),xt("b","",p)),_&&b.appendChild(xt("small","",_)),c.appendChild(b)};h("Matches",String(e.length)),h("Kills / deaths",r("kills")+" / "+r("deaths"),"K/D "+(r("deaths")?(r("kills")/r("deaths")).toFixed(2):"\u221E")+(a?" \xB7 "+a+" team kills":"")),h("Missiles fired",String(r("shots")),(r("shots")?Math.round(o/r("shots")*100):0)+"% killed"),h("Poor shots",cn(r("shots")?l/r("shots"):NaN),"graded poor at launch");let d=r("shotsWithRange");h("Average direct range",d?fe(r("totalShotRangeM")/d,n):"\u2014",d+" of "+r("shots")+" launches with range \xB7 "+cn(Ln(s.map(m=>m.rangeRatio)))+" of horizontal max"),h("Reaction to launches",isFinite(Ln(s.map(m=>m.reaction)))?Ln(s.map(m=>m.reaction)).toFixed(1)+" s":"\u2014"),h("Notch held",cn(Ln(s.map(m=>m.notch)))),h("Missiles survived",cn(Ln(s.map(m=>m.survived)))),h("Flying alone",cn(Ln(s.map(m=>m.alone)))),h("Average altitude",isFinite(Ln(s.map(m=>m.alt)))?he(Ln(s.map(m=>m.alt)),n):"\u2014"),t.appendChild(c),t.appendChild(xt("h3","","Trends, match by match")),t.appendChild(xt("p","fine","Solid: you. Dashed: the average of everyone in that match. Click a point to open the match."));let f=m=>{let p=e[Math.max(0,Math.min(e.length-1,Math.round(m)))];return p?p.date.toLocaleDateString([],{month:"short",day:"numeric"}):""},u=(m,p)=>Ln((m.m.players||[]).map(_=>this.metrics(_)[p])),y=xt("div","grid2"),g=(m,p,_,b=!0)=>{let v=xt("div","gbox");v.appendChild(xt("div","cap",m));let x=[{name:"You",color:ae.blue,pts:e.map((S,A)=>[A,s[A][p]])}];b&&x.push({name:"Lobby average",color:ae.ink3,pts:e.map((S,A)=>[A,u(S,p)]),dashed:!0}),Sn(v,{x0:0,x1:Math.max(1,e.length-1),height:110,series:x,xFmt:f,yFmt:_,onClick:S=>this.host.openMatch(e[Math.max(0,Math.min(e.length-1,Math.round(S)))].m.id)}),y.appendChild(v)};g("Kills per match","kills",m=>m.toFixed(1)),g("Deaths per match","deaths",m=>m.toFixed(1)),g("Share of missiles that killed","killRate",m=>Math.round(m*100)+"%"),g("Share of poor shots","poorShare",m=>Math.round(m*100)+"%"),g("Reaction time to launches","reaction",m=>m.toFixed(1)+" s"),g("Notch held","notch",m=>Math.round(m*100)+"%"),g("Flying alone","alone",m=>Math.round(m*100)+"%"),g("Average altitude","alt",m=>he(m,n)),t.appendChild(y),e.length<5&&t.appendChild(xt("p","fine","Trends become meaningful after 10 or more matches."))}pk(t){let e=new Set(this.sel().map(M=>M.m.id)),n=Zo(this.lib,e);if(n.length<10){t.appendChild(xt("div","pageMsg","Not enough recorded shots in the selected matches."));return}let s=this.host.settings.units,r=new Map;for(let M of n)r.set(M.model,(r.get(M.model)||0)+1);let a=[...r.entries()].sort((M,T)=>T[1]-M[1]),o=this.meName(),l=new Map;for(let M of this.sel())M.me&&l.set(M.m.id,M.me.slot);let c=M=>l.get(M.match)===M.shooterSlot;if(!this.pkState||!r.has(this.pkState.model)){let T=(a.find(([L])=>n.some(I=>I.model===L&&c(I)))||a[0])[0];this.pkState=this.defaultsFor(T,n.filter(L=>L.model===T))}let h=this.pkState;t.appendChild(xt("p","fine","Set up a shot. The estimate comes from the most similar shots recorded in the selected matches (all players), plus the fly-out estimate from the game's missile data. Shots whose target was destroyed by something else are left out."));let d=xt("div","pkForm"),f=document.createElement("select");for(let[M,T]of a)f.appendChild(new Option(M+" ("+T+" shots)",M));f.value=h.model,f.onchange=()=>{this.pkState=this.defaultsFor(f.value,n.filter(M=>M.model===f.value)),this.render()};let u=(M,T,L,I,D,V)=>{let k=xt("label","pkf");k.appendChild(xt("span","",M));let Y=document.createElement("input");Y.type="range",Y.min=String(I),Y.max=String(D),Y.step=String(L),Y.value=String(h[T]);let z=xt("b","",V(h[T]));Y.oninput=()=>{h[T]=Number(Y.value),z.textContent=V(h[T]),b()},k.append(Y,z),d.appendChild(k)},y=xt("label","pkf");y.append(xt("span","","Missile"),f),d.appendChild(y);let g=document.createElement("select");g.append(new Option("All players","all"),new Option("Only my shots","self"),new Option("Me + wingman","squad")),g.value=this.host.settings.pkScope||"all",g.onchange=()=>{this.host.settings.pkScope=g.value,this.host.saveSettings?.(),b()};let m=xt("label","pkf");m.append(xt("span","","Shots from"),g),d.appendChild(m),u("Direct range","range",500,1e3,9e4,M=>fe(M,s)),u("Target aspect (0 = flying at you)","aspect",5,0,180,M=>M+"\xB0"),u("Your altitude","shooterAlt",250,0,14e3,M=>he(M,s)),u("Target altitude","targetAlt",250,0,14e3,M=>he(M,s)),u("Your Mach","shooterMach",.05,.3,2.2,M=>M.toFixed(2)),u("Target Mach","targetMach",.05,.3,2.2,M=>M.toFixed(2)),u("Target height above ground","targetAgl",10,0,3e3,M=>he(M,s)),t.appendChild(d);let p=xt("div","pkOut");t.appendChild(p);let _=xt("div","");t.appendChild(_);let b=()=>{p.innerHTML="";let M=Ku(h.range,h.shooterAlt-h.targetAlt);if(M==null){p.appendChild(xt("div","pkEnv warn","Direct range must be at least the difference in altitude."));return}let T=n,L=ur(void 0,h.model),I={model:h.model,guidance:T.find(at=>at.model===h.model)?.guidance||"",range:h.range,aspect:h.aspect,shooterAlt:h.shooterAlt,targetAlt:h.targetAlt,shooterMach:h.shooterMach,targetMach:h.targetMach,targetAgl:h.targetAgl,multipath:L?Zu(L,h.targetAgl):void 0},D=this.host.settings,V=D.pkScope||"all",k=fr(T,I,void 0,Ko(V,D.me,D.wingmen)),Y=V!=="all"?fr(T,I):null,z=xt("div","pkBig");k?z.append(xt("b","",Math.round(k.pk*100)+"%"),xt("span","","chance of a kill \xB7 "+k.n+" similar shots from "+k.pool+" \xB7 90% range "+Math.round(k.lo*100)+"\u2013"+Math.round(k.hi*100)+"%"+(Y?" \xB7 everyone: "+Math.round(Y.pk*100)+"%":""))):z.append(xt("b","","\u2014"),xt("span","",V==="all"?"too few similar shots":"too few similar shots of your own (8 needed)"+(Y?" \xB7 everyone: "+Math.round(Y.pk*100)+"%":""))),p.appendChild(z);let nt=ur(void 0,h.model);if(nt){let[at]=[Math.sqrt(401.87*(288.15-.0065*Math.min(h.shooterAlt,11e3)))],[ht]=[Math.sqrt(1.4*287.05*(288.15-.0065*Math.min(h.targetAlt,11e3)))],[kt,Gt]=Wo(nt,h.shooterAlt,h.shooterMach*at,h.targetAlt,h.targetMach*ht,h.aspect),K=Gt>0&&M<=Gt?"inside no-escape range":M<=kt?"inside max range, but the target can outrun it":"beyond max range";p.appendChild(xt("div","pkEnv",kt>0?"Horizontal range "+fe(M,s)+" \xB7 estimated max "+fe(kt,s)+" \xB7 no-escape "+fe(Gt,s)+" \u2014 "+K+".":"No range estimate available.")),nt.multipath&&nt.multipath.length===4&&h.targetAgl<nt.multipath[2]&&nt.guidance!=="IR"&&p.appendChild(xt("div","pkEnv warn","Target below "+Math.round(nt.multipath[2])+" m above ground: this radar missile suffers multipath."))}if(k){let at=k.neighbours.filter(c);p.appendChild(xt("div","fine","Of these similar shots, "+at.length+" were yours ("+at.filter(ht=>ht.kill).length+" killed)."))}};b();let v=dr(h.model),x=n.filter(M=>dr(M.model)===v);_.appendChild(xt("h3","","Kill rate by range and aspect \u2014 "+v+" family ("+x.length+" shots)"));let S=[[0,1e4],[1e4,2e4],[2e4,3e4],[3e4,4e4],[4e4,1e9]],A=[["Hot (0\u201360\xB0)",0,60],["Beam (60\u2013120\xB0)",60,120],["Cold (120\u2013180\xB0)",120,181]],P=xt("div","tbl pkTbl"),E=xt("div","tr th");E.appendChild(xt("div","","Range"));for(let M of A)E.appendChild(xt("div","",M[0]));P.appendChild(E);for(let[M,T]of S){let L=xt("div","tr");L.appendChild(xt("div","",fe(M,s)+(T<1e9?"\u2013"+fe(T,s):"+")));for(let I of A){let D=x.filter(Y=>Y.range>=M&&Y.range<T&&Y.aspect>=I[1]&&Y.aspect<I[2]),V=D.filter(Y=>Y.kill).length,k=xt("div","num cell",D.length?Math.round(V/D.length*100)+"%":"\u2014");D.length&&(k.title=V+" kills of "+D.length+" shots",k.style.background="rgba(27,175,122,"+(.08+.5*V/D.length)+")",k.appendChild(xt("small",""," "+V+"/"+D.length))),L.appendChild(k)}P.appendChild(L)}_.appendChild(P)}defaultsFor(t,e){let n=(s,r)=>{let a=e.map(o=>o[s]).filter(o=>o!=null&&isFinite(o)).sort((o,l)=>o-l);return a.length?a[Math.floor(a.length/2)]:r};return{model:t,range:Math.round(n("range",2e4)/500)*500,aspect:Math.round(n("aspect",45)/5)*5,shooterAlt:Math.round(n("shooterAlt",6e3)/250)*250,targetAlt:Math.round(n("targetAlt",6e3)/250)*250,shooterMach:Math.round(n("shooterMach",1)*20)/20,targetMach:Math.round(n("targetMach",1)*20)/20,targetAgl:2e3}}heat(t){let e=this.sel(),n=[...new Set(e.map(u=>u.m.level))].sort(),s=this.heatState;n.includes(s.level)||(s.level=n[0]);let r=xt("div","filters"),a=document.createElement("select");for(let u of n)a.appendChild(new Option(Lc(u)+" ("+e.filter(y=>y.m.level===u).length+")",u));a.value=s.level;let o=[["fly","Where I fly"],["kills","Where I get kills"],["deaths","Where I die"],["launches","Where I fire missiles"],["allDeaths","Where everyone dies"],["allKills","Where everyone gets kills"],["top","Where each match's top scorer flies"]],l=document.createElement("select");for(let[u,y]of o)l.appendChild(new Option(y,u));l.value=s.layer,a.onchange=()=>{s.level=a.value,this.render()},l.onchange=()=>{s.layer=l.value,this.render()},r.append(a,l),t.appendChild(r);let c=document.createElement("canvas");c.className="heat",c.width=c.height=720,t.appendChild(c);let h=xt("p","fine","");t.appendChild(h);let d=c.getContext("2d"),f=u=>{let y=c.width,g=u?{x0:u.x0,z0:u.z0,x1:u.x1,z1:u.z1}:{x0:-65536,z0:-65536,x1:65536,z1:65536},m=d.createImageData(y,y),p=m.data;for(let T=0;T<y;T++)for(let L=0;L<y;L++){let I=.18;if(u){let V=Math.min(u.n-2,Math.floor(L/y*u.n)),k=Math.min(u.n-2,Math.floor((1-T/y)*u.n)),Y=u.h[k*u.n+V];if(Y<=u.water+.5)I=.12;else{let z=u.h[k*u.n+V+1]-Y,nt=u.h[(k+1)*u.n+V]-Y;I=.22+.1*(Y-u.hMin)/Math.max(1,u.hMax-u.hMin)+Math.max(-.06,Math.min(.08,(-z+nt)/u.cell*.6))}}let D=(T*y+L)*4;p[D]=p[D+1]=p[D+2]=Math.round(I*255),p[D+3]=255}d.putImageData(m,0,0);let _=128,b=new Float32Array(_*_),v=(T,L=1)=>{if(T)for(let I=0;I+1<T.length;I+=2){let D=Math.floor((T[I]*1e3-g.x0)/(g.x1-g.x0)*_),V=Math.floor((T[I+1]*1e3-g.z0)/(g.z1-g.z0)*_);D>=0&&D<_&&V>=0&&V<_&&(b[V*_+D]+=L)}},x=0,S=this.meName();for(let T of e.filter(L=>L.m.level===s.level)){let L=T.m.players||[],I=L.find(D=>D.name.toLowerCase()===S);switch(s.layer){case"fly":I&&(v(I.track),x+=I.track.length/2);break;case"kills":I&&(v(I.kills,8),x+=I.kills.length/2);break;case"deaths":I&&(v(I.deaths,8),x+=I.deaths.length/2);break;case"launches":I&&(v(I.launches,8),x+=I.launches.length/2);break;case"allDeaths":for(let D of L)v(D.deaths,8),x+=D.deaths.length/2;break;case"allKills":for(let D of L)v(D.kills,8),x+=D.kills.length/2;break;case"top":{let D=L.filter(V=>V.name.toLowerCase()!==S).sort((V,k)=>((k.results||{}).score||0)-((V.results||{}).score||0))[0];D&&(v(D.track),x+=D.track.length/2);break}}}let A=T=>{let L=new Float32Array(_*_);for(let I=0;I<_;I++)for(let D=0;D<_;D++){let V=0,k=0;for(let Y=-1;Y<=1;Y++)for(let z=-1;z<=1;z++){let nt=D+z,at=I+Y;if(nt>=0&&nt<_&&at>=0&&at<_){let ht=z===0&&Y===0?4:z===0||Y===0?2:1;V+=T[at*_+nt]*ht,k+=ht}}L[I*_+D]=V/k}return L},P=A(A(b)),E=0;for(let T of P)E=Math.max(E,T);let M=y/_;if(E>0)for(let T=0;T<_;T++)for(let L=0;L<_;L++){let I=P[T*_+L]/E;if(I<.03)continue;let D=Math.min(.9,.15+.85*Math.sqrt(I)),V=255,k=Math.round(200-140*I),Y=Math.round(80-60*I);d.fillStyle=`rgba(${V},${k},${Y},${D})`,d.fillRect(L*M,y-(T+1)*M,M+.5,M+.5)}d.strokeStyle="rgba(255,255,255,.12)",d.lineWidth=1;for(let T=Math.ceil(g.x0/1e4)*10;T*1e3<=g.x1;T+=10){let L=(T*1e3-g.x0)/(g.x1-g.x0)*y;d.beginPath(),d.moveTo(L,0),d.lineTo(L,y),d.stroke()}for(let T=Math.ceil(g.z0/1e4)*10;T*1e3<=g.z1;T+=10){let L=y-(T*1e3-g.z0)/(g.z1-g.z0)*y;d.beginPath(),d.moveTo(0,L),d.lineTo(y,L),d.stroke()}h.textContent=Math.round(x)+" points from "+e.filter(T=>T.m.level===s.level).length+" matches. North is up; grid lines every 10 km. Darker orange = more."};this.terrains.has(s.level)?f(this.terrains.get(s.level)):fa(s.level).then(u=>{this.terrains.set(s.level,u),f(u)})}compare(t){let e=this.sel().filter(u=>u.me);if(!e.length){t.appendChild(xt("div","pageMsg","You are not in the selected matches."));return}let n=this.host.settings.units,s=this.meName(),r=[],a=[],o=[],l=[];for(let u of e){let y=(u.m.players||[]).filter(p=>p.name.toLowerCase()!==s);r.push(this.metrics(u.me));let g=[...y].sort((p,_)=>((_.results||{}).score||0)-((p.results||{}).score||0))[0];g&&a.push(this.metrics(g));for(let p of y)o.push(this.metrics(p));let m=new Set(u.me.vehicles||[]);for(let p of y)(p.vehicles||[]).some(_=>m.has(_))&&l.push(this.metrics(p))}t.appendChild(xt("p","fine","Averages per match over the "+e.length+' selected matches you played. "Top scorer" = the highest-scoring other player of each match. "Same aircraft" = other players who flew one of your aircraft in that match ('+l.length+" player-matches)."));let c=(u,y)=>Ln(u.map(g=>g[y])),h=[["Kills","kills",u=>u.toFixed(2),!0],["Deaths","deaths",u=>u.toFixed(2),!1],["Missiles fired","shots",u=>u.toFixed(1),!0],["Share of missiles that killed","killRate",u=>cn(u),!0],["Share of poor shots","poorShare",u=>cn(u),!1],["Average direct range","shotRangeKm",u=>fe(u*1e3,n),!0],["Horizontal range as share of max range","rangeRatio",u=>cn(u),!1],["Reaction time to launches","reaction",u=>u.toFixed(1)+" s",!1],["Notch held","notch",u=>cn(u),!0],["Missiles survived","survived",u=>cn(u),!0],["First shot in engagements","firstShot",u=>cn(u),!0],["Flying alone","alone",u=>cn(u),!1],["Average altitude","alt",u=>he(u,n),!0]],d=xt("div","tbl cmp"),f=xt("div","tr th");for(let u of["","You","Top scorer","Same aircraft","Lobby average"])f.appendChild(xt("div","",u));d.appendChild(f);for(let[u,y,g]of h){let m=xt("div","tr");m.appendChild(xt("div","",u));for(let p of[r,a,l,o]){let _=c(p,y);m.appendChild(xt("div","num"+(p===r?" me":""),isFinite(_)?g(_):"\u2014"))}d.appendChild(m)}t.appendChild(d)}};var jo=Math.PI/180,pr=i=>(i%360+360)%360;function Ov(i,t,e=20,n=3.5){let s=Math.hypot(i.x,i.z),r=Math.hypot(s,i.y),a=Math.hypot(t.x,t.z)*s/r,o=t.y*i.y/r;if(!(s>0&&a>0&&e>0&&Number.isFinite(a+o+e)))return null;let l=b=>Math.acos(Math.max(-1,Math.min(1,b)))/jo,c=l((e-o)/a),h=l((-e-o)/a);if(c>=h||h-c>=180)return null;let d=pr(Math.atan2(i.x,i.z)/jo),f=pr(Math.atan2(t.x,t.z)/jo),u=pr(f-d+180)-180,y=(u<0?-1:1)*l(-o/a)-u,g=-(t.x*i.x+t.y*i.y+t.z*i.z)/r,m=Math.atan2(-i.y,s)/jo<n,p=Math.atan2(t.y,Math.hypot(t.x,t.z)),_=Math.atan2(i.y,s);return{bearing:d,course:f,turn:y,radial:g,down:m,half:e,lo:c,hi:h,offset:u,climb:p,emitterElevation:_}}var Cs=(i,t)=>Le(i,t,{}),yd=(i,t)=>i?.n&&t>=i.tStart&&t<=i.tEnd,vd=(i,t)=>({x:i.x-t.x,y:i.y-t.y,z:i.z-t.z});function xd(i,t){return i.launches.filter(e=>e.target===t.id&&(e.guidance==="ARH"||e.guidance==="SARH")&&i.units[e.missile]?.n).map(e=>{let n=i.units[e.missile],s=i.units[e.shooter??n.parent],r=n.seekerMode?.indexOf(2)??-1,o=(i.radars?.byAircraft?.[s?.cls.toLowerCase()]||[]).map(l=>i.radars.sensors[l]).find(l=>l?.notchWidthMs>0);return{m:n,launcher:s,radar:o,first:r,start:Math.max(e.t,n.tStart,t.tStart),end:Math.min(n.tEnd,t.tEnd),arh:e.guidance==="ARH",name:(e.model||n.name)+" #"+n.id,source:e.targetSource||"estimated"}}).filter(e=>e.end>=e.start).sort((e,n)=>e.start-n.start)}function _d(i,t,e){if(e<i.start||e>i.end||!yd(t,e))return null;let{m:n,launcher:s,first:r,arh:a}=i,o=Cs(t,e),l=Cs(n,e),c=l.i,h=Math.hypot(o.x-l.x,o.y-l.y,o.z-l.z),d=a&&r>=0&&e>=n.t[r],f=d?n:s,u=d?"Active seeker":a?n.seekerMode?.[c]?"Launcher estimate":"Launcher \xB7 seeker unknown":"SARH launcher",y=M=>({range:h,phase:u,reason:M,g:null,verified:!1});if(!yd(f,e))return y("Launcher unavailable");let g="",m=d?null:si(s,e),p=!!m?.on&&m.targets.includes(t.id);if(d&&n.seekerMode?.[c]!==2)g=n.seekerMode?.[c]===1?"Seeker searching":"Seeker data unavailable";else if(d){let M=Cs(t,n.t[c]),T=Math.hypot((n.tex?.[c]??NaN)-M.x,(n.tey?.[c]??NaN)-M.y,(n.tez?.[c]??NaN)-M.z);T>250&&(g="Seeker track diverged"),p=T<=250}let _=Math.max(t.t[0],e-100),b=Math.min(t.t[t.n-1],e+100),v=(b-_)/1e3;if(!(v>0)||t.t[o.i+1]-t.t[o.i]>=2e3)return y("Velocity unavailable");let x=vd(Cs(t,b),Cs(t,_)),S={x:x.x/v,y:x.y/v,z:x.z/v},A=d?null:i.radar,P=Ov(vd(d?l:Cs(f,e),o),S,A?.notchWidthMs/2||20,A?.notchMaxElevationDeg||3.5);if(!P)return y("No distinct heading window");let E=g||(P.down?p?"":"Track unverified":"Radar looking up");return{range:h,phase:u,reason:E,g:P,verified:p}}var Bv=Math.PI/180,Rs={transparent:!0,depthWrite:!1,depthTest:!1},Dc=new N(0,1,0);function Qo(i,t){let e=i*Bv,n=Math.cos(t);return new N(n*Math.sin(e),Math.sin(t),-n*Math.cos(e))}function Uc(i,t,e){return new re(new Di(i,i,t,10),new ze({...Rs,color:e}))}function zv(i){let t=document.createElement("canvas");t.width=t.height=64;let e=t.getContext("2d");e.font="bold 44px Segoe UI",e.textAlign="center",e.textBaseline="middle",e.strokeStyle="#101824",e.lineWidth=8,e.strokeText(i,32,32),e.fillStyle="white",e.fillText(i,32,32);let n=new bo(new sr({...Rs,map:new ti(t)}));return n.scale.setScalar(19),n}var ta=class{constructor(t){X(this,"vertices",new ee(new Float32Array(396),3));X(this,"surface",new me);X(this,"edges",new me);X(this,"fill",new ze({...Rs,side:Ae,opacity:.36}));X(this,"line",new rr({...Rs}));let e=[],n=[];for(let a=0;a<128;a+=4)e.push(a,a+1,a+4,a+1,a+5,a+4,a+2,a+3,a+6,a+3,a+7,a+6),n.push(a,a+4,a+2,a+6,a+3,a+7);n.push(0,1,128,129,2,3,130,131),this.surface.setAttribute("position",this.vertices),this.surface.setIndex(e),this.edges.setAttribute("position",this.vertices),this.edges.setIndex(n);let s=new re(this.surface,this.fill),r=new To(this.edges,this.line);s.frustumCulled=r.frustumCulled=!1,s.renderOrder=2,r.renderOrder=3,t.add(s,r)}update(t,e,n){this.fill.color.set(n),this.line.color.set(n);for(let s=0;s<=32;s++){let r=Qo(t.bearing+e*(t.lo+(t.hi-t.lo)*s/32),t.climb);this.vertices.setXYZ(s*4,r.x*23,r.y*23,r.z*23),r.multiplyScalar(126),this.vertices.setXYZ(s*4+1,r.x,r.y,r.z),this.vertices.setXYZ(s*4+2,r.x,r.y-6,r.z),this.vertices.setXYZ(s*4+3,r.x,r.y+6,r.z)}this.vertices.needsUpdate=!0}},ea=class{constructor(){X(this,"group",new _n);X(this,"left",new ta(this.group));X(this,"right",new ta(this.group));X(this,"shaft",Uc(1.8,73,"white"));X(this,"tip",new re(new yi(6,16,12),this.shaft.material));X(this,"marker",new re(new Po(6),new ze({...Rs,color:"white"})));X(this,"ray",new _n);X(this,"labels",[]);this.group.name="Notch compass",this.group.renderOrder=100,this.group.visible=!1;let t=new re(new Lo(96,.72,6,128),new ze({...Rs,color:14938111,opacity:.85}));t.rotation.x=Math.PI/2,this.group.add(t,this.shaft,this.tip,this.marker,this.ray);for(let e=0;e<24;e++){let n=Qo(e*15,0),s=Uc(.8,e%3?4:8,"white");if(s.position.copy(n).multiplyScalar(e%3?94:92),s.quaternion.setFromUnitVectors(Dc,n),this.group.add(s),e%6===0){let r=zv("NESW"[e/6]);r.position.copy(n).multiplyScalar(108),this.labels.push(r),r.renderOrder=4,this.group.add(r)}}for(let e=24;e<120;e+=9){let n=Uc(.85,5,"white");n.position.y=e,this.ray.add(n)}this.tip.renderOrder=this.shaft.renderOrder=this.marker.renderOrder=5}show(t,e,n,s,r,a,o,l,c){let h=this.group;h.position.set(o,l,c);let d=-h.position.clone().applyMatrix4(t.matrixWorldInverse).z;if(h.visible=d>t.near&&e>0,!h.visible)return;let f=Math.min(1.25,e/440);h.scale.setScalar(f*2*d/(e*t.projectionMatrix.elements[5]));let u=t.position.clone().sub(h.position).normalize(),y=23*Math.max(0,1-Math.abs(u.y)/.48);for(let{position:p}of this.labels)p.y=-y*(p.x*u.x+p.z*u.z)/108;this.left.update(n,-1,r),this.right.update(n,1,a);let g=Qo(n.course,n.climb);this.shaft.material.color.set(s),this.shaft.position.copy(g).multiplyScalar(59.5),this.tip.position.copy(g).multiplyScalar(104),this.shaft.quaternion.setFromUnitVectors(Dc,g),this.tip.quaternion.copy(this.shaft.quaternion);let m=Qo(n.bearing,n.emitterElevation);this.ray.quaternion.setFromUnitVectors(Dc,m),this.marker.position.copy(m).multiplyScalar(124)}};var mr=Math.PI/180,na="#50ffac",bd="#ffca57",Hv="#ff7777",ia="#d4dfeb",Vv=i=>String(Math.round(pr(i))%360).padStart(3,"0")+"\xB0";function Nc(i,t,e){return t===ia?ia:t===na&&e*i.offset>=0?na:"#c391ff"}function Gv(i,t,e){let n=i.getContext("2d");n.setTransform(2,0,0,2,240,240),n.clearRect(-120,-120,240,240),n.shadowColor="#060916",n.shadowBlur=5,n.lineWidth=1.5,n.strokeStyle="#ebf4ffbb",n.beginPath(),n.arc(0,0,80,0,2*Math.PI),n.stroke(),n.font="bold 12px Segoe UI",n.textAlign="center",n.textBaseline="middle";for(let s=0;s<360;s+=15){let r=s*mr;n.save(),n.rotate(r),n.beginPath(),n.moveTo(0,-80),n.lineTo(0,s%45?-76:-72),n.stroke(),n.restore(),s%90||(n.fillStyle="#ffffff",n.fillText("NESW"[s/90],91*Math.sin(r),-91*Math.cos(r)))}n.save(),n.rotate(t.bearing*mr);for(let s of[-1,1]){let r=(s*t.lo-90)*mr,a=(s*t.hi-90)*mr,o=Nc(t,e,s);n.fillStyle=o+(e===ia?"22":"66"),n.strokeStyle=o,n.beginPath(),n.arc(0,0,106,r,a,s<0),n.arc(0,0,20,a,r,s>0),n.closePath(),n.fill(),n.stroke()}n.strokeStyle="white",n.setLineDash([4,4]),n.beginPath(),n.moveTo(0,-20),n.lineTo(0,-98),n.stroke(),n.fillStyle="white",n.translate(0,-103),n.rotate(Math.PI/4),n.fillRect(-4,-4,8,8),n.restore(),n.save(),n.rotate(t.course*mr),n.strokeStyle=e,n.lineWidth=3.5,n.beginPath(),n.moveTo(0,-15),n.lineTo(0,-77),n.moveTo(-6,-66),n.lineTo(0,-77),n.lineTo(6,-66),n.stroke(),n.restore()}var Ps=i=>document.getElementById(i),sa=class{constructor(t){X(this,"spatial");X(this,"canvas",Ps("notchRing"));X(this,"panel",Ps("notchPanel"));X(this,"picker",Ps("notchPick"));X(this,"next",Ps("notchNext"));X(this,"status",Ps("notchStatus"));X(this,"detail",Ps("notchDetail"));X(this,"target");X(this,"shots",[]);X(this,"key","");X(this,"jump",0);this.next.onclick=()=>t(this.jump)}update(t,e,n,s){this.panel.hidden=!s;let r=e.vis[e.selected],a=s&&r?.u.kind==="aircraft"?r.u:void 0;if(this.target!==a&&(this.target=a,this.shots=a?xd(t,a):[],this.key="",this.picker.replaceChildren()),e.notchRingTarget=-1,this.spatial&&(this.spatial.group.visible=!1),!s){this.canvas.hidden=!0;return}let o=this.shots.find(p=>p.start>n);this.next.hidden=!o,o&&(this.jump=Math.min(o.start+500,o.end));let l=a?this.shots.flatMap(p=>{let _=_d(p,a,n);return _?[{shot:p,r:_}]:[]}):[],c=l.map(p=>p.shot.m.id).join(",");if(c!==this.key){this.key=c;let p=this.picker.value;this.picker.replaceChildren(new Option("Auto ("+l.length+")",""),...l.map(_=>new Option(_.shot.name,String(_.shot.m.id)))),l.some(_=>String(_.shot.m.id)===p)&&(this.picker.value=p)}this.picker.hidden=l.length<2;let h=p=>p.verified?0:p.g?1:2,d=l.find(p=>String(p.shot.m.id)===this.picker.value)||l.sort((p,_)=>h(p.r)-h(_.r)||p.r.range-_.r.range)[0],f=ia,u=a?"No assigned radar missile in flight":"Select an aircraft",y="",g=d?.r.g,m=g&&r?.shown&&r.onScreen;if(this.canvas.hidden=!m||e.mode!=="2d",d){let{shot:p,r:_}=d;if(y=p.name+" \xB7 "+(_.range/1e3).toFixed(1)+` km
`+_.phase+" \xB7 "+p.source+" attribution",u=_.reason,g){let b=Math.abs(g.radial);if(_.reason||(f=b<g.half?na:b<2*g.half?bd:Hv,u=f===na?"Inside notch":f===bd?"Near notch":"Outside notch"),!_.reason){let v=Math.round(Math.abs(g.turn));u+=" \xB7 "+(v?(g.turn<0?"L ":"R ")+v+"\xB0 \u2192 ":"")+Vv(g.course+g.turn)}y+=_.reason?`
Reference only \xB7 no turn guidance`:`
Radial `+Math.round(g.radial)+" m/s \xB7 window \xB1"+g.half+" m/s",m?(e.notchRingTarget=r.u.id,e.mode==="3d"?(this.spatial||(this.spatial=new ea,e.scene.add(this.spatial.group)),this.spatial.show(e.camera,e.renderer.domElement.clientHeight,g,f,Nc(g,f,-1),Nc(g,f,1),r.px,r.py,r.pz)):(this.canvas.style.transform="translate("+Math.round(r.sx-120)+"px,"+Math.round(r.sy-120)+"px)",Gv(this.canvas,g,f))):y+=`
Aircraft outside view or hidden`}}this.status.textContent!==u&&(this.status.textContent=u),this.status.style.color=f,this.detail.textContent!==y&&(this.detail.textContent=y)}};var ot=i=>document.getElementById(i);function jt(i,t="",e=""){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}var Wv=i=>"#"+i.toString(16).padStart(6,"0"),wd={me:"spurzz",wingmen:"",pkScope:"all",liveRecord:!1,activeMark:!0,units:"metric",labels:"all",lblName:!0,lblType:!0,lblAlt:!0,lblSpeed:!1,missileLabels:!0,acTrail:30,msTrail:-1,missiles:!0,cms:!0,bombs:!0,ground:!0,ai:!0,dead:!1,sticks:!0,radar:"focus",desig:"focus",seeker:!0,msKeep:"focus",view:"3d",scanZone:!0,airfields:!0,areas:!1,trailStyle:"ribbon",lineWidth:2,vector:!1,dlz:!0,notchAssist:!0,shade:!0,grid:!0,shells:!0,mgRounds:!0,shellKeep:10,gunLines:"focus",objects:!0,trees:!0},Yt=Object.assign({},wd),yr=hd(Yt,wd),Ls=yr.save,ct=new Yo(ot("canvasHost"),ot("labels"),Yt),Xv=new sa(un);ct.updateNotch=(i,t)=>Xv.update(i,ct,t,Yt.notchAssist&&i.units[ct.selected]?.kind==="aircraft");var Q=null,te=0,vi=!1,gr=1,Md=performance.now(),ra=[.25,.5,1,2,4,8,16,32,64],we={x:0,y:0,z:0,heading:0,pitch:0,roll:0,i:0,f:0},Dn={x:0,y:0,z:0,heading:0,pitch:0,roll:0,i:0,f:0};function Td(i){return Q&&i.owner>=0&&Q.playerBySlot.get(i.owner)||null}function sn(i){let t=i.kind==="aircraft"||i.kind==="ground"?Td(i):null;return t?t.name:i.ai?i.name+" (AI)":i.name}function Oc(i,t){if(!Q||!i.units.length)return null;let e=null,n=1/0;for(let s of i.units){let r=Q.units[s];if(!r)continue;let a=t<r.tStart?r.tStart-t:t>r.tEnd?t-r.tEnd:0;a<n&&(n=a,e=r)}return e}function Yv(i){if(i.missile!==void 0&&Q.units[i.missile])return Q.units[i.missile].name;let t=String(i.weapon||"");return t?/^\d+(\.\d+)?mm_/i.test(t)||/ball/i.test(t)?Os(t):t.replace(/^[a-z]{2,3}_/,"").replace(/_/g," ").toUpperCase():""}async function qv(){await yr.load(),Yt.liveRecord&&Pd(!0),yr.bind(()=>{ct.paintTerrain(),ct.restyle()}),ot("playerSearch").oninput=Ad,dd(),ox(),nx(),ex(),ax(),pd(la),Xo();let i;try{i=await(await fetch("/api/sessions")).json()}catch{Is(`Could not reach the viewer program.
Is wtviewer still running?`);return}let t=ot("session");if(!i.sessions.length){Is(`No converted matches found in
`+i.sessionsFolder+`

Use \u201C+ Add match\u201D to browse recent battles or paste a replay link,
or drag a downloaded replay zip onto tools\\convert.bat.`);return}for(let n of i.sessions){let s=document.createElement("option");s.value=n.id;let r=n.startTimeUtc?new Date(n.startTimeUtc).toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";s.textContent=la(n.level)+" \u2014 "+r+(n.terrain?"":" (no terrain)"),t.appendChild(s)}let e=new URLSearchParams(location.search).get("s");e&&i.sessions.some(n=>n.id===e)&&(t.value=e),t.onchange=()=>Bc(t.value),await Bc(t.value),requestAnimationFrame(Fd)}function la(i){return(i||"").replace(/^(air|avg)_/,"").replace(/_/g," ").replace(/\b\w/g,t=>t.toUpperCase())}function Is(i){ot("loading").style.display=i===null?"none":"flex",i!==null&&(ot("loadingText").textContent=i)}var oa=0;async function Bc(i){let t=++oa;vi=!1,ua(),Is("Loading\u2026");try{let r=await rh(i,a=>{t===oa&&Is(a)});if(t!==oa)return;Q=r}catch(r){if(t!==oa)return;Is(`Could not open this match.
`+(r&&r.message||r));return}ot("playerSearch").value="",ot("btnGroundMaps").hidden=!Q.ground||Q.manifest.match.difficulty!==117,yr.enter(Q.ground),fd(Q.ground),_r("display"),ct.setSession(Q),hn();let e=ot("decodeWarning"),n=(Q.manifest.selfChecks||[]).filter(r=>r.status==="fail");e.hidden=n.length===0,e.textContent=n.length+" decoder check"+(n.length===1?"":"s")+" failed \xB7 Match data may be inaccurate  \xD7",e.title=n.map(r=>r.name+" \u2014 "+r.value).join(`
`)+`
Click to dismiss`,e.onclick=()=>{e.hidden=!0},$v(i),Bi.invalidate(),ot("debrief").hidden||Bi.open(),ct.onSelect=(r,a)=>Un(r,a),ct.onFollowChange=()=>hn(),ct.onHover=(r,a,o)=>{let l=ot("tip");if(r<0||!Q){l.hidden=!0;return}let c=Q.units[r];Le(c,Math.min(Math.max(te,c.tStart),c.tEnd),Dn);let h=c.speed?On(c.speed,Dn,c.n):Ld(c,te);l.textContent=(c.kind==="aircraft"?sn(c)+" \xB7 "+c.name:c.name+(c.parent>=0&&Q.units[c.parent]?" from "+sn(Q.units[c.parent]):""))+`
`+he(Dn.y,Yt.units)+" \xB7 "+Ue(h,Yt.units),l.style.transform=`translate(${Math.round(a+14)}px, ${Math.round(o+14)}px)`,l.hidden=!1};let s=ct.meSlot>=0?Q.playerBySlot.get(ct.meSlot):null;s&&(s.highlight=!0),ct.restyle(),te=Q.t0,ot("matchInfo").textContent=la(Q.levelName)+" \xB7 "+je(Q.t1-Q.t0)+" \xB7 "+Q.players.length+" players"+(Q.terrain?"":" \xB7 no terrain file for this map"),ot("dur").textContent=je(Q.t1-Q.t0),Oi(),Vc(),zi(),xi(!0),xr(Yt.view==="2d"?"2d":"3d"),Is(null)}function Oi(){let i=ot("players");if(i.innerHTML="",!Q)return;let t=[...new Set(Q.players.map(e=>e.team))].sort((e,n)=>e===ct.myTeam?-1:n===ct.myTeam?1:e-n);for(let e of t){let n=Q.players.filter(c=>c.team===e).sort((c,h)=>(h.results.score||0)-(c.results.score||0)),s=jt("div","team"),r=jt("i"),a=n[0]&&Q.units[n[0].units[0]],o=a?a.team===(ct.myTeam||1)?He.friend:He.enemy:He.neutral;r.style.background=Wv(o),s.appendChild(r),s.appendChild(jt("span","",(ct.myTeam?e===ct.myTeam?"My team":"Enemy team":"Team "+e)+" \xB7 "+n.length));let l=jt("button","",n.every(c=>c.hidden)?"Show":"Hide");l.onclick=()=>{let c=!n.every(h=>h.hidden);for(let h of n)h.hidden=c;ct.restyle(),Oi()},s.appendChild(l),i.appendChild(s);for(let c of n){let h=jt("div","pl"+(c.slot===ct.meSlot?" me":"")+(c.hidden?" hidden":""));h.dataset.slot=String(c.slot);let d=jt("button","ic"+(c.hidden?"":" on"),c.hidden?"\u25CB":"\u25CF");d.title=c.hidden?"Show this player":"Hide this player",d.onclick=p=>{p.stopPropagation(),c.hidden=!c.hidden,ct.restyle(),Oi()};let f=jt("button","ic star"+(c.highlight?" on":""),c.highlight?"\u2605":"\u2606");f.title="Highlight this player",f.onclick=p=>{p.stopPropagation(),c.highlight=!c.highlight,ct.restyle(),Oi()};let u=jt("div");u.appendChild(jt("div","nm",c.name));let y=Q.units[c.units[0]];u.appendChild(jt("div","ac",y?[...new Set(c.units.map(p=>Q.units[p].name))].join(", "):Q.ground?"did not play":"did not fly"));let g=c.results,m=jt("div","kd",Q.ground?(g.groundKills||0)+(g.kills||0)+" / "+(g.deaths||0):(g.kills||0)+" / "+(g.deaths||0));m.title=Q.ground?"Kills (ground + air) / deaths":"Air kills / deaths",h.append(d,f,u,m),h.tabIndex=0,h.title="Select \xB7 Double-click to follow",h.onkeydown=p=>{p.key==="Enter"&&p.target===h&&h.click()},h.onclick=()=>{let p=Oc(c,te);p&&Un(p.id,!1)},h.ondblclick=()=>{let p=Oc(c,te);p&&(Un(p.id,!1),ct.setFollow(p.id),hn())},i.appendChild(h)}}ha(),Ad()}function Ad(){let i=ot("playerSearch").value.trim().toLowerCase();for(let t of ot("players").querySelectorAll(".pl"))t.hidden=!t.textContent.toLowerCase().includes(i);for(let t of ot("players").querySelectorAll(".team")){let e=t.nextElementSibling;for(;e?.classList.contains("pl")&&e.hidden;)e=e.nextElementSibling;t.hidden=!e?.classList.contains("pl")}}function ha(){if(!Q)return;let i=ct.selected>=0?Q.units[ct.selected]:null;for(let t of Array.from(ot("players").querySelectorAll(".pl"))){let e=Q.playerBySlot.get(Number(t.dataset.slot)),n=e.units.length?Q.units[e.units[e.units.length-1]]:null;t.classList.toggle("down",!!n&&n.destroyed&&te>n.tEnd),t.classList.toggle("sel",!!i&&i.owner===e.slot)}}function Zv(){let i=new Set;if(!Q||ct.meSlot<0)return i;let t=ct.meSlot;i.add(t);let e=new Set(Q.playerBySlot.get(t).units),n=s=>{if(s===void 0)return;let r=Q.units[s];r&&r.owner>=0&&i.add(r.owner)};for(let s of Q.events)if(s.type==="kill"){let r=s.victim!==void 0&&Q.units[s.victim]?Q.units[s.victim].owner:-1;s.killerPlayer===t&&n(s.victim),r===t&&(s.killerPlayer!==void 0&&i.add(s.killerPlayer),n(s.killer))}else if(s.type==="message"&&s.units&&s.units.some(r=>e.has(r)))for(let r of s.units)n(r);for(let s of Q.units){if(!s.radar)continue;let r=e.has(s.id);for(let a of s.radar)for(let o of a.targets)r?n(o):e.has(o)&&i.add(s.owner)}return i.delete(-1),i}function Un(i,t){Q&&(t&&ct.selected>=0&&i!==ct.selected?ct.measure=i:(ct.selected=i,ct.measure===i&&(ct.measure=-1)),ct.restyle(),ha(),_r("selected"),zi())}function Cd(){ct.selected=-1,ct.measure=-1,ct.setFollow(-1),ct.restyle(),ha(),xi(!0),hn(),zi()}function hn(){xi(!0),ot("btnFollow").classList.toggle("on",ct.follow>=0),ot("btnFollow").textContent=ct.follow>=0?"Following":"Follow"}var aa=-2;function xi(i){let t=ot("selBody");if(!Q||ct.selected<0){aa!==-1&&(t.className="muted",t.textContent="Click an aircraft, vehicle or missile.",aa=-1);return}let e=Q.units[ct.selected];if(i||aa!==e.id){aa=e.id,t.className="",t.innerHTML="";let d=Td(e);t.appendChild(jt("div","selName",e.kind==="aircraft"||e.kind==="ground"?sn(e):e.name));let f="";if(e.kind==="aircraft"||e.kind==="ground"&&d)f=e.name+(d&&d.clan?" \xB7 "+d.clan:"");else if(e.kind==="missile"){let b=e.parent>=0?Q.units[e.parent]:null;f=(e.missile&&e.missile.guidance?jv(e.missile.guidance)+" \xB7 ":"")+(b?"launched by "+sn(b):"")}if(t.appendChild(jt("div","selSub",f)),d&&d.units.length>1&&(e.kind==="ground"||e.kind==="aircraft")){let b=document.createElement("select");b.id="spawn",b.setAttribute("aria-label","Switch vehicle or spawn");for(let v of d.units){let x=Q.units[v];b.add(new Option(je(x.tStart-Q.t0)+" \xB7 "+x.name,String(v)))}b.value=String(e.id),b.onchange=()=>{let v=Q.units[Number(b.value)],x=ct.follow===e.id;un(v.tStart),Un(v.id,!1),x&&(ct.setFollow(v.id),hn())},t.appendChild(b)}let u=jt("div","btnRow"),y=jt("button",ct.follow===e.id?"on":"",ct.follow===e.id?"Following":"Follow");if(y.onclick=()=>{ct.setFollow(ct.follow===e.id?-1:e.id),hn()},u.appendChild(y),e.kind==="aircraft"||e.kind==="ground"){let b=e.kind==="ground"?"shells":"notchAssist",v=jt("button","",(Yt[b]?"Hide ":"Show ")+(b==="shells"?"shell arcs":"notch assist"));v.onclick=()=>{document.querySelector("[data-set="+b+"]").click(),xi(!0)},u.appendChild(v)}if(e.kind==="missile"&&e.parent>=0){let b=jt("button","","Select launcher");b.onclick=()=>Un(e.parent,!1),u.appendChild(b)}let g=jt("button","","Go to start");g.onclick=()=>un(e.tStart),u.appendChild(g);let m=jt("button","","Clear");m.onclick=Cd,u.appendChild(m),t.appendChild(u);let p=jt("div","kv");if(p.id="selKV",t.appendChild(p),e.kind==="missile"){let b=Q.launchByMissile.get(e.id);t.appendChild(jt("div","cap","Missile energy"));let v=e.seekerMode?Array.from(e.seekerMode).indexOf(2):-1;Bi.energyChart(t,{missile:e.id,target:b&&b.target!==void 0?b.target:-1,activeT:v>=0?e.t[v]:null})}let _=[["alt","Altitude"],["spd","Speed"]];if(Ds.has(e.id)&&_.push(["oG","G (from your game)"],["oAoA","Angle of attack (from your game)"],["oIAS","Indicated airspeed (from your game)"]),e.kind==="ground"&&_.splice(0,1),e.kind==="aircraft"||e.kind==="missile"||e.kind==="ground")for(let[b,v]of _){let x=jt("div","chart"),S=jt("div","cap");S.append(jt("span","",v),jt("span","","")),S.id="cap-"+b;let A=document.createElement("canvas");A.id="chart-"+b,A.onclick=P=>{let E=A.getBoundingClientRect();un(e.tStart+(e.tEnd-e.tStart)*(P.clientX-E.left)/E.width)},x.append(S,A),t.appendChild(x)}}let n=ot("selKV");n.innerHTML="";let s=(d,f,u=!1)=>{let y=jt("div",u?"wide":"");y.append(jt("span","",d),jt("b","",f)),n.appendChild(y)};te>=e.tStart&&te<=e.tEnd||s("Status",te<e.tStart?"Not yet in the match (starts "+je(e.tStart-Q.t0)+")":(e.destroyed?"Destroyed at ":"Ended at ")+je(e.tEnd-Q.t0),!0);let a=Math.min(Math.max(te,e.tStart),e.tEnd);Le(e,a,we);let o=e.speed?On(e.speed,we,e.n):Ld(e,a),l=e.mach?On(e.mach,we,e.n):NaN,c=e.agl?On(e.agl,we,e.n):NaN;if(e.kind==="ground"){Jv(e,a,o,s),kc("spd",e,d=>zc(e,d),d=>Ue(d,Yt.units));return}if(s("Altitude",he(we.y,Yt.units)+(isFinite(c)?" ("+he(Math.max(0,c),Yt.units)+" above ground)":""),isFinite(c)),s("Speed",Ue(o,Yt.units)),isFinite(l)&&s("Mach",l.toFixed(2)),e.kind==="aircraft"){s("Heading",String(Math.round((we.heading+360)%360)).padStart(3,"0")+"\xB0"),s("G (estimated)",On(e.g,we,e.n).toFixed(1)),s("Pitch",we.pitch.toFixed(0)+"\xB0"),s("Roll",we.roll.toFixed(0)+"\xB0");let d=si(e,a);d&&(s("Radar",(d.sensor||"Radar")+" \u2014 "+(d.on?d.label||d.state:"off"),!0),d.targets.length&&s("Locked on",d.targets.map(g=>Q.units[g]?sn(Q.units[g]):"?").join(", "),!0));let f=[];for(let g of Q.units){if(g.kind!=="aircraft"||!g.radar||g.id===e.id)continue;let m=si(g,a);m&&m.targets.includes(e.id)&&a>=g.tStart&&a<=g.tEnd&&f.push(sn(g))}f.length&&s("Locked by",f.join(", "),!0);let u=Ds.get(e.id);if(u&&a>=u.T[0]&&a<=u.T[u.T.length-1]){let g=Rd(u,a);s("From your game","IAS "+Ue(u.IAS[g]/3.6,Yt.units)+" \xB7 AoA "+u.AoA[g].toFixed(1)+"\xB0 \xB7 G "+u.Ny[g].toFixed(1),!0),s("Throttle",Math.round(u.Throttle[g])+"%"),s("Fuel",Math.round(u.Fuel[g])+" kg"+(u.FuelMax[g]>0?" ("+Math.round(100*u.Fuel[g]/u.FuelMax[g])+"%)":"")),s("Matched","clock offset "+(u.offsetMs/1e3).toFixed(2)+" s \xB7 fit "+u.correlation.toFixed(2)+" \xB7 height error "+u.rmseAltM.toFixed(0)+" m",!0)}let y=e.owner>=0?Q.stats.get(e.owner):null;y&&(s("Flight time (match)",je(y.flightTimeS*1e3)),s("Distance flown",fe(y.distanceKm*1e3,Yt.units)),s("Highest G",y.maxG.toFixed(1)),s("Top speed","Mach "+y.maxMach.toFixed(2)),s("Missiles fired / kills",y.missilesFired+" / "+y.missileKills),s("Missiles fired at them",String(y.missilesFiredAtPlayer)))}else if(e.kind==="missile"){let d=Fe(e,a),f=e.seekerMode?e.seekerMode[d]:0;s("Seeker",f===2?"Tracking":f===1?"Searching":"\u2014"),s("Flight time",((a-e.tStart)/1e3).toFixed(1)+" s");let u=e.missile&&e.missile.spec;u&&u.maxG&&(s("Missile limit",u.maxG+" G"),s("Top speed (game data)","Mach "+u.machMax));let y=Q.launchByMissile.get(e.id);if(y)y.target!==void 0&&Q.units[y.target]&&s("Fired at",sn(Q.units[y.target])+" ("+Q.units[y.target].name+")",!0),y.rangeM!==void 0&&(s("Launch range",fe(y.rangeM,Yt.units)),s("Target aspect",y.aspectDeg===void 0?"\u2014":y.aspectDeg+"\xB0 "+(y.aspectDeg<60?"(head-on)":y.aspectDeg>120?"(tail)":"(beam)"))),y.closureMs!==void 0&&(s("Closure at launch",Ue(y.closureMs,Yt.units)),s("Off the nose",y.offBoresightDeg+"\xB0")),s(y.outcome==="kill"?"Result":"Result (estimate, "+y.confidence+" confidence)",Er(y),!0);else{let g=Q.kills.find(m=>m.missile===e.id);s("Result",g?"Kill":"No kill recorded",!0)}}kc("alt",e,d=>e.y[d],d=>he(d,Yt.units)),kc("spd",e,d=>zc(e,d),d=>Ue(d,Yt.units));let h=Ds.get(e.id);h&&(Fc("oG",h,h.Ny,e,d=>d.toFixed(1)+" G"),Fc("oAoA",h,h.AoA,e,d=>d.toFixed(0)+"\xB0"),Fc("oIAS",h,h.IAS,e,d=>Ue(d/3.6,Yt.units)))}var Kv={cannon:"Cannon",mg:"Machine gun",atgm:"Missile launcher",smoke:"Smoke",unknown:"Other"};function Jv(i,t,e,n){if(n("Speed",Ue(e,Yt.units)),n("Hull heading",String(Math.round((we.heading+360)%360)).padStart(3,"0")+"\xB0"),i.pitch&&isFinite(we.pitch)&&n("Hull tilt","pitch "+we.pitch.toFixed(0)+"\xB0 \xB7 roll "+we.roll.toFixed(0)+"\xB0"),i.gunBearing){let c=Fe(i,t),h=i.gunBearing[c];if(isFinite(h)){let d=(h-we.heading+540)%360-180;n("Gun",String(Math.round((h+360)%360)).padStart(3,"0")+"\xB0 \xB7 "+(Math.abs(d)<3?"straight ahead":Math.round(Math.abs(d))+"\xB0 "+(d>0?"right":"left"))+(i.gunElev&&isFinite(i.gunElev[c])?" \xB7 elevation "+i.gunElev[c].toFixed(1)+"\xB0":""),!0)}}let s=Q.shots?Q.shots.byUnit.get(i.id)||[]:[];if(!s.length)return;let r=new Map;for(let c of s){if(c.t>t)break;let h=r.get(c.weapon);h||(h=[],r.set(c.weapon,h)),h.push(c)}let a=[...r.keys()].sort((c,h)=>c-h);for(let c of a){let h=r.get(c),d=h[h.length-1],f=d.t+d.reloadS*1e3,u=Kv[d.cls]+(d.caliberMm?" "+(d.caliberMm<20?d.caliberMm.toFixed(1):Math.round(d.caliberMm))+" mm":""),y=h.length+(d.cls==="mg"?" bursts":" shots");d.cls!=="mg"&&d.cls!=="smoke"&&(y+=" \xB7 last "+(d.shell?Os(d.shell)+(d.shellSource==="guess"?" (guessed)":""):"?"),d.reloadS>=1?y+=t<f?" \xB7 reloading, ready in "+((f-t)/1e3).toFixed(1)+" s":" \xB7 ready":d.reloadS>0&&d.cls==="cannon"&&(y+=" \xB7 "+Math.round(60/d.reloadS)+" rounds/min"),d.ammoLeft>=0&&(y+=" \xB7 "+d.ammoLeft+" of that round left")),n(u,y,!0)}let o=s.filter(c=>c.kill&&c.t<=t).length;o&&n("Kills by its shots (so far)",String(o));let l=s.filter(c=>c.t<=t&&c.cls==="cannon").pop();if(l){let c=l.hit>=0?Q.units[l.hit]:null,h=l.kill?"killed "+(c?sn(c):"?"):l.end==="vehicle"&&c?"arc reaches "+sn(c):l.end==="ground"?"arc lands on the ground":l.end==="range"?"flew out of range":"\u2014";n("Last cannon shot",je(l.t-Q.t0)+" \xB7 "+h+(l.elevAdj?" (arc fitted to the target, "+l.elevAdj.toFixed(2)+"\xB0)":""),!0)}}var Ds=new Map;async function $v(i){Ds=new Map;try{let e=await(await fetch("/api/ownship/"+i+"?me="+encodeURIComponent(Yt.me||""))).json();if(!Q||Q.id!==i)return;for(let n of e.lives||[])Ds.set(n.unit,n);Ds.size&&xi(!0)}catch{}}function Rd(i,t){let e=0,n=i.T.length-1;for(;e<n;){let s=e+n+1>>1;i.T[s]<=t?e=s:n=s-1}return e}function Fc(i,t,e,n,s,r="#ffb347"){let a=document.getElementById("chart-"+i);if(!a)return;let o=window.devicePixelRatio||1,l=a.clientWidth,c=a.clientHeight;if(!l)return;a.width!==Math.round(l*o)&&(a.width=Math.round(l*o),a.height=Math.round(c*o));let h=a.getContext("2d");h.setTransform(o,0,0,o,0,0),h.clearRect(0,0,l,c);let d=1/0,f=-1/0;for(let b of e)b<d&&(d=b),b>f&&(f=b);if(!isFinite(d))return;f-d<1&&(f=d+1);let u=b=>(b-n.tStart)/Math.max(1,n.tEnd-n.tStart)*l,y=b=>c-5-(b-d)/(f-d)*(c-10),g=Math.max(1,Math.floor(e.length/l));h.strokeStyle=r,h.lineWidth=1.5,h.lineJoin="round",h.beginPath();for(let b=0;b<e.length;b+=g){let v=u(t.T[b]),x=y(e[b]);b===0?h.moveTo(v,x):h.lineTo(v,x)}h.stroke();let m=Math.min(Math.max(te,n.tStart),n.tEnd),p=Rd(t,m);h.strokeStyle="rgba(255,255,255,.55)",h.lineWidth=1,h.beginPath(),h.moveTo(u(m),0),h.lineTo(u(m),c),h.stroke(),h.fillStyle="#fff",h.beginPath(),h.arc(u(m),y(e[p]),3,0,7),h.fill();let _=document.getElementById("cap-"+i);_&&(_.lastChild.textContent=s(d)+" \u2013 "+s(f))}async function Pd(i){try{await fetch("/api/live?on="+(i?1:0),{method:"POST"})}catch{}Id()}async function Id(){let i=ot("liveBadge"),t=ot("liveInfo");try{let e=await(await fetch("/api/live")).json();i.hidden=!e.on,i.classList.toggle("rec",!!e.recording),i.textContent=e.recording?"\u25CF REC "+e.aircraft:e.error?"Game not found":"Waiting for the game",t.textContent=e.on?e.recording?"Recording "+e.aircraft+" ("+e.samples+" samples)."+(e.savedThisSession?" "+e.savedThisSession+" flight(s) saved.":""):(e.error?e.error+". ":"Waiting for you to spawn. ")+(e.savedThisSession?e.savedThisSession+" flight(s) saved.":""):"Off. When on, keep this viewer open while you play; each flight is saved in sessions\\live."}catch{}}setInterval(()=>{Yt.liveRecord&&Id()},3e3);function jv(i){return{ARH:"Active radar",SARH:"Semi-active radar",IR:"Infrared"}[i]||i}function zc(i,t){if(i.speed)return i.speed[t];let e=Math.max(0,t-2),n=Math.min(i.n-1,t+2),s=(i.t[n]-i.t[e])/1e3;return s>0?Math.hypot(i.x[n]-i.x[e],i.y[n]-i.y[e],i.z[n]-i.z[e])/s:0}function Ld(i,t){return zc(i,Fe(i,t))}function kc(i,t,e,n){let s=document.getElementById("chart-"+i);if(!s)return;let r=window.devicePixelRatio||1,a=s.clientWidth,o=s.clientHeight;if(!a)return;s.width!==Math.round(a*r)&&(s.width=Math.round(a*r),s.height=Math.round(o*r));let l=s.getContext("2d");l.setTransform(r,0,0,r,0,0),l.clearRect(0,0,a,o);let c=1/0,h=-1/0,d=Math.max(1,Math.floor(t.n/a));for(let p=0;p<t.n;p+=d){let _=e(p);_<c&&(c=_),_>h&&(h=_)}if(!isFinite(c))return;h-c<1&&(h=c+1);let f=p=>(p-t.tStart)/Math.max(1,t.tEnd-t.tStart)*a,u=p=>o-5-(p-c)/(h-c)*(o-10);l.strokeStyle="#4da3ff",l.lineWidth=2,l.lineJoin="round",l.beginPath();for(let p=0;p<t.n;p+=d){let _=f(t.t[p]),b=u(e(p));p===0?l.moveTo(_,b):l.lineTo(_,b)}l.stroke();let y=Math.min(Math.max(te,t.tStart),t.tEnd),g=Fe(t,y);l.strokeStyle="rgba(255,255,255,.55)",l.lineWidth=1,l.beginPath(),l.moveTo(f(y),0),l.lineTo(f(y),o),l.stroke(),l.fillStyle="#fff",l.beginPath(),l.arc(f(y),u(e(g)),3,0,7),l.fill();let m=document.getElementById("cap-"+i);m&&(m.lastChild.textContent=n(c)+" \u2013 "+n(h))}function Qv(){let i=ot("measure");if(!Q||ct.selected<0||ct.measure<0){i.hidden=!0;return}let t=Q.units[ct.selected],e=Q.units[ct.measure];if(te<t.tStart||te>t.tEnd||te<e.tStart||te>e.tEnd){i.hidden=!0;return}let n=d=>(Le(t,d,we),Le(e,d,Dn),Math.hypot(we.x-Dn.x,we.y-Dn.y,we.z-Dn.z)),s=n(Math.max(t.tStart,e.tStart,te-250)),r=n(te),a=(Math.atan2(Dn.x-we.x,Dn.z-we.z)*180/Math.PI+360)%360,o=(s-r)/Math.max(.05,Math.min(250,te-Math.max(t.tStart,e.tStart))/1e3),l=Dn.y-we.y;i.hidden=!1,i.innerHTML="",i.append(jt("b","",sn(t)),document.createTextNode(" \u2192 "),jt("b","",sn(e)),document.createTextNode("   range "+fe(r,Yt.units)+" \xB7 bearing "+String(Math.round(a)).padStart(3,"0")+"\xB0 \xB7 "+(l>=0?"+":"\u2212")+he(Math.abs(l),Yt.units)+" \xB7 closing "+Ue(o,Yt.units)));let c=ct.dlzInfo;if(c&&c.rmax>0){let d=c.rne>0&&c.range<=c.rne?"inside no-escape range":c.range<=c.rmax?"inside max range only":"out of range";i.appendChild(jt("div","dlz",c.missile+" \xB7 horizontal max "+fe(c.rmax,Yt.units)+" \xB7 no-escape "+fe(c.rne,Yt.units)+" \u2014 "+d+" (estimate)"))}let h=jt("button","","\xD7");h.onclick=()=>{ct.measure=-1,ct.restyle()},i.appendChild(h)}var Hc=[],Ve=[],Us=-1,ei=ot("evKind"),vr=ot("evMine");function Vc(){Q&&(Hc=sd(Q,ct.meSlot,Yt.units,sn,Yv),ei.querySelector("[value=ground]").hidden=!Q.ground,!Q.ground&&ei.value==="ground"&&(ei.value="all"),ct.meSlot<0&&(vr.checked=!1),vr.disabled=ct.meSlot<0,Gc())}function Gc(){if(!Q)return;Us=-1,ot("eventTip").hidden=!0,Ve=Hc.filter(e=>(!vr.checked||e.personal)&&(ei.value==="all"||e.kind===ei.value)),ot("eventFilter").textContent=(vr.checked?"Mine \xB7 ":"")+(ei.value==="all"?"Events":ei.selectedOptions[0].text)+" \xB7 "+Ve.length;let i=ei.value==="active"&&!Hc.some(e=>e.kind==="active")?"No radar seeker activations recorded in this replay.":"No matching events.";ot("eventCount").textContent=(ct.meSlot<0?"Set your player name in Settings for personal events. ":"")+(Ve.length?"Click to replay the lead-up. Filters also apply to the timeline.":i);for(let e of["prevEvent","nextEvent"])ot(e).disabled=!Ve.length;let t=ot("events");t.replaceChildren(),Ve.forEach((e,n)=>{let s=jt("button","ev"),r=jt("span","tm",je(e.t-Q.t0)),a=jt("span"),o=jt("strong","",e.label);o.style.color=e.color,a.append(o,jt("span","",e.title),jt("span","wp",e.detail)),s.append(r,a),s.onclick=()=>Xc(n),t.append(s)}),ot("tab-events").scrollTop=0,zi()}function Xc(i){let t=Ve[i];if(!t||!Q)return;Nn(""),ot("eventTip").hidden=!0,un(t.t-t.lead);let e=!ot("tab-events").hidden&&!ot("right").hidden;Un(t.unit,!1),ct.follow>=0&&(ct.setFollow(t.unit),hn()),e&&_r("events"),Us=i;let n=ot("events");n.querySelector(".current")?.classList.remove("current");let s=n.children[i];s.classList.add("current"),e&&s.scrollIntoView({block:"nearest"})}function Sd(i){if(!Ve.length)return;let t;if(Us>=0&&te<=Ve[Us].t+500)t=Us+i;else if(i>0)t=Ve.findIndex(e=>e.t>te);else for(t=Ve.length-1;t>=0&&Ve[t].t>=te;)t--;t<0&&(t=i>0?0:Ve.length-1),Xc(t%Ve.length)}function Yc(i,t){return 6+(i-Q.t0)/Math.max(1,Q.t1-Q.t0)*(t-12)}function Dd(i){return i.kind==="kills"?7:i.kind==="active"?43:33}function Ud(i){let t=ot("strip").getBoundingClientRect(),e=i.clientX-t.left,n=i.clientY-t.top,s=-1,r=6;return Ve.forEach((a,o)=>{if(Math.abs(n-Dd(a))>5)return;let l=Math.abs(Yc(a.t,t.width)-e);(l<r||s>=0&&l===r&&a.personal)&&(s=o,r=l)}),s}function tx(i){let t=ot("eventTip"),e=Ud(i);if(t.hidden=e<0,e<0)return;let n=Ve[e];t.textContent=je(n.t-Q.t0)+" \xB7 "+n.label+`
`+n.title+`
`+n.detail,t.style.borderColor=n.color;let s=ot("strip").clientWidth;t.style.left=Math.max(0,Math.min(s-t.offsetWidth,Yc(n.t,s)-t.offsetWidth/2))+"px"}function zi(){let i=ot("strip");if(!Q)return;let t=window.devicePixelRatio||1,e=i.clientWidth,n=i.clientHeight;if(!e)return;(i.width!==Math.round(e*t)||i.height!==Math.round(n*t))&&(i.width=Math.round(e*t),i.height=Math.round(n*t));let s=i.getContext("2d");s.setTransform(t,0,0,t,0,0),s.clearRect(0,0,e,n);let r=o=>Yc(o,e),a=20;if(s.fillStyle="#2f3948",s.fillRect(6,a-2,e-12,4),ct.selected>=0){let o=Q.units[ct.selected];s.fillStyle="#5a6b8a",s.fillRect(r(o.tStart),a-2,Math.max(2,r(o.tEnd)-r(o.tStart)),4)}s.fillStyle="#27deec",s.fillRect(6,a-2,r(te)-6,4);for(let o of[!1,!0]){s.globalAlpha=o?1:.6;for(let l of Ve){if(l.personal!==o)continue;s.fillStyle=l.color;let c=Math.round(r(l.t)),h=Dd(l);l.kind==="kills"?s.fillRect(c-1,h-4,o?4:2,10):l.kind==="ground"?s.fillRect(c-2,h-2,5,5):(s.beginPath(),s.arc(c,h,o?4:2.5,0,7),s.fill())}}s.globalAlpha=1,s.fillStyle="#fff",s.beginPath(),s.arc(r(te),a,6,0,7),s.fill()}function un(i){Q&&(Us=-1,ot("events").querySelector(".current")?.classList.remove("current"),te=Math.min(Q.t1,Math.max(Q.t0,i)),Nd(!0))}window.wtrvTest={seek:i=>un(i),select:i=>Un(i,!1),viewer:()=>ct,ses:()=>Q};function ua(){ot("play").textContent=vi?"\u275A\u275A":"\u25B6"}function ex(){let i=ot("speed");for(let a of ra){let o=document.createElement("option");o.value=String(a),o.textContent=a+"\xD7",i.appendChild(o)}i.value="1",i.onchange=()=>{gr=Number(i.value)},ot("play").onclick=Wc;let t=ot("strip"),e=!1,n=a=>{let o=t.getBoundingClientRect();un(Q.t0+(Q.t1-Q.t0)*Math.min(1,Math.max(0,(a.clientX-o.left-6)/(o.width-12))))},s=-1,r=0;t.addEventListener("pointerdown",a=>{!Q||!a.isPrimary||a.button!==0||(s=Ud(a),r=a.clientX,e=!0,t.setPointerCapture(a.pointerId),s<0&&n(a))}),t.addEventListener("pointermove",a=>{if(!(!Q||!a.isPrimary)){if(!e){tx(a);return}s>=0&&Math.abs(a.clientX-r)<4||(s=-1,ot("eventTip").hidden=!0,n(a))}}),t.addEventListener("pointerup",a=>{!e||!a.isPrimary||(e=!1,s>=0&&Xc(s))}),t.addEventListener("lostpointercapture",()=>{e=!1}),t.addEventListener("pointerleave",()=>{ot("eventTip").hidden=!0}),ot("prevEvent").onclick=()=>Sd(-1),ot("nextEvent").onclick=()=>Sd(1),ot("eventFilter").onclick=()=>{Nn(""),ot("right").hidden&&ot("openRight").click(),_r("events")},window.addEventListener("resize",zi),window.addEventListener("keydown",a=>{if(ot("settingsDialog").open||ot("groundMaps").open)return;if(!ot("fetchBox").hidden){a.key==="Escape"&&ot("fetchClose").click();return}let o=a.target.tagName;if(!(o==="INPUT"||o==="SELECT")&&!(a.code==="Space"&&o==="SUMMARY"))if(a.code==="Space")Wc(),a.preventDefault();else if(a.code==="ArrowLeft")un(te-(a.shiftKey?3e4:5e3));else if(a.code==="ArrowRight")un(te+(a.shiftKey?3e4:5e3));else if(a.key===","||a.key==="."){let l=ra.indexOf(gr)+(a.key==="."?1:-1);l>=0&&l<ra.length&&(gr=ra[l],i.value=String(gr))}else a.key==="f"||a.key==="F"?ot("btnFollow").click():a.key==="m"||a.key==="M"?ot("btnMe").click():a.key==="t"||a.key==="T"?ct.topView():a.key==="2"?xr("2d"):a.key==="3"?xr("3d"):a.key==="h"||a.key==="H"?(ct.homeCamera(),hn()):a.key==="Escape"&&(!ot("debrief").hidden||!ot("library").hidden?Nn(""):Cd())})}function Wc(){Q&&(!vi&&te>=Q.t1&&(te=Q.t0),vi=!vi,ua())}function nx(){ot("btnHome").onclick=()=>{ct.homeCamera(),hn()},ot("btnTop").onclick=()=>ct.topView(),ot("btn3d").onclick=()=>xr("3d"),ot("btn2d").onclick=()=>xr("2d"),ot("btnDebrief").onclick=()=>Nn(ot("debrief").hidden?"debrief":""),ot("btnGroundMaps").onclick=()=>{Q?.ground&&(vi=!1,ua(),oh(Q,la(Q.levelName)))},ot("btnLibrary").onclick=()=>Nn(ot("library").hidden?"library":""),ot("btnMe").onclick=()=>{if(!Q)return;if(ct.meSlot<0){ot("settingsBtn").click(),ot("me").focus();return}let n=Q.playerBySlot.get(ct.meSlot),s=Oc(n,te);s&&(Un(s.id,!1),ct.setFollow(s.id),hn())},ot("btnFollow").onclick=()=>{ct.follow>=0?ct.setFollow(-1):ct.selected>=0&&ct.setFollow(ct.selected),hn()};let i=ot("units");i.value=Yt.units,i.onchange=()=>{Yt.units=i.value,Ls(),xi(!0),Vc()};let t=ot("me");t.value=Yt.me,t.onchange=()=>{if(Yt.me=t.value.trim(),Ls(),!Q)return;for(let s of Q.players)s.highlight=!1;ct.resolveMe();let n=Q.playerBySlot.get(ct.meSlot);n&&(n.highlight=!0),ct.restyle(),Oi(),Vc(),zi(),ca.reset(),Bi.invalidate()};let e=ot("wingmen");e.value=Yt.wingmen||"",e.onchange=()=>{Yt.wingmen=e.value.trim(),Ls(),ca.reset(),Bi.invalidate()},ot("btnAll").onclick=()=>{if(Q){for(let n of Q.players)n.hidden=!1;ct.restyle(),Oi()}},ot("btnInvolved").onclick=()=>{if(!Q)return;let n=Zv();if(n.size){for(let s of Q.players)s.hidden=!n.has(s.slot);ct.restyle(),Oi()}},vr.onchange=Gc,ei.onchange=Gc}var ix="Drag: rotate around the screen centre \xB7 Right-drag: move \xB7 Wheel: zoom to the cursor \xB7 Click: select \xB7 Double-click: follow (or centre on the ground) \xB7 Shift-click: measure",sx="Drag: move \xB7 Wheel: zoom \xB7 Click: select \xB7 Double-click: follow \xB7 Shift-click: measure";function xr(i){ct.setMode(i),Yt.view!==i&&(Yt.view=i,Ls()),ot("btn3d").classList.toggle("on",i==="3d"),ot("btn2d").classList.toggle("on",i==="2d"),ot("btnTop").disabled=i==="2d",ot("hint").textContent=i==="2d"?sx:ix,ot("scale").hidden=i!=="2d"}function rx(){if(ct.mode!=="2d")return;let i=ct.metresPerPx(),t=Yt.units==="aviation",e=t?1852:1e3,n=[.1,.2,.5,1,2,5,10,20,50,100],s=n[0];for(let r of n)r*e/i<=160&&(s=r);ot("scaleBar").style.width=Math.round(s*e/i)+"px",ot("scaleTxt").textContent=s+(t?" nm":" km")}function ox(){for(let i of Array.from(document.querySelectorAll("[data-set]"))){let t=i.dataset.set;i instanceof HTMLInputElement?i.checked=!!Yt[t]:i.value=String(Yt[t]),i.onchange=()=>{Yt[t]=i instanceof HTMLInputElement?i.checked:i.dataset.num?Number(i.value):i.value,t!=="liveRecord"&&yr.customize(),Ls(),(t==="shade"||t==="grid")&&ct.paintTerrain(),t==="liveRecord"&&Pd(!!Yt.liveRecord)}}}function _r(i){for(let t of Array.from(document.querySelectorAll(".tabs button")))t.classList.toggle("on",t.dataset.tab===i);for(let t of["display","selected","events"])ot("tab-"+t).hidden=t!==i;i==="selected"&&xi(!0)}function ax(){for(let i of Array.from(document.querySelectorAll(".tabs button")))i.onclick=()=>_r(i.dataset.tab)}function Nn(i){ot("debrief").hidden=i!=="debrief",ot("library").hidden=i!=="library",ot("btnDebrief").classList.toggle("on",i==="debrief"),ot("btnLibrary").classList.toggle("on",i==="library"),i==="debrief"?Bi.open():i==="library"&&ca.open()}var Bi=new Jo(ot("debrief"),{ses:()=>Q,settings:Yt,meSlot:()=>ct.meSlot,unitTitle:sn,seek:i=>{Nn(""),un(i)},watch:(i,t,e)=>{Nn(""),!(i<0||!Q)&&(un(i),t>=0&&(Un(t,!1),e&&(ct.setFollow(t),hn())))}}),ca=new $o(ot("library"),{settings:Yt,saveSettings:()=>Ls(),close:()=>Nn(""),openMatch:async i=>{Nn("");let t=ot("session");t.value!==i&&(t.value=i,await Bc(i))}}),Ed=0;function Nd(i){let t=performance.now();!i&&t-Ed<120||(Ed=t,Q&&(ot("clock").textContent=je(te-Q.t0),zi(),xi(!1),Qv(),ha(),rx(),ot("needle").style.transform="rotate("+-ct.viewHeading()+"deg)"))}function Fd(i){let t=Math.min(100,i-Md);Md=i,Q&&(vi&&(te+=t*gr,te>=Q.t1&&(te=Q.t1,vi=!1,ua())),ct.update(te),Nd(!1)),requestAnimationFrame(Fd)}window.wtrv={viewer:ct,seek:un,select:Un,showPage:Nn,debrief:Bi,library:ca,get t(){return te},get ses(){return Q},play:Wc};qv();})();
/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
