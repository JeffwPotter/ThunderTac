(()=>{var Sd=Object.defineProperty;var Ed=(i,t,e)=>t in i?Sd(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var W=(i,t,e)=>Ed(i,typeof t!="symbol"?t+"":t,e);var Gc=["me","wingmen","pkScope","liveRecord","units","view"],Wc={acTrail:0,msTrail:0,sticks:!1,grid:!1,labels:"focus",missileLabels:!1,radar:"off",desig:"off",seeker:!1,dlz:!1,notchAssist:!1,cms:!1,activeMark:!1,gunLines:"off",mgRounds:!1,shells:!1,airfields:!1},Xc={Tactical:{},Clean:Wc,Cinematic:{...Wc,labels:"off",missiles:!1,bombs:!1}},io={air:{...Xc,BVR:{radar:"all",desig:"all",msKeep:"all",acTrail:60,lblSpeed:!0},Defensive:{labels:"focus",radar:"off",dlz:!1,sticks:!1,acTrail:10,msTrail:15,grid:!1}},ground:{...Xc,Gunnery:{labels:"focus",mgRounds:!1,shellKeep:30,gunLines:"all",acTrail:0,radar:"off"},CAS:{shells:!1,mgRounds:!1,gunLines:"off",radar:"all",desig:"all",lblSpeed:!0}}},Yc={"X-ThunderTac":"settings"},Bi=document.getElementById("preset"),so=document.getElementById("saveWarning"),qc=Array.from(document.querySelectorAll("[data-set]"));function Zc(i,t){let e={air:{preset:"Tactical",custom:{}},ground:{preset:"Tactical",custom:{}}},n="air",s=Promise.resolve(),r=!1;function o(u){let y={};for(let g of qc){let m=g.dataset.set;if(m==="liveRecord")continue;let p=u[m];typeof p==typeof t[m]&&(g instanceof HTMLSelectElement&&!Array.from(g.options).some(_=>_.value===String(p))||Object.assign(y,{[m]:p}))}return y}async function a(){try{let u=await fetch("/api/preferences",{headers:Yc});if(!u.ok)throw Error();let y=await u.json();for(let g of Gc){let m=y.global?.[g];typeof m==typeof t[g]&&Object.assign(i,{[g]:m})}for(let g of["air","ground"]){let m=y[g];m&&(m.preset==="Custom"||Object.hasOwnProperty.call(io[g],m.preset))&&(e[g]={preset:m.preset,custom:o(m.custom||{})})}r=!0}catch{so.hidden=!1}}function l(){if(!r)return;let u=Object.fromEntries(Gc.map(g=>[g,i[g]])),y=JSON.stringify({global:u,...e});s=s.then(async()=>{let g=await fetch("/api/preferences",{headers:Yc,method:"PUT",body:y,keepalive:!0});so.hidden=g.ok}).catch(()=>{so.hidden=!1})}function c(){let{preset:u,custom:y}=e[n];Object.assign(i,o(t),u==="Custom"?y:io[n][u]),Bi.value=u;for(let g of qc){let m=i[g.dataset.set];g instanceof HTMLInputElement?g.checked=!!m:g.value=String(m)}}function h(u){n=u?"ground":"air",Bi.replaceChildren();for(let y of[...Object.keys(io[n]),"Custom"])Bi.add(new Option(y,y));c()}function d(){e[n]={preset:"Custom",custom:o(i)},Bi.value="Custom"}function f(u){Bi.onchange=()=>{e[n].preset=Bi.value,c(),u(),l()}}return{load:a,save:l,enter:h,customize:d,bind:f}}var Tn=i=>document.getElementById(i),Kc=new Map(Array.from(document.querySelectorAll("#layerFields [data-set]"),i=>[i.dataset.set,i.closest("label")]));function Jc(){let i=Tn("settingsDialog");Tn("settingsBtn").onclick=()=>i.showModal();for(let[t,e]of[["left","Players"],["right","Right"]]){let r=function(o){Tn(t).hidden=!o,n.hidden=o,(o?s:n).focus()},n=Tn("open"+e),s=Tn("close"+e);n.onclick=()=>r(!0),s.onclick=()=>r(!1)}}function $c(i){let t=Tn("battleMode");t.hidden=!1,t.textContent=i?"Ground RB":"Air RB",t.classList.toggle("ground",i);let e=Tn("groups");for(let o of Kc.values())Tn("layerFields").append(o);e.replaceChildren();function n(o,...a){for(let l of a)o.append(Kc.get(l))}function s(o,...a){let l=document.createElement("details"),c=document.createElement("summary");c.textContent=o,l.append(c),n(l,...a),e.append(l)}let r=["seeker","activeMark","cms","bombs","scanZone","desig","dlz"];i?(n(Tn("quick"),"shells","gunLines","shellKeep","labels"),s("Guns & ammunition","mgRounds"),s("Air support","missiles","radar","notchAssist",...r)):(n(Tn("quick"),"notchAssist","missiles","radar","labels"),s("Weapons & radar",...r)),s("Trails & labels","lblName","lblType","lblAlt","lblSpeed","missileLabels","acTrail","msTrail","msKeep","trailStyle","lineWidth"),s("Units & terrain","ai","ground","dead","sticks","vector","airfields","areas","objects","trees","shade","grid")}function jc(i){let t=x=>document.getElementById(x),e=x=>t(x),n=t("fetchBox"),s=t("fetchId"),r=t("battles"),o=t("scanInfo"),a=t("fetchMsg"),l=e("latestBattle"),c=e("rescan"),h=e("fetchGo"),d=new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),f=x=>location.assign(location.pathname+"?s="+encodeURIComponent(x)),u=(x,S=!1)=>{a.textContent=x,a.classList.toggle("err",S)},y=!1,g,m="";function p(x){y=x,l.disabled=h.disabled=s.disabled=c.disabled=x;for(let S of r.querySelectorAll("button"))S.disabled=x}async function _(){if(g)return g;g=(async()=>{try{let x=await fetch("/api/discovery",{cache:"no-store"});if(!x.ok)throw Error();let S=await x.json(),A=S.battles[0],R=JSON.stringify(S);if(m===R)return A;m=R,l.hidden=!A,A&&(l.textContent=A.libraryId?"Open latest":"Import latest",l.title=i(A.level)+" \xB7 "+d.format(new Date(A.start))),o.title=S.folders.join(`
`),o.textContent=S.folders.length?S.battles.length+(S.battles.length===1?" recent battle \xB7 ":" recent battles \xB7 ")+S.battles.filter(b=>b.libraryId).length+" in library"+(S.duplicates?" \xB7 "+S.duplicates+(S.duplicates===1?" duplicate grouped":" duplicates grouped"):"")+(S.skipped?" \xB7 "+S.skipped+" incomplete or unsupported":""):"No replay folder found. Set WTRV_REPLAYS to your War Thunder Replays folder or paste a link below.";let E=document.createDocumentFragment();for(let b of S.battles){let T=document.createElement("div"),L=document.createElement("span"),I=document.createElement("time"),D=document.createElement("button");T.className="battle",T.dataset.session=b.id,L.textContent=i(b.level),L.title=b.mission+" \xB7 "+b.id,I.dateTime=b.start,I.textContent=d.format(new Date(b.start)),D.textContent=b.libraryId?"Open":"Import",D.className=b.libraryId?"imported":"on",D.disabled=y,D.onclick=()=>b.libraryId?f(b.libraryId):M(b.id,i(b.level)),T.append(L,I,D),E.append(T)}return r.replaceChildren(E),A}catch{m="",l.hidden=!0,r.replaceChildren(),o.textContent="Could not scan replays. Refresh to retry.";return}})();try{return await g}finally{g=void 0}}async function M(x,S="Match"){if(!y){if(!x){u("Paste a replay link or session ID first.",!0);return}p(!0),n.hidden=!1,u("Checking "+S+"\u2026");try{let A=await fetch("/api/fetch?id="+encodeURIComponent(x),{method:"POST"});if(!A.ok)throw Error(await A.text());for(;;){let R=await A.json();if(R.state==="done"){if(!n.hidden){f(R.id);return}u(S+" is ready. Choose Open to view it."),await _();return}if(R.state==="failed"){let E=R.message||"Import failed.";if(E.startsWith("conversion failed")){let b=E.trim().split(`
`).pop();throw Error(S+` \xB7 Conversion failed. Downloaded pieces kept for retry. No match added.
`+b)}throw Error(E)}if(u(S+" \xB7 "+(R.state==="converting"?"Converting\u2026":"Downloading\u2026")+" "+R.pieces+" pieces \xB7 "+(R.bytes/1e6).toFixed(1)+" MB"),await new Promise(E=>setTimeout(E,700)),A=await fetch("/api/fetch/"+encodeURIComponent(R.id),{cache:"no-store"}),!A.ok)throw Error("Progress unavailable. Refresh to check the library.")}}catch(A){u(A instanceof Error?A.message:"Could not reach the viewer.",!0)}finally{p(!1)}}}l.onclick=async()=>{if(y)return;let x=await _();if(!x){n.hidden=!1;return}x.libraryId?f(x.libraryId):await M(x.id,i(x.level))},t("btnFetch").onclick=()=>{n.hidden=!1,_()},t("fetchClose").onclick=()=>{n.hidden=!0},c.onclick=()=>{y||(u(""),_())},s.onkeydown=x=>{x.key==="Enter"&&h.click()},h.onclick=()=>M(s.value.trim());let v=()=>{!y&&!document.hidden&&_()};window.addEventListener("focus",v),window.setInterval(v,6e4),_()}var wd=/[␀-➿-]/g;function Td(i){return(i||"").replace(wd,"").trim()}var xr;function nh(i,t,e,n){if(!i||!n)return null;let s=i.byAircraft[t.toLowerCase()]||[],r=[n,n.replace(/^radar/,"").replace(/^./,a=>a.toLowerCase())],o=null;for(let a of s){let l=i.sensors[a];if(l){for(let c of r){let h=l.patterns[c];if(h&&(!o||l.name===e)){o=h;break}}if(o&&l.name===e)break}}return o}async function Us(i){let t=await fetch(i);if(!t.ok)throw new Error(i+" \u2192 "+t.status);return t.json()}async function ih(i,t){let e="/api/session/"+encodeURIComponent(i)+"/";t("Reading match\u2026");let[n,s,r,o,a,l]=await Promise.all([Us(e+"manifest.json"),Us(e+"players.json"),Us(e+"units.json"),Us(e+"events.json"),Us(e+"states.json"),fetch(e+"tracks.bin").then(x=>{if(!x.ok)throw new Error("tracks.bin \u2192 "+x.status);return x.arrayBuffer()})]);t("Building tracks\u2026");let c=r.map(x=>{let S=R=>{let E=x.columns.find(b=>b.name===R);if(E)return E.type==="u32"?new Uint32Array(l,E.offset,E.count):E.type==="f32"?new Float32Array(l,E.offset,E.count):new Uint8Array(l,E.offset,E.count)};return{id:x.id,kind:x.kind,name:Td(x.name).replace(" (estimated)",""),cls:x.class||"",player:x.player===void 0?-1:x.player,ai:!!x.ai,team:x.team||0,parent:x.parent===void 0?-1:x.parent,tStart:x.tStart,tEnd:x.tEnd,destroyed:!!x.destroyed,estimated:!!x.estimated,isStatic:!!x.static,n:x.samples,t:S("t"),x:S("x"),y:S("y"),z:S("z"),heading:S("heading"),pitch:S("pitch"),roll:S("roll"),gunBearing:S("gunBearing"),gunElev:S("gunElev"),seekerMode:S("seekerMode"),seekerKind:S("seekerKind"),seekerRange:S("seekerRange"),tex:S("targetEstX"),tey:S("targetEstY"),tez:S("targetEstZ"),missile:x.missile,cmType:x.countermeasure?x.countermeasure.type:void 0,speed:S("speed"),g:S("g"),mach:S("mach"),agl:S("agl"),climb:S("climb"),owner:-1}});for(let x of c)x.kind==="aircraft"?(x.owner=x.player,x.speed||Qc(x)):x.kind==="ground"&&x.player>=0&&(x.owner=x.player,x.speed||Qc(x,6));for(let x of c)x.kind!=="aircraft"&&x.parent>=0&&c[x.parent]&&(x.owner=c[x.parent].owner,x.team||(x.team=c[x.parent].team));let h=s.map(x=>({slot:x.slot,name:x.name,clan:x.clan||"",team:x.team,units:[...x.units||[],...x.vehicles||[]].sort((S,A)=>c[S].tStart-c[A].tStart),vehicles:x.vehicles||[],results:x.results||{},hidden:!1,highlight:!1})),d=new Map;for(let x of h)d.set(x.slot,x);Ad(c,a);let f=String(n.match.level||"").split("/").pop().replace(/\.bin$/,"");t("Reading terrain\u2026");let u=await ro(f),y=o.filter(x=>x.type==="kill"),g=[];try{let x=await fetch(e+"launches.json");x.ok&&(g=await x.json())}catch{}g.sort((x,S)=>x.t-S.t);let m=null;try{let x=await fetch(e+"map.json");x.ok&&(m=await x.json())}catch{}let p=new Map;try{let x=await fetch(e+"stats.json");if(x.ok)for(let S of await x.json())p.set(S.slot,S)}catch{}if(xr===void 0){xr=null;try{let x=await fetch("/api/catalog/radars.json");x.ok&&(xr=await x.json())}catch{}}let _=new Map;for(let x of g)_.set(x.missile,x);let M=null;try{let x=await fetch(e+"shots.json");x.ok&&(M=Cd(await x.json(),l))}catch{}let v=c.some(x=>x.kind==="ground"&&x.player>=0);return{id:i,manifest:n,players:h,playerBySlot:d,units:c,events:o,kills:y,launches:g,launchByMissile:_,map:m,stats:p,radars:xr,t0:n.match.tFirstMs,t1:n.match.tLastMs,terrain:u,levelName:f,shots:M,ground:v}}async function ro(i){try{let t="/api/terrain/"+encodeURIComponent(i)+"/",e=await fetch(t+"terrain.json");if(!e.ok)return null;let n=await e.json(),s=await(await fetch(t+"height.u16")).arrayBuffer(),r=new Uint16Array(s),o=n.gridSize,a=new Float32Array(o*o),l=(n.hMax-n.hMin)/65535;for(let f=0;f<o*o;f++)a[f]=n.hMin+r[f]*l;let c=null,h=n.detail;if(h&&h.w>1&&h.h>1)try{let f=await fetch(t+"detail.u16");if(f.ok){let u=new Uint16Array(await f.arrayBuffer());if(u.length===h.w*h.h){let y=new Float32Array(u.length),g=(h.hMax-h.hMin)/65535;for(let m=0;m<u.length;m++)y[m]=h.hMin+u[m]*g;c={w:h.w,h:h.h,x0:h.x0,z0:h.z0,cell:h.cellM,hMin:h.hMin,hMax:h.hMax,v:y}}}}catch{}let d=null;if(n.objects&&n.objects.count>0)try{let f=await fetch(t+"objects.bin");if(f.ok){let u=await f.arrayBuffer(),y=new DataView(u),g=Math.floor(u.byteLength/52),m=new Uint16Array(g),p=new Float32Array(g*3),_=new Float32Array(g*9);for(let M=0;M<g;M++){let v=M*52;m[M]=y.getUint16(v,!0);for(let x=0;x<3;x++)p[M*3+x]=y.getFloat32(v+4+4*x,!0);for(let x=0;x<9;x++)_[M*9+x]=y.getFloat32(v+16+4*x,!0)}d={n:g,types:n.objects.types||[],t:m,p,r:_}}}catch{}return{n:o,x0:n.x0,z0:n.z0,x1:n.x1,z1:n.z1,cell:n.cellM,hMin:n.hMin,hMax:n.hMax,water:n.waterLevel,h:a,detail:c,objects:d}}catch{return null}}function An(i,t,e){if(!i)return 0;let n=i.detail;if(n){let M=(t-n.x0)/n.cell,v=(e-n.z0)/n.cell;if(M>=0&&v>=0&&M<n.w-1&&v<n.h-1){let x=Math.floor(M),S=Math.floor(v),A=M-x,R=v-S,E=n.w,b=n.v,T=b[S*E+x],L=b[S*E+x+1],I=b[(S+1)*E+x],D=b[(S+1)*E+x+1];return Math.max((T*(1-A)+L*A)*(1-R)+(I*(1-A)+D*A)*R,i.water)}}let s=(t-i.x0)/i.cell-.5,r=(e-i.z0)/i.cell-.5,o=i.n,a=Math.max(0,Math.min(o-1.001,s)),l=Math.max(0,Math.min(o-1.001,r)),c=Math.floor(a),h=Math.floor(l),d=a-c,f=l-h,u=i.h,y=u[h*o+c],g=u[h*o+c+1],m=u[(h+1)*o+c],p=u[(h+1)*o+c+1],_=(y*(1-d)+g*d)*(1-f)+(m*(1-d)+p*d)*f;return Math.max(_,i.water)}function Qc(i,t=1){let e=i.n,n=new Float32Array(e),s=new Float32Array(e),r=new Float32Array(e),o=new Float32Array(e),a=new Float32Array(e);for(let l=0;l<e;l++){let c=Math.max(0,l-t),h=Math.min(e-1,l+t),d=(i.t[h]-i.t[c])/1e3;d<=0||(r[l]=(i.x[h]-i.x[c])/d,o[l]=(i.y[h]-i.y[c])/d,a[l]=(i.z[h]-i.z[c])/d,n[l]=Math.hypot(r[l],o[l],a[l]))}for(let l=0;l<e;l++){let c=Math.max(0,l-2),h=Math.min(e-1,l+2),d=(i.t[h]-i.t[c])/1e3;if(d<=0){s[l]=1;continue}let f=(r[h]-r[c])/d,u=(o[h]-o[c])/d+9.81,y=(a[h]-a[c])/d;s[l]=Math.hypot(f,u,y)/9.81}i.speed=n,i.g=s}function Ad(i,t){let e=new Map;for(let n of t){let s=i[n.unit];if(!s)continue;let r=e.get(n.unit);r||(r={},e.set(n.unit,r)),Object.assign(r,n.set);let o=[];for(let c=1;c<=8;c++){let h=r["target"+c];if(h!==void 0&&h!==""){let d=parseInt(h,10);isNaN(d)||o.push(d)}}let a={t:n.t,on:r.radarOn==="1",state:r.radarState||"off",pattern:r.radarPattern||"",label:r.radarLabel||"",sensor:r.radarSensor||"",az:parseFloat(r.antennaAzimuth)||0,el:parseFloat(r.antennaElevation)||0,targets:o,targetRange:parseFloat(r.targetRange)||0};s.radar||(s.radar=[]);let l=s.radar[s.radar.length-1];l&&l.t===n.t?s.radar[s.radar.length-1]=a:s.radar.push(a)}}function ei(i,t){let e=i.radar;if(!e||!e.length||t<e[0].t)return null;let n=0,s=e.length-1;for(;n<s;){let r=n+s+1>>1;e[r].t<=t?n=r:s=r-1}return e[n]}function Ne(i,t){let e=i.t,n=0,s=i.n-1;if(t<=e[0])return 0;if(t>=e[s])return s;for(;n<s;){let r=n+s+1>>1;e[r]<=t?n=r:s=r-1}return n}function th(i,t,e){let n=(t-i+540)%360-180;return i+n*e}function Fe(i,t,e){let n=Ne(i,t),s=Math.min(i.n-1,n+1),r=i.t[n],o=i.t[s],a=o>r?(t-r)/(o-r):0;a<0?a=0:a>1&&(a=1),e.i=n,e.f=a;let l=o-r;if(i.kind==="aircraft"&&l>0&&l<2e3&&n>0&&s<i.n-1){let c=n-1,h=s+1,d=i.t[s]-i.t[c],f=i.t[h]-i.t[n],u=a*a,y=u*a,g=2*y-3*u+1,m=y-2*u+a,p=-2*y+3*u,_=y-u,M=v=>{let x=d>0?(v[s]-v[c])/d*l:0,S=f>0?(v[h]-v[n])/f*l:0;return g*v[n]+m*x+p*v[s]+_*S};e.x=M(i.x),e.y=M(i.y),e.z=M(i.z)}else e.x=i.x[n]+(i.x[s]-i.x[n])*a,e.y=i.y[n]+(i.y[s]-i.y[n])*a,e.z=i.z[n]+(i.z[s]-i.z[n])*a;if(i.heading)e.heading=th(i.heading[n],i.heading[s],a),e.pitch=i.pitch[n]+(i.pitch[s]-i.pitch[n])*a,e.roll=th(i.roll[n],i.roll[s],a);else{let c=Math.max(0,n-1),h=Math.min(i.n-1,n+1),d=i.x[h]-i.x[c],f=i.y[h]-i.y[c],u=i.z[h]-i.z[c],y=Math.hypot(d,u);e.heading=y>.01?Math.atan2(d,u)*180/Math.PI:0,e.pitch=Math.atan2(f,y)*180/Math.PI,e.roll=0}return e}function Fn(i,t,e){if(!i)return NaN;let n=Math.min(e-1,t.i+1);return i[t.i]+(i[n]-i[t.i])*t.f}function je(i){let t=Math.max(0,Math.floor(i/1e3));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}var eh={target_down:"target was already destroyed",decoyed:"decoyed by flares or chaff",out_of_energy:"ran out of energy",no_lock:"seeker never locked the target",lost_lock:"seeker lost the target"};function ao(i){return i?i.outcome==="kill"?"Kill":i.outcome==="close"?"Passed within "+i.missDistanceM+" m, no kill recorded":i.outcome==="miss"?"Missed"+(eh[i.reason]?": "+eh[i.reason]:"")+(i.missDistanceM!==void 0?" (closest "+(i.missDistanceM>=1e3?(i.missDistanceM/1e3).toFixed(1)+" km":i.missDistanceM+" m")+")":""):"Target not identified":""}function Cd(i,t){if(!i||!i.columns||!i.columns.x)return null;let e=r=>new Float32Array(t,r.offset,r.count),n=(i.shots||[]).map(r=>({t:r.t,unit:r.unit,weapon:r.weapon,cls:r.class||"unknown",caliberMm:r.caliberMm||0,weaponName:r.weaponName||"",shell:r.shell||"",shellType:r.shellType||"",shellSource:r.shellSource||"",ammoSlot:r.ammoSlot,ammoLeft:r.ammoLeft,reloadS:r.reloadS||0,speedMs:r.speedMs||0,bearing:r.bearingDeg,elev:r.elevDeg,elevAdj:r.elevAdjDeg||0,p0:r.p0,n:r.n,tEnd:r.tEnd||r.t,end:r.end||"none",hit:r.hit===void 0?-1:r.hit,kill:!!r.kill,missM:r.missM===void 0?-1:r.missM}));n.sort((r,o)=>r.t-o.t);let s=new Map;for(let r of n){let o=s.get(r.unit);o||(o=[],s.set(r.unit,o)),o.push(r)}return{dt:i.pathDtMs||40,x:e(i.columns.x),y:e(i.columns.y),z:e(i.columns.z),list:n,byUnit:s}}function oo(i){if(!i)return"";let t=i.replace(/^\d+(\.\d+)?mm_/i,"");return t=t.replace(/_ball/i,"").replace(/^(ap|i|t|he|apcr)_(?=[a-z])/i,e=>e.toUpperCase()),t.replace(/_/g," ").toUpperCase()}var Di={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Ui={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Rd=0,sh=1,Pd=2;var xu=1,Id=2,Vn=3,di=0,Ze=1,Te=2,hi=0,as=1,rh=2,ah=3,oh=4,Ld=5,wi=100,Dd=101,Ud=102,Nd=103,Fd=104,kd=200,Od=201,Bd=202,zd=203,zo=204,Ho=205,Hd=206,Vd=207,Gd=208,Wd=209,Xd=210,Yd=211,qd=212,Zd=213,Kd=214,Vo=0,Go=1,Wo=2,hs=3,Xo=4,Yo=5,qo=6,Zo=7,ac=0,Jd=1,$d=2,ui=0,jd=1,Qd=2,tf=3,ef=4,nf=5,sf=6,rf=7;var vu=300,us=301,ds=302,Ko=303,Jo=304,La=306,$o=1e3,Ai=1001,jo=1002,en=1003,af=1004;var vr=1005;var Rn=1006,lo=1007;var Ci=1008;var Yn=1009,_u=1010,Mu=1011,Js=1012,oc=1013,Ri=1014,Pn=1015,sr=1016,lc=1017,cc=1018,fs=1020,bu=35902,Su=1021,Eu=1022,yn=1023,wu=1024,Tu=1025,os=1026,ps=1027,hc=1028,uc=1029,Au=1030,dc=1031;var fc=1033,Kr=33776,Jr=33777,$r=33778,jr=33779,Qo=35840,tl=35841,el=35842,nl=35843,il=36196,sl=37492,rl=37496,al=37808,ol=37809,ll=37810,cl=37811,hl=37812,ul=37813,dl=37814,fl=37815,pl=37816,ml=37817,gl=37818,yl=37819,xl=37820,vl=37821,Qr=36492,_l=36494,Ml=36495,Cu=36283,bl=36284,Sl=36285,El=36286;var ta=2300,wl=2301,co=2302,lh=2400,ch=2401,hh=2402;var of=3200,lf=3201;var Ru=0,cf=1,li="",Xe="srgb",_s="srgb-linear",Da="linear",ue="srgb";var zi=7680;var uh=519,hf=512,uf=513,df=514,Pu=515,ff=516,pf=517,mf=518,gf=519,Tl=35044,Ms=35048;var dh="300 es",Gn=2e3,ea=2001,qn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],fh=1234567,qs=Math.PI/180,$s=180/Math.PI;function Wn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]).toLowerCase()}function Be(i,t,e){return Math.max(t,Math.min(e,i))}function pc(i,t){return(i%t+t)%t}function yf(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function xf(i,t,e){return i!==t?(e-i)/(t-i):0}function Zs(i,t,e){return(1-e)*i+e*t}function vf(i,t,e,n){return Zs(i,t,1-Math.exp(-e*n))}function _f(i,t=1){return t-Math.abs(pc(i,t*2)-t)}function Mf(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function bf(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Sf(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Ef(i,t){return i+Math.random()*(t-i)}function wf(i){return i*(.5-Math.random())}function Tf(i){i!==void 0&&(fh=i);let t=fh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Af(i){return i*qs}function Cf(i){return i*$s}function Rf(i){return(i&i-1)===0&&i!==0}function Pf(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function If(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Lf(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),d=r((t-n)/2),f=o((t-n)/2),u=r((n-t)/2),y=o((n-t)/2);switch(s){case"XYX":i.set(a*h,l*d,l*f,a*c);break;case"YZY":i.set(l*f,a*h,l*d,a*c);break;case"ZXZ":i.set(l*d,l*f,a*h,a*c);break;case"XZX":i.set(a*h,l*y,l*u,a*c);break;case"YXY":i.set(l*u,a*h,l*y,a*c);break;case"ZYZ":i.set(l*y,l*u,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function gn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function he(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Iu={DEG2RAD:qs,RAD2DEG:$s,generateUUID:Wn,clamp:Be,euclideanModulo:pc,mapLinear:yf,inverseLerp:xf,lerp:Zs,damp:vf,pingpong:_f,smoothstep:Mf,smootherstep:bf,randInt:Sf,randFloat:Ef,randFloatSpread:wf,seededRandom:Tf,degToRad:Af,radToDeg:Cf,isPowerOfTwo:Rf,ceilPowerOfTwo:Pf,floorPowerOfTwo:If,setQuaternionFromProperEuler:Lf,normalize:he,denormalize:gn},St=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Be(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Yt=class i{constructor(t,e,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],u=n[5],y=n[8],g=s[0],m=s[3],p=s[6],_=s[1],M=s[4],v=s[7],x=s[2],S=s[5],A=s[8];return r[0]=o*g+a*_+l*x,r[3]=o*m+a*M+l*S,r[6]=o*p+a*v+l*A,r[1]=c*g+h*_+d*x,r[4]=c*m+h*M+d*S,r[7]=c*p+h*v+d*A,r[2]=f*g+u*_+y*x,r[5]=f*m+u*M+y*S,r[8]=f*p+u*v+y*A,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*o-a*c,f=a*l-h*r,u=c*r-o*l,y=e*d+n*f+s*u;if(y===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/y;return t[0]=d*g,t[1]=(s*c-h*n)*g,t[2]=(a*n-s*o)*g,t[3]=f*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-a*e)*g,t[6]=u*g,t[7]=(n*l-c*e)*g,t[8]=(o*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ho.makeScale(t,e)),this}rotate(t){return this.premultiply(ho.makeRotation(-t)),this}translate(t,e){return this.premultiply(ho.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ho=new Yt;function Lu(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function na(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Df(){let i=na("canvas");return i.style.display="block",i}var ph={};function Xs(i){i in ph||(ph[i]=!0,console.warn(i))}function Uf(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Nf(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Ff(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var te={enabled:!0,workingColorSpace:_s,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ue&&(i.r=Xn(i.r),i.g=Xn(i.g),i.b=Xn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ue&&(i.r=ls(i.r),i.g=ls(i.g),i.b=ls(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===li?Da:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Xn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ls(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var mh=[.64,.33,.3,.6,.15,.06],gh=[.2126,.7152,.0722],yh=[.3127,.329],xh=new Yt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vh=new Yt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);te.define({[_s]:{primaries:mh,whitePoint:yh,transfer:Da,toXYZ:xh,fromXYZ:vh,luminanceCoefficients:gh,workingColorSpaceConfig:{unpackColorSpace:Xe},outputColorSpaceConfig:{drawingBufferColorSpace:Xe}},[Xe]:{primaries:mh,whitePoint:yh,transfer:ue,toXYZ:xh,fromXYZ:vh,luminanceCoefficients:gh,outputColorSpaceConfig:{drawingBufferColorSpace:Xe}}});var Hi,Al=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Hi===void 0&&(Hi=na("canvas")),Hi.width=t.width,Hi.height=t.height;let n=Hi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Hi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=na("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Xn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Xn(e[n]/255)*255):e[n]=Xn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},kf=0,ia=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:kf++}),this.uuid=Wn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(uo(s[o].image)):r.push(uo(s[o]))}else r=uo(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function uo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Al.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Of=0,Ke=class i extends qn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ai,s=Ai,r=Rn,o=Ci,a=yn,l=Yn,c=i.DEFAULT_ANISOTROPY,h=li){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=Wn(),this.name="",this.source=new ia(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==vu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case $o:t.x=t.x-Math.floor(t.x);break;case Ai:t.x=t.x<0?0:1;break;case jo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case $o:t.y=t.y-Math.floor(t.y);break;case Ai:t.y=t.y<0?0:1;break;case jo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=vu;Ke.DEFAULT_ANISOTROPY=1;var Ee=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],u=l[5],y=l[9],g=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-g)<.01&&Math.abs(y-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+g)<.1&&Math.abs(y+m)<.1&&Math.abs(c+u+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(c+1)/2,v=(u+1)/2,x=(p+1)/2,S=(h+f)/4,A=(d+g)/4,R=(y+m)/4;return M>v&&M>x?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=S/n,r=A/n):v>x?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=S/s,r=R/s):x<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(x),n=A/r,s=R/r),this.set(n,s,r,e),this}let _=Math.sqrt((m-y)*(m-y)+(d-g)*(d-g)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-y)/_,this.y=(d-g)/_,this.z=(f-h)/_,this.w=Math.acos((c+u+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Cl=class extends qn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Ke(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new ia(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Zn=class extends Cl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},sa=class extends Ke{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Rl=class extends Ke{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=en,this.minFilter=en,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var vn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],f=r[o+0],u=r[o+1],y=r[o+2],g=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=f,t[e+1]=u,t[e+2]=y,t[e+3]=g;return}if(d!==g||l!==f||c!==u||h!==y){let m=1-a,p=l*f+c*u+h*y+d*g,_=p>=0?1:-1,M=1-p*p;if(M>Number.EPSILON){let x=Math.sqrt(M),S=Math.atan2(x,p*_);m=Math.sin(m*S)/x,a=Math.sin(a*S)/x}let v=a*_;if(l=l*m+f*v,c=c*m+u*v,h=h*m+y*v,d=d*m+g*v,m===1-a){let x=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=x,c*=x,h*=x,d*=x}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[o],f=r[o+1],u=r[o+2],y=r[o+3];return t[e]=a*y+h*d+l*u-c*f,t[e+1]=l*y+h*f+c*d-a*u,t[e+2]=c*y+h*u+a*f-l*d,t[e+3]=h*y-a*d-l*f-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),d=a(r/2),f=l(n/2),u=l(s/2),y=l(r/2);switch(o){case"XYZ":this._x=f*h*d+c*u*y,this._y=c*u*d-f*h*y,this._z=c*h*y+f*u*d,this._w=c*h*d-f*u*y;break;case"YXZ":this._x=f*h*d+c*u*y,this._y=c*u*d-f*h*y,this._z=c*h*y-f*u*d,this._w=c*h*d+f*u*y;break;case"ZXY":this._x=f*h*d-c*u*y,this._y=c*u*d+f*h*y,this._z=c*h*y+f*u*d,this._w=c*h*d-f*u*y;break;case"ZYX":this._x=f*h*d-c*u*y,this._y=c*u*d+f*h*y,this._z=c*h*y-f*u*d,this._w=c*h*d+f*u*y;break;case"YZX":this._x=f*h*d+c*u*y,this._y=c*u*d+f*h*y,this._z=c*h*y-f*u*d,this._w=c*h*d-f*u*y;break;case"XZY":this._x=f*h*d-c*u*y,this._y=c*u*d-f*h*y,this._z=c*h*y+f*u*d,this._w=c*h*d+f*u*y;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=n+a+d;if(f>0){let u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(o-s)*u}else if(n>a&&n>d){let u=2*Math.sqrt(1+n-a-d);this._w=(h-l)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+c)/u}else if(a>d){let u=2*Math.sqrt(1+a-n-d);this._w=(r-c)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+d-n-a);this._w=(o-s)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Be(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let u=1-e;return this._w=u*o+e*this._w,this._x=u*n+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(_h.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(_h.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),d=2*(r*n-o*e);return this.x=e+l*c+o*d-a*h,this.y=n+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return fo.copy(this).projectOnVector(t),this.sub(fo)}reflect(t){return this.sub(fo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Be(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fo=new U,_h=new vn,Kn=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(dn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(dn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=dn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,dn):dn.fromBufferAttribute(r,o),dn.applyMatrix4(t.matrixWorld),this.expandByPoint(dn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),_r.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),_r.copy(n.boundingBox)),_r.applyMatrix4(t.matrixWorld),this.union(_r)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,dn),dn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ns),Mr.subVectors(this.max,Ns),Vi.subVectors(t.a,Ns),Gi.subVectors(t.b,Ns),Wi.subVectors(t.c,Ns),ni.subVectors(Gi,Vi),ii.subVectors(Wi,Gi),xi.subVectors(Vi,Wi);let e=[0,-ni.z,ni.y,0,-ii.z,ii.y,0,-xi.z,xi.y,ni.z,0,-ni.x,ii.z,0,-ii.x,xi.z,0,-xi.x,-ni.y,ni.x,0,-ii.y,ii.x,0,-xi.y,xi.x,0];return!po(e,Vi,Gi,Wi,Mr)||(e=[1,0,0,0,1,0,0,0,1],!po(e,Vi,Gi,Wi,Mr))?!1:(br.crossVectors(ni,ii),e=[br.x,br.y,br.z],po(e,Vi,Gi,Wi,Mr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,dn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(dn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},kn=[new U,new U,new U,new U,new U,new U,new U,new U],dn=new U,_r=new Kn,Vi=new U,Gi=new U,Wi=new U,ni=new U,ii=new U,xi=new U,Ns=new U,Mr=new U,br=new U,vi=new U;function po(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){vi.fromArray(i,r);let a=s.x*Math.abs(vi.x)+s.y*Math.abs(vi.y)+s.z*Math.abs(vi.z),l=t.dot(vi),c=e.dot(vi),h=n.dot(vi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Bf=new Kn,Fs=new U,mo=new U,Jn=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Bf.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Fs.subVectors(t,this.center);let e=Fs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Fs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(mo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Fs.copy(t.center).add(mo)),this.expandByPoint(Fs.copy(t.center).sub(mo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},On=new U,go=new U,Sr=new U,si=new U,yo=new U,Er=new U,xo=new U,fi=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,On)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=On.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(On.copy(this.origin).addScaledVector(this.direction,e),On.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){go.copy(t).add(e).multiplyScalar(.5),Sr.copy(e).sub(t).normalize(),si.copy(this.origin).sub(go);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Sr),a=si.dot(this.direction),l=-si.dot(Sr),c=si.lengthSq(),h=Math.abs(1-o*o),d,f,u,y;if(h>0)if(d=o*l-a,f=o*a-l,y=r*h,d>=0)if(f>=-y)if(f<=y){let g=1/h;d*=g,f*=g,u=d*(d+o*f+2*a)+f*(o*d+f+2*l)+c}else f=r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*l)+c;else f<=-y?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c):f<=y?(d=0,f=Math.min(Math.max(-r,-l),r),u=f*(f+2*l)+c):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-l),r),u=-d*d+f*(f+2*l)+c);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(go).addScaledVector(Sr,f),u}intersectSphere(t,e){On.subVectors(t.center,this.origin);let n=On.dot(this.direction),s=On.dot(On)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,On)!==null}intersectTriangle(t,e,n,s,r){yo.subVectors(e,t),Er.subVectors(n,t),xo.crossVectors(yo,Er);let o=this.direction.dot(xo),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;si.subVectors(this.origin,t);let l=a*this.direction.dot(Er.crossVectors(si,Er));if(l<0)return null;let c=a*this.direction.dot(yo.cross(si));if(c<0||l+c>o)return null;let h=-a*si.dot(xo);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},se=class i{constructor(t,e,n,s,r,o,a,l,c,h,d,f,u,y,g,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,d,f,u,y,g,m)}set(t,e,n,s,r,o,a,l,c,h,d,f,u,y,g,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=d,p[14]=f,p[3]=u,p[7]=y,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Xi.setFromMatrixColumn(t,0).length(),r=1/Xi.setFromMatrixColumn(t,1).length(),o=1/Xi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let f=o*h,u=o*d,y=a*h,g=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=u+y*c,e[5]=f-g*c,e[9]=-a*l,e[2]=g-f*c,e[6]=y+u*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,u=l*d,y=c*h,g=c*d;e[0]=f+g*a,e[4]=y*a-u,e[8]=o*c,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=u*a-y,e[6]=g+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,u=l*d,y=c*h,g=c*d;e[0]=f-g*a,e[4]=-o*d,e[8]=y+u*a,e[1]=u+y*a,e[5]=o*h,e[9]=g-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,u=o*d,y=a*h,g=a*d;e[0]=l*h,e[4]=y*c-u,e[8]=f*c+g,e[1]=l*d,e[5]=g*c+f,e[9]=u*c-y,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,u=o*c,y=a*l,g=a*c;e[0]=l*h,e[4]=g-f*d,e[8]=y*d+u,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=u*d+y,e[10]=f-g*d}else if(t.order==="XZY"){let f=o*l,u=o*c,y=a*l,g=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+g,e[5]=o*h,e[9]=u*d-y,e[2]=y*d-u,e[6]=a*h,e[10]=g*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(zf,t,Hf)}lookAt(t,e,n){let s=this.elements;return Qe.subVectors(t,e),Qe.lengthSq()===0&&(Qe.z=1),Qe.normalize(),ri.crossVectors(n,Qe),ri.lengthSq()===0&&(Math.abs(n.z)===1?Qe.x+=1e-4:Qe.z+=1e-4,Qe.normalize(),ri.crossVectors(n,Qe)),ri.normalize(),wr.crossVectors(Qe,ri),s[0]=ri.x,s[4]=wr.x,s[8]=Qe.x,s[1]=ri.y,s[5]=wr.y,s[9]=Qe.y,s[2]=ri.z,s[6]=wr.z,s[10]=Qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],u=n[13],y=n[2],g=n[6],m=n[10],p=n[14],_=n[3],M=n[7],v=n[11],x=n[15],S=s[0],A=s[4],R=s[8],E=s[12],b=s[1],T=s[5],L=s[9],I=s[13],D=s[2],V=s[6],F=s[10],q=s[14],z=s[3],nt=s[7],it=s[11],at=s[15];return r[0]=o*S+a*b+l*D+c*z,r[4]=o*A+a*T+l*V+c*nt,r[8]=o*R+a*L+l*F+c*it,r[12]=o*E+a*I+l*q+c*at,r[1]=h*S+d*b+f*D+u*z,r[5]=h*A+d*T+f*V+u*nt,r[9]=h*R+d*L+f*F+u*it,r[13]=h*E+d*I+f*q+u*at,r[2]=y*S+g*b+m*D+p*z,r[6]=y*A+g*T+m*V+p*nt,r[10]=y*R+g*L+m*F+p*it,r[14]=y*E+g*I+m*q+p*at,r[3]=_*S+M*b+v*D+x*z,r[7]=_*A+M*T+v*V+x*nt,r[11]=_*R+M*L+v*F+x*it,r[15]=_*E+M*I+v*q+x*at,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],u=t[14],y=t[3],g=t[7],m=t[11],p=t[15];return y*(+r*l*d-s*c*d-r*a*f+n*c*f+s*a*u-n*l*u)+g*(+e*l*u-e*c*f+r*o*f-s*o*u+s*c*h-r*l*h)+m*(+e*c*d-e*a*u-r*o*d+n*o*u+r*a*h-n*c*h)+p*(-s*a*h-e*l*d+e*a*f+s*o*d-n*o*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],u=t[11],y=t[12],g=t[13],m=t[14],p=t[15],_=d*m*c-g*f*c+g*l*u-a*m*u-d*l*p+a*f*p,M=y*f*c-h*m*c-y*l*u+o*m*u+h*l*p-o*f*p,v=h*g*c-y*d*c+y*a*u-o*g*u-h*a*p+o*d*p,x=y*d*l-h*g*l-y*a*f+o*g*f+h*a*m-o*d*m,S=e*_+n*M+s*v+r*x;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/S;return t[0]=_*A,t[1]=(g*f*r-d*m*r-g*s*u+n*m*u+d*s*p-n*f*p)*A,t[2]=(a*m*r-g*l*r+g*s*c-n*m*c-a*s*p+n*l*p)*A,t[3]=(d*l*r-a*f*r-d*s*c+n*f*c+a*s*u-n*l*u)*A,t[4]=M*A,t[5]=(h*m*r-y*f*r+y*s*u-e*m*u-h*s*p+e*f*p)*A,t[6]=(y*l*r-o*m*r-y*s*c+e*m*c+o*s*p-e*l*p)*A,t[7]=(o*f*r-h*l*r+h*s*c-e*f*c-o*s*u+e*l*u)*A,t[8]=v*A,t[9]=(y*d*r-h*g*r-y*n*u+e*g*u+h*n*p-e*d*p)*A,t[10]=(o*g*r-y*a*r+y*n*c-e*g*c-o*n*p+e*a*p)*A,t[11]=(h*a*r-o*d*r-h*n*c+e*d*c+o*n*u-e*a*u)*A,t[12]=x*A,t[13]=(h*g*s-y*d*s+y*n*f-e*g*f-h*n*m+e*d*m)*A,t[14]=(y*a*s-o*g*s-y*n*l+e*g*l+o*n*m-e*a*m)*A,t[15]=(o*d*s-h*a*s+h*n*l-e*d*l-o*n*f+e*a*f)*A,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,d=a+a,f=r*c,u=r*h,y=r*d,g=o*h,m=o*d,p=a*d,_=l*c,M=l*h,v=l*d,x=n.x,S=n.y,A=n.z;return s[0]=(1-(g+p))*x,s[1]=(u+v)*x,s[2]=(y-M)*x,s[3]=0,s[4]=(u-v)*S,s[5]=(1-(f+p))*S,s[6]=(m+_)*S,s[7]=0,s[8]=(y+M)*A,s[9]=(m-_)*A,s[10]=(1-(f+g))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Xi.set(s[0],s[1],s[2]).length(),o=Xi.set(s[4],s[5],s[6]).length(),a=Xi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],fn.copy(this);let c=1/r,h=1/o,d=1/a;return fn.elements[0]*=c,fn.elements[1]*=c,fn.elements[2]*=c,fn.elements[4]*=h,fn.elements[5]*=h,fn.elements[6]*=h,fn.elements[8]*=d,fn.elements[9]*=d,fn.elements[10]*=d,e.setFromRotationMatrix(fn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Gn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),u,y;if(a===Gn)u=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===ea)u=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=u,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Gn){let l=this.elements,c=1/(e-t),h=1/(n-s),d=1/(o-r),f=(e+t)*c,u=(n+s)*h,y,g;if(a===Gn)y=(o+r)*d,g=-2*d;else if(a===ea)y=r*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-u,l[2]=0,l[6]=0,l[10]=g,l[14]=-y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Xi=new U,fn=new se,zf=new U(0,0,0),Hf=new U(1,1,1),ri=new U,wr=new U,Qe=new U,Mh=new se,bh=new vn,In=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(Be(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Be(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Be(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Be(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Be(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-Be(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Mh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Mh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return bh.setFromEuler(this),this.setFromQuaternion(bh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};In.DEFAULT_ORDER="XYZ";var js=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Vf=0,Sh=new U,Yi=new vn,Bn=new se,Tr=new U,ks=new U,Gf=new U,Wf=new vn,Eh=new U(1,0,0),wh=new U(0,1,0),Th=new U(0,0,1),Ah={type:"added"},Xf={type:"removed"},qi={type:"childadded",child:null},vo={type:"childremoved",child:null},Le=class i extends qn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Vf++}),this.uuid=Wn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new U,e=new In,n=new vn,s=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new se},normalMatrix:{value:new Yt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Yi.setFromAxisAngle(t,e),this.quaternion.multiply(Yi),this}rotateOnWorldAxis(t,e){return Yi.setFromAxisAngle(t,e),this.quaternion.premultiply(Yi),this}rotateX(t){return this.rotateOnAxis(Eh,t)}rotateY(t){return this.rotateOnAxis(wh,t)}rotateZ(t){return this.rotateOnAxis(Th,t)}translateOnAxis(t,e){return Sh.copy(t).applyQuaternion(this.quaternion),this.position.add(Sh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Eh,t)}translateY(t){return this.translateOnAxis(wh,t)}translateZ(t){return this.translateOnAxis(Th,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Bn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Tr.copy(t):Tr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bn.lookAt(ks,Tr,this.up):Bn.lookAt(Tr,ks,this.up),this.quaternion.setFromRotationMatrix(Bn),s&&(Bn.extractRotation(s.matrixWorld),Yi.setFromRotationMatrix(Bn),this.quaternion.premultiply(Yi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ah),qi.child=t,this.dispatchEvent(qi),qi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Xf),vo.child=t,this.dispatchEvent(vo),vo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Bn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ah),qi.child=t,this.dispatchEvent(qi),qi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,t,Gf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,Wf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),d=o(t.shapes),f=o(t.skeletons),u=o(t.animations),y=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),u.length>0&&(n.animations=u),y.length>0&&(n.nodes=y)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Le.DEFAULT_UP=new U(0,1,0);Le.DEFAULT_MATRIX_AUTO_UPDATE=!0;Le.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var pn=new U,zn=new U,_o=new U,Hn=new U,Zi=new U,Ki=new U,Ch=new U,Mo=new U,bo=new U,So=new U,Eo=new Ee,wo=new Ee,To=new Ee,ci=class i{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),pn.subVectors(t,e),s.cross(pn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){pn.subVectors(s,e),zn.subVectors(n,e),_o.subVectors(t,e);let o=pn.dot(pn),a=pn.dot(zn),l=pn.dot(_o),c=zn.dot(zn),h=zn.dot(_o),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let f=1/d,u=(c*l-a*h)*f,y=(o*h-a*l)*f;return r.set(1-u-y,y,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Hn)===null?!1:Hn.x>=0&&Hn.y>=0&&Hn.x+Hn.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,Hn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Hn.x),l.addScaledVector(o,Hn.y),l.addScaledVector(a,Hn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Eo.setScalar(0),wo.setScalar(0),To.setScalar(0),Eo.fromBufferAttribute(t,e),wo.fromBufferAttribute(t,n),To.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Eo,r.x),o.addScaledVector(wo,r.y),o.addScaledVector(To,r.z),o}static isFrontFacing(t,e,n,s){return pn.subVectors(n,e),zn.subVectors(t,e),pn.cross(zn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return pn.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),pn.cross(zn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Zi.subVectors(s,n),Ki.subVectors(r,n),Mo.subVectors(t,n);let l=Zi.dot(Mo),c=Ki.dot(Mo);if(l<=0&&c<=0)return e.copy(n);bo.subVectors(t,s);let h=Zi.dot(bo),d=Ki.dot(bo);if(h>=0&&d<=h)return e.copy(s);let f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(Zi,o);So.subVectors(t,r);let u=Zi.dot(So),y=Ki.dot(So);if(y>=0&&u<=y)return e.copy(r);let g=u*c-l*y;if(g<=0&&c>=0&&y<=0)return a=c/(c-y),e.copy(n).addScaledVector(Ki,a);let m=h*y-u*d;if(m<=0&&d-h>=0&&u-y>=0)return Ch.subVectors(r,s),a=(d-h)/(d-h+(u-y)),e.copy(s).addScaledVector(Ch,a);let p=1/(m+g+f);return o=g*p,a=f*p,e.copy(n).addScaledVector(Zi,o).addScaledVector(Ki,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Du={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ai={h:0,s:0,l:0},Ar={h:0,s:0,l:0};function Ao(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var wt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=te.workingColorSpace){return this.r=t,this.g=e,this.b=n,te.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=te.workingColorSpace){if(t=pc(t,1),e=Be(e,0,1),n=Be(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Ao(o,r,t+1/3),this.g=Ao(o,r,t),this.b=Ao(o,r,t-1/3)}return te.toWorkingColorSpace(this,s),this}setStyle(t,e=Xe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Xe){let n=Du[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xn(t.r),this.g=Xn(t.g),this.b=Xn(t.b),this}copyLinearToSRGB(t){return this.r=ls(t.r),this.g=ls(t.g),this.b=ls(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Xe){return te.fromWorkingColorSpace(Oe.copy(this),t),Math.round(Be(Oe.r*255,0,255))*65536+Math.round(Be(Oe.g*255,0,255))*256+Math.round(Be(Oe.b*255,0,255))}getHexString(t=Xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.fromWorkingColorSpace(Oe.copy(this),e);let n=Oe.r,s=Oe.g,r=Oe.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=te.workingColorSpace){return te.fromWorkingColorSpace(Oe.copy(this),e),t.r=Oe.r,t.g=Oe.g,t.b=Oe.b,t}getStyle(t=Xe){te.fromWorkingColorSpace(Oe.copy(this),t);let e=Oe.r,n=Oe.g,s=Oe.b;return t!==Xe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ai),this.setHSL(ai.h+t,ai.s+e,ai.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ai),t.getHSL(Ar);let n=Zs(ai.h,Ar.h,e),s=Zs(ai.s,Ar.s,e),r=Zs(ai.l,Ar.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Oe=new wt;wt.NAMES=Du;var Yf=0,Ln=class extends qn{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yf++}),this.uuid=Wn(),this.name="",this.blending=as,this.side=di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=zo,this.blendDst=Ho,this.blendEquation=wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new wt(0,0,0),this.blendAlpha=0,this.depthFunc=hs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=uh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=zi,this.stencilZFail=zi,this.stencilZPass=zi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==as&&(n.blending=this.blending),this.side!==di&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==zo&&(n.blendSrc=this.blendSrc),this.blendDst!==Ho&&(n.blendDst=this.blendDst),this.blendEquation!==wi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==hs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==uh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==zi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==zi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==zi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ze=class extends Ln{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.combine=ac,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var we=new U,Cr=new St,jt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Tl,this.updateRanges=[],this.gpuType=Pn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Cr.fromBufferAttribute(this,e),Cr.applyMatrix3(t),this.setXY(e,Cr.x,Cr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=gn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=he(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=gn(e,this.array)),e}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=gn(e,this.array)),e}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=gn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=gn(e,this.array)),e}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),n=he(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array),r=he(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Tl&&(t.usage=this.usage),t}};var ra=class extends jt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var aa=class extends jt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ge=class extends jt{constructor(t,e,n){super(new Float32Array(t),e,n)}},qf=0,on=new se,Co=new Le,Ji=new U,tn=new Kn,Os=new Kn,Ie=new U,de=class i extends qn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qf++}),this.uuid=Wn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Lu(t)?aa:ra)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Yt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return on.makeRotationFromQuaternion(t),this.applyMatrix4(on),this}rotateX(t){return on.makeRotationX(t),this.applyMatrix4(on),this}rotateY(t){return on.makeRotationY(t),this.applyMatrix4(on),this}rotateZ(t){return on.makeRotationZ(t),this.applyMatrix4(on),this}translate(t,e,n){return on.makeTranslation(t,e,n),this.applyMatrix4(on),this}scale(t,e,n){return on.makeScale(t,e,n),this.applyMatrix4(on),this}lookAt(t){return Co.lookAt(t),Co.updateMatrix(),this.applyMatrix4(Co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ji).negate(),this.translate(Ji.x,Ji.y,Ji.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ge(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Kn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];tn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ie.addVectors(this.boundingBox.min,tn.min),this.boundingBox.expandByPoint(Ie),Ie.addVectors(this.boundingBox.max,tn.max),this.boundingBox.expandByPoint(Ie)):(this.boundingBox.expandByPoint(tn.min),this.boundingBox.expandByPoint(tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Jn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(tn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Os.setFromBufferAttribute(a),this.morphTargetsRelative?(Ie.addVectors(tn.min,Os.min),tn.expandByPoint(Ie),Ie.addVectors(tn.max,Os.max),tn.expandByPoint(Ie)):(tn.expandByPoint(Os.min),tn.expandByPoint(Os.max))}tn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ie.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ie));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ie.fromBufferAttribute(a,c),l&&(Ji.fromBufferAttribute(t,c),Ie.add(Ji)),s=Math.max(s,n.distanceToSquared(Ie))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new jt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<n.count;R++)a[R]=new U,l[R]=new U;let c=new U,h=new U,d=new U,f=new St,u=new St,y=new St,g=new U,m=new U;function p(R,E,b){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,E),d.fromBufferAttribute(n,b),f.fromBufferAttribute(r,R),u.fromBufferAttribute(r,E),y.fromBufferAttribute(r,b),h.sub(c),d.sub(c),u.sub(f),y.sub(f);let T=1/(u.x*y.y-y.x*u.y);isFinite(T)&&(g.copy(h).multiplyScalar(y.y).addScaledVector(d,-u.y).multiplyScalar(T),m.copy(d).multiplyScalar(u.x).addScaledVector(h,-y.x).multiplyScalar(T),a[R].add(g),a[E].add(g),a[b].add(g),l[R].add(m),l[E].add(m),l[b].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let R=0,E=_.length;R<E;++R){let b=_[R],T=b.start,L=b.count;for(let I=T,D=T+L;I<D;I+=3)p(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let M=new U,v=new U,x=new U,S=new U;function A(R){x.fromBufferAttribute(s,R),S.copy(x);let E=a[R];M.copy(E),M.sub(x.multiplyScalar(x.dot(E))).normalize(),v.crossVectors(S,E);let T=v.dot(l[R])<0?-1:1;o.setXYZW(R,M.x,M.y,M.z,T)}for(let R=0,E=_.length;R<E;++R){let b=_[R],T=b.start,L=b.count;for(let I=T,D=T+L;I<D;I+=3)A(t.getX(I+0)),A(t.getX(I+1)),A(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new jt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,u=n.count;f<u;f++)n.setXYZ(f,0,0,0);let s=new U,r=new U,o=new U,a=new U,l=new U,c=new U,h=new U,d=new U;if(t)for(let f=0,u=t.count;f<u;f+=3){let y=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,y),r.fromBufferAttribute(e,g),o.fromBufferAttribute(e,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,y),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(y,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,u=e.count;f<u;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ie.fromBufferAttribute(t,e),Ie.normalize(),t.setXYZ(e,Ie.x,Ie.y,Ie.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,d=a.normalized,f=new c.constructor(l.length*h),u=0,y=0;for(let g=0,m=l.length;g<m;g++){a.isInterleavedBufferAttribute?u=l[g]*a.data.stride+a.offset:u=l[g]*h;for(let p=0;p<h;p++)f[y++]=c[u++]}return new jt(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){let f=c[h],u=t(f,n);l.push(u)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){let u=c[d];h.push(u.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Rh=new se,_i=new fi,Rr=new Jn,Ph=new U,Pr=new U,Ir=new U,Lr=new U,Ro=new U,Dr=new U,Ih=new U,Ur=new U,ie=class extends Le{constructor(t=new de,e=new ze){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Dr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],d=r[l];h!==0&&(Ro.fromBufferAttribute(d,t),o?Dr.addScaledVector(Ro,h):Dr.addScaledVector(Ro.sub(e),h))}e.add(Dr)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Rr.copy(n.boundingSphere),Rr.applyMatrix4(r),_i.copy(t.ray).recast(t.near),!(Rr.containsPoint(_i.origin)===!1&&(_i.intersectSphere(Rr,Ph)===null||_i.origin.distanceToSquared(Ph)>(t.far-t.near)**2))&&(Rh.copy(r).invert(),_i.copy(t.ray).applyMatrix4(Rh),!(n.boundingBox!==null&&_i.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,_i)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let y=0,g=f.length;y<g;y++){let m=f[y],p=o[m.materialIndex],_=Math.max(m.start,u.start),M=Math.min(a.count,Math.min(m.start+m.count,u.start+u.count));for(let v=_,x=M;v<x;v+=3){let S=a.getX(v),A=a.getX(v+1),R=a.getX(v+2);s=Nr(this,p,t,n,c,h,d,S,A,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let y=Math.max(0,u.start),g=Math.min(a.count,u.start+u.count);for(let m=y,p=g;m<p;m+=3){let _=a.getX(m),M=a.getX(m+1),v=a.getX(m+2);s=Nr(this,o,t,n,c,h,d,_,M,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let y=0,g=f.length;y<g;y++){let m=f[y],p=o[m.materialIndex],_=Math.max(m.start,u.start),M=Math.min(l.count,Math.min(m.start+m.count,u.start+u.count));for(let v=_,x=M;v<x;v+=3){let S=v,A=v+1,R=v+2;s=Nr(this,p,t,n,c,h,d,S,A,R),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let y=Math.max(0,u.start),g=Math.min(l.count,u.start+u.count);for(let m=y,p=g;m<p;m+=3){let _=m,M=m+1,v=m+2;s=Nr(this,o,t,n,c,h,d,_,M,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Zf(i,t,e,n,s,r,o,a){let l;if(t.side===Ze?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===di,a),l===null)return null;Ur.copy(a),Ur.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Ur);return c<e.near||c>e.far?null:{distance:c,point:Ur.clone(),object:i}}function Nr(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,Pr),i.getVertexPosition(l,Ir),i.getVertexPosition(c,Lr);let h=Zf(i,t,e,n,Pr,Ir,Lr,Ih);if(h){let d=new U;ci.getBarycoord(Ih,Pr,Ir,Lr,d),s&&(h.uv=ci.getInterpolatedAttribute(s,a,l,c,d,new St)),r&&(h.uv1=ci.getInterpolatedAttribute(r,a,l,c,d,new St)),o&&(h.normal=ci.getInterpolatedAttribute(o,a,l,c,d,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new U,materialIndex:0};ci.getNormal(Pr,Ir,Lr,f.normal),h.face=f,h.barycoord=d}return h}var $n=class i extends de{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],d=[],f=0,u=0;y("z","y","x",-1,-1,n,e,t,o,r,0),y("z","y","x",1,-1,n,e,-t,o,r,1),y("x","z","y",1,1,t,n,e,s,o,2),y("x","z","y",1,-1,t,n,-e,s,o,3),y("x","y","z",1,-1,t,e,n,s,r,4),y("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ge(c,3)),this.setAttribute("normal",new ge(h,3)),this.setAttribute("uv",new ge(d,2));function y(g,m,p,_,M,v,x,S,A,R,E){let b=v/A,T=x/R,L=v/2,I=x/2,D=S/2,V=A+1,F=R+1,q=0,z=0,nt=new U;for(let it=0;it<F;it++){let at=it*T-I;for(let It=0;It<V;It++){let Bt=It*b-L;nt[g]=Bt*_,nt[m]=at*M,nt[p]=D,c.push(nt.x,nt.y,nt.z),nt[g]=0,nt[m]=0,nt[p]=S>0?1:-1,h.push(nt.x,nt.y,nt.z),d.push(It/A),d.push(1-it/R),q+=1}}for(let it=0;it<R;it++)for(let at=0;at<A;at++){let It=f+at+V*it,Bt=f+at+V*(it+1),$=f+(at+1)+V*(it+1),Q=f+(at+1)+V*it;l.push(It,Bt,Q),l.push(Bt,$,Q),z+=6}a.addGroup(u,z,E),u+=z,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function ms(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function We(i){let t={};for(let e=0;e<i.length;e++){let n=ms(i[e]);for(let s in n)t[s]=n[s]}return t}function Kf(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Uu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}var Jf={clone:ms,merge:We},$f=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,jf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nn=class extends Ln{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$f,this.fragmentShader=jf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ms(t.uniforms),this.uniformsGroups=Kf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},oa=class extends Le{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=Gn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},oi=new U,Lh=new St,Dh=new St,Ye=class extends oa{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=$s*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(qs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $s*2*Math.atan(Math.tan(qs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(oi.x,oi.y).multiplyScalar(-t/oi.z),oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(oi.x,oi.y).multiplyScalar(-t/oi.z)}getViewSize(t,e){return this.getViewBounds(t,Lh,Dh),e.subVectors(Dh,Lh)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(qs*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},$i=-90,ji=1,Pl=class extends Le{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ye($i,ji,t,e);s.layers=this.layers,this.add(s);let r=new Ye($i,ji,t,e);r.layers=this.layers,this.add(r);let o=new Ye($i,ji,t,e);o.layers=this.layers,this.add(o);let a=new Ye($i,ji,t,e);a.layers=this.layers,this.add(a);let l=new Ye($i,ji,t,e);l.layers=this.layers,this.add(l);let c=new Ye($i,ji,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===Gn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ea)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),y=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,f,u),t.xr.enabled=y,n.texture.needsPMREMUpdate=!0}},la=class extends Ke{constructor(t,e,n,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:us,super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Il=class extends Zn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new la(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Rn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new $n(5,5,5),r=new nn({name:"CubemapFromEquirect",uniforms:ms(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ze,blending:hi});r.uniforms.tEquirect.value=e;let o=new ie(s,r),a=e.minFilter;return e.minFilter===Ci&&(e.minFilter=Rn),new Pl(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},Po=new U,Qf=new U,tp=new Yt,mn=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Po.subVectors(n,e).cross(Qf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Po),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||tp.getNormalMatrix(t),s=this.coplanarPoint(Po).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Mi=new Jn,Fr=new U,Qs=class{constructor(t=new mn,e=new mn,n=new mn,s=new mn,r=new mn,o=new mn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Gn){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],d=s[6],f=s[7],u=s[8],y=s[9],g=s[10],m=s[11],p=s[12],_=s[13],M=s[14],v=s[15];if(n[0].setComponents(l-r,f-c,m-u,v-p).normalize(),n[1].setComponents(l+r,f+c,m+u,v+p).normalize(),n[2].setComponents(l+o,f+h,m+y,v+_).normalize(),n[3].setComponents(l-o,f-h,m-y,v-_).normalize(),n[4].setComponents(l-a,f-d,m-g,v-M).normalize(),e===Gn)n[5].setComponents(l+a,f+d,m+g,v+M).normalize();else if(e===ea)n[5].setComponents(a,d,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Mi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Mi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Mi)}intersectsSprite(t){return Mi.center.set(0,0,0),Mi.radius=.7071067811865476,Mi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Mi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Fr.x=s.normal.x>0?t.max.x:t.min.x,Fr.y=s.normal.y>0?t.max.y:t.min.y,Fr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Fr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Nu(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function ep(i){let t=new WeakMap;function e(a,l){let c=a.array,h=a.usage,d=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let u;if(c instanceof Float32Array)u=i.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)u=i.SHORT;else if(c instanceof Uint32Array)u=i.UNSIGNED_INT;else if(c instanceof Int32Array)u=i.INT;else if(c instanceof Int8Array)u=i.BYTE;else if(c instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:u,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,l,c){let h=l.array,d=l.updateRanges;if(i.bindBuffer(c,a),d.length===0)i.bufferSubData(c,0,h);else{d.sort((u,y)=>u.start-y.start);let f=0;for(let u=1;u<d.length;u++){let y=d[f],g=d[u];g.start<=y.start+y.count+1?y.count=Math.max(y.count,g.start+g.count-y.start):(++f,d[f]=g)}d.length=f+1;for(let u=0,y=d.length;u<y;u++){let g=d[u];i.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var gs=class i extends de{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,d=t/a,f=e/l,u=[],y=[],g=[],m=[];for(let p=0;p<h;p++){let _=p*f-o;for(let M=0;M<c;M++){let v=M*d-r;y.push(v,-_,0),g.push(0,0,1),m.push(M/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let _=0;_<a;_++){let M=_+c*p,v=_+c*(p+1),x=_+1+c*(p+1),S=_+1+c*p;u.push(M,v,S),u.push(v,x,S)}this.setIndex(u),this.setAttribute("position",new ge(y,3)),this.setAttribute("normal",new ge(g,3)),this.setAttribute("uv",new ge(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},np=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ip=`#ifdef USE_ALPHAHASH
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
#endif`,sp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,rp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ap=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,op=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,lp=`#ifdef USE_AOMAP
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
#endif`,cp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hp=`#ifdef USE_BATCHING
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
#endif`,up=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,dp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,fp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,pp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,mp=`#ifdef USE_IRIDESCENCE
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
#endif`,gp=`#ifdef USE_BUMPMAP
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
#endif`,yp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,xp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,_p=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Mp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,bp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Sp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ep=`#if defined( USE_COLOR_ALPHA )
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
#endif`,wp=`#define PI 3.141592653589793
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
} // validated`,Tp=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ap=`vec3 transformedNormal = objectNormal;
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
#endif`,Cp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Rp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Pp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ip=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Lp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Dp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Up=`#ifdef USE_ENVMAP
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
#endif`,Np=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Fp=`#ifdef USE_ENVMAP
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
#endif`,kp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Op=`#ifdef USE_ENVMAP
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
#endif`,Bp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,zp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Hp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Vp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Gp=`#ifdef USE_GRADIENTMAP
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
}`,Wp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Xp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Yp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,qp=`uniform bool receiveShadow;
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
#endif`,Zp=`#ifdef USE_ENVMAP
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
#endif`,Kp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Jp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,$p=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Qp=`PhysicalMaterial material;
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
#endif`,tm=`struct PhysicalMaterial {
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
}`,em=`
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
#endif`,nm=`#if defined( RE_IndirectDiffuse )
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
#endif`,im=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,sm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,rm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,am=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,om=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,lm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,cm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,hm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,um=`#if defined( USE_POINTS_UV )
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
#endif`,dm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,fm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,pm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,mm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,gm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ym=`#ifdef USE_MORPHTARGETS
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
#endif`,xm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,_m=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Mm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Em=`#ifdef USE_NORMALMAP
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
#endif`,wm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Tm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Am=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Cm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Rm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Pm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Im=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Lm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Dm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Um=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Nm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Fm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,km=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Om=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Bm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,zm=`float getShadowMask() {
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
}`,Hm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Vm=`#ifdef USE_SKINNING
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
#endif`,Gm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Wm=`#ifdef USE_SKINNING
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
#endif`,Xm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ym=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,qm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Zm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Km=`#ifdef USE_TRANSMISSION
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
#endif`,Jm=`#ifdef USE_TRANSMISSION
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
#endif`,$m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,jm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Qm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,eg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ng=`uniform sampler2D t2D;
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
}`,ig=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,sg=`#ifdef ENVMAP_TYPE_CUBE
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
}`,rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ag=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,og=`#include <common>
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
}`,lg=`#if DEPTH_PACKING == 3200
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
}`,cg=`#define DISTANCE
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
}`,hg=`#define DISTANCE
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
}`,ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,dg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fg=`uniform float scale;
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
}`,pg=`uniform vec3 diffuse;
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
}`,mg=`#include <common>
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
}`,gg=`uniform vec3 diffuse;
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
}`,yg=`#define LAMBERT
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
}`,xg=`#define LAMBERT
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
}`,vg=`#define MATCAP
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
}`,_g=`#define MATCAP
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
}`,Mg=`#define NORMAL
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
}`,bg=`#define NORMAL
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
}`,Sg=`#define PHONG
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
}`,Eg=`#define PHONG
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
}`,wg=`#define STANDARD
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
}`,Tg=`#define STANDARD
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
}`,Ag=`#define TOON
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
}`,Cg=`#define TOON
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
}`,Rg=`uniform float size;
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
}`,Pg=`uniform vec3 diffuse;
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
}`,Ig=`#include <common>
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
}`,Lg=`uniform vec3 color;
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
}`,Dg=`uniform float rotation;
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
}`,Ug=`uniform vec3 diffuse;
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
}`,Zt={alphahash_fragment:np,alphahash_pars_fragment:ip,alphamap_fragment:sp,alphamap_pars_fragment:rp,alphatest_fragment:ap,alphatest_pars_fragment:op,aomap_fragment:lp,aomap_pars_fragment:cp,batching_pars_vertex:hp,batching_vertex:up,begin_vertex:dp,beginnormal_vertex:fp,bsdfs:pp,iridescence_fragment:mp,bumpmap_pars_fragment:gp,clipping_planes_fragment:yp,clipping_planes_pars_fragment:xp,clipping_planes_pars_vertex:vp,clipping_planes_vertex:_p,color_fragment:Mp,color_pars_fragment:bp,color_pars_vertex:Sp,color_vertex:Ep,common:wp,cube_uv_reflection_fragment:Tp,defaultnormal_vertex:Ap,displacementmap_pars_vertex:Cp,displacementmap_vertex:Rp,emissivemap_fragment:Pp,emissivemap_pars_fragment:Ip,colorspace_fragment:Lp,colorspace_pars_fragment:Dp,envmap_fragment:Up,envmap_common_pars_fragment:Np,envmap_pars_fragment:Fp,envmap_pars_vertex:kp,envmap_physical_pars_fragment:Zp,envmap_vertex:Op,fog_vertex:Bp,fog_pars_vertex:zp,fog_fragment:Hp,fog_pars_fragment:Vp,gradientmap_pars_fragment:Gp,lightmap_pars_fragment:Wp,lights_lambert_fragment:Xp,lights_lambert_pars_fragment:Yp,lights_pars_begin:qp,lights_toon_fragment:Kp,lights_toon_pars_fragment:Jp,lights_phong_fragment:$p,lights_phong_pars_fragment:jp,lights_physical_fragment:Qp,lights_physical_pars_fragment:tm,lights_fragment_begin:em,lights_fragment_maps:nm,lights_fragment_end:im,logdepthbuf_fragment:sm,logdepthbuf_pars_fragment:rm,logdepthbuf_pars_vertex:am,logdepthbuf_vertex:om,map_fragment:lm,map_pars_fragment:cm,map_particle_fragment:hm,map_particle_pars_fragment:um,metalnessmap_fragment:dm,metalnessmap_pars_fragment:fm,morphinstance_vertex:pm,morphcolor_vertex:mm,morphnormal_vertex:gm,morphtarget_pars_vertex:ym,morphtarget_vertex:xm,normal_fragment_begin:vm,normal_fragment_maps:_m,normal_pars_fragment:Mm,normal_pars_vertex:bm,normal_vertex:Sm,normalmap_pars_fragment:Em,clearcoat_normal_fragment_begin:wm,clearcoat_normal_fragment_maps:Tm,clearcoat_pars_fragment:Am,iridescence_pars_fragment:Cm,opaque_fragment:Rm,packing:Pm,premultiplied_alpha_fragment:Im,project_vertex:Lm,dithering_fragment:Dm,dithering_pars_fragment:Um,roughnessmap_fragment:Nm,roughnessmap_pars_fragment:Fm,shadowmap_pars_fragment:km,shadowmap_pars_vertex:Om,shadowmap_vertex:Bm,shadowmask_pars_fragment:zm,skinbase_vertex:Hm,skinning_pars_vertex:Vm,skinning_vertex:Gm,skinnormal_vertex:Wm,specularmap_fragment:Xm,specularmap_pars_fragment:Ym,tonemapping_fragment:qm,tonemapping_pars_fragment:Zm,transmission_fragment:Km,transmission_pars_fragment:Jm,uv_pars_fragment:$m,uv_pars_vertex:jm,uv_vertex:Qm,worldpos_vertex:tg,background_vert:eg,background_frag:ng,backgroundCube_vert:ig,backgroundCube_frag:sg,cube_vert:rg,cube_frag:ag,depth_vert:og,depth_frag:lg,distanceRGBA_vert:cg,distanceRGBA_frag:hg,equirect_vert:ug,equirect_frag:dg,linedashed_vert:fg,linedashed_frag:pg,meshbasic_vert:mg,meshbasic_frag:gg,meshlambert_vert:yg,meshlambert_frag:xg,meshmatcap_vert:vg,meshmatcap_frag:_g,meshnormal_vert:Mg,meshnormal_frag:bg,meshphong_vert:Sg,meshphong_frag:Eg,meshphysical_vert:wg,meshphysical_frag:Tg,meshtoon_vert:Ag,meshtoon_frag:Cg,points_vert:Rg,points_frag:Pg,shadow_vert:Ig,shadow_frag:Lg,sprite_vert:Dg,sprite_frag:Ug},ht={common:{diffuse:{value:new wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},envMapRotation:{value:new Yt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new wt(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},Cn={basic:{uniforms:We([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:We([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new wt(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:We([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new wt(0)},specular:{value:new wt(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:We([ht.common,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.roughnessmap,ht.metalnessmap,ht.fog,ht.lights,{emissive:{value:new wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:We([ht.common,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.gradientmap,ht.fog,ht.lights,{emissive:{value:new wt(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:We([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:We([ht.points,ht.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:We([ht.common,ht.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:We([ht.common,ht.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:We([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:We([ht.sprite,ht.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Yt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distanceRGBA:{uniforms:We([ht.common,ht.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distanceRGBA_vert,fragmentShader:Zt.distanceRGBA_frag},shadow:{uniforms:We([ht.lights,ht.fog,{color:{value:new wt(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};Cn.physical={uniforms:We([Cn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new wt(0)},specularColor:{value:new wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};var kr={r:0,b:0,g:0},bi=new In,Ng=new se;function Fg(i,t,e,n,s,r,o){let a=new wt(0),l=r===!0?0:1,c,h,d=null,f=0,u=null;function y(_){let M=_.isScene===!0?_.background:null;return M&&M.isTexture&&(M=(_.backgroundBlurriness>0?e:t).get(M)),M}function g(_){let M=!1,v=y(_);v===null?p(a,l):v&&v.isColor&&(p(v,1),M=!0);let x=i.xr.getEnvironmentBlendMode();x==="additive"?n.buffers.color.setClear(0,0,0,1,o):x==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,M){let v=y(M);v&&(v.isCubeTexture||v.mapping===La)?(h===void 0&&(h=new ie(new $n(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:ms(Cn.backgroundCube.uniforms),vertexShader:Cn.backgroundCube.vertexShader,fragmentShader:Cn.backgroundCube.fragmentShader,side:Ze,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(x,S,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),bi.copy(M.backgroundRotation),bi.x*=-1,bi.y*=-1,bi.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(bi.y*=-1,bi.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Ng.makeRotationFromEuler(bi)),h.material.toneMapped=te.getTransfer(v.colorSpace)!==ue,(d!==v||f!==v.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,d=v,f=v.version,u=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new ie(new gs(2,2),new nn({name:"BackgroundMaterial",uniforms:ms(Cn.background.uniforms),vertexShader:Cn.background.vertexShader,fragmentShader:Cn.background.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=te.getTransfer(v.colorSpace)!==ue,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(d!==v||f!==v.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=v,f=v.version,u=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,M){_.getRGB(kr,Uu(i)),n.buffers.color.setClear(kr.r,kr.g,kr.b,M,o)}return{getClearColor:function(){return a},setClearColor:function(_,M=1){a.set(_),l=M,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(a,l)},render:g,addToRenderList:m}}function kg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(b,T,L,I,D){let V=!1,F=d(I,L,T);r!==F&&(r=F,c(r.object)),V=u(b,I,L,D),V&&y(b,I,L,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(V||o)&&(o=!1,v(b,T,L,I),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function d(b,T,L){let I=L.wireframe===!0,D=n[b.id];D===void 0&&(D={},n[b.id]=D);let V=D[T.id];V===void 0&&(V={},D[T.id]=V);let F=V[I];return F===void 0&&(F=f(l()),V[I]=F),F}function f(b){let T=[],L=[],I=[];for(let D=0;D<e;D++)T[D]=0,L[D]=0,I[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:T,enabledAttributes:L,attributeDivisors:I,object:b,attributes:{},index:null}}function u(b,T,L,I){let D=r.attributes,V=T.attributes,F=0,q=L.getAttributes();for(let z in q)if(q[z].location>=0){let it=D[z],at=V[z];if(at===void 0&&(z==="instanceMatrix"&&b.instanceMatrix&&(at=b.instanceMatrix),z==="instanceColor"&&b.instanceColor&&(at=b.instanceColor)),it===void 0||it.attribute!==at||at&&it.data!==at.data)return!0;F++}return r.attributesNum!==F||r.index!==I}function y(b,T,L,I){let D={},V=T.attributes,F=0,q=L.getAttributes();for(let z in q)if(q[z].location>=0){let it=V[z];it===void 0&&(z==="instanceMatrix"&&b.instanceMatrix&&(it=b.instanceMatrix),z==="instanceColor"&&b.instanceColor&&(it=b.instanceColor));let at={};at.attribute=it,it&&it.data&&(at.data=it.data),D[z]=at,F++}r.attributes=D,r.attributesNum=F,r.index=I}function g(){let b=r.newAttributes;for(let T=0,L=b.length;T<L;T++)b[T]=0}function m(b){p(b,0)}function p(b,T){let L=r.newAttributes,I=r.enabledAttributes,D=r.attributeDivisors;L[b]=1,I[b]===0&&(i.enableVertexAttribArray(b),I[b]=1),D[b]!==T&&(i.vertexAttribDivisor(b,T),D[b]=T)}function _(){let b=r.newAttributes,T=r.enabledAttributes;for(let L=0,I=T.length;L<I;L++)T[L]!==b[L]&&(i.disableVertexAttribArray(L),T[L]=0)}function M(b,T,L,I,D,V,F){F===!0?i.vertexAttribIPointer(b,T,L,D,V):i.vertexAttribPointer(b,T,L,I,D,V)}function v(b,T,L,I){g();let D=I.attributes,V=L.getAttributes(),F=T.defaultAttributeValues;for(let q in V){let z=V[q];if(z.location>=0){let nt=D[q];if(nt===void 0&&(q==="instanceMatrix"&&b.instanceMatrix&&(nt=b.instanceMatrix),q==="instanceColor"&&b.instanceColor&&(nt=b.instanceColor)),nt!==void 0){let it=nt.normalized,at=nt.itemSize,It=t.get(nt);if(It===void 0)continue;let Bt=It.buffer,$=It.type,Q=It.bytesPerElement,_t=$===i.INT||$===i.UNSIGNED_INT||nt.gpuType===oc;if(nt.isInterleavedBufferAttribute){let ct=nt.data,Lt=ct.stride,Ut=nt.offset;if(ct.isInstancedInterleavedBuffer){for(let zt=0;zt<z.locationSize;zt++)p(z.location+zt,ct.meshPerAttribute);b.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let zt=0;zt<z.locationSize;zt++)m(z.location+zt);i.bindBuffer(i.ARRAY_BUFFER,Bt);for(let zt=0;zt<z.locationSize;zt++)M(z.location+zt,at/z.locationSize,$,it,Lt*Q,(Ut+at/z.locationSize*zt)*Q,_t)}else{if(nt.isInstancedBufferAttribute){for(let ct=0;ct<z.locationSize;ct++)p(z.location+ct,nt.meshPerAttribute);b.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=nt.meshPerAttribute*nt.count)}else for(let ct=0;ct<z.locationSize;ct++)m(z.location+ct);i.bindBuffer(i.ARRAY_BUFFER,Bt);for(let ct=0;ct<z.locationSize;ct++)M(z.location+ct,at/z.locationSize,$,it,at*Q,at/z.locationSize*ct*Q,_t)}}else if(F!==void 0){let it=F[q];if(it!==void 0)switch(it.length){case 2:i.vertexAttrib2fv(z.location,it);break;case 3:i.vertexAttrib3fv(z.location,it);break;case 4:i.vertexAttrib4fv(z.location,it);break;default:i.vertexAttrib1fv(z.location,it)}}}}_()}function x(){R();for(let b in n){let T=n[b];for(let L in T){let I=T[L];for(let D in I)h(I[D].object),delete I[D];delete T[L]}delete n[b]}}function S(b){if(n[b.id]===void 0)return;let T=n[b.id];for(let L in T){let I=T[L];for(let D in I)h(I[D].object),delete I[D];delete T[L]}delete n[b.id]}function A(b){for(let T in n){let L=n[T];if(L[b.id]===void 0)continue;let I=L[b.id];for(let D in I)h(I[D].object),delete I[D];delete L[b.id]}}function R(){E(),o=!0,r!==s&&(r=s,c(r.object))}function E(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:m,disableUnusedAttributes:_}}function Og(i,t,e){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,d){d!==0&&(i.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function a(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let u=0;for(let y=0;y<d;y++)u+=h[y];e.update(u,n,1)}function l(c,h,d,f){if(d===0)return;let u=t.get("WEBGL_multi_draw");if(u===null)for(let y=0;y<c.length;y++)o(c[y],h[y],f[y]);else{u.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,d);let y=0;for(let g=0;g<d;g++)y+=h[g]*f[g];e.update(y,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function Bg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let A=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==yn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let R=A===sr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Yn&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Pn&&!R)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),x=y>0,S=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:u,maxVertexTextures:y,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:_,maxVaryings:M,maxFragmentUniforms:v,vertexTextures:x,maxSamples:S}}function zg(i){let t=this,e=null,n=0,s=!1,r=!1,o=new mn,a=new Yt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let u=d.length!==0||f||n!==0||s;return s=f,n=d.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,u){let y=d.clippingPlanes,g=d.clipIntersection,m=d.clipShadows,p=i.get(d);if(!s||y===null||y.length===0||r&&!m)r?h(null):c();else{let _=r?0:n,M=_*4,v=p.clippingState||null;l.value=v,v=h(y,f,M,u);for(let x=0;x!==M;++x)v[x]=e[x];p.clippingState=v,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,f,u,y){let g=d!==null?d.length:0,m=null;if(g!==0){if(m=l.value,y!==!0||m===null){let p=u+g*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<p)&&(m=new Float32Array(p));for(let M=0,v=u;M!==g;++M,v+=4)o.copy(d[M]).applyMatrix4(_,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function Hg(i){let t=new WeakMap;function e(o,a){return a===Ko?o.mapping=us:a===Jo&&(o.mapping=ds),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ko||a===Jo)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Il(l.height);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var ys=class extends oa{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},rs=4,Uh=[.125,.215,.35,.446,.526,.582],Ti=20,Io=new ys,Nh=new wt,Lo=null,Do=0,Uo=0,No=!1,Ei=(1+Math.sqrt(5))/2,Qi=1/Ei,Fh=[new U(-Ei,Qi,0),new U(Ei,Qi,0),new U(-Qi,0,Ei),new U(Qi,0,Ei),new U(0,Ei,-Qi),new U(0,Ei,Qi),new U(-1,1,-1),new U(1,1,-1),new U(-1,1,1),new U(1,1,1)],ca=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Lo=this._renderer.getRenderTarget(),Do=this._renderer.getActiveCubeFace(),Uo=this._renderer.getActiveMipmapLevel(),No=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Bh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Oh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Lo,Do,Uo),this._renderer.xr.enabled=No,t.scissorTest=!1,Or(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===us||t.mapping===ds?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Lo=this._renderer.getRenderTarget(),Do=this._renderer.getActiveCubeFace(),Uo=this._renderer.getActiveMipmapLevel(),No=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Rn,minFilter:Rn,generateMipmaps:!1,type:sr,format:yn,colorSpace:_s,depthBuffer:!1},s=kh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=kh(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Vg(r)),this._blurMaterial=Gg(r,t,e)}return s}_compileMaterial(t){let e=new ie(this._lodPlanes[0],t);this._renderer.compile(e,Io)}_sceneToCubeUV(t,e,n,s){let a=new Ye(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Nh),h.toneMapping=ui,h.autoClear=!1;let u=new ze({name:"PMREM.Background",side:Ze,depthWrite:!1,depthTest:!1}),y=new ie(new $n,u),g=!1,m=t.background;m?m.isColor&&(u.color.copy(m),t.background=null,g=!0):(u.color.copy(Nh),g=!0);for(let p=0;p<6;p++){let _=p%3;_===0?(a.up.set(0,l[p],0),a.lookAt(c[p],0,0)):_===1?(a.up.set(0,0,l[p]),a.lookAt(0,c[p],0)):(a.up.set(0,l[p],0),a.lookAt(0,0,c[p]));let M=this._cubeSize;Or(s,_*M,p>2?M:0,M,M),h.setRenderTarget(s),g&&h.render(y,a),h.render(t,a)}y.geometry.dispose(),y.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===us||t.mapping===ds;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Bh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Oh());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ie(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;Or(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,Io)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Fh[(s-r-1)%Fh.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new ie(this._lodPlanes[s],c),f=c.uniforms,u=this._sizeLods[n]-1,y=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*Ti-1),g=r/y,m=isFinite(r)?1+Math.floor(h*g):Ti;m>Ti&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ti}`);let p=[],_=0;for(let A=0;A<Ti;++A){let R=A/g,E=Math.exp(-R*R/2);p.push(E),A===0?_+=E:A<m&&(_+=2*E)}for(let A=0;A<p.length;A++)p[A]=p[A]/_;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:M}=this;f.dTheta.value=y,f.mipInt.value=M-n;let v=this._sizeLods[s],x=3*v*(s>M-rs?s-M+rs:0),S=4*(this._cubeSize-v);Or(e,x,S,3*v,2*v),l.setRenderTarget(e),l.render(d,Io)}};function Vg(i){let t=[],e=[],n=[],s=i,r=i-rs+1+Uh.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>i-rs?l=Uh[o-i+rs-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],u=6,y=6,g=3,m=2,p=1,_=new Float32Array(g*y*u),M=new Float32Array(m*y*u),v=new Float32Array(p*y*u);for(let S=0;S<u;S++){let A=S%3*2/3-1,R=S>2?0:-1,E=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];_.set(E,g*y*S),M.set(f,m*y*S);let b=[S,S,S,S,S,S];v.set(b,p*y*S)}let x=new de;x.setAttribute("position",new jt(_,g)),x.setAttribute("uv",new jt(M,m)),x.setAttribute("faceIndex",new jt(v,p)),t.push(x),s>rs&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function kh(i,t,e){let n=new Zn(i,t,e);return n.texture.mapping=La,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Or(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Gg(i,t,e){let n=new Float32Array(Ti),s=new U(0,1,0);return new nn({name:"SphericalGaussianBlur",defines:{n:Ti,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:mc(),fragmentShader:`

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
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Oh(){return new nn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:mc(),fragmentShader:`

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
		`,blending:hi,depthTest:!1,depthWrite:!1})}function Bh(){return new nn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:mc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:hi,depthTest:!1,depthWrite:!1})}function mc(){return`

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
	`}function Wg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===Ko||l===Jo,h=l===us||l===ds;if(c||h){let d=t.get(a),f=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new ca(i)),d=c?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{let u=a.image;return c&&u&&u.height>0||h&&u&&s(u)?(e===null&&(e=new ca(i)),d=c?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Xg(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Xs("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Yg(i,t,e,n){let s={},r=new WeakMap;function o(d){let f=d.target;f.index!==null&&t.remove(f.index);for(let y in f.attributes)t.remove(f.attributes[y]);for(let y in f.morphAttributes){let g=f.morphAttributes[y];for(let m=0,p=g.length;m<p;m++)t.remove(g[m])}f.removeEventListener("dispose",o),delete s[f.id];let u=r.get(f);u&&(t.remove(u),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(d){let f=d.attributes;for(let y in f)t.update(f[y],i.ARRAY_BUFFER);let u=d.morphAttributes;for(let y in u){let g=u[y];for(let m=0,p=g.length;m<p;m++)t.update(g[m],i.ARRAY_BUFFER)}}function c(d){let f=[],u=d.index,y=d.attributes.position,g=0;if(u!==null){let _=u.array;g=u.version;for(let M=0,v=_.length;M<v;M+=3){let x=_[M+0],S=_[M+1],A=_[M+2];f.push(x,S,S,A,A,x)}}else if(y!==void 0){let _=y.array;g=y.version;for(let M=0,v=_.length/3-1;M<v;M+=3){let x=M+0,S=M+1,A=M+2;f.push(x,S,S,A,A,x)}}else return;let m=new(Lu(f)?aa:ra)(f,1);m.version=g;let p=r.get(d);p&&t.remove(p),r.set(d,m)}function h(d){let f=r.get(d);if(f){let u=d.index;u!==null&&f.version<u.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function qg(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,u){i.drawElements(n,u,r,f*o),e.update(u,n,1)}function c(f,u,y){y!==0&&(i.drawElementsInstanced(n,u,r,f*o,y),e.update(u,n,y))}function h(f,u,y){if(y===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,y);let m=0;for(let p=0;p<y;p++)m+=u[p];e.update(m,n,1)}function d(f,u,y,g){if(y===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/o,u[p],g[p]);else{m.multiDrawElementsInstancedWEBGL(n,u,0,r,f,0,g,0,y);let p=0;for(let _=0;_<y;_++)p+=u[_]*g[_];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function Zg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Kg(i,t,e){let n=new WeakMap,s=new Ee;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==d){let E=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",E)};f!==void 0&&f.texture.dispose();let u=a.morphAttributes.position!==void 0,y=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],M=0;u===!0&&(M=1),y===!0&&(M=2),g===!0&&(M=3);let v=a.attributes.position.count*M,x=1;v>t.maxTextureSize&&(x=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let S=new Float32Array(v*x*4*d),A=new sa(S,v,x,d);A.type=Pn,A.needsUpdate=!0;let R=M*4;for(let b=0;b<d;b++){let T=m[b],L=p[b],I=_[b],D=v*x*4*b;for(let V=0;V<T.count;V++){let F=V*R;u===!0&&(s.fromBufferAttribute(T,V),S[D+F+0]=s.x,S[D+F+1]=s.y,S[D+F+2]=s.z,S[D+F+3]=0),y===!0&&(s.fromBufferAttribute(L,V),S[D+F+4]=s.x,S[D+F+5]=s.y,S[D+F+6]=s.z,S[D+F+7]=0),g===!0&&(s.fromBufferAttribute(I,V),S[D+F+8]=s.x,S[D+F+9]=s.y,S[D+F+10]=s.z,S[D+F+11]=I.itemSize===4?s.w:1)}}f={count:d,texture:A,size:new St(v,x)},n.set(a,f),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let u=0;for(let g=0;g<c.length;g++)u+=c[g];let y=a.morphTargetsRelative?1:1-u;l.getUniforms().setValue(i,"morphTargetBaseInfluence",y),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Jg(i,t,e,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,d=t.get(l,h);if(s.get(d)!==c&&(t.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}var ha=class extends Ke{constructor(t,e,n,s,r,o,a,l,c,h=os){if(h!==os&&h!==ps)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===os&&(n=Ri),n===void 0&&h===ps&&(n=fs),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:en,this.minFilter=l!==void 0?l:en,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Fu=new Ke,zh=new ha(1,1),ku=new sa,Ou=new Rl,Bu=new la,Hh=[],Vh=[],Gh=new Float32Array(16),Wh=new Float32Array(9),Xh=new Float32Array(4);function bs(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Hh[s];if(r===void 0&&(r=new Float32Array(s),Hh[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ce(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Re(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Ua(i,t){let e=Vh[t];e===void 0&&(e=new Int32Array(t),Vh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function $g(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function jg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2fv(this.addr,t),Re(e,t)}}function Qg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ce(e,t))return;i.uniform3fv(this.addr,t),Re(e,t)}}function t0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4fv(this.addr,t),Re(e,t)}}function e0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Xh.set(n),i.uniformMatrix2fv(this.addr,!1,Xh),Re(e,n)}}function n0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Wh.set(n),i.uniformMatrix3fv(this.addr,!1,Wh),Re(e,n)}}function i0(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ce(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ce(e,n))return;Gh.set(n),i.uniformMatrix4fv(this.addr,!1,Gh),Re(e,n)}}function s0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function r0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2iv(this.addr,t),Re(e,t)}}function a0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;i.uniform3iv(this.addr,t),Re(e,t)}}function o0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4iv(this.addr,t),Re(e,t)}}function l0(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function c0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;i.uniform2uiv(this.addr,t),Re(e,t)}}function h0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;i.uniform3uiv(this.addr,t),Re(e,t)}}function u0(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;i.uniform4uiv(this.addr,t),Re(e,t)}}function d0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(zh.compareFunction=Pu,r=zh):r=Fu,e.setTexture2D(t||r,s)}function f0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Ou,s)}function p0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Bu,s)}function m0(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||ku,s)}function g0(i){switch(i){case 5126:return $g;case 35664:return jg;case 35665:return Qg;case 35666:return t0;case 35674:return e0;case 35675:return n0;case 35676:return i0;case 5124:case 35670:return s0;case 35667:case 35671:return r0;case 35668:case 35672:return a0;case 35669:case 35673:return o0;case 5125:return l0;case 36294:return c0;case 36295:return h0;case 36296:return u0;case 35678:case 36198:case 36298:case 36306:case 35682:return d0;case 35679:case 36299:case 36307:return f0;case 35680:case 36300:case 36308:case 36293:return p0;case 36289:case 36303:case 36311:case 36292:return m0}}function y0(i,t){i.uniform1fv(this.addr,t)}function x0(i,t){let e=bs(t,this.size,2);i.uniform2fv(this.addr,e)}function v0(i,t){let e=bs(t,this.size,3);i.uniform3fv(this.addr,e)}function _0(i,t){let e=bs(t,this.size,4);i.uniform4fv(this.addr,e)}function M0(i,t){let e=bs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function b0(i,t){let e=bs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function S0(i,t){let e=bs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function E0(i,t){i.uniform1iv(this.addr,t)}function w0(i,t){i.uniform2iv(this.addr,t)}function T0(i,t){i.uniform3iv(this.addr,t)}function A0(i,t){i.uniform4iv(this.addr,t)}function C0(i,t){i.uniform1uiv(this.addr,t)}function R0(i,t){i.uniform2uiv(this.addr,t)}function P0(i,t){i.uniform3uiv(this.addr,t)}function I0(i,t){i.uniform4uiv(this.addr,t)}function L0(i,t,e){let n=this.cache,s=t.length,r=Ua(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Fu,r[o])}function D0(i,t,e){let n=this.cache,s=t.length,r=Ua(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Ou,r[o])}function U0(i,t,e){let n=this.cache,s=t.length,r=Ua(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Bu,r[o])}function N0(i,t,e){let n=this.cache,s=t.length,r=Ua(e,s);Ce(n,r)||(i.uniform1iv(this.addr,r),Re(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||ku,r[o])}function F0(i){switch(i){case 5126:return y0;case 35664:return x0;case 35665:return v0;case 35666:return _0;case 35674:return M0;case 35675:return b0;case 35676:return S0;case 5124:case 35670:return E0;case 35667:case 35671:return w0;case 35668:case 35672:return T0;case 35669:case 35673:return A0;case 5125:return C0;case 36294:return R0;case 36295:return P0;case 36296:return I0;case 35678:case 36198:case 36298:case 36306:case 35682:return L0;case 35679:case 36299:case 36307:return D0;case 35680:case 36300:case 36308:case 36293:return U0;case 36289:case 36303:case 36311:case 36292:return N0}}var Ll=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=g0(e.type)}},Dl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=F0(e.type)}},Ul=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Fo=/(\w+)(\])?(\[|\.)?/g;function Yh(i,t){i.seq.push(t),i.map[t.id]=t}function k0(i,t,e){let n=i.name,s=n.length;for(Fo.lastIndex=0;;){let r=Fo.exec(n),o=Fo.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Yh(e,c===void 0?new Ll(a,i,t):new Dl(a,i,t));break}else{let d=e.map[a];d===void 0&&(d=new Ul(a),Yh(e,d)),e=d}}}var cs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);k0(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function qh(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var O0=37297,B0=0;function z0(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var Zh=new Yt;function H0(i){te._getMatrix(Zh,te.workingColorSpace,i);let t=`mat3( ${Zh.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(i)){case Da:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Kh(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+z0(i.getShaderSource(t),o)}else return s}function V0(i,t){let e=H0(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function G0(i,t){let e;switch(t){case jd:e="Linear";break;case Qd:e="Reinhard";break;case tf:e="Cineon";break;case ef:e="ACESFilmic";break;case sf:e="AgX";break;case rf:e="Neutral";break;case nf:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Br=new U;function W0(){te.getLuminanceCoefficients(Br);let i=Br.x.toFixed(4),t=Br.y.toFixed(4),e=Br.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function X0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ys).join(`
`)}function Y0(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function q0(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Ys(i){return i!==""}function Jh(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function $h(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Z0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nl(i){return i.replace(Z0,J0)}var K0=new Map;function J0(i,t){let e=Zt[t];if(e===void 0){let n=K0.get(t);if(n!==void 0)e=Zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Nl(e)}var $0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jh(i){return i.replace($0,j0)}function j0(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Qh(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function Q0(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===xu?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Id?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Vn&&(t="SHADOWMAP_TYPE_VSM"),t}function ty(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case us:case ds:t="ENVMAP_TYPE_CUBE";break;case La:t="ENVMAP_TYPE_CUBE_UV";break}return t}function ey(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case ds:t="ENVMAP_MODE_REFRACTION";break}return t}function ny(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case ac:t="ENVMAP_BLENDING_MULTIPLY";break;case Jd:t="ENVMAP_BLENDING_MIX";break;case $d:t="ENVMAP_BLENDING_ADD";break}return t}function iy(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function sy(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Q0(e),c=ty(e),h=ey(e),d=ny(e),f=iy(e),u=X0(e),y=Y0(r),g=s.createProgram(),m,p,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Ys).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y].filter(Ys).join(`
`),p.length>0&&(p+=`
`)):(m=[Qh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ys).join(`
`),p=[Qh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,y,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ui?"#define TONE_MAPPING":"",e.toneMapping!==ui?Zt.tonemapping_pars_fragment:"",e.toneMapping!==ui?G0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,V0("linearToOutputTexel",e.outputColorSpace),W0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ys).join(`
`)),o=Nl(o),o=Jh(o,e),o=$h(o,e),a=Nl(a),a=Jh(a,e),a=$h(a,e),o=jh(o),a=jh(a),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===dh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===dh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let M=_+m+o,v=_+p+a,x=qh(s,s.VERTEX_SHADER,M),S=qh(s,s.FRAGMENT_SHADER,v);s.attachShader(g,x),s.attachShader(g,S),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(T){if(i.debug.checkShaderErrors){let L=s.getProgramInfoLog(g).trim(),I=s.getShaderInfoLog(x).trim(),D=s.getShaderInfoLog(S).trim(),V=!0,F=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,x,S);else{let q=Kh(s,x,"vertex"),z=Kh(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+L+`
`+q+`
`+z)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(I===""||D==="")&&(F=!1);F&&(T.diagnostics={runnable:V,programLog:L,vertexShader:{log:I,prefix:m},fragmentShader:{log:D,prefix:p}})}s.deleteShader(x),s.deleteShader(S),R=new cs(s,g),E=q0(s,g)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let E;this.getAttributes=function(){return E===void 0&&A(this),E};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(g,O0)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=B0++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=x,this.fragmentShader=S,this}var ry=0,Fl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new kl(t),e.set(t,n)),n}},kl=class{constructor(t){this.id=ry++,this.code=t,this.usedTimes=0}};function ay(i,t,e,n,s,r,o){let a=new js,l=new Fl,c=new Set,h=[],d=s.logarithmicDepthBuffer,f=s.vertexTextures,u=s.precision,y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(E){return c.add(E),E===0?"uv":`uv${E}`}function m(E,b,T,L,I){let D=L.fog,V=I.geometry,F=E.isMeshStandardMaterial?L.environment:null,q=(E.isMeshStandardMaterial?e:t).get(E.envMap||F),z=q&&q.mapping===La?q.image.height:null,nt=y[E.type];E.precision!==null&&(u=s.getMaxPrecision(E.precision),u!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",u,"instead."));let it=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,at=it!==void 0?it.length:0,It=0;V.morphAttributes.position!==void 0&&(It=1),V.morphAttributes.normal!==void 0&&(It=2),V.morphAttributes.color!==void 0&&(It=3);let Bt,$,Q,_t;if(nt){let ce=Cn[nt];Bt=ce.vertexShader,$=ce.fragmentShader}else Bt=E.vertexShader,$=E.fragmentShader,l.update(E),Q=l.getVertexShaderID(E),_t=l.getFragmentShaderID(E);let ct=i.getRenderTarget(),Lt=i.state.buffers.depth.getReversed(),Ut=I.isInstancedMesh===!0,zt=I.isBatchedMesh===!0,Jt=!!E.map,qt=!!E.matcap,me=!!q,k=!!E.aoMap,Ae=!!E.lightMap,Ht=!!E.bumpMap,Vt=!!E.normalMap,Rt=!!E.displacementMap,$t=!!E.emissiveMap,Et=!!E.metalnessMap,P=!!E.roughnessMap,w=E.anisotropy>0,H=E.clearcoat>0,j=E.dispersion>0,et=E.iridescence>0,Y=E.sheen>0,ft=E.transmission>0,st=w&&!!E.anisotropyMap,pt=H&&!!E.clearcoatMap,Gt=H&&!!E.clearcoatNormalMap,rt=H&&!!E.clearcoatRoughnessMap,vt=et&&!!E.iridescenceMap,Dt=et&&!!E.iridescenceThicknessMap,bt=Y&&!!E.sheenColorMap,Mt=Y&&!!E.sheenRoughnessMap,Kt=!!E.specularMap,kt=!!E.specularColorMap,Qt=!!E.specularIntensityMap,N=ft&&!!E.transmissionMap,mt=ft&&!!E.thicknessMap,J=!!E.gradientMap,tt=!!E.alphaMap,xt=E.alphaTest>0,gt=!!E.alphaHash,Wt=!!E.extensions,Se=ui;E.toneMapped&&(ct===null||ct.isXRRenderTarget===!0)&&(Se=i.toneMapping);let Ue={shaderID:nt,shaderType:E.type,shaderName:E.name,vertexShader:Bt,fragmentShader:$,defines:E.defines,customVertexShaderID:Q,customFragmentShaderID:_t,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:u,batching:zt,batchingColor:zt&&I._colorsTexture!==null,instancing:Ut,instancingColor:Ut&&I.instanceColor!==null,instancingMorph:Ut&&I.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ct===null?i.outputColorSpace:ct.isXRRenderTarget===!0?ct.texture.colorSpace:_s,alphaToCoverage:!!E.alphaToCoverage,map:Jt,matcap:qt,envMap:me,envMapMode:me&&q.mapping,envMapCubeUVHeight:z,aoMap:k,lightMap:Ae,bumpMap:Ht,normalMap:Vt,displacementMap:f&&Rt,emissiveMap:$t,normalMapObjectSpace:Vt&&E.normalMapType===cf,normalMapTangentSpace:Vt&&E.normalMapType===Ru,metalnessMap:Et,roughnessMap:P,anisotropy:w,anisotropyMap:st,clearcoat:H,clearcoatMap:pt,clearcoatNormalMap:Gt,clearcoatRoughnessMap:rt,dispersion:j,iridescence:et,iridescenceMap:vt,iridescenceThicknessMap:Dt,sheen:Y,sheenColorMap:bt,sheenRoughnessMap:Mt,specularMap:Kt,specularColorMap:kt,specularIntensityMap:Qt,transmission:ft,transmissionMap:N,thicknessMap:mt,gradientMap:J,opaque:E.transparent===!1&&E.blending===as&&E.alphaToCoverage===!1,alphaMap:tt,alphaTest:xt,alphaHash:gt,combine:E.combine,mapUv:Jt&&g(E.map.channel),aoMapUv:k&&g(E.aoMap.channel),lightMapUv:Ae&&g(E.lightMap.channel),bumpMapUv:Ht&&g(E.bumpMap.channel),normalMapUv:Vt&&g(E.normalMap.channel),displacementMapUv:Rt&&g(E.displacementMap.channel),emissiveMapUv:$t&&g(E.emissiveMap.channel),metalnessMapUv:Et&&g(E.metalnessMap.channel),roughnessMapUv:P&&g(E.roughnessMap.channel),anisotropyMapUv:st&&g(E.anisotropyMap.channel),clearcoatMapUv:pt&&g(E.clearcoatMap.channel),clearcoatNormalMapUv:Gt&&g(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&g(E.clearcoatRoughnessMap.channel),iridescenceMapUv:vt&&g(E.iridescenceMap.channel),iridescenceThicknessMapUv:Dt&&g(E.iridescenceThicknessMap.channel),sheenColorMapUv:bt&&g(E.sheenColorMap.channel),sheenRoughnessMapUv:Mt&&g(E.sheenRoughnessMap.channel),specularMapUv:Kt&&g(E.specularMap.channel),specularColorMapUv:kt&&g(E.specularColorMap.channel),specularIntensityMapUv:Qt&&g(E.specularIntensityMap.channel),transmissionMapUv:N&&g(E.transmissionMap.channel),thicknessMapUv:mt&&g(E.thicknessMap.channel),alphaMapUv:tt&&g(E.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(Vt||w),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!V.attributes.uv&&(Jt||tt),fog:!!D,useFog:E.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Lt,skinning:I.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:at,morphTextureStride:It,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:E.dithering,shadowMapEnabled:i.shadowMap.enabled&&T.length>0,shadowMapType:i.shadowMap.type,toneMapping:Se,decodeVideoTexture:Jt&&E.map.isVideoTexture===!0&&te.getTransfer(E.map.colorSpace)===ue,decodeVideoTextureEmissive:$t&&E.emissiveMap.isVideoTexture===!0&&te.getTransfer(E.emissiveMap.colorSpace)===ue,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Te,flipSided:E.side===Ze,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Wt&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Wt&&E.extensions.multiDraw===!0||zt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return Ue.vertexUv1s=c.has(1),Ue.vertexUv2s=c.has(2),Ue.vertexUv3s=c.has(3),c.clear(),Ue}function p(E){let b=[];if(E.shaderID?b.push(E.shaderID):(b.push(E.customVertexShaderID),b.push(E.customFragmentShaderID)),E.defines!==void 0)for(let T in E.defines)b.push(T),b.push(E.defines[T]);return E.isRawShaderMaterial===!1&&(_(b,E),M(b,E),b.push(i.outputColorSpace)),b.push(E.customProgramCacheKey),b.join()}function _(E,b){E.push(b.precision),E.push(b.outputColorSpace),E.push(b.envMapMode),E.push(b.envMapCubeUVHeight),E.push(b.mapUv),E.push(b.alphaMapUv),E.push(b.lightMapUv),E.push(b.aoMapUv),E.push(b.bumpMapUv),E.push(b.normalMapUv),E.push(b.displacementMapUv),E.push(b.emissiveMapUv),E.push(b.metalnessMapUv),E.push(b.roughnessMapUv),E.push(b.anisotropyMapUv),E.push(b.clearcoatMapUv),E.push(b.clearcoatNormalMapUv),E.push(b.clearcoatRoughnessMapUv),E.push(b.iridescenceMapUv),E.push(b.iridescenceThicknessMapUv),E.push(b.sheenColorMapUv),E.push(b.sheenRoughnessMapUv),E.push(b.specularMapUv),E.push(b.specularColorMapUv),E.push(b.specularIntensityMapUv),E.push(b.transmissionMapUv),E.push(b.thicknessMapUv),E.push(b.combine),E.push(b.fogExp2),E.push(b.sizeAttenuation),E.push(b.morphTargetsCount),E.push(b.morphAttributeCount),E.push(b.numDirLights),E.push(b.numPointLights),E.push(b.numSpotLights),E.push(b.numSpotLightMaps),E.push(b.numHemiLights),E.push(b.numRectAreaLights),E.push(b.numDirLightShadows),E.push(b.numPointLightShadows),E.push(b.numSpotLightShadows),E.push(b.numSpotLightShadowsWithMaps),E.push(b.numLightProbes),E.push(b.shadowMapType),E.push(b.toneMapping),E.push(b.numClippingPlanes),E.push(b.numClipIntersection),E.push(b.depthPacking)}function M(E,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),E.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),E.push(a.mask)}function v(E){let b=y[E.type],T;if(b){let L=Cn[b];T=Jf.clone(L.uniforms)}else T=E.uniforms;return T}function x(E,b){let T;for(let L=0,I=h.length;L<I;L++){let D=h[L];if(D.cacheKey===b){T=D,++T.usedTimes;break}}return T===void 0&&(T=new sy(i,b,E,r),h.push(T)),T}function S(E){if(--E.usedTimes===0){let b=h.indexOf(E);h[b]=h[h.length-1],h.pop(),E.destroy()}}function A(E){l.remove(E)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:x,releaseProgram:S,releaseShaderCache:A,programs:h,dispose:R}}function oy(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function ly(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function tu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function eu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d,f,u,y,g,m){let p=i[t];return p===void 0?(p={id:d.id,object:d,geometry:f,material:u,groupOrder:y,renderOrder:d.renderOrder,z:g,group:m},i[t]=p):(p.id=d.id,p.object=d,p.geometry=f,p.material=u,p.groupOrder=y,p.renderOrder=d.renderOrder,p.z=g,p.group=m),t++,p}function a(d,f,u,y,g,m){let p=o(d,f,u,y,g,m);u.transmission>0?n.push(p):u.transparent===!0?s.push(p):e.push(p)}function l(d,f,u,y,g,m){let p=o(d,f,u,y,g,m);u.transmission>0?n.unshift(p):u.transparent===!0?s.unshift(p):e.unshift(p)}function c(d,f){e.length>1&&e.sort(d||ly),n.length>1&&n.sort(f||tu),s.length>1&&s.sort(f||tu)}function h(){for(let d=t,f=i.length;d<f;d++){let u=i[d];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function cy(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new eu,i.set(n,[o])):s>=r.length?(o=new eu,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function hy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new wt};break;case"SpotLight":e={position:new U,direction:new U,color:new wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new wt,groundColor:new wt};break;case"RectAreaLight":e={color:new wt,position:new U,halfWidth:new U,halfHeight:new U};break}return i[t.id]=e,e}}}function uy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var dy=0;function fy(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function py(i){let t=new hy,e=uy(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let s=new U,r=new se,o=new se;function a(c){let h=0,d=0,f=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let u=0,y=0,g=0,m=0,p=0,_=0,M=0,v=0,x=0,S=0,A=0;c.sort(fy);for(let E=0,b=c.length;E<b;E++){let T=c[E],L=T.color,I=T.intensity,D=T.distance,V=T.shadow&&T.shadow.map?T.shadow.map.texture:null;if(T.isAmbientLight)h+=L.r*I,d+=L.g*I,f+=L.b*I;else if(T.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(T.sh.coefficients[F],I);A++}else if(T.isDirectionalLight){let F=t.get(T);if(F.color.copy(T.color).multiplyScalar(T.intensity),T.castShadow){let q=T.shadow,z=e.get(T);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,n.directionalShadow[u]=z,n.directionalShadowMap[u]=V,n.directionalShadowMatrix[u]=T.shadow.matrix,_++}n.directional[u]=F,u++}else if(T.isSpotLight){let F=t.get(T);F.position.setFromMatrixPosition(T.matrixWorld),F.color.copy(L).multiplyScalar(I),F.distance=D,F.coneCos=Math.cos(T.angle),F.penumbraCos=Math.cos(T.angle*(1-T.penumbra)),F.decay=T.decay,n.spot[g]=F;let q=T.shadow;if(T.map&&(n.spotLightMap[x]=T.map,x++,q.updateMatrices(T),T.castShadow&&S++),n.spotLightMatrix[g]=q.matrix,T.castShadow){let z=e.get(T);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,n.spotShadow[g]=z,n.spotShadowMap[g]=V,v++}g++}else if(T.isRectAreaLight){let F=t.get(T);F.color.copy(L).multiplyScalar(I),F.halfWidth.set(T.width*.5,0,0),F.halfHeight.set(0,T.height*.5,0),n.rectArea[m]=F,m++}else if(T.isPointLight){let F=t.get(T);if(F.color.copy(T.color).multiplyScalar(T.intensity),F.distance=T.distance,F.decay=T.decay,T.castShadow){let q=T.shadow,z=e.get(T);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,z.shadowCameraNear=q.camera.near,z.shadowCameraFar=q.camera.far,n.pointShadow[y]=z,n.pointShadowMap[y]=V,n.pointShadowMatrix[y]=T.shadow.matrix,M++}n.point[y]=F,y++}else if(T.isHemisphereLight){let F=t.get(T);F.skyColor.copy(T.color).multiplyScalar(I),F.groundColor.copy(T.groundColor).multiplyScalar(I),n.hemi[p]=F,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ht.LTC_FLOAT_1,n.rectAreaLTC2=ht.LTC_FLOAT_2):(n.rectAreaLTC1=ht.LTC_HALF_1,n.rectAreaLTC2=ht.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let R=n.hash;(R.directionalLength!==u||R.pointLength!==y||R.spotLength!==g||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==_||R.numPointShadows!==M||R.numSpotShadows!==v||R.numSpotMaps!==x||R.numLightProbes!==A)&&(n.directional.length=u,n.spot.length=g,n.rectArea.length=m,n.point.length=y,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=v,n.spotShadowMap.length=v,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=v+x-S,n.spotLightMap.length=x,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=A,R.directionalLength=u,R.pointLength=y,R.spotLength=g,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=_,R.numPointShadows=M,R.numSpotShadows=v,R.numSpotMaps=x,R.numLightProbes=A,n.version=dy++)}function l(c,h){let d=0,f=0,u=0,y=0,g=0,m=h.matrixWorldInverse;for(let p=0,_=c.length;p<_;p++){let M=c[p];if(M.isDirectionalLight){let v=n.directional[d];v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),d++}else if(M.isSpotLight){let v=n.spot[u];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(M.isRectAreaLight){let v=n.rectArea[y];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),o.identity(),r.copy(M.matrixWorld),r.premultiply(m),o.extractRotation(r),v.halfWidth.set(M.width*.5,0,0),v.halfHeight.set(0,M.height*.5,0),v.halfWidth.applyMatrix4(o),v.halfHeight.applyMatrix4(o),y++}else if(M.isPointLight){let v=n.point[f];v.position.setFromMatrixPosition(M.matrixWorld),v.position.applyMatrix4(m),f++}else if(M.isHemisphereLight){let v=n.hemi[g];v.direction.setFromMatrixPosition(M.matrixWorld),v.direction.transformDirection(m),g++}}}return{setup:a,setupView:l,state:n}}function nu(i){let t=new py(i),e=[],n=[];function s(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function my(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new nu(i),t.set(s,[a])):r>=o.length?(a=new nu(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var Ol=class extends Ln{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=of,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Bl=class extends Ln{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},gy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yy=`uniform sampler2D shadow_pass;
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
}`;function xy(i,t,e){let n=new Qs,s=new St,r=new St,o=new Ee,a=new Ol({depthPacking:lf}),l=new Bl,c={},h=e.maxTextureSize,d={[di]:Ze,[Ze]:di,[Te]:Te},f=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new St},radius:{value:4}},vertexShader:gy,fragmentShader:yy}),u=f.clone();u.defines.HORIZONTAL_PASS=1;let y=new de;y.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new ie(y,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=xu;let p=this.type;this.render=function(S,A,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;let E=i.getRenderTarget(),b=i.getActiveCubeFace(),T=i.getActiveMipmapLevel(),L=i.state;L.setBlending(hi),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let I=p!==Vn&&this.type===Vn,D=p===Vn&&this.type!==Vn;for(let V=0,F=S.length;V<F;V++){let q=S[V],z=q.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;s.copy(z.mapSize);let nt=z.getFrameExtents();if(s.multiply(nt),r.copy(z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/nt.x),s.x=r.x*nt.x,z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/nt.y),s.y=r.y*nt.y,z.mapSize.y=r.y)),z.map===null||I===!0||D===!0){let at=this.type!==Vn?{minFilter:en,magFilter:en}:{};z.map!==null&&z.map.dispose(),z.map=new Zn(s.x,s.y,at),z.map.texture.name=q.name+".shadowMap",z.camera.updateProjectionMatrix()}i.setRenderTarget(z.map),i.clear();let it=z.getViewportCount();for(let at=0;at<it;at++){let It=z.getViewport(at);o.set(r.x*It.x,r.y*It.y,r.x*It.z,r.y*It.w),L.viewport(o),z.updateMatrices(q,at),n=z.getFrustum(),v(A,R,z.camera,q,this.type)}z.isPointLightShadow!==!0&&this.type===Vn&&_(z,R),z.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(E,b,T)};function _(S,A){let R=t.update(g);f.defines.VSM_SAMPLES!==S.blurSamples&&(f.defines.VSM_SAMPLES=S.blurSamples,u.defines.VSM_SAMPLES=S.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Zn(s.x,s.y)),f.uniforms.shadow_pass.value=S.map.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(A,null,R,f,g,null),u.uniforms.shadow_pass.value=S.mapPass.texture,u.uniforms.resolution.value=S.mapSize,u.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(A,null,R,u,g,null)}function M(S,A,R,E){let b=null,T=R.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(T!==void 0)b=T;else if(b=R.isPointLight===!0?l:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){let L=b.uuid,I=A.uuid,D=c[L];D===void 0&&(D={},c[L]=D);let V=D[I];V===void 0&&(V=b.clone(),D[I]=V,A.addEventListener("dispose",x)),b=V}if(b.visible=A.visible,b.wireframe=A.wireframe,E===Vn?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:d[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,R.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let L=i.properties.get(b);L.light=R}return b}function v(S,A,R,E,b){if(S.visible===!1)return;if(S.layers.test(A.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&b===Vn)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,S.matrixWorld);let I=t.update(S),D=S.material;if(Array.isArray(D)){let V=I.groups;for(let F=0,q=V.length;F<q;F++){let z=V[F],nt=D[z.materialIndex];if(nt&&nt.visible){let it=M(S,nt,E,b);S.onBeforeShadow(i,S,A,R,I,it,z),i.renderBufferDirect(R,null,I,it,S,z),S.onAfterShadow(i,S,A,R,I,it,z)}}}else if(D.visible){let V=M(S,D,E,b);S.onBeforeShadow(i,S,A,R,I,V,null),i.renderBufferDirect(R,null,I,V,S,null),S.onAfterShadow(i,S,A,R,I,V,null)}}let L=S.children;for(let I=0,D=L.length;I<D;I++)v(L[I],A,R,E,b)}function x(S){S.target.removeEventListener("dispose",x);for(let R in c){let E=c[R],b=S.target.uuid;b in E&&(E[b].dispose(),delete E[b])}}}var vy={[Vo]:Go,[Wo]:qo,[Xo]:Zo,[hs]:Yo,[Go]:Vo,[qo]:Wo,[Zo]:Xo,[Yo]:hs};function _y(i,t){function e(){let N=!1,mt=new Ee,J=null,tt=new Ee(0,0,0,0);return{setMask:function(xt){J!==xt&&!N&&(i.colorMask(xt,xt,xt,xt),J=xt)},setLocked:function(xt){N=xt},setClear:function(xt,gt,Wt,Se,Ue){Ue===!0&&(xt*=Se,gt*=Se,Wt*=Se),mt.set(xt,gt,Wt,Se),tt.equals(mt)===!1&&(i.clearColor(xt,gt,Wt,Se),tt.copy(mt))},reset:function(){N=!1,J=null,tt.set(-1,0,0,0)}}}function n(){let N=!1,mt=!1,J=null,tt=null,xt=null;return{setReversed:function(gt){if(mt!==gt){let Wt=t.get("EXT_clip_control");mt?Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.ZERO_TO_ONE_EXT):Wt.clipControlEXT(Wt.LOWER_LEFT_EXT,Wt.NEGATIVE_ONE_TO_ONE_EXT);let Se=xt;xt=null,this.setClear(Se)}mt=gt},getReversed:function(){return mt},setTest:function(gt){gt?ct(i.DEPTH_TEST):Lt(i.DEPTH_TEST)},setMask:function(gt){J!==gt&&!N&&(i.depthMask(gt),J=gt)},setFunc:function(gt){if(mt&&(gt=vy[gt]),tt!==gt){switch(gt){case Vo:i.depthFunc(i.NEVER);break;case Go:i.depthFunc(i.ALWAYS);break;case Wo:i.depthFunc(i.LESS);break;case hs:i.depthFunc(i.LEQUAL);break;case Xo:i.depthFunc(i.EQUAL);break;case Yo:i.depthFunc(i.GEQUAL);break;case qo:i.depthFunc(i.GREATER);break;case Zo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}tt=gt}},setLocked:function(gt){N=gt},setClear:function(gt){xt!==gt&&(mt&&(gt=1-gt),i.clearDepth(gt),xt=gt)},reset:function(){N=!1,J=null,tt=null,xt=null,mt=!1}}}function s(){let N=!1,mt=null,J=null,tt=null,xt=null,gt=null,Wt=null,Se=null,Ue=null;return{setTest:function(ce){N||(ce?ct(i.STENCIL_TEST):Lt(i.STENCIL_TEST))},setMask:function(ce){mt!==ce&&!N&&(i.stencilMask(ce),mt=ce)},setFunc:function(ce,hn,Un){(J!==ce||tt!==hn||xt!==Un)&&(i.stencilFunc(ce,hn,Un),J=ce,tt=hn,xt=Un)},setOp:function(ce,hn,Un){(gt!==ce||Wt!==hn||Se!==Un)&&(i.stencilOp(ce,hn,Un),gt=ce,Wt=hn,Se=Un)},setLocked:function(ce){N=ce},setClear:function(ce){Ue!==ce&&(i.clearStencil(ce),Ue=ce)},reset:function(){N=!1,mt=null,J=null,tt=null,xt=null,gt=null,Wt=null,Se=null,Ue=null}}}let r=new e,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},d={},f=new WeakMap,u=[],y=null,g=!1,m=null,p=null,_=null,M=null,v=null,x=null,S=null,A=new wt(0,0,0),R=0,E=!1,b=null,T=null,L=null,I=null,D=null,V=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,q=0,z=i.getParameter(i.VERSION);z.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(z)[1]),F=q>=1):z.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),F=q>=2);let nt=null,it={},at=i.getParameter(i.SCISSOR_BOX),It=i.getParameter(i.VIEWPORT),Bt=new Ee().fromArray(at),$=new Ee().fromArray(It);function Q(N,mt,J,tt){let xt=new Uint8Array(4),gt=i.createTexture();i.bindTexture(N,gt),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Wt=0;Wt<J;Wt++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(mt,0,i.RGBA,1,1,tt,0,i.RGBA,i.UNSIGNED_BYTE,xt):i.texImage2D(mt+Wt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,xt);return gt}let _t={};_t[i.TEXTURE_2D]=Q(i.TEXTURE_2D,i.TEXTURE_2D,1),_t[i.TEXTURE_CUBE_MAP]=Q(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),_t[i.TEXTURE_2D_ARRAY]=Q(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),_t[i.TEXTURE_3D]=Q(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ct(i.DEPTH_TEST),o.setFunc(hs),Ht(!1),Vt(sh),ct(i.CULL_FACE),k(hi);function ct(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function Lt(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function Ut(N,mt){return d[N]!==mt?(i.bindFramebuffer(N,mt),d[N]=mt,N===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=mt),N===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=mt),!0):!1}function zt(N,mt){let J=u,tt=!1;if(N){J=f.get(mt),J===void 0&&(J=[],f.set(mt,J));let xt=N.textures;if(J.length!==xt.length||J[0]!==i.COLOR_ATTACHMENT0){for(let gt=0,Wt=xt.length;gt<Wt;gt++)J[gt]=i.COLOR_ATTACHMENT0+gt;J.length=xt.length,tt=!0}}else J[0]!==i.BACK&&(J[0]=i.BACK,tt=!0);tt&&i.drawBuffers(J)}function Jt(N){return y!==N?(i.useProgram(N),y=N,!0):!1}let qt={[wi]:i.FUNC_ADD,[Dd]:i.FUNC_SUBTRACT,[Ud]:i.FUNC_REVERSE_SUBTRACT};qt[Nd]=i.MIN,qt[Fd]=i.MAX;let me={[kd]:i.ZERO,[Od]:i.ONE,[Bd]:i.SRC_COLOR,[zo]:i.SRC_ALPHA,[Xd]:i.SRC_ALPHA_SATURATE,[Gd]:i.DST_COLOR,[Hd]:i.DST_ALPHA,[zd]:i.ONE_MINUS_SRC_COLOR,[Ho]:i.ONE_MINUS_SRC_ALPHA,[Wd]:i.ONE_MINUS_DST_COLOR,[Vd]:i.ONE_MINUS_DST_ALPHA,[Yd]:i.CONSTANT_COLOR,[qd]:i.ONE_MINUS_CONSTANT_COLOR,[Zd]:i.CONSTANT_ALPHA,[Kd]:i.ONE_MINUS_CONSTANT_ALPHA};function k(N,mt,J,tt,xt,gt,Wt,Se,Ue,ce){if(N===hi){g===!0&&(Lt(i.BLEND),g=!1);return}if(g===!1&&(ct(i.BLEND),g=!0),N!==Ld){if(N!==m||ce!==E){if((p!==wi||v!==wi)&&(i.blendEquation(i.FUNC_ADD),p=wi,v=wi),ce)switch(N){case as:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case rh:i.blendFunc(i.ONE,i.ONE);break;case ah:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case oh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case as:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case rh:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case ah:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case oh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}_=null,M=null,x=null,S=null,A.set(0,0,0),R=0,m=N,E=ce}return}xt=xt||mt,gt=gt||J,Wt=Wt||tt,(mt!==p||xt!==v)&&(i.blendEquationSeparate(qt[mt],qt[xt]),p=mt,v=xt),(J!==_||tt!==M||gt!==x||Wt!==S)&&(i.blendFuncSeparate(me[J],me[tt],me[gt],me[Wt]),_=J,M=tt,x=gt,S=Wt),(Se.equals(A)===!1||Ue!==R)&&(i.blendColor(Se.r,Se.g,Se.b,Ue),A.copy(Se),R=Ue),m=N,E=!1}function Ae(N,mt){N.side===Te?Lt(i.CULL_FACE):ct(i.CULL_FACE);let J=N.side===Ze;mt&&(J=!J),Ht(J),N.blending===as&&N.transparent===!1?k(hi):k(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let tt=N.stencilWrite;a.setTest(tt),tt&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),$t(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ct(i.SAMPLE_ALPHA_TO_COVERAGE):Lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ht(N){b!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),b=N)}function Vt(N){N!==Rd?(ct(i.CULL_FACE),N!==T&&(N===sh?i.cullFace(i.BACK):N===Pd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Lt(i.CULL_FACE),T=N}function Rt(N){N!==L&&(F&&i.lineWidth(N),L=N)}function $t(N,mt,J){N?(ct(i.POLYGON_OFFSET_FILL),(I!==mt||D!==J)&&(i.polygonOffset(mt,J),I=mt,D=J)):Lt(i.POLYGON_OFFSET_FILL)}function Et(N){N?ct(i.SCISSOR_TEST):Lt(i.SCISSOR_TEST)}function P(N){N===void 0&&(N=i.TEXTURE0+V-1),nt!==N&&(i.activeTexture(N),nt=N)}function w(N,mt,J){J===void 0&&(nt===null?J=i.TEXTURE0+V-1:J=nt);let tt=it[J];tt===void 0&&(tt={type:void 0,texture:void 0},it[J]=tt),(tt.type!==N||tt.texture!==mt)&&(nt!==J&&(i.activeTexture(J),nt=J),i.bindTexture(N,mt||_t[N]),tt.type=N,tt.texture=mt)}function H(){let N=it[nt];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function j(){try{i.compressedTexImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function et(){try{i.compressedTexImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Y(){try{i.texSubImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ft(){try{i.texSubImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function st(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function pt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Gt(){try{i.texStorage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function rt(){try{i.texStorage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function vt(){try{i.texImage2D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Dt(){try{i.texImage3D.apply(i,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function bt(N){Bt.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),Bt.copy(N))}function Mt(N){$.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),$.copy(N))}function Kt(N,mt){let J=c.get(mt);J===void 0&&(J=new WeakMap,c.set(mt,J));let tt=J.get(N);tt===void 0&&(tt=i.getUniformBlockIndex(mt,N.name),J.set(N,tt))}function kt(N,mt){let tt=c.get(mt).get(N);l.get(mt)!==tt&&(i.uniformBlockBinding(mt,tt,N.__bindingPointIndex),l.set(mt,tt))}function Qt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},nt=null,it={},d={},f=new WeakMap,u=[],y=null,g=!1,m=null,p=null,_=null,M=null,v=null,x=null,S=null,A=new wt(0,0,0),R=0,E=!1,b=null,T=null,L=null,I=null,D=null,Bt.set(0,0,i.canvas.width,i.canvas.height),$.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ct,disable:Lt,bindFramebuffer:Ut,drawBuffers:zt,useProgram:Jt,setBlending:k,setMaterial:Ae,setFlipSided:Ht,setCullFace:Vt,setLineWidth:Rt,setPolygonOffset:$t,setScissorTest:Et,activeTexture:P,bindTexture:w,unbindTexture:H,compressedTexImage2D:j,compressedTexImage3D:et,texImage2D:vt,texImage3D:Dt,updateUBOMapping:Kt,uniformBlockBinding:kt,texStorage2D:Gt,texStorage3D:rt,texSubImage2D:Y,texSubImage3D:ft,compressedTexSubImage2D:st,compressedTexSubImage3D:pt,scissor:bt,viewport:Mt,reset:Qt}}function iu(i,t,e,n){let s=My(n);switch(e){case Su:return i*t;case wu:return i*t;case Tu:return i*t*2;case hc:return i*t/s.components*s.byteLength;case uc:return i*t/s.components*s.byteLength;case Au:return i*t*2/s.components*s.byteLength;case dc:return i*t*2/s.components*s.byteLength;case Eu:return i*t*3/s.components*s.byteLength;case yn:return i*t*4/s.components*s.byteLength;case fc:return i*t*4/s.components*s.byteLength;case Kr:case Jr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case $r:case jr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case tl:case nl:return Math.max(i,16)*Math.max(t,8)/4;case Qo:case el:return Math.max(i,8)*Math.max(t,8)/2;case il:case sl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case rl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case al:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ol:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ll:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case cl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case hl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ul:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case dl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case fl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case pl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case ml:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case gl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case yl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case xl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case vl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Qr:case _l:case Ml:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Cu:case bl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Sl:case El:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function My(i){switch(i){case Yn:case _u:return{byteLength:1,components:1};case Js:case Mu:case sr:return{byteLength:2,components:1};case lc:case cc:return{byteLength:2,components:4};case Ri:case oc:case Pn:return{byteLength:4,components:1};case bu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function by(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new St,h=new WeakMap,d,f=new WeakMap,u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(P,w){return u?new OffscreenCanvas(P,w):na("canvas")}function g(P,w,H){let j=1,et=Et(P);if((et.width>H||et.height>H)&&(j=H/Math.max(et.width,et.height)),j<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let Y=Math.floor(j*et.width),ft=Math.floor(j*et.height);d===void 0&&(d=y(Y,ft));let st=w?y(Y,ft):d;return st.width=Y,st.height=ft,st.getContext("2d").drawImage(P,0,0,Y,ft),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+Y+"x"+ft+")."),st}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),P;return P}function m(P){return P.generateMipmaps}function p(P){i.generateMipmap(P)}function _(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(P,w,H,j,et=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Y=w;if(w===i.RED&&(H===i.FLOAT&&(Y=i.R32F),H===i.HALF_FLOAT&&(Y=i.R16F),H===i.UNSIGNED_BYTE&&(Y=i.R8)),w===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(Y=i.R8UI),H===i.UNSIGNED_SHORT&&(Y=i.R16UI),H===i.UNSIGNED_INT&&(Y=i.R32UI),H===i.BYTE&&(Y=i.R8I),H===i.SHORT&&(Y=i.R16I),H===i.INT&&(Y=i.R32I)),w===i.RG&&(H===i.FLOAT&&(Y=i.RG32F),H===i.HALF_FLOAT&&(Y=i.RG16F),H===i.UNSIGNED_BYTE&&(Y=i.RG8)),w===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(Y=i.RG8UI),H===i.UNSIGNED_SHORT&&(Y=i.RG16UI),H===i.UNSIGNED_INT&&(Y=i.RG32UI),H===i.BYTE&&(Y=i.RG8I),H===i.SHORT&&(Y=i.RG16I),H===i.INT&&(Y=i.RG32I)),w===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),H===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),H===i.UNSIGNED_INT&&(Y=i.RGB32UI),H===i.BYTE&&(Y=i.RGB8I),H===i.SHORT&&(Y=i.RGB16I),H===i.INT&&(Y=i.RGB32I)),w===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),H===i.UNSIGNED_INT&&(Y=i.RGBA32UI),H===i.BYTE&&(Y=i.RGBA8I),H===i.SHORT&&(Y=i.RGBA16I),H===i.INT&&(Y=i.RGBA32I)),w===i.RGB&&H===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),w===i.RGBA){let ft=et?Da:te.getTransfer(j);H===i.FLOAT&&(Y=i.RGBA32F),H===i.HALF_FLOAT&&(Y=i.RGBA16F),H===i.UNSIGNED_BYTE&&(Y=ft===ue?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function v(P,w){let H;return P?w===null||w===Ri||w===fs?H=i.DEPTH24_STENCIL8:w===Pn?H=i.DEPTH32F_STENCIL8:w===Js&&(H=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===Ri||w===fs?H=i.DEPTH_COMPONENT24:w===Pn?H=i.DEPTH_COMPONENT32F:w===Js&&(H=i.DEPTH_COMPONENT16),H}function x(P,w){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==en&&P.minFilter!==Rn?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function S(P){let w=P.target;w.removeEventListener("dispose",S),R(w),w.isVideoTexture&&h.delete(w)}function A(P){let w=P.target;w.removeEventListener("dispose",A),b(w)}function R(P){let w=n.get(P);if(w.__webglInit===void 0)return;let H=P.source,j=f.get(H);if(j){let et=j[w.__cacheKey];et.usedTimes--,et.usedTimes===0&&E(P),Object.keys(j).length===0&&f.delete(H)}n.remove(P)}function E(P){let w=n.get(P);i.deleteTexture(w.__webglTexture);let H=P.source,j=f.get(H);delete j[w.__cacheKey],o.memory.textures--}function b(P){let w=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(w.__webglFramebuffer[j]))for(let et=0;et<w.__webglFramebuffer[j].length;et++)i.deleteFramebuffer(w.__webglFramebuffer[j][et]);else i.deleteFramebuffer(w.__webglFramebuffer[j]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[j])}else{if(Array.isArray(w.__webglFramebuffer))for(let j=0;j<w.__webglFramebuffer.length;j++)i.deleteFramebuffer(w.__webglFramebuffer[j]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let j=0;j<w.__webglColorRenderbuffer.length;j++)w.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[j]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let H=P.textures;for(let j=0,et=H.length;j<et;j++){let Y=n.get(H[j]);Y.__webglTexture&&(i.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(H[j])}n.remove(P)}let T=0;function L(){T=0}function I(){let P=T;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),T+=1,P}function D(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function V(P,w){let H=n.get(P);if(P.isVideoTexture&&Rt(P),P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){let j=P.image;if(j===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(H,P,w);return}}e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+w)}function F(P,w){let H=n.get(P);if(P.version>0&&H.__version!==P.version){$(H,P,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+w)}function q(P,w){let H=n.get(P);if(P.version>0&&H.__version!==P.version){$(H,P,w);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+w)}function z(P,w){let H=n.get(P);if(P.version>0&&H.__version!==P.version){Q(H,P,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+w)}let nt={[$o]:i.REPEAT,[Ai]:i.CLAMP_TO_EDGE,[jo]:i.MIRRORED_REPEAT},it={[en]:i.NEAREST,[af]:i.NEAREST_MIPMAP_NEAREST,[vr]:i.NEAREST_MIPMAP_LINEAR,[Rn]:i.LINEAR,[lo]:i.LINEAR_MIPMAP_NEAREST,[Ci]:i.LINEAR_MIPMAP_LINEAR},at={[hf]:i.NEVER,[gf]:i.ALWAYS,[uf]:i.LESS,[Pu]:i.LEQUAL,[df]:i.EQUAL,[mf]:i.GEQUAL,[ff]:i.GREATER,[pf]:i.NOTEQUAL};function It(P,w){if(w.type===Pn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===Rn||w.magFilter===lo||w.magFilter===vr||w.magFilter===Ci||w.minFilter===Rn||w.minFilter===lo||w.minFilter===vr||w.minFilter===Ci)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,nt[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,nt[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,nt[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,it[w.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,it[w.minFilter]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,at[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===en||w.minFilter!==vr&&w.minFilter!==Ci||w.type===Pn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function Bt(P,w){let H=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",S));let j=w.source,et=f.get(j);et===void 0&&(et={},f.set(j,et));let Y=D(w);if(Y!==P.__cacheKey){et[Y]===void 0&&(et[Y]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,H=!0),et[Y].usedTimes++;let ft=et[P.__cacheKey];ft!==void 0&&(et[P.__cacheKey].usedTimes--,ft.usedTimes===0&&E(w)),P.__cacheKey=Y,P.__webglTexture=et[Y].texture}return H}function $(P,w,H){let j=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(j=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(j=i.TEXTURE_3D);let et=Bt(P,w),Y=w.source;e.bindTexture(j,P.__webglTexture,i.TEXTURE0+H);let ft=n.get(Y);if(Y.version!==ft.__version||et===!0){e.activeTexture(i.TEXTURE0+H);let st=te.getPrimaries(te.workingColorSpace),pt=w.colorSpace===li?null:te.getPrimaries(w.colorSpace),Gt=w.colorSpace===li||st===pt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Gt);let rt=g(w.image,!1,s.maxTextureSize);rt=$t(w,rt);let vt=r.convert(w.format,w.colorSpace),Dt=r.convert(w.type),bt=M(w.internalFormat,vt,Dt,w.colorSpace,w.isVideoTexture);It(j,w);let Mt,Kt=w.mipmaps,kt=w.isVideoTexture!==!0,Qt=ft.__version===void 0||et===!0,N=Y.dataReady,mt=x(w,rt);if(w.isDepthTexture)bt=v(w.format===ps,w.type),Qt&&(kt?e.texStorage2D(i.TEXTURE_2D,1,bt,rt.width,rt.height):e.texImage2D(i.TEXTURE_2D,0,bt,rt.width,rt.height,0,vt,Dt,null));else if(w.isDataTexture)if(Kt.length>0){kt&&Qt&&e.texStorage2D(i.TEXTURE_2D,mt,bt,Kt[0].width,Kt[0].height);for(let J=0,tt=Kt.length;J<tt;J++)Mt=Kt[J],kt?N&&e.texSubImage2D(i.TEXTURE_2D,J,0,0,Mt.width,Mt.height,vt,Dt,Mt.data):e.texImage2D(i.TEXTURE_2D,J,bt,Mt.width,Mt.height,0,vt,Dt,Mt.data);w.generateMipmaps=!1}else kt?(Qt&&e.texStorage2D(i.TEXTURE_2D,mt,bt,rt.width,rt.height),N&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,rt.width,rt.height,vt,Dt,rt.data)):e.texImage2D(i.TEXTURE_2D,0,bt,rt.width,rt.height,0,vt,Dt,rt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){kt&&Qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,bt,Kt[0].width,Kt[0].height,rt.depth);for(let J=0,tt=Kt.length;J<tt;J++)if(Mt=Kt[J],w.format!==yn)if(vt!==null)if(kt){if(N)if(w.layerUpdates.size>0){let xt=iu(Mt.width,Mt.height,w.format,w.type);for(let gt of w.layerUpdates){let Wt=Mt.data.subarray(gt*xt/Mt.data.BYTES_PER_ELEMENT,(gt+1)*xt/Mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,gt,Mt.width,Mt.height,1,vt,Wt)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,Mt.width,Mt.height,rt.depth,vt,Mt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,J,bt,Mt.width,Mt.height,rt.depth,0,Mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else kt?N&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,Mt.width,Mt.height,rt.depth,vt,Dt,Mt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,J,bt,Mt.width,Mt.height,rt.depth,0,vt,Dt,Mt.data)}else{kt&&Qt&&e.texStorage2D(i.TEXTURE_2D,mt,bt,Kt[0].width,Kt[0].height);for(let J=0,tt=Kt.length;J<tt;J++)Mt=Kt[J],w.format!==yn?vt!==null?kt?N&&e.compressedTexSubImage2D(i.TEXTURE_2D,J,0,0,Mt.width,Mt.height,vt,Mt.data):e.compressedTexImage2D(i.TEXTURE_2D,J,bt,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):kt?N&&e.texSubImage2D(i.TEXTURE_2D,J,0,0,Mt.width,Mt.height,vt,Dt,Mt.data):e.texImage2D(i.TEXTURE_2D,J,bt,Mt.width,Mt.height,0,vt,Dt,Mt.data)}else if(w.isDataArrayTexture)if(kt){if(Qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,mt,bt,rt.width,rt.height,rt.depth),N)if(w.layerUpdates.size>0){let J=iu(rt.width,rt.height,w.format,w.type);for(let tt of w.layerUpdates){let xt=rt.data.subarray(tt*J/rt.data.BYTES_PER_ELEMENT,(tt+1)*J/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,tt,rt.width,rt.height,1,vt,Dt,xt)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,vt,Dt,rt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,bt,rt.width,rt.height,rt.depth,0,vt,Dt,rt.data);else if(w.isData3DTexture)kt?(Qt&&e.texStorage3D(i.TEXTURE_3D,mt,bt,rt.width,rt.height,rt.depth),N&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,vt,Dt,rt.data)):e.texImage3D(i.TEXTURE_3D,0,bt,rt.width,rt.height,rt.depth,0,vt,Dt,rt.data);else if(w.isFramebufferTexture){if(Qt)if(kt)e.texStorage2D(i.TEXTURE_2D,mt,bt,rt.width,rt.height);else{let J=rt.width,tt=rt.height;for(let xt=0;xt<mt;xt++)e.texImage2D(i.TEXTURE_2D,xt,bt,J,tt,0,vt,Dt,null),J>>=1,tt>>=1}}else if(Kt.length>0){if(kt&&Qt){let J=Et(Kt[0]);e.texStorage2D(i.TEXTURE_2D,mt,bt,J.width,J.height)}for(let J=0,tt=Kt.length;J<tt;J++)Mt=Kt[J],kt?N&&e.texSubImage2D(i.TEXTURE_2D,J,0,0,vt,Dt,Mt):e.texImage2D(i.TEXTURE_2D,J,bt,vt,Dt,Mt);w.generateMipmaps=!1}else if(kt){if(Qt){let J=Et(rt);e.texStorage2D(i.TEXTURE_2D,mt,bt,J.width,J.height)}N&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,vt,Dt,rt)}else e.texImage2D(i.TEXTURE_2D,0,bt,vt,Dt,rt);m(w)&&p(j),ft.__version=Y.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Q(P,w,H){if(w.image.length!==6)return;let j=Bt(P,w),et=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+H);let Y=n.get(et);if(et.version!==Y.__version||j===!0){e.activeTexture(i.TEXTURE0+H);let ft=te.getPrimaries(te.workingColorSpace),st=w.colorSpace===li?null:te.getPrimaries(w.colorSpace),pt=w.colorSpace===li||ft===st?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);let Gt=w.isCompressedTexture||w.image[0].isCompressedTexture,rt=w.image[0]&&w.image[0].isDataTexture,vt=[];for(let tt=0;tt<6;tt++)!Gt&&!rt?vt[tt]=g(w.image[tt],!0,s.maxCubemapSize):vt[tt]=rt?w.image[tt].image:w.image[tt],vt[tt]=$t(w,vt[tt]);let Dt=vt[0],bt=r.convert(w.format,w.colorSpace),Mt=r.convert(w.type),Kt=M(w.internalFormat,bt,Mt,w.colorSpace),kt=w.isVideoTexture!==!0,Qt=Y.__version===void 0||j===!0,N=et.dataReady,mt=x(w,Dt);It(i.TEXTURE_CUBE_MAP,w);let J;if(Gt){kt&&Qt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,Kt,Dt.width,Dt.height);for(let tt=0;tt<6;tt++){J=vt[tt].mipmaps;for(let xt=0;xt<J.length;xt++){let gt=J[xt];w.format!==yn?bt!==null?kt?N&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt,0,0,gt.width,gt.height,bt,gt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt,Kt,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):kt?N&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt,0,0,gt.width,gt.height,bt,Mt,gt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt,Kt,gt.width,gt.height,0,bt,Mt,gt.data)}}}else{if(J=w.mipmaps,kt&&Qt){J.length>0&&mt++;let tt=Et(vt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,Kt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(rt){kt?N&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,vt[tt].width,vt[tt].height,bt,Mt,vt[tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Kt,vt[tt].width,vt[tt].height,0,bt,Mt,vt[tt].data);for(let xt=0;xt<J.length;xt++){let Wt=J[xt].image[tt].image;kt?N&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt+1,0,0,Wt.width,Wt.height,bt,Mt,Wt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt+1,Kt,Wt.width,Wt.height,0,bt,Mt,Wt.data)}}else{kt?N&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,bt,Mt,vt[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Kt,bt,Mt,vt[tt]);for(let xt=0;xt<J.length;xt++){let gt=J[xt];kt?N&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt+1,0,0,bt,Mt,gt.image[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,xt+1,Kt,bt,Mt,gt.image[tt])}}}m(w)&&p(i.TEXTURE_CUBE_MAP),Y.__version=et.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function _t(P,w,H,j,et,Y){let ft=r.convert(H.format,H.colorSpace),st=r.convert(H.type),pt=M(H.internalFormat,ft,st,H.colorSpace),Gt=n.get(w),rt=n.get(H);if(rt.__renderTarget=w,!Gt.__hasExternalTextures){let vt=Math.max(1,w.width>>Y),Dt=Math.max(1,w.height>>Y);et===i.TEXTURE_3D||et===i.TEXTURE_2D_ARRAY?e.texImage3D(et,Y,pt,vt,Dt,w.depth,0,ft,st,null):e.texImage2D(et,Y,pt,vt,Dt,0,ft,st,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),Vt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,j,et,rt.__webglTexture,0,Ht(w)):(et===i.TEXTURE_2D||et>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,j,et,rt.__webglTexture,Y),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ct(P,w,H){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){let j=w.depthTexture,et=j&&j.isDepthTexture?j.type:null,Y=v(w.stencilBuffer,et),ft=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=Ht(w);Vt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st,Y,w.width,w.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,st,Y,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Y,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ft,i.RENDERBUFFER,P)}else{let j=w.textures;for(let et=0;et<j.length;et++){let Y=j[et],ft=r.convert(Y.format,Y.colorSpace),st=r.convert(Y.type),pt=M(Y.internalFormat,ft,st,Y.colorSpace),Gt=Ht(w);H&&Vt(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Gt,pt,w.width,w.height):Vt(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Gt,pt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,pt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Lt(P,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let j=n.get(w.depthTexture);j.__renderTarget=w,(!j.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),V(w.depthTexture,0);let et=j.__webglTexture,Y=Ht(w);if(w.depthTexture.format===os)Vt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,et,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,et,0);else if(w.depthTexture.format===ps)Vt(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,et,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function Ut(P){let w=n.get(P),H=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let j=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),j){let et=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,j.removeEventListener("dispose",et)};j.addEventListener("dispose",et),w.__depthDisposeCallback=et}w.__boundDepthTexture=j}if(P.depthTexture&&!w.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");Lt(w.__webglFramebuffer,P)}else if(H){w.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[j]),w.__webglDepthbuffer[j]===void 0)w.__webglDepthbuffer[j]=i.createRenderbuffer(),ct(w.__webglDepthbuffer[j],P,!1);else{let et=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=w.__webglDepthbuffer[j];i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,Y)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ct(w.__webglDepthbuffer,P,!1);else{let j=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,et=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,et),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,et)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function zt(P,w,H){let j=n.get(P);w!==void 0&&_t(j.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Ut(P)}function Jt(P){let w=P.texture,H=n.get(P),j=n.get(w);P.addEventListener("dispose",A);let et=P.textures,Y=P.isWebGLCubeRenderTarget===!0,ft=et.length>1;if(ft||(j.__webglTexture===void 0&&(j.__webglTexture=i.createTexture()),j.__version=w.version,o.memory.textures++),Y){H.__webglFramebuffer=[];for(let st=0;st<6;st++)if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer[st]=[];for(let pt=0;pt<w.mipmaps.length;pt++)H.__webglFramebuffer[st][pt]=i.createFramebuffer()}else H.__webglFramebuffer[st]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer=[];for(let st=0;st<w.mipmaps.length;st++)H.__webglFramebuffer[st]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(ft)for(let st=0,pt=et.length;st<pt;st++){let Gt=n.get(et[st]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&Vt(P)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let st=0;st<et.length;st++){let pt=et[st];H.__webglColorRenderbuffer[st]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[st]);let Gt=r.convert(pt.format,pt.colorSpace),rt=r.convert(pt.type),vt=M(pt.internalFormat,Gt,rt,pt.colorSpace,P.isXRRenderTarget===!0),Dt=Ht(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Dt,vt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+st,i.RENDERBUFFER,H.__webglColorRenderbuffer[st])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),ct(H.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Y){e.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),It(i.TEXTURE_CUBE_MAP,w);for(let st=0;st<6;st++)if(w.mipmaps&&w.mipmaps.length>0)for(let pt=0;pt<w.mipmaps.length;pt++)_t(H.__webglFramebuffer[st][pt],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+st,pt);else _t(H.__webglFramebuffer[st],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+st,0);m(w)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ft){for(let st=0,pt=et.length;st<pt;st++){let Gt=et[st],rt=n.get(Gt);e.bindTexture(i.TEXTURE_2D,rt.__webglTexture),It(i.TEXTURE_2D,Gt),_t(H.__webglFramebuffer,P,Gt,i.COLOR_ATTACHMENT0+st,i.TEXTURE_2D,0),m(Gt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let st=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(st=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(st,j.__webglTexture),It(st,w),w.mipmaps&&w.mipmaps.length>0)for(let pt=0;pt<w.mipmaps.length;pt++)_t(H.__webglFramebuffer[pt],P,w,i.COLOR_ATTACHMENT0,st,pt);else _t(H.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,st,0);m(w)&&p(st),e.unbindTexture()}P.depthBuffer&&Ut(P)}function qt(P){let w=P.textures;for(let H=0,j=w.length;H<j;H++){let et=w[H];if(m(et)){let Y=_(P),ft=n.get(et).__webglTexture;e.bindTexture(Y,ft),p(Y),e.unbindTexture()}}}let me=[],k=[];function Ae(P){if(P.samples>0){if(Vt(P)===!1){let w=P.textures,H=P.width,j=P.height,et=i.COLOR_BUFFER_BIT,Y=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=n.get(P),st=w.length>1;if(st)for(let pt=0;pt<w.length;pt++)e.bindFramebuffer(i.FRAMEBUFFER,ft.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ft.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ft.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ft.__webglFramebuffer);for(let pt=0;pt<w.length;pt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(et|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(et|=i.STENCIL_BUFFER_BIT)),st){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ft.__webglColorRenderbuffer[pt]);let Gt=n.get(w[pt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Gt,0)}i.blitFramebuffer(0,0,H,j,0,0,H,j,et,i.NEAREST),l===!0&&(me.length=0,k.length=0,me.push(i.COLOR_ATTACHMENT0+pt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(me.push(Y),k.push(Y),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,k)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,me))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),st)for(let pt=0;pt<w.length;pt++){e.bindFramebuffer(i.FRAMEBUFFER,ft.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,ft.__webglColorRenderbuffer[pt]);let Gt=n.get(w[pt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ft.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,Gt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ft.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){let w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function Ht(P){return Math.min(s.maxSamples,P.samples)}function Vt(P){let w=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Rt(P){let w=o.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function $t(P,w){let H=P.colorSpace,j=P.format,et=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||H!==_s&&H!==li&&(te.getTransfer(H)===ue?(j!==yn||et!==Yn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),w}function Et(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=L,this.setTexture2D=V,this.setTexture2DArray=F,this.setTexture3D=q,this.setTextureCube=z,this.rebindTextures=zt,this.setupRenderTarget=Jt,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=Ut,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=Vt}function Sy(i,t){function e(n,s=li){let r,o=te.getTransfer(s);if(n===Yn)return i.UNSIGNED_BYTE;if(n===lc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===cc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===bu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===_u)return i.BYTE;if(n===Mu)return i.SHORT;if(n===Js)return i.UNSIGNED_SHORT;if(n===oc)return i.INT;if(n===Ri)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===sr)return i.HALF_FLOAT;if(n===Su)return i.ALPHA;if(n===Eu)return i.RGB;if(n===yn)return i.RGBA;if(n===wu)return i.LUMINANCE;if(n===Tu)return i.LUMINANCE_ALPHA;if(n===os)return i.DEPTH_COMPONENT;if(n===ps)return i.DEPTH_STENCIL;if(n===hc)return i.RED;if(n===uc)return i.RED_INTEGER;if(n===Au)return i.RG;if(n===dc)return i.RG_INTEGER;if(n===fc)return i.RGBA_INTEGER;if(n===Kr||n===Jr||n===$r||n===jr)if(o===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Kr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===$r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===jr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Kr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Jr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===$r)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===jr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Qo||n===tl||n===el||n===nl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Qo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===tl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===el)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===nl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===il||n===sl||n===rl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===il||n===sl)return o===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===rl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===al||n===ol||n===ll||n===cl||n===hl||n===ul||n===dl||n===fl||n===pl||n===ml||n===gl||n===yl||n===xl||n===vl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===al)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ol)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ll)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===cl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===hl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ul)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===dl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===fl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===pl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ml)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===gl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===yl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===xl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===vl)return o===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Qr||n===_l||n===Ml)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Qr)return o===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===_l)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ml)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Cu||n===bl||n===Sl||n===El)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Qr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===bl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Sl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===El)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===fs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var zl=class extends Ye{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},xn=class extends Le{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ey={type:"move"},Ks=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let g of t.hand.values()){let m=e.getJointPose(g,n),p=this._getHandJoint(c,g);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,y=.005;c.inputState.pinching&&f>u+y?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=u-y&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Ey)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new xn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},wy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ty=`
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

}`,Hl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Ke,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new nn({vertexShader:wy,fragmentShader:Ty,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ie(new gs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Vl=class extends qn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,f=null,u=null,y=null,g=new Hl,m=e.getContextAttributes(),p=null,_=null,M=[],v=[],x=new St,S=null,A=new Ye;A.viewport=new Ee;let R=new Ye;R.viewport=new Ee;let E=[A,R],b=new zl,T=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let Q=M[$];return Q===void 0&&(Q=new Ks,M[$]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function($){let Q=M[$];return Q===void 0&&(Q=new Ks,M[$]=Q),Q.getGripSpace()},this.getHand=function($){let Q=M[$];return Q===void 0&&(Q=new Ks,M[$]=Q),Q.getHandSpace()};function I($){let Q=v.indexOf($.inputSource);if(Q===-1)return;let _t=M[Q];_t!==void 0&&(_t.update($.inputSource,$.frame,c||o),_t.dispatchEvent({type:$.type,data:$.inputSource}))}function D(){s.removeEventListener("select",I),s.removeEventListener("selectstart",I),s.removeEventListener("selectend",I),s.removeEventListener("squeeze",I),s.removeEventListener("squeezestart",I),s.removeEventListener("squeezeend",I),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",V);for(let $=0;$<M.length;$++){let Q=v[$];Q!==null&&(v[$]=null,M[$].disconnect(Q))}T=null,L=null,g.reset(),t.setRenderTarget(p),u=null,f=null,d=null,s=null,_=null,Bt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(x.width,x.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function($){if(s=$,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",I),s.addEventListener("selectstart",I),s.addEventListener("selectend",I),s.addEventListener("squeeze",I),s.addEventListener("squeezestart",I),s.addEventListener("squeezeend",I),s.addEventListener("end",D),s.addEventListener("inputsourceschange",V),m.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(x),s.renderState.layers===void 0){let Q={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),_=new Zn(u.framebufferWidth,u.framebufferHeight,{format:yn,type:Yn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let Q=null,_t=null,ct=null;m.depth&&(ct=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=m.stencil?ps:os,_t=m.stencil?fs:Ri);let Lt={colorFormat:e.RGBA8,depthFormat:ct,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(Lt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new Zn(f.textureWidth,f.textureHeight,{format:yn,type:Yn,depthTexture:new ha(f.textureWidth,f.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Bt.setContext(s),Bt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function V($){for(let Q=0;Q<$.removed.length;Q++){let _t=$.removed[Q],ct=v.indexOf(_t);ct>=0&&(v[ct]=null,M[ct].disconnect(_t))}for(let Q=0;Q<$.added.length;Q++){let _t=$.added[Q],ct=v.indexOf(_t);if(ct===-1){for(let Ut=0;Ut<M.length;Ut++)if(Ut>=v.length){v.push(_t),ct=Ut;break}else if(v[Ut]===null){v[Ut]=_t,ct=Ut;break}if(ct===-1)break}let Lt=M[ct];Lt&&Lt.connect(_t)}}let F=new U,q=new U;function z($,Q,_t){F.setFromMatrixPosition(Q.matrixWorld),q.setFromMatrixPosition(_t.matrixWorld);let ct=F.distanceTo(q),Lt=Q.projectionMatrix.elements,Ut=_t.projectionMatrix.elements,zt=Lt[14]/(Lt[10]-1),Jt=Lt[14]/(Lt[10]+1),qt=(Lt[9]+1)/Lt[5],me=(Lt[9]-1)/Lt[5],k=(Lt[8]-1)/Lt[0],Ae=(Ut[8]+1)/Ut[0],Ht=zt*k,Vt=zt*Ae,Rt=ct/(-k+Ae),$t=Rt*-k;if(Q.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX($t),$.translateZ(Rt),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),Lt[10]===-1)$.projectionMatrix.copy(Q.projectionMatrix),$.projectionMatrixInverse.copy(Q.projectionMatrixInverse);else{let Et=zt+Rt,P=Jt+Rt,w=Ht-$t,H=Vt+(ct-$t),j=qt*Jt/P*Et,et=me*Jt/P*Et;$.projectionMatrix.makePerspective(w,H,j,et,Et,P),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function nt($,Q){Q===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(Q.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(s===null)return;let Q=$.near,_t=$.far;g.texture!==null&&(g.depthNear>0&&(Q=g.depthNear),g.depthFar>0&&(_t=g.depthFar)),b.near=R.near=A.near=Q,b.far=R.far=A.far=_t,(T!==b.near||L!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),T=b.near,L=b.far),A.layers.mask=$.layers.mask|2,R.layers.mask=$.layers.mask|4,b.layers.mask=A.layers.mask|R.layers.mask;let ct=$.parent,Lt=b.cameras;nt(b,ct);for(let Ut=0;Ut<Lt.length;Ut++)nt(Lt[Ut],ct);Lt.length===2?z(b,A,R):b.projectionMatrix.copy(A.projectionMatrix),it($,b,ct)};function it($,Q,_t){_t===null?$.matrix.copy(Q.matrixWorld):($.matrix.copy(_t.matrixWorld),$.matrix.invert(),$.matrix.multiply(Q.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(Q.projectionMatrix),$.projectionMatrixInverse.copy(Q.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=$s*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&u===null))return l},this.setFoveation=function($){l=$,f!==null&&(f.fixedFoveation=$),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=$)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(b)};let at=null;function It($,Q){if(h=Q.getViewerPose(c||o),y=Q,h!==null){let _t=h.views;u!==null&&(t.setRenderTargetFramebuffer(_,u.framebuffer),t.setRenderTarget(_));let ct=!1;_t.length!==b.cameras.length&&(b.cameras.length=0,ct=!0);for(let Ut=0;Ut<_t.length;Ut++){let zt=_t[Ut],Jt=null;if(u!==null)Jt=u.getViewport(zt);else{let me=d.getViewSubImage(f,zt);Jt=me.viewport,Ut===0&&(t.setRenderTargetTextures(_,me.colorTexture,f.ignoreDepthValues?void 0:me.depthStencilTexture),t.setRenderTarget(_))}let qt=E[Ut];qt===void 0&&(qt=new Ye,qt.layers.enable(Ut),qt.viewport=new Ee,E[Ut]=qt),qt.matrix.fromArray(zt.transform.matrix),qt.matrix.decompose(qt.position,qt.quaternion,qt.scale),qt.projectionMatrix.fromArray(zt.projectionMatrix),qt.projectionMatrixInverse.copy(qt.projectionMatrix).invert(),qt.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),Ut===0&&(b.matrix.copy(qt.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),ct===!0&&b.cameras.push(qt)}let Lt=s.enabledFeatures;if(Lt&&Lt.includes("depth-sensing")){let Ut=d.getDepthInformation(_t[0]);Ut&&Ut.isValid&&Ut.texture&&g.init(t,Ut,s.renderState)}}for(let _t=0;_t<M.length;_t++){let ct=v[_t],Lt=M[_t];ct!==null&&Lt!==void 0&&Lt.update(ct,Q,c||o)}at&&at($,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),y=null}let Bt=new Nu;Bt.setAnimationLoop(It),this.setAnimationLoop=function($){at=$},this.dispose=function(){}}},Si=new In,Ay=new se;function Cy(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Uu(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,_,M,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),d(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&u(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),y(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),g(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,_,M):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ze&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ze&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let _=t.get(p),M=_.envMap,v=_.envMapRotation;M&&(m.envMap.value=M,Si.copy(v),Si.x*=-1,Si.y*=-1,Si.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Si.y*=-1,Si.z*=-1),m.envMapRotation.value.setFromMatrix4(Ay.makeRotationFromEuler(Si)),m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,_,M){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*_,m.scale.value=M*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function u(m,p,_){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ze&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function y(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){let _=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ry(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(_,M){let v=M.program;n.uniformBlockBinding(_,v)}function c(_,M){let v=s[_.id];v===void 0&&(y(_),v=h(_),s[_.id]=v,_.addEventListener("dispose",m));let x=M.program;n.updateUBOMapping(_,x);let S=t.render.frame;r[_.id]!==S&&(f(_),r[_.id]=S)}function h(_){let M=d();_.__bindingPointIndex=M;let v=i.createBuffer(),x=_.__size,S=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,v),i.bufferData(i.UNIFORM_BUFFER,x,S),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,v),v}function d(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let M=s[_.id],v=_.uniforms,x=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let S=0,A=v.length;S<A;S++){let R=Array.isArray(v[S])?v[S]:[v[S]];for(let E=0,b=R.length;E<b;E++){let T=R[E];if(u(T,S,E,x)===!0){let L=T.__offset,I=Array.isArray(T.value)?T.value:[T.value],D=0;for(let V=0;V<I.length;V++){let F=I[V],q=g(F);typeof F=="number"||typeof F=="boolean"?(T.__data[0]=F,i.bufferSubData(i.UNIFORM_BUFFER,L+D,T.__data)):F.isMatrix3?(T.__data[0]=F.elements[0],T.__data[1]=F.elements[1],T.__data[2]=F.elements[2],T.__data[3]=0,T.__data[4]=F.elements[3],T.__data[5]=F.elements[4],T.__data[6]=F.elements[5],T.__data[7]=0,T.__data[8]=F.elements[6],T.__data[9]=F.elements[7],T.__data[10]=F.elements[8],T.__data[11]=0):(F.toArray(T.__data,D),D+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,T.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(_,M,v,x){let S=_.value,A=M+"_"+v;if(x[A]===void 0)return typeof S=="number"||typeof S=="boolean"?x[A]=S:x[A]=S.clone(),!0;{let R=x[A];if(typeof S=="number"||typeof S=="boolean"){if(R!==S)return x[A]=S,!0}else if(R.equals(S)===!1)return R.copy(S),!0}return!1}function y(_){let M=_.uniforms,v=0,x=16;for(let A=0,R=M.length;A<R;A++){let E=Array.isArray(M[A])?M[A]:[M[A]];for(let b=0,T=E.length;b<T;b++){let L=E[b],I=Array.isArray(L.value)?L.value:[L.value];for(let D=0,V=I.length;D<V;D++){let F=I[D],q=g(F),z=v%x,nt=z%q.boundary,it=z+nt;v+=nt,it!==0&&x-it<q.storage&&(v+=x-it),L.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=v,v+=q.storage}}}let S=v%x;return S>0&&(v+=x-S),_.__size=v,_.__cache={},this}function g(_){let M={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(M.boundary=4,M.storage=4):_.isVector2?(M.boundary=8,M.storage=8):_.isVector3||_.isColor?(M.boundary=16,M.storage=12):_.isVector4?(M.boundary=16,M.storage=16):_.isMatrix3?(M.boundary=48,M.storage=48):_.isMatrix4?(M.boundary=64,M.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),M}function m(_){let M=_.target;M.removeEventListener("dispose",m);let v=o.indexOf(M.__bindingPointIndex);o.splice(v,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}var ua=class{constructor(t={}){let{canvas:e=Df(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let u;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");u=n.getContextAttributes().alpha}else u=o;let y=new Uint32Array(4),g=new Int32Array(4),m=null,p=null,_=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Xe,this.toneMapping=ui,this.toneMappingExposure=1;let v=this,x=!1,S=0,A=0,R=null,E=-1,b=null,T=new Ee,L=new Ee,I=null,D=new wt(0),V=0,F=e.width,q=e.height,z=1,nt=null,it=null,at=new Ee(0,0,F,q),It=new Ee(0,0,F,q),Bt=!1,$=new Qs,Q=!1,_t=!1,ct=new se,Lt=new se,Ut=new U,zt=new Ee,Jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},qt=!1;function me(){return R===null?z:1}let k=n;function Ae(C,O){return e.getContext(C,O)}try{let C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",xt,!1),e.addEventListener("webglcontextcreationerror",gt,!1),k===null){let O="webgl2";if(k=Ae(O,C),k===null)throw Ae(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let Ht,Vt,Rt,$t,Et,P,w,H,j,et,Y,ft,st,pt,Gt,rt,vt,Dt,bt,Mt,Kt,kt,Qt,N;function mt(){Ht=new Xg(k),Ht.init(),kt=new Sy(k,Ht),Vt=new Bg(k,Ht,t,kt),Rt=new _y(k,Ht),Vt.reverseDepthBuffer&&f&&Rt.buffers.depth.setReversed(!0),$t=new Zg(k),Et=new oy,P=new by(k,Ht,Rt,Et,Vt,kt,$t),w=new Hg(v),H=new Wg(v),j=new ep(k),Qt=new kg(k,j),et=new Yg(k,j,$t,Qt),Y=new Jg(k,et,j,$t),bt=new Kg(k,Vt,P),rt=new zg(Et),ft=new ay(v,w,H,Ht,Vt,Qt,rt),st=new Cy(v,Et),pt=new cy,Gt=new my(Ht),Dt=new Fg(v,w,H,Rt,Y,u,l),vt=new xy(v,Y,Vt),N=new Ry(k,$t,Vt,Rt),Mt=new Og(k,Ht,$t),Kt=new qg(k,Ht,$t),$t.programs=ft.programs,v.capabilities=Vt,v.extensions=Ht,v.properties=Et,v.renderLists=pt,v.shadowMap=vt,v.state=Rt,v.info=$t}mt();let J=new Vl(v,k);this.xr=J,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let C=Ht.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=Ht.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(C){C!==void 0&&(z=C,this.setSize(F,q,!1))},this.getSize=function(C){return C.set(F,q)},this.setSize=function(C,O,G=!0){if(J.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=C,q=O,e.width=Math.floor(C*z),e.height=Math.floor(O*z),G===!0&&(e.style.width=C+"px",e.style.height=O+"px"),this.setViewport(0,0,C,O)},this.getDrawingBufferSize=function(C){return C.set(F*z,q*z).floor()},this.setDrawingBufferSize=function(C,O,G){F=C,q=O,z=G,e.width=Math.floor(C*G),e.height=Math.floor(O*G),this.setViewport(0,0,C,O)},this.getCurrentViewport=function(C){return C.copy(T)},this.getViewport=function(C){return C.copy(at)},this.setViewport=function(C,O,G,X){C.isVector4?at.set(C.x,C.y,C.z,C.w):at.set(C,O,G,X),Rt.viewport(T.copy(at).multiplyScalar(z).round())},this.getScissor=function(C){return C.copy(It)},this.setScissor=function(C,O,G,X){C.isVector4?It.set(C.x,C.y,C.z,C.w):It.set(C,O,G,X),Rt.scissor(L.copy(It).multiplyScalar(z).round())},this.getScissorTest=function(){return Bt},this.setScissorTest=function(C){Rt.setScissorTest(Bt=C)},this.setOpaqueSort=function(C){nt=C},this.setTransparentSort=function(C){it=C},this.getClearColor=function(C){return C.copy(Dt.getClearColor())},this.setClearColor=function(){Dt.setClearColor.apply(Dt,arguments)},this.getClearAlpha=function(){return Dt.getClearAlpha()},this.setClearAlpha=function(){Dt.setClearAlpha.apply(Dt,arguments)},this.clear=function(C=!0,O=!0,G=!0){let X=0;if(C){let B=!1;if(R!==null){let lt=R.texture.format;B=lt===fc||lt===dc||lt===uc}if(B){let lt=R.texture.type,yt=lt===Yn||lt===Ri||lt===Js||lt===fs||lt===lc||lt===cc,Tt=Dt.getClearColor(),At=Dt.getClearAlpha(),Ft=Tt.r,Xt=Tt.g,Ct=Tt.b;yt?(y[0]=Ft,y[1]=Xt,y[2]=Ct,y[3]=At,k.clearBufferuiv(k.COLOR,0,y)):(g[0]=Ft,g[1]=Xt,g[2]=Ct,g[3]=At,k.clearBufferiv(k.COLOR,0,g))}else X|=k.COLOR_BUFFER_BIT}O&&(X|=k.DEPTH_BUFFER_BIT),G&&(X|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",xt,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),pt.dispose(),Gt.dispose(),Et.dispose(),w.dispose(),H.dispose(),Y.dispose(),Qt.dispose(),N.dispose(),ft.dispose(),J.dispose(),J.removeEventListener("sessionstart",Nc),J.removeEventListener("sessionend",Fc),yi.stop()};function tt(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),x=!0}function xt(){console.log("THREE.WebGLRenderer: Context Restored."),x=!1;let C=$t.autoReset,O=vt.enabled,G=vt.autoUpdate,X=vt.needsUpdate,B=vt.type;mt(),$t.autoReset=C,vt.enabled=O,vt.autoUpdate=G,vt.needsUpdate=X,vt.type=B}function gt(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function Wt(C){let O=C.target;O.removeEventListener("dispose",Wt),Se(O)}function Se(C){Ue(C),Et.remove(C)}function Ue(C){let O=Et.get(C).programs;O!==void 0&&(O.forEach(function(G){ft.releaseProgram(G)}),C.isShaderMaterial&&ft.releaseShaderCache(C))}this.renderBufferDirect=function(C,O,G,X,B,lt){O===null&&(O=Jt);let yt=B.isMesh&&B.matrixWorld.determinant()<0,Tt=_d(C,O,G,X,B);Rt.setMaterial(X,yt);let At=G.index,Ft=1;if(X.wireframe===!0){if(At=et.getWireframeAttribute(G),At===void 0)return;Ft=2}let Xt=G.drawRange,Ct=G.attributes.position,ne=Xt.start*Ft,ye=(Xt.start+Xt.count)*Ft;lt!==null&&(ne=Math.max(ne,lt.start*Ft),ye=Math.min(ye,(lt.start+lt.count)*Ft)),At!==null?(ne=Math.max(ne,0),ye=Math.min(ye,At.count)):Ct!=null&&(ne=Math.max(ne,0),ye=Math.min(ye,Ct.count));let xe=ye-ne;if(xe<0||xe===1/0)return;Qt.setup(B,X,Tt,G,At);let qe,ae=Mt;if(At!==null&&(qe=j.get(At),ae=Kt,ae.setIndex(qe)),B.isMesh)X.wireframe===!0?(Rt.setLineWidth(X.wireframeLinewidth*me()),ae.setMode(k.LINES)):ae.setMode(k.TRIANGLES);else if(B.isLine){let Pt=X.linewidth;Pt===void 0&&(Pt=1),Rt.setLineWidth(Pt*me()),B.isLineSegments?ae.setMode(k.LINES):B.isLineLoop?ae.setMode(k.LINE_LOOP):ae.setMode(k.LINE_STRIP)}else B.isPoints?ae.setMode(k.POINTS):B.isSprite&&ae.setMode(k.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)ae.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(Ht.get("WEBGL_multi_draw"))ae.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Pt=B._multiDrawStarts,Nn=B._multiDrawCounts,oe=B._multiDrawCount,un=At?j.get(At).bytesPerElement:1,Oi=Et.get(X).currentProgram.getUniforms();for(let $e=0;$e<oe;$e++)Oi.setValue(k,"_gl_DrawID",$e),ae.render(Pt[$e]/un,Nn[$e])}else if(B.isInstancedMesh)ae.renderInstances(ne,xe,B.count);else if(G.isInstancedBufferGeometry){let Pt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Nn=Math.min(G.instanceCount,Pt);ae.renderInstances(ne,xe,Nn)}else ae.render(ne,xe)};function ce(C,O,G){C.transparent===!0&&C.side===Te&&C.forceSinglePass===!1?(C.side=Ze,C.needsUpdate=!0,yr(C,O,G),C.side=di,C.needsUpdate=!0,yr(C,O,G),C.side=Te):yr(C,O,G)}this.compile=function(C,O,G=null){G===null&&(G=C),p=Gt.get(G),p.init(O),M.push(p),G.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),C!==G&&C.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights();let X=new Set;return C.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let lt=B.material;if(lt)if(Array.isArray(lt))for(let yt=0;yt<lt.length;yt++){let Tt=lt[yt];ce(Tt,G,B),X.add(Tt)}else ce(lt,G,B),X.add(lt)}),M.pop(),p=null,X},this.compileAsync=function(C,O,G=null){let X=this.compile(C,O,G);return new Promise(B=>{function lt(){if(X.forEach(function(yt){Et.get(yt).currentProgram.isReady()&&X.delete(yt)}),X.size===0){B(C);return}setTimeout(lt,10)}Ht.get("KHR_parallel_shader_compile")!==null?lt():setTimeout(lt,10)})};let hn=null;function Un(C){hn&&hn(C)}function Nc(){yi.stop()}function Fc(){yi.start()}let yi=new Nu;yi.setAnimationLoop(Un),typeof self<"u"&&yi.setContext(self),this.setAnimationLoop=function(C){hn=C,J.setAnimationLoop(C),C===null?yi.stop():yi.start()},J.addEventListener("sessionstart",Nc),J.addEventListener("sessionend",Fc),this.render=function(C,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(x===!0)return;if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),J.enabled===!0&&J.isPresenting===!0&&(J.cameraAutoUpdate===!0&&J.updateCamera(O),O=J.getCamera()),C.isScene===!0&&C.onBeforeRender(v,C,O,R),p=Gt.get(C,M.length),p.init(O),M.push(p),Lt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),$.setFromProjectionMatrix(Lt),_t=this.localClippingEnabled,Q=rt.init(this.clippingPlanes,_t),m=pt.get(C,_.length),m.init(),_.push(m),J.enabled===!0&&J.isPresenting===!0){let lt=v.xr.getDepthSensingMesh();lt!==null&&no(lt,O,-1/0,v.sortObjects)}no(C,O,0,v.sortObjects),m.finish(),v.sortObjects===!0&&m.sort(nt,it),qt=J.enabled===!1||J.isPresenting===!1||J.hasDepthSensing()===!1,qt&&Dt.addToRenderList(m,C),this.info.render.frame++,Q===!0&&rt.beginShadows();let G=p.state.shadowsArray;vt.render(G,C,O),Q===!0&&rt.endShadows(),this.info.autoReset===!0&&this.info.reset();let X=m.opaque,B=m.transmissive;if(p.setupLights(),O.isArrayCamera){let lt=O.cameras;if(B.length>0)for(let yt=0,Tt=lt.length;yt<Tt;yt++){let At=lt[yt];Oc(X,B,C,At)}qt&&Dt.render(C);for(let yt=0,Tt=lt.length;yt<Tt;yt++){let At=lt[yt];kc(m,C,At,At.viewport)}}else B.length>0&&Oc(X,B,C,O),qt&&Dt.render(C),kc(m,C,O);R!==null&&(P.updateMultisampleRenderTarget(R),P.updateRenderTargetMipmap(R)),C.isScene===!0&&C.onAfterRender(v,C,O),Qt.resetDefaultState(),E=-1,b=null,M.pop(),M.length>0?(p=M[M.length-1],Q===!0&&rt.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function no(C,O,G,X){if(C.visible===!1)return;if(C.layers.test(O.layers)){if(C.isGroup)G=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(O);else if(C.isLight)p.pushLight(C),C.castShadow&&p.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||$.intersectsSprite(C)){X&&zt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(Lt);let yt=Y.update(C),Tt=C.material;Tt.visible&&m.push(C,yt,Tt,G,zt.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||$.intersectsObject(C))){let yt=Y.update(C),Tt=C.material;if(X&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),zt.copy(C.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),zt.copy(yt.boundingSphere.center)),zt.applyMatrix4(C.matrixWorld).applyMatrix4(Lt)),Array.isArray(Tt)){let At=yt.groups;for(let Ft=0,Xt=At.length;Ft<Xt;Ft++){let Ct=At[Ft],ne=Tt[Ct.materialIndex];ne&&ne.visible&&m.push(C,yt,ne,G,zt.z,Ct)}}else Tt.visible&&m.push(C,yt,Tt,G,zt.z,null)}}let lt=C.children;for(let yt=0,Tt=lt.length;yt<Tt;yt++)no(lt[yt],O,G,X)}function kc(C,O,G,X){let B=C.opaque,lt=C.transmissive,yt=C.transparent;p.setupLightsView(G),Q===!0&&rt.setGlobalState(v.clippingPlanes,G),X&&Rt.viewport(T.copy(X)),B.length>0&&gr(B,O,G),lt.length>0&&gr(lt,O,G),yt.length>0&&gr(yt,O,G),Rt.buffers.depth.setTest(!0),Rt.buffers.depth.setMask(!0),Rt.buffers.color.setMask(!0),Rt.setPolygonOffset(!1)}function Oc(C,O,G,X){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new Zn(1,1,{generateMipmaps:!0,type:Ht.has("EXT_color_buffer_half_float")||Ht.has("EXT_color_buffer_float")?sr:Yn,minFilter:Ci,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:te.workingColorSpace}));let lt=p.state.transmissionRenderTarget[X.id],yt=X.viewport||T;lt.setSize(yt.z,yt.w);let Tt=v.getRenderTarget();v.setRenderTarget(lt),v.getClearColor(D),V=v.getClearAlpha(),V<1&&v.setClearColor(16777215,.5),v.clear(),qt&&Dt.render(G);let At=v.toneMapping;v.toneMapping=ui;let Ft=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),Q===!0&&rt.setGlobalState(v.clippingPlanes,X),gr(C,G,X),P.updateMultisampleRenderTarget(lt),P.updateRenderTargetMipmap(lt),Ht.has("WEBGL_multisampled_render_to_texture")===!1){let Xt=!1;for(let Ct=0,ne=O.length;Ct<ne;Ct++){let ye=O[Ct],xe=ye.object,qe=ye.geometry,ae=ye.material,Pt=ye.group;if(ae.side===Te&&xe.layers.test(X.layers)){let Nn=ae.side;ae.side=Ze,ae.needsUpdate=!0,Bc(xe,G,X,qe,ae,Pt),ae.side=Nn,ae.needsUpdate=!0,Xt=!0}}Xt===!0&&(P.updateMultisampleRenderTarget(lt),P.updateRenderTargetMipmap(lt))}v.setRenderTarget(Tt),v.setClearColor(D,V),Ft!==void 0&&(X.viewport=Ft),v.toneMapping=At}function gr(C,O,G){let X=O.isScene===!0?O.overrideMaterial:null;for(let B=0,lt=C.length;B<lt;B++){let yt=C[B],Tt=yt.object,At=yt.geometry,Ft=X===null?yt.material:X,Xt=yt.group;Tt.layers.test(G.layers)&&Bc(Tt,O,G,At,Ft,Xt)}}function Bc(C,O,G,X,B,lt){C.onBeforeRender(v,O,G,X,B,lt),C.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),B.onBeforeRender(v,O,G,X,C,lt),B.transparent===!0&&B.side===Te&&B.forceSinglePass===!1?(B.side=Ze,B.needsUpdate=!0,v.renderBufferDirect(G,O,X,B,C,lt),B.side=di,B.needsUpdate=!0,v.renderBufferDirect(G,O,X,B,C,lt),B.side=Te):v.renderBufferDirect(G,O,X,B,C,lt),C.onAfterRender(v,O,G,X,B,lt)}function yr(C,O,G){O.isScene!==!0&&(O=Jt);let X=Et.get(C),B=p.state.lights,lt=p.state.shadowsArray,yt=B.state.version,Tt=ft.getParameters(C,B.state,lt,O,G),At=ft.getProgramCacheKey(Tt),Ft=X.programs;X.environment=C.isMeshStandardMaterial?O.environment:null,X.fog=O.fog,X.envMap=(C.isMeshStandardMaterial?H:w).get(C.envMap||X.environment),X.envMapRotation=X.environment!==null&&C.envMap===null?O.environmentRotation:C.envMapRotation,Ft===void 0&&(C.addEventListener("dispose",Wt),Ft=new Map,X.programs=Ft);let Xt=Ft.get(At);if(Xt!==void 0){if(X.currentProgram===Xt&&X.lightsStateVersion===yt)return Hc(C,Tt),Xt}else Tt.uniforms=ft.getUniforms(C),C.onBeforeCompile(Tt,v),Xt=ft.acquireProgram(Tt,At),Ft.set(At,Xt),X.uniforms=Tt.uniforms;let Ct=X.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ct.clippingPlanes=rt.uniform),Hc(C,Tt),X.needsLights=bd(C),X.lightsStateVersion=yt,X.needsLights&&(Ct.ambientLightColor.value=B.state.ambient,Ct.lightProbe.value=B.state.probe,Ct.directionalLights.value=B.state.directional,Ct.directionalLightShadows.value=B.state.directionalShadow,Ct.spotLights.value=B.state.spot,Ct.spotLightShadows.value=B.state.spotShadow,Ct.rectAreaLights.value=B.state.rectArea,Ct.ltc_1.value=B.state.rectAreaLTC1,Ct.ltc_2.value=B.state.rectAreaLTC2,Ct.pointLights.value=B.state.point,Ct.pointLightShadows.value=B.state.pointShadow,Ct.hemisphereLights.value=B.state.hemi,Ct.directionalShadowMap.value=B.state.directionalShadowMap,Ct.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Ct.spotShadowMap.value=B.state.spotShadowMap,Ct.spotLightMatrix.value=B.state.spotLightMatrix,Ct.spotLightMap.value=B.state.spotLightMap,Ct.pointShadowMap.value=B.state.pointShadowMap,Ct.pointShadowMatrix.value=B.state.pointShadowMatrix),X.currentProgram=Xt,X.uniformsList=null,Xt}function zc(C){if(C.uniformsList===null){let O=C.currentProgram.getUniforms();C.uniformsList=cs.seqWithValue(O.seq,C.uniforms)}return C.uniformsList}function Hc(C,O){let G=Et.get(C);G.outputColorSpace=O.outputColorSpace,G.batching=O.batching,G.batchingColor=O.batchingColor,G.instancing=O.instancing,G.instancingColor=O.instancingColor,G.instancingMorph=O.instancingMorph,G.skinning=O.skinning,G.morphTargets=O.morphTargets,G.morphNormals=O.morphNormals,G.morphColors=O.morphColors,G.morphTargetsCount=O.morphTargetsCount,G.numClippingPlanes=O.numClippingPlanes,G.numIntersection=O.numClipIntersection,G.vertexAlphas=O.vertexAlphas,G.vertexTangents=O.vertexTangents,G.toneMapping=O.toneMapping}function _d(C,O,G,X,B){O.isScene!==!0&&(O=Jt),P.resetTextureUnits();let lt=O.fog,yt=X.isMeshStandardMaterial?O.environment:null,Tt=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:_s,At=(X.isMeshStandardMaterial?H:w).get(X.envMap||yt),Ft=X.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Xt=!!G.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ct=!!G.morphAttributes.position,ne=!!G.morphAttributes.normal,ye=!!G.morphAttributes.color,xe=ui;X.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(xe=v.toneMapping);let qe=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ae=qe!==void 0?qe.length:0,Pt=Et.get(X),Nn=p.state.lights;if(Q===!0&&(_t===!0||C!==b)){let an=C===b&&X.id===E;rt.setState(X,C,an)}let oe=!1;X.version===Pt.__version?(Pt.needsLights&&Pt.lightsStateVersion!==Nn.state.version||Pt.outputColorSpace!==Tt||B.isBatchedMesh&&Pt.batching===!1||!B.isBatchedMesh&&Pt.batching===!0||B.isBatchedMesh&&Pt.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Pt.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Pt.instancing===!1||!B.isInstancedMesh&&Pt.instancing===!0||B.isSkinnedMesh&&Pt.skinning===!1||!B.isSkinnedMesh&&Pt.skinning===!0||B.isInstancedMesh&&Pt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Pt.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Pt.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Pt.instancingMorph===!1&&B.morphTexture!==null||Pt.envMap!==At||X.fog===!0&&Pt.fog!==lt||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==rt.numPlanes||Pt.numIntersection!==rt.numIntersection)||Pt.vertexAlphas!==Ft||Pt.vertexTangents!==Xt||Pt.morphTargets!==Ct||Pt.morphNormals!==ne||Pt.morphColors!==ye||Pt.toneMapping!==xe||Pt.morphTargetsCount!==ae)&&(oe=!0):(oe=!0,Pt.__version=X.version);let un=Pt.currentProgram;oe===!0&&(un=yr(X,O,B));let Oi=!1,$e=!1,Ls=!1,ve=un.getUniforms(),wn=Pt.uniforms;if(Rt.useProgram(un.program)&&(Oi=!0,$e=!0,Ls=!0),X.id!==E&&(E=X.id,$e=!0),Oi||b!==C){Rt.buffers.depth.getReversed()?(ct.copy(C.projectionMatrix),Nf(ct),Ff(ct),ve.setValue(k,"projectionMatrix",ct)):ve.setValue(k,"projectionMatrix",C.projectionMatrix),ve.setValue(k,"viewMatrix",C.matrixWorldInverse);let Qn=ve.map.cameraPosition;Qn!==void 0&&Qn.setValue(k,Ut.setFromMatrixPosition(C.matrixWorld)),Vt.logarithmicDepthBuffer&&ve.setValue(k,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&ve.setValue(k,"isOrthographic",C.isOrthographicCamera===!0),b!==C&&(b=C,$e=!0,Ls=!0)}if(B.isSkinnedMesh){ve.setOptional(k,B,"bindMatrix"),ve.setOptional(k,B,"bindMatrixInverse");let an=B.skeleton;an&&(an.boneTexture===null&&an.computeBoneTexture(),ve.setValue(k,"boneTexture",an.boneTexture,P))}B.isBatchedMesh&&(ve.setOptional(k,B,"batchingTexture"),ve.setValue(k,"batchingTexture",B._matricesTexture,P),ve.setOptional(k,B,"batchingIdTexture"),ve.setValue(k,"batchingIdTexture",B._indirectTexture,P),ve.setOptional(k,B,"batchingColorTexture"),B._colorsTexture!==null&&ve.setValue(k,"batchingColorTexture",B._colorsTexture,P));let Ds=G.morphAttributes;if((Ds.position!==void 0||Ds.normal!==void 0||Ds.color!==void 0)&&bt.update(B,G,un),($e||Pt.receiveShadow!==B.receiveShadow)&&(Pt.receiveShadow=B.receiveShadow,ve.setValue(k,"receiveShadow",B.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(wn.envMap.value=At,wn.flipEnvMap.value=At.isCubeTexture&&At.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&O.environment!==null&&(wn.envMapIntensity.value=O.environmentIntensity),$e&&(ve.setValue(k,"toneMappingExposure",v.toneMappingExposure),Pt.needsLights&&Md(wn,Ls),lt&&X.fog===!0&&st.refreshFogUniforms(wn,lt),st.refreshMaterialUniforms(wn,X,z,q,p.state.transmissionRenderTarget[C.id]),cs.upload(k,zc(Pt),wn,P)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(cs.upload(k,zc(Pt),wn,P),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&ve.setValue(k,"center",B.center),ve.setValue(k,"modelViewMatrix",B.modelViewMatrix),ve.setValue(k,"normalMatrix",B.normalMatrix),ve.setValue(k,"modelMatrix",B.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let an=X.uniformsGroups;for(let Qn=0,ti=an.length;Qn<ti;Qn++){let Vc=an[Qn];N.update(Vc,un),N.bind(Vc,un)}}return un}function Md(C,O){C.ambientLightColor.needsUpdate=O,C.lightProbe.needsUpdate=O,C.directionalLights.needsUpdate=O,C.directionalLightShadows.needsUpdate=O,C.pointLights.needsUpdate=O,C.pointLightShadows.needsUpdate=O,C.spotLights.needsUpdate=O,C.spotLightShadows.needsUpdate=O,C.rectAreaLights.needsUpdate=O,C.hemisphereLights.needsUpdate=O}function bd(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(C,O,G){Et.get(C.texture).__webglTexture=O,Et.get(C.depthTexture).__webglTexture=G;let X=Et.get(C);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=G===void 0,X.__autoAllocateDepthBuffer||Ht.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(C,O){let G=Et.get(C);G.__webglFramebuffer=O,G.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(C,O=0,G=0){R=C,S=O,A=G;let X=!0,B=null,lt=!1,yt=!1;if(C){let At=Et.get(C);if(At.__useDefaultFramebuffer!==void 0)Rt.bindFramebuffer(k.FRAMEBUFFER,null),X=!1;else if(At.__webglFramebuffer===void 0)P.setupRenderTarget(C);else if(At.__hasExternalTextures)P.rebindTextures(C,Et.get(C.texture).__webglTexture,Et.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Ct=C.depthTexture;if(At.__boundDepthTexture!==Ct){if(Ct!==null&&Et.has(Ct)&&(C.width!==Ct.image.width||C.height!==Ct.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");P.setupDepthRenderbuffer(C)}}let Ft=C.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(yt=!0);let Xt=Et.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Xt[O])?B=Xt[O][G]:B=Xt[O],lt=!0):C.samples>0&&P.useMultisampledRTT(C)===!1?B=Et.get(C).__webglMultisampledFramebuffer:Array.isArray(Xt)?B=Xt[G]:B=Xt,T.copy(C.viewport),L.copy(C.scissor),I=C.scissorTest}else T.copy(at).multiplyScalar(z).floor(),L.copy(It).multiplyScalar(z).floor(),I=Bt;if(Rt.bindFramebuffer(k.FRAMEBUFFER,B)&&X&&Rt.drawBuffers(C,B),Rt.viewport(T),Rt.scissor(L),Rt.setScissorTest(I),lt){let At=Et.get(C.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+O,At.__webglTexture,G)}else if(yt){let At=Et.get(C.texture),Ft=O||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,At.__webglTexture,G||0,Ft)}E=-1},this.readRenderTargetPixels=function(C,O,G,X,B,lt,yt){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=Et.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&yt!==void 0&&(Tt=Tt[yt]),Tt){Rt.bindFramebuffer(k.FRAMEBUFFER,Tt);try{let At=C.texture,Ft=At.format,Xt=At.type;if(!Vt.textureFormatReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Vt.textureTypeReadable(Xt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=C.width-X&&G>=0&&G<=C.height-B&&k.readPixels(O,G,X,B,kt.convert(Ft),kt.convert(Xt),lt)}finally{let At=R!==null?Et.get(R).__webglFramebuffer:null;Rt.bindFramebuffer(k.FRAMEBUFFER,At)}}},this.readRenderTargetPixelsAsync=async function(C,O,G,X,B,lt,yt){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=Et.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&yt!==void 0&&(Tt=Tt[yt]),Tt){let At=C.texture,Ft=At.format,Xt=At.type;if(!Vt.textureFormatReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Vt.textureTypeReadable(Xt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=C.width-X&&G>=0&&G<=C.height-B){Rt.bindFramebuffer(k.FRAMEBUFFER,Tt);let Ct=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Ct),k.bufferData(k.PIXEL_PACK_BUFFER,lt.byteLength,k.STREAM_READ),k.readPixels(O,G,X,B,kt.convert(Ft),kt.convert(Xt),0);let ne=R!==null?Et.get(R).__webglFramebuffer:null;Rt.bindFramebuffer(k.FRAMEBUFFER,ne);let ye=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Uf(k,ye,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Ct),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,lt),k.deleteBuffer(Ct),k.deleteSync(ye),lt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(C,O=null,G=0){C.isTexture!==!0&&(Xs("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,C=arguments[1]);let X=Math.pow(2,-G),B=Math.floor(C.image.width*X),lt=Math.floor(C.image.height*X),yt=O!==null?O.x:0,Tt=O!==null?O.y:0;P.setTexture2D(C,0),k.copyTexSubImage2D(k.TEXTURE_2D,G,0,0,yt,Tt,B,lt),Rt.unbindTexture()},this.copyTextureToTexture=function(C,O,G=null,X=null,B=0){C.isTexture!==!0&&(Xs("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,C=arguments[1],O=arguments[2],B=arguments[3]||0,G=null);let lt,yt,Tt,At,Ft,Xt,Ct,ne,ye,xe=C.isCompressedTexture?C.mipmaps[B]:C.image;G!==null?(lt=G.max.x-G.min.x,yt=G.max.y-G.min.y,Tt=G.isBox3?G.max.z-G.min.z:1,At=G.min.x,Ft=G.min.y,Xt=G.isBox3?G.min.z:0):(lt=xe.width,yt=xe.height,Tt=xe.depth||1,At=0,Ft=0,Xt=0),X!==null?(Ct=X.x,ne=X.y,ye=X.z):(Ct=0,ne=0,ye=0);let qe=kt.convert(O.format),ae=kt.convert(O.type),Pt;O.isData3DTexture?(P.setTexture3D(O,0),Pt=k.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(P.setTexture2DArray(O,0),Pt=k.TEXTURE_2D_ARRAY):(P.setTexture2D(O,0),Pt=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,O.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,O.unpackAlignment);let Nn=k.getParameter(k.UNPACK_ROW_LENGTH),oe=k.getParameter(k.UNPACK_IMAGE_HEIGHT),un=k.getParameter(k.UNPACK_SKIP_PIXELS),Oi=k.getParameter(k.UNPACK_SKIP_ROWS),$e=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,xe.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,xe.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,At),k.pixelStorei(k.UNPACK_SKIP_ROWS,Ft),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Xt);let Ls=C.isDataArrayTexture||C.isData3DTexture,ve=O.isDataArrayTexture||O.isData3DTexture;if(C.isRenderTargetTexture||C.isDepthTexture){let wn=Et.get(C),Ds=Et.get(O),an=Et.get(wn.__renderTarget),Qn=Et.get(Ds.__renderTarget);Rt.bindFramebuffer(k.READ_FRAMEBUFFER,an.__webglFramebuffer),Rt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Qn.__webglFramebuffer);for(let ti=0;ti<Tt;ti++)Ls&&k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Et.get(C).__webglTexture,B,Xt+ti),C.isDepthTexture?(ve&&k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Et.get(O).__webglTexture,B,ye+ti),k.blitFramebuffer(At,Ft,lt,yt,Ct,ne,lt,yt,k.DEPTH_BUFFER_BIT,k.NEAREST)):ve?k.copyTexSubImage3D(Pt,B,Ct,ne,ye+ti,At,Ft,lt,yt):k.copyTexSubImage2D(Pt,B,Ct,ne,ye+ti,At,Ft,lt,yt);Rt.bindFramebuffer(k.READ_FRAMEBUFFER,null),Rt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else ve?C.isDataTexture||C.isData3DTexture?k.texSubImage3D(Pt,B,Ct,ne,ye,lt,yt,Tt,qe,ae,xe.data):O.isCompressedArrayTexture?k.compressedTexSubImage3D(Pt,B,Ct,ne,ye,lt,yt,Tt,qe,xe.data):k.texSubImage3D(Pt,B,Ct,ne,ye,lt,yt,Tt,qe,ae,xe):C.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,B,Ct,ne,lt,yt,qe,ae,xe.data):C.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,B,Ct,ne,xe.width,xe.height,qe,xe.data):k.texSubImage2D(k.TEXTURE_2D,B,Ct,ne,lt,yt,qe,ae,xe);k.pixelStorei(k.UNPACK_ROW_LENGTH,Nn),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,oe),k.pixelStorei(k.UNPACK_SKIP_PIXELS,un),k.pixelStorei(k.UNPACK_SKIP_ROWS,Oi),k.pixelStorei(k.UNPACK_SKIP_IMAGES,$e),B===0&&O.generateMipmaps&&k.generateMipmap(Pt),Rt.unbindTexture()},this.copyTextureToTexture3D=function(C,O,G=null,X=null,B=0){return C.isTexture!==!0&&(Xs("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,X=arguments[1]||null,C=arguments[2],O=arguments[3],B=arguments[4]||0),Xs('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(C,O,G,X,B)},this.initRenderTarget=function(C){Et.get(C).__webglFramebuffer===void 0&&P.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?P.setTextureCube(C,0):C.isData3DTexture?P.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?P.setTexture2DArray(C,0):P.setTexture2D(C,0),Rt.unbindTexture()},this.resetState=function(){S=0,A=0,R=null,Rt.reset(),Qt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Gn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}};var da=class extends Le{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new In,this.environmentIntensity=1,this.environmentRotation=new In,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Gl=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Tl,this.updateRanges=[],this.version=0,this.uuid=Wn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Wn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Wn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ge=new U,fa=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=gn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=he(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=gn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=gn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=gn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=gn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),n=he(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),n=he(n,this.array),s=he(s,this.array),r=he(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new jt(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},tr=class extends Ln{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new wt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ts,Bs=new U,es=new U,ns=new U,is=new St,zs=new St,zu=new se,zr=new U,Hs=new U,Hr=new U,su=new St,ko=new St,ru=new St,pa=class extends Le{constructor(t=new tr){if(super(),this.isSprite=!0,this.type="Sprite",ts===void 0){ts=new de;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Gl(e,5);ts.setIndex([0,1,2,0,2,3]),ts.setAttribute("position",new fa(n,3,0,!1)),ts.setAttribute("uv",new fa(n,2,3,!1))}this.geometry=ts,this.material=t,this.center=new St(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),es.setFromMatrixScale(this.matrixWorld),zu.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ns.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&es.multiplyScalar(-ns.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Vr(zr.set(-.5,-.5,0),ns,o,es,s,r),Vr(Hs.set(.5,-.5,0),ns,o,es,s,r),Vr(Hr.set(.5,.5,0),ns,o,es,s,r),su.set(0,0),ko.set(1,0),ru.set(1,1);let a=t.ray.intersectTriangle(zr,Hs,Hr,!1,Bs);if(a===null&&(Vr(Hs.set(-.5,.5,0),ns,o,es,s,r),ko.set(0,1),a=t.ray.intersectTriangle(zr,Hr,Hs,!1,Bs),a===null))return;let l=t.ray.origin.distanceTo(Bs);l<t.near||l>t.far||e.push({distance:l,point:Bs.clone(),uv:ci.getInterpolation(Bs,zr,Hs,Hr,su,ko,ru,new St),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function Vr(i,t,e,n,s,r){is.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(zs.x=r*is.x-s*is.y,zs.y=s*is.x+r*is.y):zs.copy(is),i.copy(t),i.x+=zs.x,i.y+=zs.y,i.applyMatrix4(zu)}var Wl=class extends Ke{constructor(t=null,e=1,n=1,s,r,o,a,l,c=en,h=en,d,f){super(null,o,a,l,c,h,s,r,d,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ma=class extends jt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},ss=new se,au=new se,Gr=[],ou=new Kn,Py=new se,Vs=new ie,Gs=new Jn,ga=class extends ie{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ma(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Py)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Kn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ss),ou.copy(t.boundingBox).applyMatrix4(ss),this.boundingBox.union(ou)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Jn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ss),Gs.copy(t.boundingSphere).applyMatrix4(ss),this.boundingSphere.union(Gs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Vs.geometry=this.geometry,Vs.material=this.material,Vs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Gs.copy(this.boundingSphere),Gs.applyMatrix4(n),t.ray.intersectsSphere(Gs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ss),au.multiplyMatrices(n,ss),Vs.matrixWorld=au,Vs.raycast(t,Gr);for(let o=0,a=Gr.length;o<a;o++){let l=Gr[o];l.instanceId=r,l.object=this,e.push(l)}Gr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ma(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Wl(new Float32Array(s*this.count),s,this.count,hc,Pn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var er=class extends Ln{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},ya=new U,xa=new U,lu=new se,Ws=new fi,Wr=new Jn,Oo=new U,cu=new U,Xl=class extends Le{constructor(t=new de,e=new er){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)ya.fromBufferAttribute(e,s-1),xa.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=ya.distanceTo(xa);t.setAttribute("lineDistance",new ge(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Wr.copy(n.boundingSphere),Wr.applyMatrix4(s),Wr.radius+=r,t.ray.intersectsSphere(Wr)===!1)return;lu.copy(s).invert(),Ws.copy(t.ray).applyMatrix4(lu);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let u=Math.max(0,o.start),y=Math.min(h.count,o.start+o.count);for(let g=u,m=y-1;g<m;g+=c){let p=h.getX(g),_=h.getX(g+1),M=Xr(this,t,Ws,l,p,_);M&&e.push(M)}if(this.isLineLoop){let g=h.getX(y-1),m=h.getX(u),p=Xr(this,t,Ws,l,g,m);p&&e.push(p)}}else{let u=Math.max(0,o.start),y=Math.min(f.count,o.start+o.count);for(let g=u,m=y-1;g<m;g+=c){let p=Xr(this,t,Ws,l,g,g+1);p&&e.push(p)}if(this.isLineLoop){let g=Xr(this,t,Ws,l,y-1,u);g&&e.push(g)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Xr(i,t,e,n,s,r){let o=i.geometry.attributes.position;if(ya.fromBufferAttribute(o,s),xa.fromBufferAttribute(o,r),e.distanceSqToSegment(ya,xa,Oo,cu)>n)return;Oo.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Oo);if(!(l<t.near||l>t.far))return{distance:l,point:cu.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var hu=new U,uu=new U,va=class extends Xl{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)hu.fromBufferAttribute(e,s),uu.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+hu.distanceTo(uu);t.setAttribute("lineDistance",new ge(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var nr=class extends Ln{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new wt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},du=new se,Yl=new fi,Yr=new Jn,qr=new U,_a=class extends Le{constructor(t=new de,e=new nr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Yr.copy(n.boundingSphere),Yr.applyMatrix4(s),Yr.radius+=r,t.ray.intersectsSphere(Yr)===!1)return;du.copy(s).invert(),Yl.copy(t.ray).applyMatrix4(du);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,d=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),u=Math.min(c.count,o.start+o.count);for(let y=f,g=u;y<g;y++){let m=c.getX(y);qr.fromBufferAttribute(d,m),fu(qr,m,l,s,t,e,this)}}else{let f=Math.max(0,o.start),u=Math.min(d.count,o.start+o.count);for(let y=f,g=u;y<g;y++)qr.fromBufferAttribute(d,y),fu(qr,y,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function fu(i,t,e,n,s,r,o){let a=Yl.distanceSqToPoint(i);if(a<e){let l=new U;Yl.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var jn=class extends Ke{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Pi=class i extends de{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],f=[],u=[],y=0,g=[],m=n/2,p=0;_(),o===!1&&(t>0&&M(!0),e>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ge(d,3)),this.setAttribute("normal",new ge(f,3)),this.setAttribute("uv",new ge(u,2));function _(){let v=new U,x=new U,S=0,A=(e-t)/n;for(let R=0;R<=r;R++){let E=[],b=R/r,T=b*(e-t)+t;for(let L=0;L<=s;L++){let I=L/s,D=I*l+a,V=Math.sin(D),F=Math.cos(D);x.x=T*V,x.y=-b*n+m,x.z=T*F,d.push(x.x,x.y,x.z),v.set(V,A,F).normalize(),f.push(v.x,v.y,v.z),u.push(I,1-b),E.push(y++)}g.push(E)}for(let R=0;R<s;R++)for(let E=0;E<r;E++){let b=g[E][R],T=g[E+1][R],L=g[E+1][R+1],I=g[E][R+1];(t>0||E!==0)&&(h.push(b,T,I),S+=3),(e>0||E!==r-1)&&(h.push(T,L,I),S+=3)}c.addGroup(p,S,0),p+=S}function M(v){let x=y,S=new St,A=new U,R=0,E=v===!0?t:e,b=v===!0?1:-1;for(let L=1;L<=s;L++)d.push(0,m*b,0),f.push(0,b,0),u.push(.5,.5),y++;let T=y;for(let L=0;L<=s;L++){let D=L/s*l+a,V=Math.cos(D),F=Math.sin(D);A.x=E*F,A.y=m*b,A.z=E*V,d.push(A.x,A.y,A.z),f.push(0,b,0),S.x=V*.5+.5,S.y=F*.5*b+.5,u.push(S.x,S.y),y++}for(let L=0;L<s;L++){let I=x+L,D=T+L;v===!0?h.push(D,D+1,I):h.push(D+1,D,I),R+=3}c.addGroup(p,R,v===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},pi=class i extends Pi{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ma=class i extends de{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new ge(r,3)),this.setAttribute("normal",new ge(r.slice(),3)),this.setAttribute("uv",new ge(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(_){let M=new U,v=new U,x=new U;for(let S=0;S<e.length;S+=3)u(e[S+0],M),u(e[S+1],v),u(e[S+2],x),l(M,v,x,_)}function l(_,M,v,x){let S=x+1,A=[];for(let R=0;R<=S;R++){A[R]=[];let E=_.clone().lerp(v,R/S),b=M.clone().lerp(v,R/S),T=S-R;for(let L=0;L<=T;L++)L===0&&R===S?A[R][L]=E:A[R][L]=E.clone().lerp(b,L/T)}for(let R=0;R<S;R++)for(let E=0;E<2*(S-R)-1;E++){let b=Math.floor(E/2);E%2===0?(f(A[R][b+1]),f(A[R+1][b]),f(A[R][b])):(f(A[R][b+1]),f(A[R+1][b+1]),f(A[R+1][b]))}}function c(_){let M=new U;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(_),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){let _=new U;for(let M=0;M<r.length;M+=3){_.x=r[M+0],_.y=r[M+1],_.z=r[M+2];let v=m(_)/2/Math.PI+.5,x=p(_)/Math.PI+.5;o.push(v,1-x)}y(),d()}function d(){for(let _=0;_<o.length;_+=6){let M=o[_+0],v=o[_+2],x=o[_+4],S=Math.max(M,v,x),A=Math.min(M,v,x);S>.9&&A<.1&&(M<.2&&(o[_+0]+=1),v<.2&&(o[_+2]+=1),x<.2&&(o[_+4]+=1))}}function f(_){r.push(_.x,_.y,_.z)}function u(_,M){let v=_*3;M.x=t[v+0],M.y=t[v+1],M.z=t[v+2]}function y(){let _=new U,M=new U,v=new U,x=new U,S=new St,A=new St,R=new St;for(let E=0,b=0;E<r.length;E+=9,b+=6){_.set(r[E+0],r[E+1],r[E+2]),M.set(r[E+3],r[E+4],r[E+5]),v.set(r[E+6],r[E+7],r[E+8]),S.set(o[b+0],o[b+1]),A.set(o[b+2],o[b+3]),R.set(o[b+4],o[b+5]),x.copy(_).add(M).add(v).divideScalar(3);let T=m(x);g(S,b+0,_,T),g(A,b+2,M,T),g(R,b+4,v,T)}}function g(_,M,v,x){x<0&&_.x===1&&(o[M]=_.x-1),v.x===0&&v.z===0&&(o[M]=x/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function p(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.details)}},ba=class i extends Ma{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Sa=class i extends Ma{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},Ea=class i extends de{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],d=t,f=(e-t)/s,u=new U,y=new St;for(let g=0;g<=s;g++){for(let m=0;m<=n;m++){let p=r+m/n*o;u.x=d*Math.cos(p),u.y=d*Math.sin(p),l.push(u.x,u.y,u.z),c.push(0,0,1),y.x=(u.x/e+1)/2,y.y=(u.y/e+1)/2,h.push(y.x,y.y)}d+=f}for(let g=0;g<s;g++){let m=g*(n+1);for(let p=0;p<n;p++){let _=p+m,M=_,v=_+n+1,x=_+n+2,S=_+1;a.push(M,v,S),a.push(v,x,S)}}this.setIndex(a),this.setAttribute("position",new ge(l,3)),this.setAttribute("normal",new ge(c,3)),this.setAttribute("uv",new ge(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var wa=class i extends de{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new U,d=new U,f=new U;for(let u=0;u<=n;u++)for(let y=0;y<=s;y++){let g=y/s*r,m=u/n*Math.PI*2;d.x=(t+e*Math.cos(m))*Math.cos(g),d.y=(t+e*Math.cos(m))*Math.sin(g),d.z=e*Math.sin(m),a.push(d.x,d.y,d.z),h.x=t*Math.cos(g),h.y=t*Math.sin(g),f.subVectors(d,h).normalize(),l.push(f.x,f.y,f.z),c.push(y/s),c.push(u/n)}for(let u=1;u<=n;u++)for(let y=1;y<=s;y++){let g=(s+1)*u+y-1,m=(s+1)*(u-1)+y-1,p=(s+1)*(u-1)+y,_=(s+1)*u+y;o.push(g,m,_),o.push(m,p,_)}this.setIndex(o),this.setAttribute("position",new ge(a,3)),this.setAttribute("normal",new ge(l,3)),this.setAttribute("uv",new ge(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var xs=class extends Ln{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ru,this.normalScale=new St(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new In,this.combine=ac,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Zr(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Iy(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var vs=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ql=class extends vs{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:lh,endingEnd:lh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case ch:r=t,a=2*e-n;break;case hh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case ch:o=t,l=2*n-e;break;case hh:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,u=this._weightNext,y=(n-e)/(s-e),g=y*y,m=g*y,p=-f*m+2*f*g-f*y,_=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*y+1,M=(-1-u)*m+(1.5+u)*g+.5*y,v=u*m-u*g;for(let x=0;x!==a;++x)r[x]=p*o[h+x]+_*o[c+x]+M*o[l+x]+v*o[d+x];return r}},Zl=class extends vs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),d=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*d+o[l+f]*h;return r}},Kl=class extends vs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},_n=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Zr(e,this.TimeBufferType),this.values=Zr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Zr(t.times,Array),values:Zr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Kl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Zl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ql(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case ta:e=this.InterpolantFactoryMethodDiscrete;break;case wl:e=this.InterpolantFactoryMethodLinear;break;case co:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ta;case this.InterpolantFactoryMethodLinear:return wl;case this.InterpolantFactoryMethodSmooth:return co}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Iy(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===co,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let d=a*n,f=d-n,u=d+n;for(let y=0;y!==n;++y){let g=e[d+y];if(g!==e[f+y]||g!==e[u+y]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let d=a*n,f=o*n;for(let u=0;u!==n;++u)e[f+u]=e[d+u]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};_n.prototype.TimeBufferType=Float32Array;_n.prototype.ValueBufferType=Float32Array;_n.prototype.DefaultInterpolation=wl;var Ii=class extends _n{constructor(t,e,n){super(t,e,n)}};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=ta;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Jl=class extends _n{};Jl.prototype.ValueTypeName="color";var $l=class extends _n{};$l.prototype.ValueTypeName="number";var jl=class extends vs{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)vn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ta=class extends _n{InterpolantFactoryMethodLinear(t){return new jl(this.times,this.values,this.getValueSize(),t)}};Ta.prototype.ValueTypeName="quaternion";Ta.prototype.InterpolantFactoryMethodSmooth=void 0;var Li=class extends _n{constructor(t,e,n){super(t,e,n)}};Li.prototype.ValueTypeName="string";Li.prototype.ValueBufferType=Array;Li.prototype.DefaultInterpolation=ta;Li.prototype.InterpolantFactoryMethodLinear=void 0;Li.prototype.InterpolantFactoryMethodSmooth=void 0;var Ql=class extends _n{};Ql.prototype.ValueTypeName="vector";var tc=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=c.length;d<f;d+=2){let u=c[d],y=c[d+1];if(u.global&&(u.lastIndex=0),u.test(h))return y}return null}}},Ly=new tc,ec=class{constructor(t){this.manager=t!==void 0?t:Ly,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};ec.DEFAULT_MATERIAL_NAME="__DEFAULT";var Aa=class extends Le{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new wt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var Bo=new se,pu=new U,mu=new U,nc=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new St(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qs,this._frameExtents=new St(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;pu.setFromMatrixPosition(t.matrixWorld),e.position.copy(pu),mu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(mu),e.updateMatrixWorld(),Bo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Bo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Bo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var ic=class extends nc{constructor(){super(new ys(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ca=class extends Aa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Le.DEFAULT_UP),this.updateMatrix(),this.target=new Le,this.shadow=new ic}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Ra=class extends Aa{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}};var gc="\\[\\]\\.:\\/",Dy=new RegExp("["+gc+"]","g"),yc="[^"+gc+"]",Uy="[^"+gc.replace("\\.","")+"]",Ny=/((?:WC+[\/:])*)/.source.replace("WC",yc),Fy=/(WCOD+)?/.source.replace("WCOD",Uy),ky=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",yc),Oy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",yc),By=new RegExp("^"+Ny+Fy+ky+Oy+"$"),zy=["material","materials","bones","map"],sc=class{constructor(t,e,n){let s=n||_e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},_e=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Dy,"")}static parseTrackName(t){let e=By.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);zy.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_e.Composite=sc;_e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_e.prototype.GetterByBindingType=[_e.prototype._getValue_direct,_e.prototype._getValue_array,_e.prototype._getValue_arrayElement,_e.prototype._getValue_toArray];_e.prototype.SetterByBindingTypeAndVersioning=[[_e.prototype._setValue_direct,_e.prototype._setValue_direct_setNeedsUpdate,_e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_array,_e.prototype._setValue_array_setNeedsUpdate,_e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_arrayElement,_e.prototype._setValue_arrayElement_setNeedsUpdate,_e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_fromArray,_e.prototype._setValue_fromArray_setNeedsUpdate,_e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Zx=new Float32Array(1);var gu=new se,Pa=class{constructor(t,e,n=0,s=1/0){this.ray=new fi(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new js,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return gu.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(gu),this}intersectObject(t,e=!0,n=[]){return rc(t,this,n,e),n.sort(yu),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)rc(t[s],this,n,e);return n.sort(yu),n}};function yu(i,t){return i.distance-t.distance}function rc(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)rc(r[o],t,e,!0)}}var ir=class{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Be(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Ia=class extends qn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var Hu={type:"change"},_c={type:"start"},Gu={type:"end"},Na=new fi,Vu=new mn,Hy=Math.cos(70*Iu.DEG2RAD),Pe=new U,Je=2*Math.PI,fe={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},vc=1e-6,Fa=class extends Ia{constructor(t,e=null){super(t,e),this.state=fe.NONE,this.enabled=!0,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Di.ROTATE,MIDDLE:Di.DOLLY,RIGHT:Di.PAN},this.touches={ONE:Ui.ROTATE,TWO:Ui.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new vn,this._lastTargetPosition=new U,this._quat=new vn().setFromUnitVectors(t.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ir,this._sphericalDelta=new ir,this._scale=1,this._panOffset=new U,this._rotateStart=new St,this._rotateEnd=new St,this._rotateDelta=new St,this._panStart=new St,this._panEnd=new St,this._panDelta=new St,this._dollyStart=new St,this._dollyEnd=new St,this._dollyDelta=new St,this._dollyDirection=new U,this._mouse=new St,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Gy.bind(this),this._onPointerDown=Vy.bind(this),this._onPointerUp=Wy.bind(this),this._onContextMenu=$y.bind(this),this._onMouseWheel=qy.bind(this),this._onKeyDown=Zy.bind(this),this._onTouchStart=Ky.bind(this),this._onTouchMove=Jy.bind(this),this._onMouseDown=Xy.bind(this),this._onMouseMove=Yy.bind(this),this._interceptControlDown=jy.bind(this),this._interceptControlUp=Qy.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Hu),this.update(),this.state=fe.NONE}update(t=null){let e=this.object.position;Pe.copy(e).sub(this.target),Pe.applyQuaternion(this._quat),this._spherical.setFromVector3(Pe),this.autoRotate&&this.state===fe.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Je:n>Math.PI&&(n-=Je),s<-Math.PI?s+=Je:s>Math.PI&&(s-=Je),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Pe.setFromSpherical(this._spherical),Pe.applyQuaternion(this._quatInverse),e.copy(this.target).add(Pe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Pe.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new U(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new U(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Pe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Na.origin.copy(this.object.position),Na.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Na.direction))<Hy?this.object.lookAt(this.target):(Vu.setFromNormalAndCoplanarPoint(this.object.up,this.target),Na.intersectPlane(Vu,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>vc||8*(1-this._lastQuaternion.dot(this.object.quaternion))>vc||this._lastTargetPosition.distanceToSquared(this.target)>vc?(this.dispatchEvent(Hu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Je/60*this.autoRotateSpeed*t:Je/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Pe.setFromMatrixColumn(e,0),Pe.multiplyScalar(-t),this._panOffset.add(Pe)}_panUp(t,e){this.screenSpacePanning===!0?Pe.setFromMatrixColumn(e,1):(Pe.setFromMatrixColumn(e,0),Pe.crossVectors(this.object.up,Pe)),Pe.multiplyScalar(t),this._panOffset.add(Pe)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;Pe.copy(s).sub(this.target);let r=Pe.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Je*this._rotateDelta.x/e.clientHeight),this._rotateUp(Je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-Je*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Je*this._rotateDelta.x/e.clientHeight),this._rotateUp(Je*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new St,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Vy(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function Gy(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Wy(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Gu),this.state=fe.NONE;break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Xy(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Di.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=fe.DOLLY;break;case Di.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=fe.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=fe.ROTATE}break;case Di.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=fe.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=fe.PAN}break;default:this.state=fe.NONE}this.state!==fe.NONE&&this.dispatchEvent(_c)}function Yy(i){switch(this.state){case fe.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case fe.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case fe.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function qy(i){this.enabled===!1||this.enableZoom===!1||this.state!==fe.NONE||(i.preventDefault(),this.dispatchEvent(_c),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Gu))}function Zy(i){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(i)}function Ky(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Ui.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=fe.TOUCH_ROTATE;break;case Ui.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=fe.TOUCH_PAN;break;default:this.state=fe.NONE}break;case 2:switch(this.touches.TWO){case Ui.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=fe.TOUCH_DOLLY_PAN;break;case Ui.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=fe.TOUCH_DOLLY_ROTATE;break;default:this.state=fe.NONE}break;default:this.state=fe.NONE}this.state!==fe.NONE&&this.dispatchEvent(_c)}function Jy(i){switch(this._trackPointer(i),this.state){case fe.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case fe.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case fe.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case fe.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=fe.NONE}}function $y(i){this.enabled!==!1&&i.preventDefault()}function jy(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Qy(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var tx=`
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
}`,ex=`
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
}`;function nx(){return new nn({vertexShader:tx,fragmentShader:ex,transparent:!0,depthWrite:!1,side:Te,uniforms:{uWidth:{value:2},uRibbon:{value:0},uHalf:{value:10},uRes:{value:new St(800,600)},uColor:{value:new wt(1,1,1)},uOpacity:{value:.8},uHead:{value:0},uFade:{value:0}}})}var rr=class{constructor(t,e,n,s){W(this,"mesh");W(this,"geo");W(this,"mat");W(this,"n");W(this,"cen");W(this,"prv");W(this,"nxt");W(this,"wng");W(this,"upy");W(this,"orig");W(this,"origW");W(this,"origU");W(this,"patched",-1);let r=t.length/3;this.n=r;let o=r*2;this.cen=new Float32Array(o*3),this.prv=new Float32Array(o*3),this.nxt=new Float32Array(o*3),this.wng=new Float32Array(o*3),this.upy=new Float32Array(o);let a=new Float32Array(o),l=new Float32Array(o);this.orig=t,this.origW=e||new Float32Array(r*3),this.origU=n||new Float32Array(r).fill(1);for(let f=0;f<r;f++){for(let u=0;u<2;u++){let y=f*2+u;a[y]=u?1:-1,l[y]=s[f]}this.writeCenter(f,t[f*3],t[f*3+1],t[f*3+2]),this.writeWing(f,this.origW[f*3],this.origW[f*3+1],this.origW[f*3+2],this.origU[f])}let c=new Uint32Array(Math.max(1,r-1)*6);for(let f=0;f<r-1;f++){let u=f*2;c.set([u,u+1,u+2,u+1,u+3,u+2],f*6)}let h=new de,d=(f,u)=>new jt(f,u).setUsage(Ms);h.setAttribute("position",d(this.cen,3)),h.setAttribute("prev",d(this.prv,3)),h.setAttribute("next",d(this.nxt,3)),h.setAttribute("wing",d(this.wng,3)),h.setAttribute("upy",d(this.upy,1)),h.setAttribute("side",new jt(a,1)),h.setAttribute("tsec",new jt(l,1)),h.setIndex(new jt(c,1)),this.geo=h,this.mat=nx(),this.mesh=new ie(h,this.mat),this.mesh.frustumCulled=!1,this.mesh.visible=!1}setV(t,e,n,s,r){if(e<0||e>=this.n)return;let o=e*6;t[o]=n,t[o+1]=s,t[o+2]=r,t[o+3]=n,t[o+4]=s,t[o+5]=r}writeCenter(t,e,n,s){this.setV(this.cen,t,e,n,s),this.setV(this.prv,t+1,e,n,s),this.setV(this.nxt,t-1,e,n,s),t===0&&this.setV(this.prv,0,e,n,s),t===this.n-1&&this.setV(this.nxt,t,e,n,s)}writeWing(t,e,n,s,r){this.setV(this.wng,t,e,n,s),this.upy[t*2]=r,this.upy[t*2+1]=r}touch(){for(let t of["position","prev","next","wing","upy"])this.geo.getAttribute(t).needsUpdate=!0}update(t,e,n,s,r){let o=n?e+1:-1,a=!1;if(this.patched!==o&&this.patched>=0&&this.patched<this.n){let c=this.patched,h=this.orig;this.writeCenter(c,h[c*3],h[c*3+1],h[c*3+2]),this.writeWing(c,this.origW[c*3],this.origW[c*3+1],this.origW[c*3+2],this.origU[c]),a=!0}this.patched=o;let l=e-t+1;if(o>=0&&o<this.n&&n&&(this.writeCenter(o,n[0],n[1],n[2]),s&&this.writeWing(o,s[0],s[1],s[2],r),l+=1,a=!0),a&&this.touch(),l<2){this.mesh.visible=!1;return}this.geo.setDrawRange(t*6,(l-1)*6),this.mesh.visible=!0}dispose(){this.geo.dispose(),this.mat.dispose()}},ix=`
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
}`,sx=`
#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uOpacity;
varying vec3 vColor;
void main() {
  #include <logdepthbuf_fragment>
  gl_FragColor = vec4(vColor, uOpacity);
}`,ar=class{constructor(t,e=2,n=.9){W(this,"mesh");W(this,"mat");W(this,"pos");W(this,"oth");W(this,"col");W(this,"geo");W(this,"cap");W(this,"count",0);t=Math.max(1,t),this.cap=t;let s=t*4;this.pos=new Float32Array(s*3),this.oth=new Float32Array(s*3),this.col=new Float32Array(s*3);let r=new Float32Array(s),o=new Uint32Array(t*6);for(let c=0;c<t;c++){r.set([-1,1,1,-1],c*4);let h=c*4;o.set([h,h+1,h+3,h,h+3,h+2],c*6)}let a=new de,l=c=>new jt(c,3).setUsage(Ms);a.setAttribute("position",l(this.pos)),a.setAttribute("other",l(this.oth)),a.setAttribute("color",l(this.col)),a.setAttribute("side",new jt(r,1)),a.setIndex(new jt(o,1)),a.setDrawRange(0,0),this.geo=a,this.mat=new nn({vertexShader:ix,fragmentShader:sx,transparent:!0,depthWrite:!1,side:Te,uniforms:{uWidth:{value:e},uRes:{value:new St(800,600)},uOpacity:{value:n}}}),this.mesh=new ie(a,this.mat),this.mesh.frustumCulled=!1}begin(){this.count=0}add(t,e,n,s,r,o,a,l=a){if(this.count>=this.cap)return;let c=this.count*4,h=this.pos,d=this.oth,f=this.col,u=(y,g,m,p,_)=>{y[g*3]=m,y[g*3+1]=p,y[g*3+2]=_};u(h,c,t,e,n),u(h,c+1,t,e,n),u(h,c+2,s,r,o),u(h,c+3,s,r,o),u(d,c,s,r,o),u(d,c+1,s,r,o),u(d,c+2,t,e,n),u(d,c+3,t,e,n),u(f,c,a.r,a.g,a.b),u(f,c+1,a.r,a.g,a.b),u(f,c+2,l.r,l.g,l.b),u(f,c+3,l.r,l.g,l.b),this.count++}end(){this.geo.setDrawRange(0,this.count*6);for(let t of["position","other","color"])this.geo.getAttribute(t).needsUpdate=!0}};var Ss=[[0,.3],[.8,.32],[1,.55],[1.2,.62],[1.4,.58],[1.8,.48],[2.2,.43],[2.7,.37],[3.2,.34],[3.7,.32],[5,.29]];function rx(i){for(let t=0;t<Ss.length-1;t++)if(i<=Ss[t+1][0]){let e=Ss[t],n=Ss[t+1];return e[1]+(n[1]-e[1])*(i-e[0])/(n[0]-e[0])}return Ss[Ss.length-1][1]}function ax(i){i=Math.max(0,i);let t,e;return i<=11e3?(t=288.15-.0065*i,e=101325*Math.pow(t/288.15,5.2559)):(t=216.65,e=22632*Math.exp(-(i-11e3)/6341.6)),[e/(287.05*t),Math.sqrt(1.4*287.05*t)]}function ox(i,t){return i.burn<=0&&i.burn1<=0?[0,i.mass]:t<i.burn?[i.thrust,i.mass-(i.mass-i.massEnd)*t/i.burn]:i.burn1>0&&t<i.burn+i.burn1?[i.thrust1,i.massEnd-(i.massEnd-i.massEnd1)*(t-i.burn)/i.burn1]:[0,i.burn1>0?i.massEnd1:i.massEnd]}function Wu(i,t,e,n,s,r,o,a){let l=Math.PI*i.caliber*i.caliber/4,c=(e+n)/2;i.loft&&(c+=Math.min(5e3,.08*t));let[h,d]=ax(c),f=n-e,u=Math.hypot(t,f),y=u>0?f/u:0,g=Math.max(280,1.1*a),m=Math.min(i.life,i.guidanceTime);m<=0&&(m=60);let p=i.burn+i.burn1,_=Math.max(s,50),M=0,v=0,x=.1;for(;v<m;){let[S,A]=ox(i,v),R=1.4*.5*h*_*_*l*i.cxK*rx(_/d);_+=((S-R)/A-9.81*y)*x,i.machMax>0&&(_=Math.min(_,i.machMax*d)),M+=_*x,v+=x;let E=t+r*v,b=o*v;if(M>=Math.sqrt(E*E+b*b+f*f))return _>=g||v<p;if(_<g&&v>p)return!1}return!1}function Xu(i,t){let e=i.multipath;if(!e||e.length!==4||t==null)return 0;let[n,s,r,o]=e;return r<=n?0:t<=n?s:t>=r?o:s+(o-s)*(t-n)/(r-n)}function Yu(i,t){let e=i*i-t*t;return e<0?null:Math.sqrt(e)}function ka(i,t,e,n,s,r){if(!i||i.thrust<=0||i.caliber<=0||i.mass<=0)return[0,0];let o=r*Math.PI/180,a=(l,c)=>{let h=1e3,d=25e4;if(!Wu(i,h,t,n,e,l,c,s))return 0;for(let f=0;f<22&&d-h>100;f++){let u=(h+d)/2;Wu(i,u,t,n,e,l,c,s)?h=u:d=u}return h};return[Math.round(a(-s*Math.cos(o),s*Math.sin(o))),Math.round(a(s,0))]}var ln,Es=null;async function Oa(){if(ln!==void 0)return ln;ln=null;try{let i=await fetch("/api/catalog/weapons.json");i.ok&&(ln=(await i.json()).missiles)}catch{}if(ln){Es=new Map;for(let i of Object.keys(ln).sort()){let t=String(ln[i].name||"").toLowerCase();!Es.has(t)&&ln[i].physics&&Es.set(t,i)}}return ln}function or(i,t){if(!ln||!Es)return null;let e=i&&ln[i]?i:Es.get(t.toLowerCase())||"";if(!e){let r=t.toLowerCase(),o="";for(let[a,l]of Es)a.length>r.length&&a.startsWith(r)&&(!o||a<o)&&(o=a,e=l)}let n=e?ln[e]:null;if(!n||!n.physics)return null;let s=n.physics;return{name:n.name,caliber:s.caliberM||0,cxK:s.cxK||1,thrust:s.thrustN||0,burn:s.burnS||0,mass:s.massKg||0,massEnd:s.massEndKg||s.massKg||0,thrust1:s.thrust1N||0,burn1:s.burn1S||0,massEnd1:s.massEnd1Kg||s.massEndKg||s.massKg||0,machMax:s.machMax||0,life:s.lifeS||60,guidanceTime:s.guidanceTimeS||60,loft:!!s.loft,multipath:s.multipath||null,guidance:n.guidance||""}}var He={me:16769357,friend:5088255,enemy:16738877,neutral:11055292,flare:16765514,chaff:14015974,bomb:16757575,dead:9081760},be=Math.PI/180,qu=18,Zu=5,Qu=9.5;function lx(){let i=new de,t=Qu/2,e=1.8,n=1.7,s=t-1.4,r=[[-e,.35,-s],[e,.35,-s],[e,.35,t],[-e,.35,t],[-e,n,-s+.9],[e,n,-s+.9],[e,n,t],[-e,n,t],[-e,.8,-t],[e,.8,-t]],o=[],a=(l,c,h,d)=>{for(let f of[l,c,h,l,h,d])o.push(...r[f])};return a(4,5,6,7),a(3,2,1,0),a(7,6,2,3),a(0,1,9,8),a(8,9,5,4),a(0,8,4,7),a(7,3,0,7),a(1,2,6,5),a(5,9,1,5),i.setAttribute("position",new ge(o,3)),i.computeVertexNormals(),i}function cx(){let i=new $n(3,.9,3.6);i.translate(0,.45,.3);let t=new Pi(.16,.2,5.6,6);t.rotateX(Math.PI/2),t.translate(0,.5,-4.3);let e=new de,n=i.toNonIndexed().getAttribute("position").array,s=t.toNonIndexed().getAttribute("position").array,r=new Float32Array(n.length+s.length);return r.set(n,0),r.set(s,n.length),e.setAttribute("position",new jt(r,3)),e.computeVertexNormals(),e}function hx(){let i=[],t=(c,h,d)=>i.push(...c,...h,...d),e=[0,0,-9],n=[0,.2,8.5],s=[0,1.3,.5],r=[0,-.9,.5],o=[-1.3,0,1],a=[1.3,0,1];t(e,s,a),t(e,o,s),t(e,a,r),t(e,r,o),t(n,a,s),t(n,s,o),t(n,r,a),t(n,o,r),t([1,0,-2.5],[6.5,0,4.5],[1,0,5.5]),t([-1,0,-2.5],[-1,0,5.5],[-6.5,0,4.5]),t([.8,0,6],[3.4,0,9],[.8,0,9]),t([-.8,0,6],[-.8,0,9],[-3.4,0,9]),t([0,.9,4.5],[0,4.2,8.6],[0,.6,8.6]);let l=new de;return l.setAttribute("position",new ge(i,3)),l.computeVertexNormals(),l}var Ku=new Map;function Ju(i,t,e){let n=i+"_"+t+"_"+e,s=Ku.get(n);if(s)return s;let r=Math.max(4,Math.ceil(i/6)),o=[],a=(d,f)=>[Math.sin(d*be)*Math.cos(f*be),Math.sin(f*be),-Math.cos(d*be)*Math.cos(f*be)],l=(d,f,u)=>o.push(...d,...f,...u),c=[0,0,0];for(let d=0;d<r;d++){let f=-i+2*i*d/r,u=-i+2*i*(d+1)/r,y=a(f,e),g=a(u,e),m=a(f,t),p=a(u,t);l(c,y,g),l(c,p,m),l(y,m,p),l(y,p,g)}l(c,a(-i,t),a(-i,e)),l(c,a(i,e),a(i,t));let h=new de;return h.setAttribute("position",new ge(o,3)),Ku.set(n,h),h}function $u(i,t,e){let n=i*be,s=t*be,r=e*be,o=Math.sin(n),a=Math.cos(n),l=Math.sin(s),c=Math.cos(s),h=Math.sin(r),d=Math.cos(r),f=a,u=-o,y=-o*l,g=c,m=-a*l,p=f*d-y*h,_=-g*h,M=u*d-m*h;return[p,_,-M,g*d]}function ux(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");return t.strokeStyle="#fff",t.lineWidth=4,t.lineJoin="round",t.beginPath(),t.moveTo(16,3),t.lineTo(29,16),t.lineTo(16,29),t.lineTo(3,16),t.closePath(),t.stroke(),new jn(i)}function dx(){let i=document.createElement("canvas");i.width=i.height=32;let t=i.getContext("2d");return t.strokeStyle="#fff",t.lineWidth=5,t.lineCap="round",t.beginPath(),t.moveTo(6,6),t.lineTo(26,26),t.moveTo(26,6),t.lineTo(6,26),t.stroke(),new jn(i)}var Ba=class{constructor(t,e,n){W(this,"renderer");W(this,"scene",new da);W(this,"camera");W(this,"cam2d");W(this,"mode","3d");W(this,"controls");W(this,"session",null);W(this,"settings");W(this,"vis",[]);W(this,"notchRingTarget",-1);W(this,"updateNotch");W(this,"byKind",{});W(this,"meSlot",-1);W(this,"myTeam",0);W(this,"selected",-1);W(this,"measure",-1);W(this,"follow",-1);W(this,"onSelect",()=>{});W(this,"t",0);W(this,"root",new xn);W(this,"terrainMesh",null);W(this,"terrainTex",null);W(this,"acGeo",hx());W(this,"hullGeo",lx());W(this,"turretGeo",cx());W(this,"shellSeg");W(this,"mgSeg");W(this,"gunSeg");W(this,"impactPts");W(this,"headPts");W(this,"detailMesh",null);W(this,"detailTex",null);W(this,"objMeshes",[]);W(this,"msGeo");W(this,"beamGeo");W(this,"cmPts");W(this,"bombPts");W(this,"groundPts");W(this,"deadPts");W(this,"activePts");W(this,"activeAt",new Map);W(this,"sticks");W(this,"desig");W(this,"seeker");W(this,"measureSeg");W(this,"vectors");W(this,"dlzSeg");W(this,"res",new St(800,600));W(this,"dlzInfo",null);W(this,"dlzCache",null);W(this,"onHover",()=>{});W(this,"onFollowChange",()=>{});W(this,"selRing");W(this,"labelLayer");W(this,"container");W(this,"s",{x:0,y:0,z:0,heading:0,pitch:0,roll:0,i:0,f:0});W(this,"lastLabelText",0);W(this,"followPrev",new U);W(this,"followHas",!1);W(this,"tmpM",new se);W(this,"vX",new U);W(this,"vY",new U);W(this,"vZ",new U);W(this,"vP",new U);W(this,"downAt",null);W(this,"nStaticGround",0);W(this,"airfieldLines",null);W(this,"areaLines",null);W(this,"mapLabels",[]);this.container=t,this.labelLayer=e,this.settings=n,this.renderer=new ua({antialias:!0,logarithmicDepthBuffer:!0}),this.renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),this.renderer.setClearColor(1448999),t.appendChild(this.renderer.domElement),this.camera=new Ye(45,1,5,9e5),this.camera.position.set(0,4e4,6e4),this.controls=new Fa(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.12,this.controls.maxPolarAngle=Math.PI*.495,this.controls.minDistance=30,this.controls.maxDistance=4e5,this.controls.zoomToCursor=!0,this.controls.screenSpacePanning=!1,this.controls.zoomSpeed=1.6,this.controls.rotateSpeed=.8,this.cam2d=new ys(-1,1,1,-1,10,9e5),this.cam2d.up.set(0,0,-1),this.cam2d.position.set(0,3e5,0),this.cam2d.lookAt(0,0,0),this.cam2d.zoom=.006,this.scene.add(this.root),this.scene.add(new Ra(16777215,1.5));let s=new Ca(16777215,2);s.position.set(-.4,1,.5),this.scene.add(s),this.msGeo=new pi(.7,Zu,6),this.msGeo.rotateX(-Math.PI/2),this.beamGeo=new pi(1,1,20,1,!0),this.beamGeo.translate(0,-.5,0),this.beamGeo.rotateX(Math.PI/2);let r=this.renderer.domElement,o=null;r.addEventListener("pointerdown",a=>{if(this.mode!=="3d")return;(a.button===2||a.button===0&&(a.ctrlKey||a.metaKey))&&this.follow>=0&&(this.setFollow(-1),this.onFollowChange()),this.follow<0&&this.anchorPivot()},{capture:!0}),r.addEventListener("wheel",()=>{this.mode==="3d"&&this.follow<0&&this.anchorPivot()},{capture:!0,passive:!0}),r.addEventListener("pointerdown",a=>{this.downAt={x:a.clientX,y:a.clientY},this.mode==="2d"&&(o={x:a.clientX,y:a.clientY},r.setPointerCapture(a.pointerId))}),r.addEventListener("pointermove",a=>{if(!o&&!(a.buttons&7)){let c=r.getBoundingClientRect(),h=a.clientX-c.left,d=a.clientY-c.top;this.onHover(this.pick(h,d),h,d)}if(this.mode!=="2d"||!o)return;let l=1/this.cam2d.zoom;this.follow<0&&(this.cam2d.position.x-=(a.clientX-o.x)*l,this.cam2d.position.z-=(a.clientY-o.y)*l),o={x:a.clientX,y:a.clientY}}),r.addEventListener("pointercancel",()=>{o=null}),r.addEventListener("pointerleave",()=>this.onHover(-1,0,0)),r.addEventListener("wheel",a=>{if(this.mode!=="2d")return;a.preventDefault();let l=r.getBoundingClientRect(),c=this.cam2d,h=a.clientX-l.left-l.width/2,d=a.clientY-l.top-l.height/2,f=c.zoom,u=Math.min(2,Math.max(.002,f*Math.pow(1.0015,-a.deltaY)));this.follow<0&&(c.position.x+=h/f-h/u,c.position.z+=d/f-d/u),c.zoom=u,c.updateProjectionMatrix()},{passive:!1}),r.addEventListener("pointerup",a=>{if(o=null,!this.downAt)return;let l=Math.hypot(a.clientX-this.downAt.x,a.clientY-this.downAt.y);if(this.downAt=null,l<5&&a.button===0){let c=r.getBoundingClientRect(),h=this.pick(a.clientX-c.left,a.clientY-c.top);h>=0&&this.onSelect(h,a.shiftKey)}}),r.addEventListener("dblclick",a=>{let l=r.getBoundingClientRect(),c=this.pick(a.clientX-l.left,a.clientY-l.top);if(c>=0){this.onSelect(c,!1),this.setFollow(c),this.onFollowChange();return}if(this.mode!=="3d")return;let h=this.groundUnder(a.clientX-l.left,a.clientY-l.top);if(h){this.follow>=0&&(this.setFollow(-1),this.onFollowChange());let d=h.clone().sub(this.controls.target);this.controls.target.add(d),this.camera.position.add(d),this.controls.update()}}),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}groundUnder(t,e){let n=this.container.clientWidth||800,s=this.container.clientHeight||600,r=new Pa;return r.setFromCamera(new St(t/n*2-1,-(e/s)*2+1),this.camera),this.marchGround(r.ray.origin,r.ray.direction)}marchGround(t,e){let n=this.session?this.session.terrain:null,s=l=>l.y-An(n,l.x,-l.z),r=t.clone(),o=0,a=0;if(s(r)<=0)return null;for(let l=0;l<400&&a<4e5;l++){let c=s(r);if(c<=0){let h=o,d=a;for(let f=0;f<20;f++){let u=(h+d)/2;r.copy(t).addScaledVector(e,u),s(r)>0?h=u:d=u}return r.copy(t).addScaledVector(e,d)}o=a,a+=Math.max(20,c*.5),r.copy(t).addScaledVector(e,a)}return null}anchorPivot(){let t=new U;this.camera.getWorldDirection(t);let e=this.marchGround(this.camera.position,t);e&&e.distanceTo(this.camera.position)>this.controls.minDistance*1.5&&this.controls.target.copy(e)}resize(){let t=this.container.clientWidth||800,e=this.container.clientHeight||600;this.renderer.setSize(t,e,!1),this.renderer.domElement.style.width=t+"px",this.renderer.domElement.style.height=e+"px",this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.res.set(t,e);let n=this.cam2d;n.left=-t/2,n.right=t/2,n.top=e/2,n.bottom=-e/2,n.updateProjectionMatrix()}setSession(t){this.session=t,this.controls.minDistance=t.ground?6:30,this.root.clear(),this.labelLayer.innerHTML="",this.vis=[],this.byKind={aircraft:[],missile:[],countermeasure:[],bomb:[],ground:[]},this.selected=this.measure=this.follow=-1,this.followHas=!1,this.resolveMe(),this.buildTerrain(t.terrain);for(let a of t.units){let l={u:a,mesh:null,turret:null,trail:null,wing:null,beam:null,scan:null,scanKey:"",label:null,labelText:"",alive:!1,shown:!1,px:0,py:0,pz:0,sx:0,sy:0,onScreen:!1,color:16777215,focus:!1};if(this.vis.push(l),this.byKind[a.kind].push(l),a.kind==="aircraft"||a.kind==="missile"){let c=new xs({color:16777215,side:Te,flatShading:!0});l.mesh=new ie(a.kind==="aircraft"?this.acGeo:this.msGeo,c),l.mesh.matrixAutoUpdate=!1,l.mesh.frustumCulled=!1,l.mesh.visible=!1,this.root.add(l.mesh);let h=a.n+1,d=new Float32Array(h*3),f=new Float32Array(h),u=a.heading?new Float32Array(h*3):null,y=a.heading?new Float32Array(h):null;for(let g=0;g<h;g++){let m=Math.min(g,a.n-1);if(d[g*3]=a.x[m],d[g*3+1]=a.y[m],d[g*3+2]=-a.z[m],f[g]=(a.t[m]-t.t0)/1e3,u&&y){let p=$u(a.heading[m],a.pitch[m],a.roll[m]);u[g*3]=p[0],u[g*3+1]=p[1],u[g*3+2]=p[2],y[g]=p[3]}}l.trail=new rr(d,u,y,f),l.trail.mat.uniforms.uRes.value=this.res,this.root.add(l.trail.mesh)}else if(a.kind==="ground"&&!a.isStatic){let c=new xs({color:16777215,side:Te,flatShading:!0});l.mesh=new ie(this.hullGeo,c),l.turret=new ie(this.turretGeo,c);for(let u of[l.mesh,l.turret])u.matrixAutoUpdate=!1,u.frustumCulled=!1,u.visible=!1,this.root.add(u);let h=a.n+1,d=new Float32Array(h*3),f=new Float32Array(h);for(let u=0;u<h;u++){let y=Math.min(u,a.n-1);d[u*3]=a.x[y],d[u*3+1]=a.y[y]+.6,d[u*3+2]=-a.z[y],f[u]=(a.t[y]-t.t0)/1e3}l.trail=new rr(d,null,null,f),l.trail.mat.uniforms.uRes.value=this.res,this.root.add(l.trail.mesh)}}let e=(a,l,c)=>{let h=new de;h.setAttribute("position",new jt(new Float32Array(Math.max(1,a)*3),3).setUsage(Ms)),h.setAttribute("color",new jt(new Float32Array(Math.max(1,a)*3),3).setUsage(Ms));let d=new nr({size:l,sizeAttenuation:!1,vertexColors:!0,map:c||null,alphaTest:c?.3:0,transparent:!!c}),f=new _a(h,d);return f.frustumCulled=!1,h.setDrawRange(0,0),this.root.add(f),f};this.cmPts=e(this.byKind.countermeasure.length,3.5),this.bombPts=e(this.byKind.bomb.length,4.5),this.groundPts=e(this.byKind.ground.length,5),this.deadPts=e(this.byKind.aircraft.length+this.byKind.ground.length,11,dx()),this.impactPts=e(4096,7),this.headPts=e(8192,4),this.activeAt.clear();for(let a of this.byKind.missile){let l=a.u;if(!l.seekerMode||!l.missile||l.missile.guidance!=="ARH")continue;let c=Array.from(l.seekerMode).indexOf(2);c>=0&&this.activeAt.set(l.id,c)}this.activePts=e(Math.max(1,this.activeAt.size),13,ux());let n=(a,l,c)=>{let h=new ar(a,l,c);return h.mat.uniforms.uRes.value=this.res,this.root.add(h.mesh),h};this.sticks=n(this.byKind.aircraft.length,1,.35),this.desig=n(this.byKind.aircraft.length*8,1.6,.9),this.seeker=n(this.byKind.missile.length,1.4,.85),this.measureSeg=n(1,2,.95),this.vectors=n(this.byKind.aircraft.length,1.5,.8),this.dlzSeg=n(256,2,.85);let s=1,r=1;if(t.shots)for(let a of t.shots.list)a.cls==="mg"?r+=a.n+1:s+=a.n+1;this.shellSeg=n(Math.min(s,4e5),2.4,.95),this.mgSeg=n(Math.min(r,4e5),1,.75),this.gunSeg=n(this.byKind.ground.length,1.2,.7),this.dlzCache=null,this.dlzInfo=null;let o=new Ea(.82,1,40);this.selRing=new ie(o,new ze({color:16777215,side:Te,transparent:!0,opacity:.9,depthTest:!1})),this.selRing.visible=!1,this.selRing.renderOrder=10,this.root.add(this.selRing),this.buildMapOverlays(),this.restyle(),this.homeCamera()}resolveMe(){let t=this.session,e=(this.settings.me||"").trim().toLowerCase();if(this.meSlot=-1,this.myTeam=0,e)for(let n of t.players)n.name.toLowerCase()===e&&(this.meSlot=n.slot,this.myTeam=n.team);if(this.meSlot<0&&e){for(let n of t.players)if(n.name.toLowerCase().includes(e)){this.meSlot=n.slot,this.myTeam=n.team;break}}}colorFor(t){if(t.owner>=0&&t.owner===this.meSlot)return He.me;if(!t.team)return He.neutral;let e=this.myTeam||1;return t.team===e?He.friend:He.enemy}isFocus(t){if(t.id===this.selected||t.id===this.measure)return!0;let e=this.session;if(t.owner>=0){let n=e.playerBySlot.get(t.owner);if(n&&n.highlight)return!0;let s=this.selected>=0?e.units[this.selected]:null;if(s&&s.owner===t.owner)return!0}return!1}restyle(){if(!this.session)return;let t=new wt,e=new wt(16777215);for(let o of this.vis){if(o.color=this.colorFor(o.u),o.focus=this.isFocus(o.u),o.mesh){t.set(o.color),o.u.kind==="missile"&&t.lerp(e,.35),o.u.kind==="ground"&&o.u.player<0&&t.multiplyScalar(.7),o.mesh.material.color.copy(t);let a=o.trail.mat.uniforms;a.uColor.value.copy(t),a.uOpacity.value=o.focus?1:o.u.kind==="missile"?.8:.55}o.label&&o.label.classList.toggle("focus",o.focus)}let n=this.byKind.ground.filter(o=>!o.mesh),s=this.groundPts.geometry.getAttribute("position"),r=this.groundPts.geometry.getAttribute("color");for(let o=0;o<n.length;o++){let a=n[o].u;t.set(this.colorFor(a)).multiplyScalar(.75),r.setXYZ(o,t.r,t.g,t.b),s.setXYZ(o,a.x[0],Math.max(a.y[0],An(this.session.terrain,a.x[0],a.z[0]))+(this.session.ground?3:8),-a.z[0])}this.nStaticGround=n.length,s.needsUpdate=!0,r.needsUpdate=!0}buildMapOverlays(){let t=this.session;this.mapLabels=[],this.airfieldLines=null,this.areaLines=null;let e=t.map;if(!e)return;let n=(d,f)=>An(t.terrain,d,f),s=(d,f,u)=>{let y=d.length/6,g=new ar(y,1.6,u);g.mat.uniforms.uRes.value=this.res;let m=new wt;g.begin();for(let p=0;p<y;p++)m.setRGB(f[p*6],f[p*6+1],f[p*6+2]),g.add(d[p*6],d[p*6+1],d[p*6+2],d[p*6+3],d[p*6+4],d[p*6+5],m);return g.end(),this.root.add(g.mesh),g},r=(d,f,u,y,g)=>{let m=document.createElement("div");m.className="lbl map",m.textContent=d,m.style.display="none",this.labelLayer.appendChild(m),this.mapLabels.push({x:f,y:u,z:-y,div:m,kind:g})},o=new wt,a=[],l=[],c=(d,f,u,y,g)=>{a.push(d,n(d,f)+g,-f,u,n(u,y)+g,-y),l.push(o.r,o.g,o.b,o.r,o.g,o.b)},h=this.myTeam||1;for(let d of e.airfields||[]){o.set(d.team===h?He.friend:d.team?He.enemy:He.neutral).lerp(new wt(16777215),.35);let f=(d.lengthM||0)/2,u=Math.max(60,(d.widthM||0)/2),y=(d.headingDeg||0)*be;if(f>0){let g=Math.sin(y),m=Math.cos(y),p=Math.cos(y),_=-Math.sin(y),M=[[-f,-u],[f,-u],[f,u],[-f,u]].map(([v,x])=>[d.x+g*v+p*x,d.z+m*v+_*x]);for(let v=0;v<4;v++)c(M[v][0],M[v][1],M[(v+1)%4][0],M[(v+1)%4][1],6);c(d.x-g*f,d.z-m*f,d.x+g*f,d.z+m*f,6)}else for(let g=0;g<16;g++){let m=g/16*6.2832,p=(g+1)/16*6.2832;c(d.x+800*Math.cos(m),d.z+800*Math.sin(m),d.x+800*Math.cos(p),d.z+800*Math.sin(p),6)}r(d.team===h?"My team airfield":"Enemy airfield",d.x,n(d.x,d.z)+6,d.z,"airfield")}a.length&&(this.airfieldLines=s(a,l,.95)),a=[],l=[];for(let d of e.areas||[])if(d.role!=="airSpawn"){if(o.set(d.role==="missionBorder"?16777215:d.role==="reloadArea"?10475176:14272511),d.type==="Sphere"||d.type==="Cylinder"){let f=d.sizeX/2,u=96;for(let y=0;y<u;y++){let g=y/u*6.2832,m=(y+1)/u*6.2832;c(d.x+f*Math.cos(g),d.z+f*Math.sin(g),d.x+f*Math.cos(m),d.z+f*Math.sin(m),40)}r(d.name.replace(/_/g," "),d.x,n(d.x,d.z+f)+40,d.z+f,"area")}else if(d.type==="Box"){let f=(d.rotationDeg||0)*be,u=Math.sin(f),y=Math.cos(f),g=Math.cos(f),m=-Math.sin(f),p=d.sizeX/2,_=d.sizeZ/2,M=[[-p,-_],[p,-_],[p,_],[-p,_]].map(([v,x])=>[d.x+u*v+g*x,d.z+y*v+m*x]);for(let v=0;v<4;v++)for(let x=0;x<16;x++){let S=M[v],A=M[(v+1)%4];c(S[0]+(A[0]-S[0])*x/16,S[1]+(A[1]-S[1])*x/16,S[0]+(A[0]-S[0])*(x+1)/16,S[1]+(A[1]-S[1])*(x+1)/16,40)}r(d.name.replace(/_/g," "),M[2][0],n(M[2][0],M[2][1])+40,M[2][1],"area")}}a.length&&(this.areaLines=s(a,l,.6))}updateMapOverlays(t,e){let n=this.settings;this.airfieldLines&&(this.airfieldLines.mesh.visible=n.airfields),this.areaLines&&(this.areaLines.mesh.visible=n.areas);for(let s of this.mapLabels){let r=s.kind==="airfield"?n.airfields:n.areas,o=!1;r&&(this.vP.set(s.x,s.y,s.z).project(this.cam),o=this.vP.z<1&&Math.abs(this.vP.x)<1&&Math.abs(this.vP.y)<1,o&&(s.div.style.transform=`translate(${Math.round((this.vP.x*.5+.5)*t+6)}px, ${Math.round((-this.vP.y*.5+.5)*e-6)}px)`));let a=o?"":"none";s.div.style.display!==a&&(s.div.style.display=a)}}buildTerrain(t){let e=t?{x0:t.x0,z0:t.z0,x1:t.x1,z1:t.z1}:{x0:-65536,z0:-65536,x1:65536,z1:65536},n=513,s=new Float32Array(n*n*3),r=new Float32Array(n*n*2);for(let g=0;g<n;g++)for(let m=0;m<n;m++){let p=e.x0+(e.x1-e.x0)*m/(n-1),_=e.z0+(e.z1-e.z0)*g/(n-1),M=(g*n+m)*3;s[M]=p,s[M+1]=t?An(t,p,_):0,s[M+2]=-_,r[(g*n+m)*2]=m/(n-1),r[(g*n+m)*2+1]=g/(n-1)}let o=new Uint32Array((n-1)*(n-1)*6),a=0,l=t?t.detail:null,c=g=>!!l&&s[g*3]>l.x0&&s[g*3]<l.x0+(l.w-1)*l.cell&&-s[g*3+2]>l.z0&&-s[g*3+2]<l.z0+(l.h-1)*l.cell,h=(e.x1-e.x0)/(n-1),d=g=>!!l&&s[g*3]>l.x0-h&&s[g*3]<l.x0+(l.w-1)*l.cell+h&&-s[g*3+2]>l.z0-h&&-s[g*3+2]<l.z0+(l.h-1)*l.cell+h;if(l)for(let g=0;g<n*n;g++)d(g)&&(s[g*3+1]-=40);for(let g=0;g<n-1;g++)for(let m=0;m<n-1;m++){let p=g*n+m,_=p+1,M=p+n,v=M+1;l&&c(p)&&c(_)&&c(M)&&c(v)||(o[a++]=p,o[a++]=_,o[a++]=M,o[a++]=_,o[a++]=v,o[a++]=M)}let f=new de;f.setAttribute("position",new jt(s,3)),f.setAttribute("uv",new jt(r,2)),f.setIndex(new jt(o.subarray(0,a),1));let u=document.createElement("canvas");u.width=u.height=1024,this.terrainTex=new jn(u),this.terrainTex.colorSpace=Xe,this.terrainTex.anisotropy=8,this.terrainMesh=new ie(f,new ze({map:this.terrainTex})),this.root.add(this.terrainMesh);let y=new ie(new gs(2e6,2e6),new ze({color:1053981}));y.rotation.x=-Math.PI/2,y.position.y=(t?Math.min(t.hMin,t.water):0)-30,this.root.add(y),this.detailMesh=null,this.detailTex=null,l&&this.buildDetail(t),this.buildObjects(t),this.paintTerrain()}buildObjects(t){this.objMeshes=[];let e=t?t.objects:null;if(!e)return;let n={building:{color:13221806,geo:new $n(1,1,1)},wall:{color:10130570,geo:new $n(1,1,1)},rock:{color:9076848,geo:new ba(.5,0)},tree:{color:5204794,geo:new pi(.5,1,7)}},s=new Map;for(let o=0;o<e.n;o++){let a=e.types[e.t[o]];if(!a)continue;let l=s.get(a.kind);l||(l=[],s.set(a.kind,l)),l.push(o)}let r=new se;for(let[o,a]of s){let l=n[o];if(!l)continue;let c=new ga(l.geo,new xs({color:l.color,flatShading:!0}),a.length);a.forEach((h,d)=>{let f=e.types[e.t[h]],u=e.r,y=h*9,g=e.p,m=f.max[0]-f.min[0],p=f.max[1]-f.min[1],_=f.max[2]-f.min[2],M=(f.max[0]+f.min[0])/2,v=(f.max[1]+f.min[1])/2,x=(f.max[2]+f.min[2])/2,S=[u[y],u[y+1],-u[y+2]],A=[u[y+3],u[y+4],-u[y+5]],R=[-u[y+6],-u[y+7],u[y+8]],E=g[h*3]+u[y]*M+u[y+3]*v+u[y+6]*x,b=g[h*3+1]+u[y+1]*M+u[y+4]*v+u[y+7]*x,T=-(g[h*3+2]+u[y+2]*M+u[y+5]*v+u[y+8]*x);r.set(S[0]*m,A[0]*p,R[0]*_,E,S[1]*m,A[1]*p,R[1]*_,b,S[2]*m,A[2]*p,R[2]*_,T,0,0,0,1),c.setMatrixAt(d,r)}),c.instanceMatrix.needsUpdate=!0,c.computeBoundingSphere(),this.root.add(c),this.objMeshes.push({kind:o,mesh:c})}}buildDetail(t){let e=t.detail,n=Math.max(1,Math.round(e.w/512)),s=Math.floor((e.w-1)/n)+1,r=Math.floor((e.h-1)/n)+1,o=new Float32Array(s*r*3),a=new Float32Array(s*r*2);for(let f=0;f<r;f++)for(let u=0;u<s;u++){let y=f*s+u,g=e.x0+u*n*e.cell,m=e.z0+f*n*e.cell;o[y*3]=g,o[y*3+1]=Math.max(e.v[f*n*e.w+u*n],t.water),o[y*3+2]=-m,a[y*2]=u*n/(e.w-1),a[y*2+1]=f*n/(e.h-1)}let l=new Uint32Array((s-1)*(r-1)*6),c=0;for(let f=0;f<r-1;f++)for(let u=0;u<s-1;u++){let y=f*s+u,g=y+1,m=y+s,p=m+1;l[c++]=y,l[c++]=g,l[c++]=m,l[c++]=g,l[c++]=p,l[c++]=m}let h=new de;h.setAttribute("position",new jt(o,3)),h.setAttribute("uv",new jt(a,2)),h.setIndex(new jt(l,1));let d=document.createElement("canvas");d.width=d.height=Math.min(2048,e.w),this.detailTex=new jn(d),this.detailTex.colorSpace=Xe,this.detailTex.anisotropy=8,this.detailMesh=new ie(h,new ze({map:this.detailTex,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),this.root.add(this.detailMesh)}paintTerrain(){if(!this.terrainTex||!this.session)return;let t=this.session.terrain,e=this.terrainTex.image,n=e.width,s=e.getContext("2d"),r=s.createImageData(n,n),o=r.data,a=[[58,74,54],[92,104,72],[128,124,92],[150,140,118],[186,180,170],[225,224,220]];if(t){let l=t.detail?t.detail.hMin:t.hMin,c=t.detail?t.detail.hMax:t.hMax,h=t.n,d=t.h,f=Math.max(1,c-Math.max(l,t.water)),u=Math.max(l,t.water),y=-.6,g=.6,m=.55,p=Math.hypot(y,m,g);for(let _=0;_<h;_++)for(let M=0;M<h;M++){let v=d[_*h+M],x=((h-1-_)*n+M)*4;if(v<=t.water+.5){o[x]=38,o[x+1]=58,o[x+2]=82,o[x+3]=255;continue}let S=Math.min(.999,Math.max(0,(v-u)/f))*(a.length-1),A=Math.floor(S);S-=A;let R=a[A][0]+(a[A+1][0]-a[A][0])*S,E=a[A][1]+(a[A+1][1]-a[A][1])*S,b=a[A][2]+(a[A+1][2]-a[A][2])*S,T=1;if(this.settings.shade){let L=Math.max(0,M-1),I=Math.min(h-1,M+1),D=Math.max(0,_-1),V=Math.min(h-1,_+1),F=(d[_*h+I]-d[_*h+L])/((I-L)*t.cell)*1.6,q=(d[V*h+M]-d[D*h+M])/((V-D)*t.cell)*1.6,z=Math.hypot(F,1,q);T=.5+.62*Math.max(0,(-F*y+m-q*g)/(z*p))/(m/p),T=Math.min(1.3,T)}o[x]=Math.min(255,R*T),o[x+1]=Math.min(255,E*T),o[x+2]=Math.min(255,b*T),o[x+3]=255}}else for(let l=0;l<o.length;l+=4)o[l]=44,o[l+1]=52,o[l+2]=60,o[l+3]=255;if(s.putImageData(r,0,0),this.settings.grid){let l=t?t.x0:-65536,c=t?t.x1:65536,h=t?t.z0:-65536,d=t?t.z1:65536;s.lineWidth=1;for(let f=Math.ceil(l/1e4)*10;f*1e3<=c;f+=10){let u=(f*1e3-l)/(c-l)*n;s.strokeStyle=f===0?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.16)",s.beginPath(),s.moveTo(u,0),s.lineTo(u,n),s.stroke()}for(let f=Math.ceil(h/1e4)*10;f*1e3<=d;f+=10){let u=n-(f*1e3-h)/(d-h)*n;s.strokeStyle=f===0?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.16)",s.beginPath(),s.moveTo(0,u),s.lineTo(n,u),s.stroke()}s.strokeStyle="rgba(255,255,255,0.5)",s.lineWidth=2,s.strokeRect(1,1,n-2,n-2)}this.terrainTex.needsUpdate=!0,this.detailTex&&t&&t.detail&&this.paintDetail(t)}paintDetail(t){let e=t.detail,n=this.detailTex.image,s=n.width,r=n.getContext("2d"),o=r.createImageData(s,s),a=o.data,l=[[58,74,54],[92,104,72],[128,124,92],[150,140,118],[186,180,170],[225,224,220]],c=Math.max(e.hMin,t.water),h=Math.max(1,e.hMax-c),d=-.6,f=.6,u=.55,y=Math.hypot(d,u,f),g=(e.w-1)/(s-1),m=e.v,p=e.w;for(let _=0;_<s;_++)for(let M=0;M<s;M++){let v=Math.min(e.w-2,Math.round(M*g)),x=Math.min(e.h-2,Math.round(_*g)),S=m[x*p+v],A=((s-1-_)*s+M)*4;if(S<=t.water+.3){a[A]=38,a[A+1]=58,a[A+2]=82,a[A+3]=255;continue}let R=Math.min(.999,Math.max(0,(S-c)/h))*(l.length-1),E=Math.floor(R);R-=E;let b=l[E][0]+(l[E+1][0]-l[E][0])*R,T=l[E][1]+(l[E+1][1]-l[E][1])*R,L=l[E][2]+(l[E+1][2]-l[E][2])*R,I=1;if(this.settings.shade){let D=Math.max(0,v-1),V=v+1,F=Math.max(0,x-1),q=x+1,z=(m[x*p+V]-m[x*p+D])/((V-D)*e.cell)*1.6,nt=(m[q*p+v]-m[F*p+v])/((q-F)*e.cell)*1.6,it=Math.hypot(z,1,nt);I=Math.min(1.3,.5+.62*Math.max(0,(-z*d+u-nt*f)/(it*y))/(u/y))}a[A]=Math.min(255,b*I),a[A+1]=Math.min(255,T*I),a[A+2]=Math.min(255,L*I),a[A+3]=255}if(r.putImageData(o,0,0),this.settings.grid){let _=(e.w-1)*e.cell;r.lineWidth=1,r.strokeStyle="rgba(255,255,255,0.13)";for(let M=Math.ceil(e.x0/250)*250;M<=e.x0+_;M+=250){let v=(M-e.x0)/_*s;r.beginPath(),r.moveTo(v,0),r.lineTo(v,s),r.stroke()}for(let M=Math.ceil(e.z0/250)*250;M<=e.z0+_;M+=250){let v=s-(M-e.z0)/_*s;r.beginPath(),r.moveTo(0,v),r.lineTo(s,v),r.stroke()}}r.strokeStyle="rgba(255,255,255,0.45)",r.lineWidth=3,r.strokeRect(1.5,1.5,s-3,s-3),this.detailTex.needsUpdate=!0}get cam(){return this.mode==="2d"?this.cam2d:this.camera}setMode(t){if(t!==this.mode){if(t==="2d"){let e=this.controls.target;this.cam2d.position.set(e.x,3e5,e.z);let n=this.container.clientHeight||600,s=this.camera.position.distanceTo(e);this.cam2d.zoom=Math.min(.05,Math.max(.002,n/(2*s*Math.tan(this.camera.fov*be/2)))),this.cam2d.updateProjectionMatrix()}else{let e=this.camera.position.clone().sub(this.controls.target);this.controls.target.set(this.cam2d.position.x,this.controls.target.y,this.cam2d.position.z),this.camera.position.copy(this.controls.target).add(e)}this.mode=t,this.controls.enabled=t==="3d",this.followHas=!1}}metresPerPx(){return 1/this.cam2d.zoom}homeCamera(){let t=this.session,e=0,n=0,s=0;if(t.ground){for(let f of this.byKind.ground)if(f.u.player>=0){let u=f.u.n>>1;e+=f.u.x[u],n+=f.u.z[u],s++}s&&(e/=s,n/=s);let l=t.terrain&&t.terrain.detail?t.terrain.detail:null;l&&(e=l.x0+l.w*l.cell/2,n=l.z0+l.h*l.cell/2);let c=An(t.terrain,e,n);this.controls.target.set(e,c,-n),this.camera.position.set(e-600,c+2600,-n+2400),this.follow=-1,this.followHas=!1,this.controls.zoomToCursor=!0,this.controls.update();let h=this.container.clientWidth||800,d=this.container.clientHeight||600;this.cam2d.position.set(e,3e5,-n),this.cam2d.zoom=Math.min(h,d)/5e3,this.cam2d.updateProjectionMatrix();return}for(let l of this.byKind.aircraft)if(l.u.player>=0){let c=l.u.n>>1;e+=l.u.x[c],n+=l.u.z[c],s++}s&&(e/=s,n/=s);let r=An(t.terrain,e,n);this.controls.target.set(e,r+2e3,-n),this.camera.position.set(e-15e3,r+55e3,-n+6e4),this.follow=-1,this.followHas=!1,this.controls.zoomToCursor=!0,this.controls.update();let o=this.container.clientWidth||800,a=this.container.clientHeight||600;this.cam2d.position.set(0,3e5,0),this.cam2d.zoom=Math.min(o,a)/14e4,this.cam2d.updateProjectionMatrix()}topView(){if(this.mode==="2d")return;let t=this.controls.target,e=Math.max(2e4,this.camera.position.distanceTo(t));this.camera.position.set(t.x,t.y+e,t.z+e*.02),this.controls.update()}setFollow(t){if(this.follow=t,this.followHas=!1,this.controls.zoomToCursor=t<0,t>=0&&this.mode==="2d"){this.unitPos(this.vis[t].u,this.t,this.vP),this.cam2d.position.x=this.vP.x,this.cam2d.position.z=this.vP.z;let e=this.vis[t].u.kind==="ground"?.3:.02;this.cam2d.zoom<e&&(this.cam2d.zoom=e,this.cam2d.updateProjectionMatrix())}else if(t>=0){let e=this.vis[t];this.unitPos(e.u,this.t,this.vP);let n=this.camera.position.clone().sub(this.controls.target),s=e.u.kind==="missile"?2500:e.u.kind==="ground"?250:6e3;n.length()>s*4&&n.setLength(s),this.controls.target.copy(this.vP),this.camera.position.copy(this.vP).add(n),this.followPrev.copy(this.vP),this.followHas=!0}}unitPos(t,e,n){let s=Math.min(Math.max(e,t.tStart),t.tEnd);return Fe(t,s,this.s),n.set(this.s.x,this.s.y,-this.s.z)}playerHidden(t){if(t.owner<0)return!1;let e=this.session.playerBySlot.get(t.owner);return!!e&&e.hidden}update(t){let e=this.session;if(!e)return;this.t=t;let n=this.settings,s=this.cam,r=this.mode==="2d",o=this.container.clientHeight||600,a=this.container.clientWidth||800,l=r?1/this.cam2d.zoom:2*Math.tan(this.camera.fov*be/2)/o,c=this.s;if(this.follow>=0){let _=this.vis[this.follow].u;if(this.unitPos(_,t,this.vP),r)this.cam2d.position.x=this.vP.x,this.cam2d.position.z=this.vP.z;else{if(this.followHas){let M=this.vP.clone().sub(this.followPrev);s.position.add(M)}this.controls.target.copy(this.vP),this.followPrev.copy(this.vP),this.followHas=!0}}if(!r){this.controls.update();let _=An(e.terrain,this.camera.position.x,-this.camera.position.z)+(e.ground?4:30);this.camera.position.y<_&&(this.camera.position.y=_)}s.updateMatrixWorld();let h=0;this.sticks.begin(),this.desig.begin(),this.vectors.begin();let d=new wt,f=this.deadPts.geometry.getAttribute("position"),u=this.deadPts.geometry.getAttribute("color"),y=new wt;for(let _ of["aircraft","missile"]){let M=_==="aircraft",v=M?n.acTrail:n.msTrail;for(let x of this.byKind[_]){let S=x.u,A=!this.playerHidden(S)&&(M?n.ai||!S.ai:n.missiles),R=t>=S.tStart&&t<=S.tEnd,E=t>S.tEnd;if(x.alive=R,x.shown=A&&R,x.onScreen=!1,!A||t<S.tStart){x.mesh.visible=!1,x.trail.mesh.visible=!1,x.beam&&(x.beam.visible=!1),x.scan&&(x.scan.visible=!1);continue}if(R){Fe(S,t,c),x.px=c.x,x.py=c.y,x.pz=-c.z;let z=c.heading*be,nt=r?0:c.pitch*be,it=r?0:c.roll*be,at=Math.sin(z),It=Math.cos(z),Bt=Math.sin(nt),$=Math.cos(nt),Q=Math.sin(it),_t=Math.cos(it),ct=at*$,Lt=Bt,Ut=It*$,zt=It,Jt=-at,qt=-at*Bt,me=$,k=-It*Bt,Ae=zt*_t-qt*Q,Ht=-me*Q,Vt=Jt*_t-k*Q,Rt=qt*_t+zt*Q,$t=me*_t,Et=k*_t+Jt*Q;this.vX.set(Ae,Ht,-Vt),this.vY.set(Rt,$t,-Et),this.vZ.set(-ct,-Lt,Ut);let P=r?1:Math.hypot(s.position.x-x.px,s.position.y-x.py,s.position.z-x.pz),w=(M?26:12)*(x.focus?1.3:1),H=Math.max(1,w*l*P/(M?qu:Zu));if(this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(H,H,H)),this.tmpM.setPosition(x.px,x.py,x.pz),x.mesh.matrix.copy(this.tmpM),x.mesh.visible=!0,x.wing=M&&S.heading?$u(c.heading,c.pitch,c.roll):null,this.vP.set(x.px,x.py,x.pz).project(s),x.onScreen=this.vP.z<1&&Math.abs(this.vP.x)<1.05&&Math.abs(this.vP.y)<1.05,x.sx=(this.vP.x*.5+.5)*a,x.sy=(-this.vP.y*.5+.5)*o,M){if(n.sticks&&!r){let Y=An(e.terrain,c.x,c.z);y.set(x.color),this.sticks.add(x.px,x.py,x.pz,x.px,Y,x.pz,y)}if(n.vector){let Y=Math.min(S.n-1,c.i+1),ft=Math.max(0,c.i-1),st=(S.t[Y]-S.t[ft])/1e3;if(st>0){let pt=10/st;y.set(x.color),this.vectors.add(x.px,x.py,x.pz,x.px+(S.x[Y]-S.x[ft])*pt,x.py+(S.y[Y]-S.y[ft])*pt,x.pz-(S.z[Y]-S.z[ft])*pt,y)}}let j=ei(S,t);if(j&&j.on&&(n.radar==="all"||n.radar==="focus"&&x.focus)){x.beam||(x.beam=new ie(this.beamGeo,new ze({color:x.color,transparent:!0,opacity:.14,side:Te,depthWrite:!1})),x.beam.matrixAutoUpdate=!1,x.beam.frustumCulled=!1,this.root.add(x.beam));let Y=j.az*be,ft=j.el*be,st=Math.cos(ft),pt=ct*st*Math.cos(Y)+Ae*st*Math.sin(Y)+Rt*Math.sin(ft),Gt=Lt*st*Math.cos(Y)+Ht*st*Math.sin(Y)+$t*Math.sin(ft),rt=Ut*st*Math.cos(Y)+Vt*st*Math.sin(Y)+Et*Math.sin(ft),vt=j.state==="track",Dt=vt&&j.targetRange>100?j.targetRange:2e4,bt=n.scanZone&&!vt?nh(e.radars,S.cls,j.sensor,j.pattern):null,Mt=bt&&bt.type==="pyramide"&&bt.azHalfDeg>0&&bt.elHalfDeg>0;if(Mt){let Qt=bt.centerElevationDeg||0,N=bt.azHalfDeg+"_"+(Qt-bt.elHalfDeg)+"_"+(Qt+bt.elHalfDeg);x.scan?x.scanKey!==N&&(x.scan.geometry=Ju(bt.azHalfDeg,Qt-bt.elHalfDeg,Qt+bt.elHalfDeg),x.scanKey=N):(x.scan=new ie(Ju(bt.azHalfDeg,Qt-bt.elHalfDeg,Qt+bt.elHalfDeg),new ze({color:x.color,transparent:!0,opacity:.08,side:Te,depthWrite:!1})),x.scan.matrixAutoUpdate=!1,x.scan.frustumCulled=!1,this.root.add(x.scan),x.scanKey=N),(bt.rollStabDeg||0)>=60?(this.vX.set(It,0,at),this.vY.set(0,1,0),this.vZ.set(-at,0,It)):(this.vX.set(Ae,Ht,-Vt),this.vY.set(Rt,$t,-Et),this.vZ.set(-ct,-Lt,Ut)),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(3e4,3e4,3e4)),this.tmpM.setPosition(x.px,x.py,x.pz),x.scan.matrix.copy(this.tmpM),x.scan.visible=!0,x.scan.material.color.set(x.color)}else x.scan&&(x.scan.visible=!1);let Kt=Dt*Math.tan((vt?1.5:Mt?1:3.5)*be);this.vZ.set(-pt,-Gt,rt).normalize(),this.vX.set(0,1,0).cross(this.vZ),this.vX.lengthSq()<1e-6&&this.vX.set(1,0,0),this.vX.normalize(),this.vY.crossVectors(this.vZ,this.vX),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(Kt,Kt,Dt)),this.tmpM.setPosition(x.px,x.py,x.pz),x.beam.matrix.copy(this.tmpM),x.beam.visible=!0;let kt=x.beam.material;kt.color.set(x.color),kt.opacity=vt?.26:.09}else x.beam&&(x.beam.visible=!1),x.scan&&(x.scan.visible=!1);if(j&&j.targets.length&&(n.desig==="all"||n.desig==="focus"&&(x.focus||j.targets.some(Y=>this.vis[Y]&&this.vis[Y].focus))))for(let Y of j.targets){let ft=this.vis[Y];if(!ft)continue;let st=ft.u;t<st.tStart||t>st.tEnd||this.playerHidden(st)||(Fe(st,t,c),y.set(x.color),d.copy(y).multiplyScalar(.55),this.desig.add(x.px,x.py,x.pz,c.x,c.y,-c.z,y,d))}}}else if(x.mesh.visible=!1,x.beam&&(x.beam.visible=!1),x.scan&&(x.scan.visible=!1),M&&E&&S.destroyed&&n.dead){let z=S.n-1;f.setXYZ(h,S.x[z],S.y[z],-S.z[z]),y.set(x.color).lerp(new wt(He.dead),.5),u.setXYZ(h,y.r,y.g,y.b),h++}let b=x.trail;if(!(v!==0&&(R||E&&(M?n.dead:n.msKeep==="all"||n.msKeep==="focus"&&x.focus||t-S.tEnd<4e3)))){b.mesh.visible=!1;continue}let L=R?Ne(S,t):S.n-1,I=0;v>0&&(I=Ne(S,Math.max(0,t-v*1e3))+(t-v*1e3>S.t[0]?1:0)),I=Math.min(I,L);let D=M&&n.trailStyle==="ribbon"&&!!S.heading,V=b.mat.uniforms;if(V.uRibbon.value=D?1:0,V.uWidth.value=(n.lineWidth||2)+(x.focus?1:0),V.uHead.value=(t-e.t0)/1e3,V.uFade.value=v>0?v:0,D){let z=r?1:Math.hypot(s.position.x-x.px,s.position.y-x.py,s.position.z-x.pz);V.uHalf.value=Math.max(4,26*(x.focus?1.3:1)*l*z/qu*6.5*.8)}let F=null,q=1;R&&x.wing&&(F=x.wing,q=x.wing[3]),b.update(I,L,R?[x.px,x.py,x.pz]:null,F,q)}}this.sticks.end(),this.sticks.mesh.visible=n.sticks&&!r,this.desig.end(),this.vectors.end();{let _=this.activePts.geometry.getAttribute("position"),M=this.activePts.geometry.getAttribute("color"),v=0;if(n.activeMark&&n.missiles)for(let x of this.byKind.missile){let S=this.activeAt.get(x.u.id),A=x.u;S===void 0||t<A.t[S]||this.playerHidden(A)||t>A.tEnd&&!(n.msKeep==="all"||n.msKeep==="focus"&&x.focus||t-A.tEnd<4e3)||(_.setXYZ(v,A.x[S],A.y[S],-A.z[S]),M.setXYZ(v,.45,1,.55),v++)}this.activePts.geometry.setDrawRange(0,v),_.needsUpdate=!0,M.needsUpdate=!0}if(this.seeker.begin(),n.seeker&&n.missiles){let _=new wt(1,1,1),M=new wt(1,.9,.3);for(let v of this.byKind.missile){if(!v.shown||!v.u.seekerMode)continue;let x=v.u,S=Ne(x,t);if(x.seekerMode[S]!==2)continue;let A=x.tex[S],R=x.tey[S],E=x.tez[S];!isFinite(A)||R<-500||Math.hypot(A-v.px,R-v.py,-E-v.pz)>8e4||this.seeker.add(v.px,v.py,v.pz,A,R,-E,_,M)}}this.seeker.end();let g=(_,M,v,x)=>{let S=0;if(v){let A=_.geometry.getAttribute("position"),R=_.geometry.getAttribute("color");for(let E of M){let b=E.u;t<b.tStart||t>b.tEnd||this.playerHidden(b)||(Fe(b,t,c),A.setXYZ(S,c.x,c.y,-c.z),y.set(x(b)),R.setXYZ(S,y.r,y.g,y.b),S++)}A.needsUpdate=!0,R.needsUpdate=!0}_.geometry.setDrawRange(0,S)};g(this.cmPts,this.byKind.countermeasure,n.cms,_=>_.cmType==="Flare"?He.flare:He.chaff),g(this.bombPts,this.byKind.bomb,n.bombs,()=>He.bomb),this.groundPts.visible=n.ground,this.groundPts.geometry.setDrawRange(0,n.ground?this.nStaticGround:0),h=this.updateGround(t,h,l,f,u),this.updateShells(t);for(let _ of this.objMeshes)_.mesh.visible=_.kind==="tree"?n.trees:n.objects;this.deadPts.geometry.setDrawRange(0,h),f.needsUpdate=!0,u.needsUpdate=!0;let m=this.selected>=0?this.vis[this.selected]:null;if(m&&m.shown){let _=r?1:s.position.distanceTo(this.vP.set(m.px,m.py,m.pz)),M=22*l*_;this.selRing.position.set(m.px,m.py,m.pz),this.selRing.quaternion.copy(s.quaternion),this.selRing.scale.setScalar(M),this.selRing.visible=!0}else this.selRing.visible=!1;let p=this.measure>=0?this.vis[this.measure]:null;this.measureSeg.begin(),m&&p&&m.shown&&p.shown&&this.measureSeg.add(m.px,m.py,m.pz,p.px,p.py,p.pz,new wt(1,1,1)),this.measureSeg.end(),this.updateDlz(t,m),this.updateMapOverlays(a,o),this.updateNotch?.(e,t),this.updateLabels(),this.renderer.render(this.scene,s)}updateGround(t,e,n,s,r){let o=this.session,a=this.settings,l=this.cam,c=this.mode==="2d",h=this.s,d=new wt;this.gunSeg.begin();for(let f of this.byKind.ground){if(!f.mesh)continue;let u=f.u,y=a.ground&&!this.playerHidden(u)&&(a.ai||u.player>=0),g=t>=u.tStart&&t<=u.tEnd,m=t>u.tEnd;if(f.alive=g,f.shown=y&&g,f.onScreen=!1,!y||!g){if(f.mesh.visible=!1,f.turret.visible=!1,y&&m&&u.destroyed&&a.dead&&u.player>=0){let A=u.n-1;s.setXYZ(e,u.x[A],u.y[A]+2,-u.z[A]),d.set(f.color).lerp(new wt(He.dead),.5),r.setXYZ(e,d.r,d.g,d.b),e++}let S=f.trail;if(!y||!m||!a.dead||a.acTrail===0){S.mesh.visible=!1;continue}}else{Fe(u,t,h),f.px=h.x,f.py=h.y,f.pz=-h.z;let S=h.heading*be,A=c?0:h.pitch*be,R=c?0:h.roll*be,E=Math.sin(S),b=Math.cos(S),T=Math.sin(A),L=Math.cos(A),I=Math.sin(R),D=Math.cos(R),V=E*L,F=T,q=b*L,z=b,nt=-E,it=-E*T,at=L,It=-b*T,Bt=z*D-it*I,$=-at*I,Q=nt*D-It*I,_t=it*D+z*I,ct=at*D,Lt=It*D+nt*I,Ut=c?1:Math.hypot(l.position.x-f.px,l.position.y-f.py,l.position.z-f.pz),zt=(u.player>=0?18:12)*(f.focus?1.3:1),Jt=Math.max(1,zt*n*Ut/Qu);this.vX.set(Bt,$,-Q),this.vY.set(_t,ct,-Lt),this.vZ.set(-V,-F,q),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(Jt,Jt,Jt)),this.tmpM.setPosition(f.px,f.py,f.pz),f.mesh.matrix.copy(this.tmpM),f.mesh.visible=!0;let qt=u.gunBearing?fx(u.gunBearing,h.i,h.f,u.n):NaN,me=u.gunElev&&!c?Fn(u.gunElev,h,u.n):0,k=(isFinite(qt)?qt:h.heading)*be,Ae=(isFinite(me)?me:0)*be,Ht=Math.sin(k),Vt=Math.cos(k),Rt=Math.sin(Ae),$t=Math.cos(Ae),Et=f.px+_t*1.7*Jt,P=f.py+ct*1.7*Jt,w=f.pz-Lt*1.7*Jt;if(this.vX.set(Vt,0,Ht),this.vZ.set(-Ht*$t,-Rt,Vt*$t),this.vY.crossVectors(this.vZ,this.vX).normalize(),this.tmpM.makeBasis(this.vX,this.vY,this.vZ),this.tmpM.scale(this.vP.set(Jt,Jt,Jt)),this.tmpM.setPosition(Et,P,w),f.turret.matrix.copy(this.tmpM),f.turret.visible=!0,isFinite(qt)&&(a.gunLines==="all"||a.gunLines==="focus"&&f.focus)){let et=2e3,Y=Ht*$t,ft=Rt,st=Vt*$t;for(let Gt=25;Gt<=2e3;Gt+=25)if(P+ft*Gt<An(o.terrain,Et+Y*Gt,-w+st*Gt)){et=Gt;break}d.set(f.color);let pt=d.clone().multiplyScalar(.35);this.gunSeg.add(Et,P,w,Et+Y*et,P+ft*et,w-st*et,d,pt)}this.vP.set(f.px,f.py,f.pz).project(l);let H=this.container.clientWidth||800,j=this.container.clientHeight||600;f.onScreen=this.vP.z<1&&Math.abs(this.vP.x)<1.05&&Math.abs(this.vP.y)<1.05,f.sx=(this.vP.x*.5+.5)*H,f.sy=(-this.vP.y*.5+.5)*j}let p=f.trail,_=a.acTrail;if(_===0){p.mesh.visible=!1;continue}let M=g?Ne(u,t):u.n-1,v=0;_>0&&(v=Ne(u,Math.max(0,t-_*1e3))+(t-_*1e3>u.t[0]?1:0)),v=Math.min(v,M);let x=p.mat.uniforms;x.uRibbon.value=0,x.uWidth.value=(a.lineWidth||2)+(f.focus?1:0),x.uHead.value=(t-o.t0)/1e3,x.uFade.value=_>0?_:0,p.update(v,M,g?[f.px,f.py+.6,f.pz]:null,null,1)}return this.gunSeg.end(),e}updateShells(t){let e=this.session,n=this.settings,s=e.shots;this.shellSeg.begin(),this.mgSeg.begin();let r=this.impactPts.geometry.getAttribute("position"),o=this.impactPts.geometry.getAttribute("color"),a=0,l=0,c=this.headPts.geometry.getAttribute("position"),h=this.headPts.geometry.getAttribute("color");if(s&&n.ground&&(n.shells||n.mgRounds)){let d=n.shellKeep<0?1/0:n.shellKeep*1e3,f=n.shellKeep<0?-1/0:t-d-8e3,u=0,y=s.list.length;if(isFinite(f))for(;u<y;){let A=u+y>>1;s.list[A].t<f?u=A+1:y=A}let g=new wt,m=new wt,p=new wt(16777215),_=new wt(16765562),M=this.shellSeg.cap,v=this.mgSeg.cap,x=0,S=0;for(let A=u;A<s.list.length;A++){let R=s.list[A];if(R.t>t)break;if(R.n<2)continue;let E=R.cls==="mg";if(E?!n.mgRounds:!n.shells||R.cls!=="cannon")continue;let b=this.vis[R.unit];if(!b||this.playerHidden(b.u)||!n.ai&&b.u.player<0)continue;let T=t>=R.tEnd;if(T&&t-R.tEnd>d)continue;let L=E?this.mgSeg:this.shellSeg,I=T?(t-R.tEnd)/Math.max(1,Math.min(d,3e4)):0,D=T?Math.max(.25,1-I*.75):1;g.set(b.color),E?g.lerp(_,.55):g.lerp(p,R.kill?.55:.25),g.multiplyScalar(D),m.copy(g).multiplyScalar(.8);let V=(t-R.t)/s.dt,F=Math.min(R.n-1,Math.floor(V)),q=F+1;if(E?S+q>v:x+q>M)continue;let z=s.x,nt=s.y,it=s.z,at=R.p0;for(let Q=0;Q<F;Q++)L.add(z[at+Q],nt[at+Q],-it[at+Q],z[at+Q+1],nt[at+Q+1],-it[at+Q+1],m,g);let It=z[at+F],Bt=nt[at+F],$=it[at+F];if(F<R.n-1){let Q=V-F;It+=(z[at+F+1]-It)*Q,Bt+=(nt[at+F+1]-Bt)*Q,$+=(it[at+F+1]-$)*Q,L.add(z[at+F],nt[at+F],-it[at+F],It,Bt,-$,m,g),l<8192&&(c.setXYZ(l,It,Bt,-$),E?h.setXYZ(l,1,.82,.45):h.setXYZ(l,1,1,.92),l++)}if(E?S+=q:x+=q,T&&t-R.tEnd<1200&&a<4096&&(R.end==="ground"||R.end==="vehicle"||R.end==="aircraft")){let Q=at+R.n-1;r.setXYZ(a,z[Q],nt[Q]+.5,-it[Q]),R.end==="vehicle"||R.end==="aircraft"?g.set(R.kill?16728128:16777215):g.set(16756832),o.setXYZ(a,g.r,g.g,g.b),a++}}}this.shellSeg.end(),this.mgSeg.end(),this.impactPts.geometry.setDrawRange(0,a),r.needsUpdate=!0,o.needsUpdate=!0,this.headPts.geometry.setDrawRange(0,l),c.needsUpdate=!0,h.needsUpdate=!0}missileOf(t){let e=this.session,n=new Map,s="",r=0,o="";for(let a of e.launches){if(a.shooter!==t.id&&!(t.owner>=0&&a.shooterPlayer===t.owner))continue;let l=e.units[a.missile];if(!l||l.kind!=="missile")continue;let c=(n.get(l.name)||0)+1;n.set(l.name,c),c>r&&(!l.missile||l.missile.guidance!=="IR"||!s)&&(r=c,s=l.name,o=l.missile?l.missile.internalName:"")}return s?or(o,s):null}updateDlz(t,e){if(this.dlzSeg.begin(),this.dlzInfo=null,this.settings.dlz&&e&&e.shown&&e.u.kind==="aircraft"){let s=this.measure>=0?this.vis[this.measure]:null;if(!s||!s.shown||s.u.kind!=="aircraft"){let o=ei(e.u,t);if(s=null,o)for(let a of o.targets){let l=this.vis[a];if(l&&l.shown&&l.u.kind==="aircraft"){s=l;break}}}let r=s?this.missileOf(e.u):null;if(s&&r){let o=performance.now(),a=e.u.id+":"+s.u.id+":"+r.name;if(!this.dlzCache||this.dlzCache.key!==a||o-this.dlzCache.at>250){let f=ju(e.u,t),u=ju(s.u,t),y=e.px-s.px,g=e.py-s.py,m=e.pz-s.pz,p=td(s.u,t),_=Math.hypot(y,g,m),M=Math.hypot(p[0],p[1],p[2]),v=_>0&&M>0?Math.acos(Math.max(-1,Math.min(1,(p[0]*y+p[1]*g+p[2]*m)/(_*M))))*180/Math.PI:0,[x,S]=ka(r,e.py,f,s.py,u,v);this.dlzCache={key:a,at:o,rmax:x,rne:S,missile:r.name}}let l=this.dlzCache;this.dlzInfo={missile:l.missile,rmax:l.rmax,rne:l.rne,range:Math.hypot(e.px-s.px,e.pz-s.pz)};let c=new wt(e.color),h=c.clone().multiplyScalar(.6),d=(f,u,y)=>{if(f<=0)return;let g=96;for(let m=0;m<g;m++){if(y&&m%2)continue;let p=m/g*Math.PI*2,_=(m+1)/g*Math.PI*2;this.dlzSeg.add(e.px+f*Math.cos(p),e.py,e.pz+f*Math.sin(p),e.px+f*Math.cos(_),e.py,e.pz+f*Math.sin(_),u)}};d(l.rmax,h,!0),d(l.rne,c,!1)}}this.dlzSeg.end()}labelFor(t){let e=this.settings,n=t.u,s=this.session;if(n.kind==="missile")return n.name;let r=[],o=n.player>=0?s.playerBySlot.get(n.player):null;e.lblName&&o&&r.push(o.name),(e.lblType||!o)&&r.push(n.name);let a=[];return Fe(n,this.t,this.s),e.lblAlt&&n.kind!=="ground"&&a.push(le(this.s.y,e.units)),e.lblSpeed&&a.push(De(Fn(n.speed,this.s,n.n),e.units)),r.join(" \xB7 ")+(a.length?`
`+a.join("  "):"")}updateLabels(){let t=this.settings,e=performance.now(),n=e-this.lastLabelText>200;n&&(this.lastLabelText=e);let s=[];for(let a of["aircraft","ground","missile"])for(let l of this.byKind[a]){if(!l.mesh)continue;let c=l.shown&&l.onScreen;c&&(a==="missile"?c=t.missileLabels&&(t.labels==="all"||t.labels==="focus"&&l.focus):c=t.labels==="all"||t.labels==="focus"&&l.focus),c?s.push(l):l.label&&l.label.style.display!=="none"&&(l.label.style.display="none")}let r=a=>a.u.id===this.selected?0:a.focus?1:a.u.kind==="aircraft"||a.u.kind==="ground"&&a.u.player>=0?a.u.ai?3:2:a.u.kind==="ground"?5:4;s.sort((a,l)=>r(a)-r(l));let o=[];for(let a of s){(n||!a.labelText)&&(a.labelText=this.labelFor(a));let l=a.labelText.split(`
`),c=0;for(let p of l)c=Math.max(c,p.length);let h=a.u.id===this.notchRingTarget,d=a.sx+(h?this.mode==="3d"?116:82:12),f=a.sy-(h?112:8),u=d+c*6.6+4,y=f+l.length*14,g=!1;if(r(a)>1||a.u.kind==="missile"){for(let p=0;p<o.length;p+=4)if(d<o[p+2]&&u>o[p]&&f<o[p+3]&&y>o[p+1]){g=!0;break}}if(g){a.label&&a.label.style.display!=="none"&&(a.label.style.display="none");continue}if(o.push(d,f,u,y),!a.label){let p=document.createElement("div");p.className="lbl "+a.u.kind+(a.focus?" focus":""),p.addEventListener("click",_=>{this.onSelect(a.u.id,_.shiftKey),_.stopPropagation()}),this.labelLayer.appendChild(p),a.label=p}let m=a.label;m.style.display==="none"&&(m.style.display=""),m.style.transform=`translate(${Math.round(d)}px, ${Math.round(f)}px)`,m.style.color="#"+new wt(a.color).lerp(new wt(16777215),.45).getHexString(),m.textContent!==a.labelText&&(m.textContent=a.labelText)}}pick(t,e){let n=-1,s=18;for(let r of["aircraft","ground","missile"])for(let o of this.byKind[r]){if(!o.shown||!o.onScreen||!o.mesh)continue;let a=Math.hypot(o.sx-t,o.sy-e)+(r==="missile"?4:0);a<s&&(s=a,n=o.u.id)}return n}viewHeading(){if(this.mode==="2d")return 0;let t=new U;return this.camera.getWorldDirection(t),(Math.atan2(t.x,-t.z)*180/Math.PI+360)%360}};function le(i,t){return t==="aviation"?Math.round(i*3.28084/100)*100+" ft":i>=1e3?(i/1e3).toFixed(1)+" km":Math.round(i)+" m"}function De(i,t){return isFinite(i)?t==="aviation"?Math.round(i*1.94384)+" kt":Math.round(i*3.6)+" km/h":""}function pe(i,t){return t==="aviation"?(i/1852).toFixed(1)+" nm":(i/1e3).toFixed(1)+" km"}function td(i,t){let e=Ne(i,t),n=Math.max(0,e-1),s=Math.min(i.n-1,e+1),r=(i.t[s]-i.t[n])/1e3;return r>0?[(i.x[s]-i.x[n])/r,(i.y[s]-i.y[n])/r,-(i.z[s]-i.z[n])/r]:[0,0,0]}function ju(i,t){let e=td(i,t);return Math.hypot(e[0],e[1],e[2])}function fx(i,t,e,n){let s=Math.min(n-1,t+1),r=i[t],o=i[s];if(!isFinite(r))return o;if(!isFinite(o))return r;let a=(o-r+540)%360-180;return r+a*e}var re={blue:"#2a78d6",orange:"#eb6834",aqua:"#1baf7a",ink:"#e6eaf0",ink2:"#a9b3c2",ink3:"#7b8696",grid:"#2f3948",yellow:"#ffe14d"};function Mn(i,t){let e=document.createElement("div");if(e.className="chartBox",t.legend!==!1&&t.series.length>1){let d=document.createElement("div");d.className="legendRow";for(let f of t.series){let u=document.createElement("span"),y=document.createElement("i");y.style.background=f.color,f.dashed&&(y.className="dash"),u.append(y,document.createTextNode(f.name)),d.appendChild(u)}e.appendChild(d)}let n=document.createElement("canvas");n.style.height=(t.height||120)+"px",e.appendChild(n);let s=document.createElement("div");s.className="readout",e.appendChild(s),i.appendChild(e);let r=70,o=10,a=8,l=20,c=null,h=d=>{let f=window.devicePixelRatio||1,u=n.clientWidth,y=n.clientHeight;if(!u)return;(n.width!==Math.round(u*f)||n.height!==Math.round(y*f))&&(n.width=Math.round(u*f),n.height=Math.round(y*f));let g=n.getContext("2d");g.setTransform(f,0,0,f,0,0),g.clearRect(0,0,u,y);let m=t.yMin,p=t.yMax;if(m===void 0||p===void 0){let T=1/0,L=-1/0;for(let I of t.series)for(let D of I.pts)isFinite(D[1])&&(T=Math.min(T,D[1]),L=Math.max(L,D[1]));for(let I of t.bands||[])T=Math.min(T,I.y0),L=Math.max(L,I.y1);isFinite(T)||(T=0,L=1),m===void 0&&(m=T),p===void 0&&(p=L)}p-m<1e-9&&(p=m+1);let _=(p-m)*.06,M=m-(t.yMin===void 0?_:0),v=p+(t.yMax===void 0?_:0),x=T=>r+(T-t.x0)/Math.max(1e-9,t.x1-t.x0)*(u-r-o),S=T=>a+(1-(T-M)/(v-M))*(y-a-l);c={X:x,Y:S,w:u,h:y,ix:T=>t.x0+(T-r)/(u-r-o)*(t.x1-t.x0)};for(let T of t.bands||[]){g.fillStyle=T.color;let L=S(Math.min(v,T.y1)),I=S(Math.max(M,T.y0));g.fillRect(r,L,u-r-o,I-L)}g.strokeStyle=re.grid,g.lineWidth=1,g.fillStyle=re.ink3,g.font="11px Segoe UI, system-ui, sans-serif";let A=t.yFmt||(T=>String(Math.round(T))),R=T=>A(Math.abs(T)<1e-9?0:T);for(let T of[M+(v-M)*.05,(M+v)/2,v-(v-M)*.05])g.beginPath(),g.moveTo(r,Math.round(S(T))+.5),g.lineTo(u-o,Math.round(S(T))+.5),g.stroke(),g.textAlign="right",g.fillText(R(T),r-5,S(T)+4);t.zeroLine&&M<0&&v>0&&(g.strokeStyle=re.ink3,g.beginPath(),g.moveTo(r,S(0)),g.lineTo(u-o,S(0)),g.stroke());let E=t.xFmt||(T=>String(Math.round(T)));g.textAlign="left",g.fillText(E(t.x0),r,y-5),g.textAlign="right",g.fillText(E(t.x1),u-o,y-5);for(let T of t.markers||[]){let L=Math.round(x(T.x))+.5;L<r||L>u-o||(g.strokeStyle=T.color,g.setLineDash([3,3]),g.beginPath(),g.moveTo(L,a),g.lineTo(L,y-l),g.stroke(),g.setLineDash([]))}for(let T of t.series){g.strokeStyle=T.color,g.lineWidth=T.width||2,g.lineJoin="round",T.dashed&&g.setLineDash([5,4]),g.beginPath();let L=!0,I=0;for(let D of T.pts){if(!isFinite(D[1])){L=!0;continue}let V=x(D[0]),F=S(Math.max(M,Math.min(v,D[1])));L?(g.moveTo(V,F),L=!1):(T.step&&g.lineTo(V,I),g.lineTo(V,F)),I=F}g.stroke(),g.setLineDash([])}let b=d!==null?d:t.cursorX;if(b!=null&&b>=t.x0&&b<=t.x1&&(g.strokeStyle="rgba(255,255,255,.55)",g.lineWidth=1,g.beginPath(),g.moveTo(x(b)+.5,a),g.lineTo(x(b)+.5,y-l),g.stroke()),d!==null){let T=[E(d)];for(let I of t.series){let D=null;for(let V of I.pts)if(V[0]<=d)D=V;else break;D&&isFinite(D[1])&&T.push(I.name+" "+R(D[1]))}let L=(t.markers||[]).filter(I=>Math.abs(x(I.x)-x(d))<4).map(I=>I.label);s.textContent=T.concat(L).join(" \xB7 ")}else s.textContent=""};return n.addEventListener("mousemove",d=>{if(!c)return;let f=n.getBoundingClientRect(),u=c.ix(d.clientX-f.left);h(Math.max(t.x0,Math.min(t.x1,u)))}),n.addEventListener("mouseleave",()=>h(null)),t.onClick&&(n.style.cursor="pointer",n.addEventListener("click",d=>{if(!c)return;let f=n.getBoundingClientRect();t.onClick(c.ix(d.clientX-f.left))})),requestAnimationFrame(()=>h(null)),new ResizeObserver(()=>h(null)).observe(n),n}function ed(i,t,e,n=re.blue){let s=document.createElement("div");s.className="barList";for(let r of t){let o=document.createElement("div");o.className="barRow";let a=document.createElement("span");a.className="bl",a.textContent=r.label;let l=document.createElement("div");l.className="bt";let c=document.createElement("div");if(c.className="bf",c.style.width=Math.max(0,Math.min(100,r.value/e*100))+"%",c.style.background=n,l.appendChild(c),r.compare!==void 0){let d=document.createElement("div");d.className="bc",d.style.left=Math.max(0,Math.min(100,r.compare/e*100))+"%",l.appendChild(d)}let h=document.createElement("span");h.className="bv",h.textContent=r.text||String(r.value),o.append(a,l,h),s.appendChild(o)}i.appendChild(s)}var Mc=null;function za(i=!1){return(!Mc||i)&&(Mc=fetch("/api/library").then(t=>t.ok?t.json():{matches:[]}).catch(()=>({matches:[]}))),Mc}function lr(i){let t=/^([A-Za-z]+[- ]?\d+)/.exec(i||"");return t?t[1].toUpperCase().replace(" ","-"):(i||"").toUpperCase()}function Ha(i,t){let e=[];for(let n of i.matches||[]){if(t&&!t.has(n.id))continue;let s=new Map;for(let r of n.players||[])s.set(r.slot,String(r.name||"").toLowerCase());for(let r of n.shots||[])r.range==null||r.aspect==null||r.shooterAlt==null||r.targetAlt==null||!["kill","miss","close"].includes(r.outcome)||r.reason==="target_down"||e.push({match:n.id,t:r.t,model:r.model,guidance:r.guidance,range:r.range,aspect:r.aspect,shooterAlt:r.shooterAlt,targetAlt:r.targetAlt,shooterMach:r.shooterMach??.9,targetMach:r.targetMach??.9,targetAgl:r.targetAgl??null,rangeRatio:r.rangeRatio??null,rmax:r.rmax??null,rne:r.rne??null,multipath:r.multipath||0,notch:!!r.notch,locked:!!r.locked,outcome:r.outcome,reason:r.reason||"",grade:r.grade,shooterSlot:r.shooterSlot,targetSlot:r.targetSlot,kill:r.outcome==="kill",shooterName:s.get(r.shooterSlot)||""})}return e}function Va(i,t,e){if(i==="all")return null;let n=new Set,s=(t||"").trim().toLowerCase();if(s&&n.add(s),i==="squad")for(let r of(e||"").split(",")){let o=r.trim().toLowerCase();o&&n.add(o)}return n}function px(i,t){if(t===0)return[0,1];let e=1.645,n=i/t,s=1+e*e/t,r=(n+e*e/(2*t))/s,o=e*Math.sqrt(n*(1-n)/t+e*e/(4*t*t))/s;return[Math.max(0,r-o),Math.min(1,r+o)]}function cr(i,t,e,n){let s=lr(t.model),r=p=>!(e&&p.match===e.match&&Math.abs(p.t-e.t)<1);n&&(i=i.filter(p=>n.has(p.shooterName)));let o=i.filter(p=>p.model===t.model&&r(p)),a=t.model;if(o.length<25&&(o=i.filter(p=>lr(p.model)===s&&r(p)),a=s+" family"),o.length<25&&t.guidance&&(o=i.filter(p=>p.guidance===t.guidance&&r(p)),a="all "+t.guidance+" missiles"),o.length<8)return null;let l=(p,_)=>_??(p!=null&&p<60?1:0),c=l(t.targetAgl,t.multipath),h=p=>{let _=p.multipath!=null?p.multipath:l(p.targetAgl,void 0);return Math.hypot((p.range-t.range)/8e3,(p.aspect-t.aspect)/40,(p.shooterAlt-t.shooterAlt)/3e3,(p.targetAlt-t.targetAlt)/3e3,(p.targetMach-t.targetMach)/.3,(p.shooterMach-t.shooterMach)/.3)+(t.guidance!=="IR"?1.5*Math.abs(_-c):0)},d=o.map(p=>[h(p),p]).sort((p,_)=>p[0]-_[0]),f=Math.min(30,Math.max(8,Math.round(o.length/4))),u=d.slice(0,f).map(p=>p[1]),y=u.filter(p=>p.kill).length,[g,m]=px(y,u.length);return{pk:y/u.length,n:u.length,lo:g,hi:m,pool:a+(n?" (your shots)":""),poolSize:o.length,neighbours:u}}function K(i,t="",e=""){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}var mx={good:"\u2713 Good",fair:"! Fair",poor:"\u2715 Poor",unknown:"? Unknown"};function nd(i){return K("span","chip g-"+(i||"unknown"),mx[i]||i)}function bn(i){return i==null?"\u2014":Math.round(i*100)+"%"}function gx(i){return i==null?"none":i.toFixed(1)+" s"}var yx=[["report","Report card"],["shots","My shots"],["incoming","Shots at me"],["deaths","Deaths"],["engage","Engagements"],["position","Threats & position"]],Ga=class{constructor(t,e){W(this,"host");W(this,"root");W(this,"body");W(this,"picker");W(this,"ana",null);W(this,"anaFor","");W(this,"slot",-1);W(this,"tab","report");W(this,"lib",null);this.root=t,this.host=e}async open(){let t=this.host.ses();if(t){if(this.root.hidden=!1,this.anaFor!==t.id){this.root.innerHTML="",this.root.appendChild(K("div","pageMsg","Analysing the match\u2026 (the first time takes a few seconds)"));try{let e=await fetch("/api/analysis/"+encodeURIComponent(t.id));if(!e.ok)throw new Error(await e.text());this.ana=await e.json(),this.anaFor=t.id}catch(e){this.root.innerHTML="",this.root.appendChild(K("div","pageMsg","Could not analyse this match: "+(e&&e.message||e)));return}this.slot=this.host.meSlot(),!this.ana.players.some(e=>e.slot===this.slot)&&this.ana.players.length&&(this.slot=this.ana.players[0].slot)}this.lib||za().then(e=>{this.lib=Ha(e),!this.root.hidden&&this.tab==="shots"&&this.render()}),this.build()}}close(){this.root.hidden=!0}invalidate(){this.anaFor=""}player(){return this.ana.players.find(t=>t.slot===this.slot)}unit(t){let e=this.host.ses();return e&&t>=0&&e.units[t]||null}title(t){let e=this.unit(t);return e?this.host.unitTitle(e):"?"}clock(t){return je(t-this.ana.t0)}watchBtn(t,e,n,s=!0){let r=K("button","watch","\u25B6 "+t);return r.onclick=o=>{o.stopPropagation(),this.host.watch(e,n,s)},r}build(){let t=this.root;t.innerHTML="";let e=K("div","pageHead");e.appendChild(K("div","pageTitle","Debrief")),this.picker=document.createElement("select");let n=this.host.ses(),s=[...this.ana.players].sort((a,l)=>a.team-l.team||a.name.localeCompare(l.name));for(let a of s){let l=document.createElement("option");l.value=String(a.slot),l.textContent=a.name+" \u2014 "+(a.vehicles||[]).join(", ")+(a.slot===this.host.meSlot()?"  (me)":""),this.picker.appendChild(l)}this.picker.value=String(this.slot),this.picker.onchange=()=>{this.slot=Number(this.picker.value),this.render()},e.appendChild(this.picker);let r=K("div","pageTabs");for(let[a,l]of yx){let c=K("button",a===this.tab?"on":"",l);c.dataset.tab=a,c.onclick=()=>{this.tab=a;for(let h of Array.from(r.children))h.classList.toggle("on",h.dataset.tab===a);this.render()},r.appendChild(c)}e.appendChild(r);let o=K("button","back","\u2190 Back to replay");o.onclick=()=>this.host.watch(-1,-1,!1),e.appendChild(o),t.appendChild(e),this.body=K("div","pageBody"),t.appendChild(this.body),this.render()}render(){let t=this.body;t.innerHTML="",t.scrollTop=0;let e=this.player();if(!e){t.appendChild(K("div","pageMsg","No data for this player."));return}for(let n of this.ana.notes||[])t.appendChild(K("div","note",n));switch(this.tab){case"report":this.report(t,e);break;case"shots":this.shots(t,e);break;case"incoming":this.incoming(t,e);break;case"deaths":this.deaths(t,e);break;case"engage":this.engagements(t,e);break;case"position":this.position(t,e);break}}report(t,e){let n=e.summary,s=this.host.settings.units,r=K("div","tiles"),o=(l,c,h="")=>{let d=K("div","tile");d.append(K("span","",l),K("b","",c)),h&&d.appendChild(K("small","",h)),r.appendChild(d)};o("Kills / deaths",(n.kills||0)+" / "+(n.deaths||0),n.teamKills?n.teamKills+" team kill"+(n.teamKills>1?"s":""):""),o("Missiles fired",String(n.shots||0),(n.missileKills||0)+" killed"),o("Shot quality",(n.shotsGood||0)+" \u2713  "+(n.shotsFair||0)+" !  "+(n.shotsPoor||0)+" \u2715","good \xB7 fair \xB7 poor"),o("Missiles at you",String(n.missilesAtMe||0),n.missilesAtMe?bn(n.missilesSurvivedShare)+" survived":""),o("Reaction to launches",n.avgReactionS!=null?n.avgReactionS.toFixed(1)+" s":"\u2014","median"+(n.noReaction?" \xB7 "+n.noReaction+" with no reaction":"")),o("Notch held",bn(n.avgNotchShare),"of the critical time, radar missiles"),o("Engagements",String(n.engagements||0),(n.engagementsWon||0)+" won \xB7 "+(n.engagementsLost||0)+" lost \xB7 first shot "+bn(n.firstShotShare)),o("Average altitude",n.meanAltM!=null?le(n.meanAltM,s):"\u2014"),o("Flying alone",bn(n.aloneShare),"no teammate within 20 km"),n.shots&&o("Average direct range",n.avgShotRangeM!=null?pe(n.avgShotRangeM,s):"\u2014",n.shotsWithRange+" of "+n.shots+" launches with range"+(n.avgRangeRatio!=null?" \xB7 "+Math.round(n.avgRangeRatio*100)+"% of horizontal max":"")),t.appendChild(r),t.appendChild(K("h3","","Biggest mistakes"));let a=e.mistakes||[];a.length||t.appendChild(K("div","muted","Nothing flagged in this match."));for(let l of a.slice(0,3))t.appendChild(this.mistakeCard(l,!0));if(a.length>3){t.appendChild(K("h3","","Everything else flagged"));for(let l of a.slice(3))t.appendChild(this.mistakeCard(l,!1))}t.appendChild(K("p","fine","Shot grades use an estimated launch envelope from the game's missile data and the multipath and notch rules from the game files. Miss reasons and reactions are worked out from the recording, not recorded by the game."))}mistakeCard(t,e){let n=K("div","mistake"+(e?" big":"")+" sev"+t.severity);return n.appendChild(K("div","mt",this.clock(t.t))),n.appendChild(K("div","mx",t.text)),t.select>=0&&n.appendChild(this.watchBtn("Watch",t.t-5e3,t.select)),n}shots(t,e){let n=(e.shots||[]).map(a=>this.ana.shots[a]);if(!n.length){t.appendChild(K("div","muted",this.ana.hasShots?"No missiles fired.":"No shot records in this file."));return}t.appendChild(K("p","fine","The bar shows horizontal range. Green is inside the estimated no-escape range, amber means the target can still outrun it, and red is beyond maximum range. Hover for direct range. Historical Pk is the share of similar shots that killed."));let s=K("div","tbl shots"),r=K("div","tr th");for(let a of["Time","Missile","Target","Range vs envelope","Aspect","Alt you / target","Target above ground","Pk (history)","Grade","Result"])r.appendChild(K("div","",a));s.appendChild(r);let o=this.host.settings.units;for(let a of n){let l=K("div","tr click");l.appendChild(K("div","num",this.clock(a.t))),l.appendChild(K("div","",a.model)),l.appendChild(K("div","",a.target>=0?this.title(a.target):"not identified")),l.appendChild(this.rangeBar(a)),l.appendChild(K("div","num",a.aspectDeg!=null?a.aspectDeg+"\xB0 "+(a.aspectDeg<60?"hot":a.aspectDeg>120?"cold":"beam"):"\u2014")),l.appendChild(K("div","num",a.shooterAltM!=null?le(a.shooterAltM,o)+" / "+le(a.targetAltM,o):"\u2014"));let c=K("div","num",a.targetAglM!=null?le(Math.max(0,a.targetAglM),o):"\u2014");a.multipathLaunch>0&&c.appendChild(K("span","tag warn","multipath")),l.appendChild(c),l.appendChild(this.pkCell(a));let h=K("div","");h.appendChild(nd(a.grade)),l.appendChild(h),l.appendChild(K("div","res "+(a.outcome==="kill"?"kill":""),this.outcome(a)));let d=K("div","detail");d.hidden=!0,l.onclick=()=>{d.hidden=!d.hidden,!d.hidden&&!d.childElementCount&&this.shotDetail(d,a)},s.append(l,d)}t.appendChild(s)}outcome(t){if(t.outcome==="kill")return"Kill";let e={target_down:"target already down",decoyed:"decoyed",out_of_energy:"out of energy",no_lock:"never locked",lost_lock:"lost the target"};return t.outcome==="close"?"Close pass, no kill":t.outcome==="miss"?"Miss"+(e[t.reason]?" \u2014 "+e[t.reason]:""):"Unknown"}rangeBar(t){let e=K("div","rb");if(t.rangeM==null)return e.textContent="\u2014",e;let n=this.host.settings.units;if(!t.rmaxM)return e.textContent=pe(t.rangeM,n)+" (no envelope)",e;let s=Math.max(t.horizontalRangeM,t.rmaxM)*1.1,r=K("div","rbar"),o=(l,c,h)=>{let d=K("div","rs "+h);d.style.left=l/s*100+"%",d.style.width=Math.max(0,c-l)/s*100+"%",r.appendChild(d)};o(0,t.rneM||0,"ok"),o(t.rneM||0,t.rmaxM,"mid"),o(t.rmaxM,s,"bad");let a=K("div","rdot");return a.style.left=t.horizontalRangeM/s*100+"%",r.appendChild(a),e.append(r,K("span","rtxt",pe(t.horizontalRangeM,n)+" \xB7 max "+pe(t.rmaxM,n)+" \xB7 NEZ "+pe(t.rneM||0,n))),e.title="Direct range "+pe(t.rangeM,n),e}pkFor(t,e="all"){if(!this.lib||t.rangeM==null||t.aspectDeg==null||t.shooterAltM==null||t.targetAltM==null)return null;let n=this.host.settings;return cr(this.lib,{model:t.model,guidance:t.guidance,range:t.rangeM,aspect:t.aspectDeg,shooterAlt:t.shooterAltM,targetAlt:t.targetAltM,shooterMach:t.shooterMach??.9,targetMach:t.targetMach??.9,targetAgl:t.targetAglM,multipath:t.multipathLaunch??void 0},{match:this.ana.session,t:t.t},Va(e,n.me,n.wingmen))}pkCell(t){let e=K("div","num");if(!this.lib)return e.textContent="\u2026",e;let n=this.pkFor(t);return n?(e.textContent=Math.round(n.pk*100)+"%",e.title="Based on "+n.n+" similar shots ("+n.pool+"); 90% range "+Math.round(n.lo*100)+"\u2013"+Math.round(n.hi*100)+"%",n.pk<.15&&e.classList.add("bad"),e):(e.textContent="too few shots",e.className="muted",e)}factors(t,e){let n=K("ul","factors");for(let s of e||[]){let r=K("li","g-"+s.grade);r.append(K("span","fi",s.grade==="good"?"\u2713":s.grade==="fair"?"!":"\u2715"),document.createTextNode(" "+s.text)),n.appendChild(r)}t.appendChild(n)}shotDetail(t,e){let n=this.host.settings.units,s=K("div","cols"),r=K("div");r.appendChild(K("h4","","Why this grade")),this.factors(r,e.factors),e.targetGuessed&&r.appendChild(K("div","fine","The replay does not say what this missile was fired at; the target shown is a guess from its flight path (right about 9 times in 10).")),e.multipathTerminal>0&&e.targetAglMinM!=null&&r.appendChild(K("div","fine","Target's lowest height during the last 10 s of the flight: "+le(Math.max(0,e.targetAglMinM),n)));let o=this.pkFor(e);o&&r.appendChild(K("div","fine","Pk from history: "+Math.round(o.pk*100)+"% ("+o.n+" similar shots from "+o.pool+", 90% range "+Math.round(o.lo*100)+"\u2013"+Math.round(o.hi*100)+"%)"));for(let[d,f]of[["self","your own shots"],["squad","your and your wingman's shots"]]){if(d==="squad"&&!(this.host.settings.wingmen||"").trim())continue;let u=this.pkFor(e,d);u&&r.appendChild(K("div","fine","Pk from "+f+": "+Math.round(u.pk*100)+"% ("+u.n+" similar shots"+(o?"; everyone: "+Math.round(o.pk*100)+"%":"")+")"))}let a=K("div");a.appendChild(K("h4","","After the launch"));let l=K("div","kv2"),c=(d,f)=>{l.append(K("span","",d),K("b","",f))};c("Lock held (until the missile went active)",bn(e.supportShare)),c("Most you turned away from the target (crank)",e.maxOffAngleDeg!=null?e.maxOffAngleDeg+"\xB0":"\u2014"),c("Your distance to the target when the missile went active",e.distAtActiveM!=null?pe(e.distAtActiveM,n):"\u2014"),c("Your distance to the target when the missile arrived",e.distAtEndM!=null?pe(e.distAtEndM,n):"\u2014"),c("You turned away (cold)",e.shooterTurnedColdT!=null?"+"+((e.shooterTurnedColdT-e.t)/1e3).toFixed(0)+" s after launch":"no"),c("Missile speed at the end",e.endSpeedMs!=null?De(e.endSpeedMs,n):"\u2014"),c("Closest pass",e.missDistanceM!=null?Math.round(e.missDistanceM)+" m":"\u2014"),a.appendChild(l),s.append(r,a),t.appendChild(s),t.appendChild(K("h4","","Missile energy")),this.energyChart(t,e);let h=K("div","btnRow");h.append(this.watchBtn("Watch the launch",e.t-3e3,e.missile),this.watchBtn("Watch the end",(e.tClosest||this.unit(e.missile)?.tEnd||e.t)-6e3,e.missile)),t.appendChild(h)}energyChart(t,e){if(!this.host.ses())return;let n=this.unit(e.missile),s=e.target>=0?this.unit(e.target):null;if(!n||n.n<3){t.appendChild(K("div","muted","No track for this missile."));return}let r=this.host.settings.units,o=y=>r==="aviation"?y*1.94384:y*3.6,a=[],l=[],c=[],h=NaN,d=Math.max(1,Math.floor(n.n/200)),f=(y,g)=>{let m=Ne(y,g);return[y.x[m],y.y[m],y.z[m]]};for(let y=0;y<n.n;y+=d){let g=n.t[y],m=(g-n.tStart)/1e3,p=Math.max(0,y-3),_=Math.min(n.n-1,y+3),M=(n.t[_]-n.t[p])/1e3,v=n.speed?n.speed[y]:M>0?Math.hypot(n.x[_]-n.x[p],n.y[_]-n.y[p],n.z[_]-n.z[p])/M:NaN;if(a.push([m,o(v)]),s&&g>=s.tStart&&g<=s.tEnd&&M>0){let x=Ne(s,g);l.push([m,o(s.speed?s.speed[x]:NaN)]);let S=f(s,n.t[p]),A=f(s,n.t[_]),R=Math.hypot(S[0]-n.x[p],S[1]-n.y[p],S[2]-n.z[p]),E=Math.hypot(A[0]-n.x[_],A[1]-n.y[_],A[2]-n.z[_]),b=(R-E)/M;c.push([m,o(b)]),b<0&&isNaN(h)&&m>3&&(h=m)}}let u=[];e.activeT!=null&&u.push({x:(e.activeT-n.tStart)/1e3,label:"seeker active",color:re.ink2}),isNaN(h)||u.push({x:h,label:"stopped closing",color:re.orange}),Mn(t,{x0:0,x1:(n.tEnd-n.tStart)/1e3,height:140,zeroLine:!0,markers:u,series:[{name:"Missile speed",color:re.blue,pts:a},{name:"Target speed",color:re.ink3,pts:l,dashed:!0},{name:"Closing speed",color:re.aqua,pts:c}],xFmt:y=>y.toFixed(0)+" s",yFmt:y=>Math.round(y)+(r==="aviation"?" kt":" km/h")})}incoming(t,e){let n=e.incoming||[];if(!n.length){t.appendChild(K("div","muted","No missiles were identified as fired at this player."));return}t.appendChild(K("p","fine","Reaction = first turn of more than 30\xB0, dive of more than 600 m or countermeasure after the launch. Notch = your speed toward or away from the radar inside \xB120 m/s (game radars filter a 40 m/s band of ground-clutter speeds) while the radar looks down at you."));let s=K("div","tbl inc"),r=K("div","tr th");for(let a of["Time","Missile","From","Range / aspect","Reaction","Notch held","Chaff / flares","Grade","Result"])r.appendChild(K("div","",a));s.appendChild(r);let o=this.host.settings.units;for(let a of n){let l=K("div","tr click");l.appendChild(K("div","num",this.clock(a.t))),l.appendChild(K("div","",a.model+(a.guidance?" ("+a.guidance+")":""))),l.appendChild(K("div","",a.shooter>=0?this.title(a.shooter):"?")),l.appendChild(K("div","num",(a.rangeM!=null?pe(a.rangeM,o):"\u2014")+(a.aspectDeg!=null?" \xB7 "+a.aspectDeg+"\xB0":""))),l.appendChild(K("div","num",a.reactionS!=null?a.reactionS.toFixed(1)+" s ("+a.reactionKind+")":"none")),l.appendChild(K("div","num",a.notchApplies?bn(a.notchShare):"n/a (IR)"));let c=(a.cms||[]).filter(u=>u.type==="chaff").length,h=(a.cms||[]).length-c;l.appendChild(K("div","num",c+" / "+h+(a.chaffInNotch?" \xB7 "+a.chaffInNotch+" chaff in notch":"")));let d=K("div","");d.appendChild(nd(a.grade)),l.appendChild(d),l.appendChild(K("div","res "+(a.killedMe?"dead":""),a.killedMe?"Killed you":this.outcome(a)));let f=K("div","detail");f.hidden=!0,l.onclick=()=>{f.hidden=!f.hidden,!f.hidden&&!f.childElementCount&&this.incomingDetail(f,a)},s.append(l,f)}t.appendChild(s)}incomingDetail(t,e){let n=K("div","cols"),s=K("div");s.appendChild(K("h4","","Your defence")),this.factors(s,e.factors),e.shooterLOS===!1&&s.appendChild(K("div","fine","Terrain was between you and the shooter at launch."));let r=K("div");r.appendChild(K("h4","","Timeline"));let o=K("div","kv2"),a=(c,h)=>{o.append(K("span","",c),K("b","",h))};if(a("Seeker went active",e.activeT!=null?"+"+((e.activeT-e.t)/1e3).toFixed(1)+" s":"\u2014"),a("Seeker lost you",e.lostT!=null?"+"+((e.lostT-e.t)/1e3).toFixed(1)+" s":"no"),a("Missile ended","+"+((e.tEnd-e.t)/1e3).toFixed(1)+" s"),a("Countermeasures",(e.cms||[]).map(c=>c.type+" +"+((c.t-e.t)/1e3).toFixed(1)).join(", ")||"none"),r.appendChild(o),n.append(s,r),t.appendChild(n),e.notchApplies&&e.notchSeries&&e.notchSeries.length){t.appendChild(K("h4","","Notch meter \u2014 your speed toward (\u2212) or away from (+) the radar"));let c=[],h=[];for(let u of e.notchSeries){let y=(u[0]-e.t)/1e3;c.push([y,u[2]?u[1]:NaN]),h.push([y,u[2]?NaN:u[1]])}let d=[];for(let u of e.cms||[])d.push({x:(u.t-e.t)/1e3,label:u.type,color:u.type==="chaff"?re.aqua:re.yellow});e.activeT!=null&&d.push({x:(e.activeT-e.t)/1e3,label:"seeker active",color:re.ink}),e.lostT!=null&&d.push({x:(e.lostT-e.t)/1e3,label:"seeker lost you",color:re.aqua});let f=Math.max(80,...e.notchSeries.map(u=>Math.min(400,Math.abs(u[1]))));Mn(t,{x0:0,x1:(e.notchSeries[e.notchSeries.length-1][0]-e.t)/1e3,height:170,yMin:-f,yMax:f,zeroLine:!0,markers:d,bands:[{y0:-40,y1:40,color:"rgba(27,175,122,.10)"},{y0:-20,y1:20,color:"rgba(27,175,122,.22)"}],series:[{name:"Radar looking down at you (notch possible)",color:re.blue,pts:c},{name:"Radar looking up at you (no notch)",color:re.ink3,pts:h,dashed:!0}],xFmt:u=>"+"+u.toFixed(0)+" s",yFmt:u=>Math.round(u)+" m/s",onClick:u=>this.host.seek(e.t+u*1e3)}),t.appendChild(K("div","fine","Dark green band: inside the notch (\xB120 m/s). Light band: \xB140 m/s. Click the chart to jump there in the replay."))}let l=K("div","btnRow");l.append(this.watchBtn("Watch from the launch",e.t-3e3,e.missile),this.watchBtn("Watch the end",e.tEnd-8e3,e.missile)),t.appendChild(l)}deaths(t,e){let n=e.deaths||[];if(!n.length){t.appendChild(K("div","muted","No deaths in this match."));return}let s=this.host.settings.units;for(let r of n){let o=K("div","card"),a=K("div","cardHead");a.append(K("span","mt",this.clock(r.t)),K("b","",r.crash?"Crashed / no recorded killer":"Killed by "+(r.killerName||"?")+(r.weapon?" \u2014 "+r.weapon:""))),a.appendChild(this.watchBtn("Watch the last 30 s",r.t-3e4,r.unit)),r.missile>=0&&a.appendChild(this.watchBtn("Follow the missile",r.t-15e3,r.missile)),o.appendChild(a);let l=K("div","tags");for(let d of r.tags||[])l.appendChild(K("span","tag",d));o.appendChild(l);let c=K("div","kv2 four"),h=(d,f)=>{c.append(K("span","",d),K("b","",f))};if(h("Altitude",r.altM!=null?le(r.altM,s)+(r.aglM!=null?" ("+le(Math.max(0,r.aglM),s)+" above ground)":""):"\u2014"),h("Speed",r.speedMs!=null?De(r.speedMs,s)+" \xB7 Mach "+(r.mach??0).toFixed(2):"\u2014"),h("In the last 30 s",(r.altLost30M!=null?(r.altLost30M>=0?"lost ":"gained ")+le(Math.abs(r.altLost30M),s):"")+(r.speedLost30Ms!=null?", "+(r.speedLost30Ms>=0?"lost ":"gained ")+De(Math.abs(r.speedLost30Ms),s):"")),h("Radar locks on you (last 30 s)",(r.lockedBy||[]).join(", ")||"none"),h("Missiles at you (last minute)",String(r.missilesAt60||0)),h("Reaction to the killing missile",r.missile>=0?gx(r.reactionS):"\u2014"),h("Notch held",r.missile>=0?bn(r.notchShare):"\u2014"),h("Nearest teammate",r.nearestTeammateKm!=null&&r.nearestTeammateKm>=0?pe(r.nearestTeammateKm*1e3,s):"none alive"),h("Enemies within 20 km",String(r.enemiesWithin20)),o.appendChild(c),r.series&&r.series.length>2){let d=K("div","cols"),f=K("div"),u=K("div");f.appendChild(K("div","cap","Altitude, last 30 s")),u.appendChild(K("div","cap","Speed, last 30 s"));let y=(r.series[0][0]-r.t)/1e3;Mn(f,{x0:y,x1:0,height:90,legend:!1,series:[{name:"Altitude",color:re.blue,pts:r.series.map(g=>[(g[0]-r.t)/1e3,g[1]])}],xFmt:g=>g.toFixed(0)+" s",yFmt:g=>le(g,s)}),Mn(u,{x0:y,x1:0,height:90,legend:!1,series:[{name:"Speed",color:re.blue,pts:r.series.map(g=>[(g[0]-r.t)/1e3,g[2]])}],xFmt:g=>g.toFixed(0)+" s",yFmt:g=>De(g,s)}),d.append(f,u),o.appendChild(d)}t.appendChild(o)}}engagements(t,e){let n=e.engagements||[];if(!n.length){t.appendChild(K("div","muted","No engagements (no shots, kills or deaths against an enemy)."));return}t.appendChild(K("p","fine","One row per enemy you exchanged shots with. Energy = altitude plus the height your speed is worth (h + v\xB2/2g): more energy means more missile range and more room to defend."));let s=this.host.settings.units,r=K("div","tbl eng"),o=K("div","tr th");for(let a of["Start","Enemy","First shot","Energy at first shot","Shots you / they","Result",""])o.appendChild(K("div","",a));r.appendChild(o);for(let a of n){let l=K("div","tr");l.appendChild(K("div","num",this.clock(a.start))),l.appendChild(K("div","",(a.opponentNames||[]).join(", "))),l.appendChild(K("div","",a.firstShotT!=null?(a.firstShotByMe?"You":"They")+" at "+(a.firstShotRangeM!=null?pe(a.firstShotRangeM,s):"?"):"\u2014"));let c="\u2014";if(a.myEnergyM!=null&&a.theirEnergyM!=null){let u=a.myEnergyM-a.theirEnergyM;c=(u>=0?"+":"\u2212")+le(Math.abs(u),s)+" "+(u>=0?"more":"less")+" than them",a.altDiffM!=null&&(c+=" (alt "+(a.altDiffM>=0?"+":"\u2212")+le(Math.abs(a.altDiffM),s)+", speed "+(a.speedDiffMs>=0?"+":"\u2212")+De(Math.abs(a.speedDiffMs),s)+")")}l.appendChild(K("div","num",c)),l.appendChild(K("div","num",(a.myShots||[]).length+" / "+(a.theirShots||[]).length)),l.appendChild(K("div","res "+(a.result==="won"?"kill":a.result==="lost"?"dead":""),a.result));let h=this.host.ses()?.playerBySlot.get(this.slot),d=-1;if(h)for(let u of h.units){let y=this.unit(u);y&&a.start>=y.tStart-1e3&&a.start<=y.tEnd&&(d=u)}let f=K("div","");f.appendChild(this.watchBtn("Watch",(a.firstShotT??a.start)-8e3,d)),l.appendChild(f),r.appendChild(l)}t.appendChild(r)}position(t,e){let n=e.threat,s=this.host.settings.units;if(!n||!n.t||!n.t.length){t.appendChild(K("div","muted","No flight data."));return}let r=this.ana.t0,o=v=>(v-r)/6e4,a=[];for(let v of e.kills||[])v.teamKill||a.push({x:o(v.t),label:"kill: "+v.victimName,color:re.aqua});for(let v of e.deaths||[])a.push({x:o(v.t),label:"death",color:re.orange});let l=o(n.t[0]),c=o(n.t[n.t.length-1]),h=v=>n.t.map((x,S)=>[o(x),v[S]]),d=v=>{let x=Math.max(0,v*60);return Math.floor(x/60)+":"+String(Math.floor(x%60)).padStart(2,"0")};t.appendChild(K("h3","","Threat picture")),t.appendChild(K("p","fine","Enemies within 40 km, enemy radars locked on you, and missiles in the air at you. Click to jump there.")),Mn(t,{x0:l,x1:c,height:170,markers:a,series:[{name:"Enemies within 40 km",color:re.blue,pts:h(n.enemiesNear),step:!0},{name:"Radars locked on you",color:re.orange,pts:h(n.radarsOnMe),step:!0},{name:"Missiles at you",color:re.aqua,pts:h(n.missilesAtMe),step:!0}],xFmt:d,yFmt:v=>String(Math.round(v)),yMin:0,onClick:v=>this.host.seek(r+v*6e4)}),this.ana.terrain&&(t.appendChild(K("h3","","Terrain masking")),t.appendChild(K("p","fine","Enemies within 60 km that could see you over the terrain, against all enemies within 40 km."+(e.maskedShare!=null?" Hidden from every nearby enemy "+bn(e.maskedShare)+" of the time they were near.":""))),Mn(t,{x0:l,x1:c,height:120,markers:a,series:[{name:"Enemies within 40 km",color:re.blue,pts:h(n.enemiesNear),step:!0},{name:"Enemies with line of sight (60 km)",color:re.orange,pts:h(n.enemiesLOS),step:!0}],xFmt:d,yMin:0,onClick:v=>this.host.seek(r+v*6e4)})),t.appendChild(K("h3","","Altitude and energy"));let f=[0,0,0,0,0],u=0;for(let v of this.ana.players)for(let x=0;x<5;x++)f[x]+=v.bands.timeS[x],u+=v.bands.timeS[x];let y=e.bands.timeS,g=y.reduce((v,x)=>v+x,0)||1,m=e.bands.edgesM,p=m.map((v,x)=>x<4?le(v,s)+"\u2013"+le(m[x+1],s):"above "+le(v,s)),_=[];for(let v=4;v>=0;v--){let x=y[v]/g,S=u?f[v]/u:0;_.push({label:p[v],value:x,compare:S,text:bn(x)+" (lobby "+bn(S)+") \xB7 "+e.bands.shots[v]+" shots \xB7 "+e.bands.kills[v]+" kills \xB7 "+e.bands.deaths[v]+" deaths"})}ed(t,_,1),t.appendChild(K("div","fine","Bar: your share of flight time at that altitude. Tick: the whole lobby's share.")),Mn(t,{x0:l,x1:c,height:120,markers:a,legend:!1,series:[{name:"Altitude",color:re.blue,pts:h(n.altM)}],xFmt:d,yFmt:v=>le(v,s),yMin:0,onClick:v=>this.host.seek(r+v*6e4)}),t.appendChild(K("h3","","Teammates")),t.appendChild(K("p","fine","Distance to the nearest teammate and the nearest enemy. Flying alone (no teammate within 20 km): "+bn(e.aloneShare)+" of the time."+((e.kills||[]).length?" At your kills the nearest teammate was "+e.kills.filter(v=>!v.teamKill).map(v=>v.nearestTeammateKm!=null&&v.nearestTeammateKm>=0?v.nearestTeammateKm.toFixed(1)+" km":"none").join(", ")+" away.":"")+((e.deaths||[]).length?" At your deaths: "+e.deaths.map(v=>v.nearestTeammateKm!=null&&v.nearestTeammateKm>=0?v.nearestTeammateKm.toFixed(1)+" km":"none").join(", ")+".":"")));let M=v=>v.map(x=>x<0?NaN:x);Mn(t,{x0:l,x1:c,height:130,markers:a,bands:[{y0:0,y1:20,color:"rgba(42,120,214,.08)"}],series:[{name:"Nearest teammate (km)",color:re.blue,pts:h(M(n.nearestTeammateKm))},{name:"Nearest enemy (km)",color:re.orange,pts:h(M(n.nearestEnemyKm))}],xFmt:d,yFmt:v=>v.toFixed(0)+" km",yMin:0,onClick:v=>this.host.seek(r+v*6e4)})}};function ut(i,t="",e=""){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}var cn=i=>i==null||!isFinite(i)?"\u2014":Math.round(i*100)+"%",Dn=i=>{let t=i.filter(e=>e!=null&&isFinite(e));return t.length?t.reduce((e,n)=>e+n,0)/t.length:NaN},bc=i=>(i||"").replace(/^(air|avg)_/,"").replace(/_/g," ").replace(/\b\w/g,t=>t.toUpperCase()),xx=[["overview","Overview & trends"],["pk","Pk calculator"],["heat","Heatmaps"],["compare","Compare with the best"]],Wa=class{constructor(t,e){W(this,"root");W(this,"host");W(this,"lib",null);W(this,"rows",[]);W(this,"selected",new Set);W(this,"tab","overview");W(this,"body");W(this,"list");W(this,"fMap","");W(this,"fAc","");W(this,"pkState",null);W(this,"heatState",{level:"",layer:"fly"});W(this,"terrains",new Map);this.root=t,this.host=e}async open(t=!1){if(this.root.hidden=!1,(!this.lib||t)&&(this.root.innerHTML="",this.root.appendChild(ut("div","pageMsg","Reading the library\u2026 (new matches are analysed the first time, a few seconds each)")),this.lib=await za(t),await Oa(),this.index(),!this.selected.size))for(let e of this.rows)this.selected.add(e.m.id);this.build()}close(){this.root.hidden=!0}reset(){this.lib=null,this.selected.clear(),this.pkState=null}meName(){return(this.host.settings.me||"").trim().toLowerCase()}index(){let t=this.meName();this.rows=(this.lib.matches||[]).map(e=>({m:e,me:t&&(e.players||[]).find(n=>n.name.toLowerCase()===t)||null,date:new Date(e.startUTC||0)})),this.rows.sort((e,n)=>e.date.getTime()-n.date.getTime())}sel(){return this.rows.filter(t=>this.selected.has(t.m.id))}build(){let t=this.root;t.innerHTML="";let e=ut("div","pageHead");e.appendChild(ut("div","pageTitle","Library")),e.appendChild(ut("div","muted",this.rows.length+" matches \xB7 me = "+(this.host.settings.me||"(set your name in the top bar)")));let n=ut("div","pageTabs");for(let[m,p]of xx){let _=ut("button",m===this.tab?"on":"",p);_.dataset.tab=m,_.onclick=()=>{this.tab=m;for(let M of Array.from(n.children))M.classList.toggle("on",M.dataset.tab===m);this.render()},n.appendChild(_)}e.appendChild(n);let s=ut("button","","Refresh");s.onclick=()=>this.open(!0);let r=ut("button","back","\u2190 Back to replay");r.onclick=()=>this.host.close(),e.append(s,r),t.appendChild(e);let o=ut("div","libSplit"),a=ut("div","libSide"),l=[...new Set(this.rows.map(m=>m.m.level))].sort(),c=[...new Set(this.rows.flatMap(m=>m.me?m.me.vehicles||[]:[]))].sort(),h=document.createElement("select");h.appendChild(new Option("All maps",""));for(let m of l)h.appendChild(new Option(bc(m),m));h.value=this.fMap;let d=document.createElement("select");d.appendChild(new Option("All my aircraft",""));for(let m of c)d.appendChild(new Option(m,m));d.value=this.fAc;let f=()=>{this.fMap=h.value,this.fAc=d.value,this.selected.clear();for(let m of this.rows)(!this.fMap||m.m.level===this.fMap)&&(!this.fAc||m.me&&(m.me.vehicles||[]).includes(this.fAc))&&this.selected.add(m.m.id);this.renderList(),this.render()};h.onchange=f,d.onchange=f;let u=ut("div","filters");u.append(h,d);let y=ut("button","","All");y.onclick=()=>{for(let m of this.rows)this.selected.add(m.m.id);this.renderList(),this.render()};let g=ut("button","","None");g.onclick=()=>{this.selected.clear(),this.renderList(),this.render()},u.append(y,g),a.appendChild(u),this.list=ut("div","matchList"),a.appendChild(this.list),this.body=ut("div","pageBody"),o.append(a,this.body),t.appendChild(o),this.renderList(),this.render()}renderList(){let t=this.list;t.innerHTML="";for(let e of[...this.rows].reverse()){let n=ut("label","mrow"),s=document.createElement("input");s.type="checkbox",s.checked=this.selected.has(e.m.id),s.onchange=()=>{s.checked?this.selected.add(e.m.id):this.selected.delete(e.m.id),this.render()};let r=ut("div","");r.appendChild(ut("div","",bc(e.m.level)+" \xB7 "+e.date.toLocaleDateString([],{month:"short",day:"numeric"})+" "+e.date.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}))),r.appendChild(ut("div","muted",e.me?(e.me.vehicles||[]).join(", ")+" \xB7 "+(e.me.summary.kills||0)+" / "+(e.me.summary.deaths||0):"you are not in this match"));let o=ut("button","mini","Open");o.onclick=a=>{a.preventDefault(),this.host.openMatch(e.m.id)},n.append(s,r,o),t.appendChild(n)}}render(){let t=this.body;if(t.innerHTML="",!this.rows.length){t.appendChild(ut("div","pageMsg","No converted matches yet."));return}if(!this.sel().length){t.appendChild(ut("div","pageMsg","Tick at least one match on the left."));return}switch(this.tab){case"overview":this.overview(t);break;case"pk":this.pk(t);break;case"heat":this.heat(t);break;case"compare":this.compare(t);break}}metrics(t){let e=t.summary||{};return{kills:e.kills||0,deaths:e.deaths||0,shots:e.shots||0,killRate:e.shots?(e.missileKills||0)/e.shots:NaN,poorShare:e.shots?(e.shotsPoor||0)/e.shots:NaN,shotRangeKm:e.avgShotRangeM!=null?e.avgShotRangeM/1e3:NaN,shotsWithRange:e.shotsWithRange||0,totalShotRangeM:e.totalShotRangeM||0,rangeRatio:e.avgRangeRatio??NaN,reaction:e.avgReactionS??NaN,notch:e.avgNotchShare??NaN,survived:e.missilesSurvivedShare??NaN,alone:e.aloneShare??NaN,alt:e.meanAltM??NaN,firstShot:e.engagements?e.firstShotShare:NaN}}overview(t){let e=this.sel().filter(m=>m.me);if(!e.length){t.appendChild(ut("div","pageMsg",'You are not in the selected matches. Check your name in the top bar ("Me").'));return}let n=this.host.settings.units,s=e.map(m=>this.metrics(m.me)),r=m=>s.reduce((p,_)=>p+(_[m]||0),0),o=e.reduce((m,p)=>m+(p.me.summary.teamKills||0),0),a=e.reduce((m,p)=>m+(p.me.summary.missileKills||0),0),l=e.reduce((m,p)=>m+(p.me.summary.shotsPoor||0),0),c=ut("div","tiles"),h=(m,p,_="")=>{let M=ut("div","tile");M.append(ut("span","",m),ut("b","",p)),_&&M.appendChild(ut("small","",_)),c.appendChild(M)};h("Matches",String(e.length)),h("Kills / deaths",r("kills")+" / "+r("deaths"),"K/D "+(r("deaths")?(r("kills")/r("deaths")).toFixed(2):"\u221E")+(o?" \xB7 "+o+" team kills":"")),h("Missiles fired",String(r("shots")),(r("shots")?Math.round(a/r("shots")*100):0)+"% killed"),h("Poor shots",cn(r("shots")?l/r("shots"):NaN),"graded poor at launch");let d=r("shotsWithRange");h("Average direct range",d?pe(r("totalShotRangeM")/d,n):"\u2014",d+" of "+r("shots")+" launches with range \xB7 "+cn(Dn(s.map(m=>m.rangeRatio)))+" of horizontal max"),h("Reaction to launches",isFinite(Dn(s.map(m=>m.reaction)))?Dn(s.map(m=>m.reaction)).toFixed(1)+" s":"\u2014"),h("Notch held",cn(Dn(s.map(m=>m.notch)))),h("Missiles survived",cn(Dn(s.map(m=>m.survived)))),h("Flying alone",cn(Dn(s.map(m=>m.alone)))),h("Average altitude",isFinite(Dn(s.map(m=>m.alt)))?le(Dn(s.map(m=>m.alt)),n):"\u2014"),t.appendChild(c),t.appendChild(ut("h3","","Trends, match by match")),t.appendChild(ut("p","fine","Solid: you. Dashed: the average of everyone in that match. Click a point to open the match."));let f=m=>{let p=e[Math.max(0,Math.min(e.length-1,Math.round(m)))];return p?p.date.toLocaleDateString([],{month:"short",day:"numeric"}):""},u=(m,p)=>Dn((m.m.players||[]).map(_=>this.metrics(_)[p])),y=ut("div","grid2"),g=(m,p,_,M=!0)=>{let v=ut("div","gbox");v.appendChild(ut("div","cap",m));let x=[{name:"You",color:re.blue,pts:e.map((S,A)=>[A,s[A][p]])}];M&&x.push({name:"Lobby average",color:re.ink3,pts:e.map((S,A)=>[A,u(S,p)]),dashed:!0}),Mn(v,{x0:0,x1:Math.max(1,e.length-1),height:110,series:x,xFmt:f,yFmt:_,onClick:S=>this.host.openMatch(e[Math.max(0,Math.min(e.length-1,Math.round(S)))].m.id)}),y.appendChild(v)};g("Kills per match","kills",m=>m.toFixed(1)),g("Deaths per match","deaths",m=>m.toFixed(1)),g("Share of missiles that killed","killRate",m=>Math.round(m*100)+"%"),g("Share of poor shots","poorShare",m=>Math.round(m*100)+"%"),g("Reaction time to launches","reaction",m=>m.toFixed(1)+" s"),g("Notch held","notch",m=>Math.round(m*100)+"%"),g("Flying alone","alone",m=>Math.round(m*100)+"%"),g("Average altitude","alt",m=>le(m,n)),t.appendChild(y),e.length<5&&t.appendChild(ut("p","fine","Trends become meaningful after 10 or more matches."))}pk(t){let e=new Set(this.sel().map(b=>b.m.id)),n=Ha(this.lib,e);if(n.length<10){t.appendChild(ut("div","pageMsg","Not enough recorded shots in the selected matches."));return}let s=this.host.settings.units,r=new Map;for(let b of n)r.set(b.model,(r.get(b.model)||0)+1);let o=[...r.entries()].sort((b,T)=>T[1]-b[1]),a=this.meName(),l=new Map;for(let b of this.sel())b.me&&l.set(b.m.id,b.me.slot);let c=b=>l.get(b.match)===b.shooterSlot;if(!this.pkState||!r.has(this.pkState.model)){let T=(o.find(([L])=>n.some(I=>I.model===L&&c(I)))||o[0])[0];this.pkState=this.defaultsFor(T,n.filter(L=>L.model===T))}let h=this.pkState;t.appendChild(ut("p","fine","Set up a shot. The estimate comes from the most similar shots recorded in the selected matches (all players), plus the fly-out estimate from the game's missile data. Shots whose target was destroyed by something else are left out."));let d=ut("div","pkForm"),f=document.createElement("select");for(let[b,T]of o)f.appendChild(new Option(b+" ("+T+" shots)",b));f.value=h.model,f.onchange=()=>{this.pkState=this.defaultsFor(f.value,n.filter(b=>b.model===f.value)),this.render()};let u=(b,T,L,I,D,V)=>{let F=ut("label","pkf");F.appendChild(ut("span","",b));let q=document.createElement("input");q.type="range",q.min=String(I),q.max=String(D),q.step=String(L),q.value=String(h[T]);let z=ut("b","",V(h[T]));q.oninput=()=>{h[T]=Number(q.value),z.textContent=V(h[T]),M()},F.append(q,z),d.appendChild(F)},y=ut("label","pkf");y.append(ut("span","","Missile"),f),d.appendChild(y);let g=document.createElement("select");g.append(new Option("All players","all"),new Option("Only my shots","self"),new Option("Me + wingman","squad")),g.value=this.host.settings.pkScope||"all",g.onchange=()=>{this.host.settings.pkScope=g.value,this.host.saveSettings?.(),M()};let m=ut("label","pkf");m.append(ut("span","","Shots from"),g),d.appendChild(m),u("Direct range","range",500,1e3,9e4,b=>pe(b,s)),u("Target aspect (0 = flying at you)","aspect",5,0,180,b=>b+"\xB0"),u("Your altitude","shooterAlt",250,0,14e3,b=>le(b,s)),u("Target altitude","targetAlt",250,0,14e3,b=>le(b,s)),u("Your Mach","shooterMach",.05,.3,2.2,b=>b.toFixed(2)),u("Target Mach","targetMach",.05,.3,2.2,b=>b.toFixed(2)),u("Target height above ground","targetAgl",10,0,3e3,b=>le(b,s)),t.appendChild(d);let p=ut("div","pkOut");t.appendChild(p);let _=ut("div","");t.appendChild(_);let M=()=>{p.innerHTML="";let b=Yu(h.range,h.shooterAlt-h.targetAlt);if(b==null){p.appendChild(ut("div","pkEnv warn","Direct range must be at least the difference in altitude."));return}let T=n,L=or(void 0,h.model),I={model:h.model,guidance:T.find(it=>it.model===h.model)?.guidance||"",range:h.range,aspect:h.aspect,shooterAlt:h.shooterAlt,targetAlt:h.targetAlt,shooterMach:h.shooterMach,targetMach:h.targetMach,targetAgl:h.targetAgl,multipath:L?Xu(L,h.targetAgl):void 0},D=this.host.settings,V=D.pkScope||"all",F=cr(T,I,void 0,Va(V,D.me,D.wingmen)),q=V!=="all"?cr(T,I):null,z=ut("div","pkBig");F?z.append(ut("b","",Math.round(F.pk*100)+"%"),ut("span","","chance of a kill \xB7 "+F.n+" similar shots from "+F.pool+" \xB7 90% range "+Math.round(F.lo*100)+"\u2013"+Math.round(F.hi*100)+"%"+(q?" \xB7 everyone: "+Math.round(q.pk*100)+"%":""))):z.append(ut("b","","\u2014"),ut("span","",V==="all"?"too few similar shots":"too few similar shots of your own (8 needed)"+(q?" \xB7 everyone: "+Math.round(q.pk*100)+"%":""))),p.appendChild(z);let nt=or(void 0,h.model);if(nt){let[it]=[Math.sqrt(401.87*(288.15-.0065*Math.min(h.shooterAlt,11e3)))],[at]=[Math.sqrt(1.4*287.05*(288.15-.0065*Math.min(h.targetAlt,11e3)))],[It,Bt]=ka(nt,h.shooterAlt,h.shooterMach*it,h.targetAlt,h.targetMach*at,h.aspect),$=Bt>0&&b<=Bt?"inside no-escape range":b<=It?"inside max range, but the target can outrun it":"beyond max range";p.appendChild(ut("div","pkEnv",It>0?"Horizontal range "+pe(b,s)+" \xB7 estimated max "+pe(It,s)+" \xB7 no-escape "+pe(Bt,s)+" \u2014 "+$+".":"No range estimate available.")),nt.multipath&&nt.multipath.length===4&&h.targetAgl<nt.multipath[2]&&nt.guidance!=="IR"&&p.appendChild(ut("div","pkEnv warn","Target below "+Math.round(nt.multipath[2])+" m above ground: this radar missile suffers multipath."))}if(F){let it=F.neighbours.filter(c);p.appendChild(ut("div","fine","Of these similar shots, "+it.length+" were yours ("+it.filter(at=>at.kill).length+" killed)."))}};M();let v=lr(h.model),x=n.filter(b=>lr(b.model)===v);_.appendChild(ut("h3","","Kill rate by range and aspect \u2014 "+v+" family ("+x.length+" shots)"));let S=[[0,1e4],[1e4,2e4],[2e4,3e4],[3e4,4e4],[4e4,1e9]],A=[["Hot (0\u201360\xB0)",0,60],["Beam (60\u2013120\xB0)",60,120],["Cold (120\u2013180\xB0)",120,181]],R=ut("div","tbl pkTbl"),E=ut("div","tr th");E.appendChild(ut("div","","Range"));for(let b of A)E.appendChild(ut("div","",b[0]));R.appendChild(E);for(let[b,T]of S){let L=ut("div","tr");L.appendChild(ut("div","",pe(b,s)+(T<1e9?"\u2013"+pe(T,s):"+")));for(let I of A){let D=x.filter(q=>q.range>=b&&q.range<T&&q.aspect>=I[1]&&q.aspect<I[2]),V=D.filter(q=>q.kill).length,F=ut("div","num cell",D.length?Math.round(V/D.length*100)+"%":"\u2014");D.length&&(F.title=V+" kills of "+D.length+" shots",F.style.background="rgba(27,175,122,"+(.08+.5*V/D.length)+")",F.appendChild(ut("small",""," "+V+"/"+D.length))),L.appendChild(F)}R.appendChild(L)}_.appendChild(R)}defaultsFor(t,e){let n=(s,r)=>{let o=e.map(a=>a[s]).filter(a=>a!=null&&isFinite(a)).sort((a,l)=>a-l);return o.length?o[Math.floor(o.length/2)]:r};return{model:t,range:Math.round(n("range",2e4)/500)*500,aspect:Math.round(n("aspect",45)/5)*5,shooterAlt:Math.round(n("shooterAlt",6e3)/250)*250,targetAlt:Math.round(n("targetAlt",6e3)/250)*250,shooterMach:Math.round(n("shooterMach",1)*20)/20,targetMach:Math.round(n("targetMach",1)*20)/20,targetAgl:2e3}}heat(t){let e=this.sel(),n=[...new Set(e.map(u=>u.m.level))].sort(),s=this.heatState;n.includes(s.level)||(s.level=n[0]);let r=ut("div","filters"),o=document.createElement("select");for(let u of n)o.appendChild(new Option(bc(u)+" ("+e.filter(y=>y.m.level===u).length+")",u));o.value=s.level;let a=[["fly","Where I fly"],["kills","Where I get kills"],["deaths","Where I die"],["launches","Where I fire missiles"],["allDeaths","Where everyone dies"],["allKills","Where everyone gets kills"],["top","Where each match's top scorer flies"]],l=document.createElement("select");for(let[u,y]of a)l.appendChild(new Option(y,u));l.value=s.layer,o.onchange=()=>{s.level=o.value,this.render()},l.onchange=()=>{s.layer=l.value,this.render()},r.append(o,l),t.appendChild(r);let c=document.createElement("canvas");c.className="heat",c.width=c.height=720,t.appendChild(c);let h=ut("p","fine","");t.appendChild(h);let d=c.getContext("2d"),f=u=>{let y=c.width,g=u?{x0:u.x0,z0:u.z0,x1:u.x1,z1:u.z1}:{x0:-65536,z0:-65536,x1:65536,z1:65536},m=d.createImageData(y,y),p=m.data;for(let T=0;T<y;T++)for(let L=0;L<y;L++){let I=.18;if(u){let V=Math.min(u.n-2,Math.floor(L/y*u.n)),F=Math.min(u.n-2,Math.floor((1-T/y)*u.n)),q=u.h[F*u.n+V];if(q<=u.water+.5)I=.12;else{let z=u.h[F*u.n+V+1]-q,nt=u.h[(F+1)*u.n+V]-q;I=.22+.1*(q-u.hMin)/Math.max(1,u.hMax-u.hMin)+Math.max(-.06,Math.min(.08,(-z+nt)/u.cell*.6))}}let D=(T*y+L)*4;p[D]=p[D+1]=p[D+2]=Math.round(I*255),p[D+3]=255}d.putImageData(m,0,0);let _=128,M=new Float32Array(_*_),v=(T,L=1)=>{if(T)for(let I=0;I+1<T.length;I+=2){let D=Math.floor((T[I]*1e3-g.x0)/(g.x1-g.x0)*_),V=Math.floor((T[I+1]*1e3-g.z0)/(g.z1-g.z0)*_);D>=0&&D<_&&V>=0&&V<_&&(M[V*_+D]+=L)}},x=0,S=this.meName();for(let T of e.filter(L=>L.m.level===s.level)){let L=T.m.players||[],I=L.find(D=>D.name.toLowerCase()===S);switch(s.layer){case"fly":I&&(v(I.track),x+=I.track.length/2);break;case"kills":I&&(v(I.kills,8),x+=I.kills.length/2);break;case"deaths":I&&(v(I.deaths,8),x+=I.deaths.length/2);break;case"launches":I&&(v(I.launches,8),x+=I.launches.length/2);break;case"allDeaths":for(let D of L)v(D.deaths,8),x+=D.deaths.length/2;break;case"allKills":for(let D of L)v(D.kills,8),x+=D.kills.length/2;break;case"top":{let D=L.filter(V=>V.name.toLowerCase()!==S).sort((V,F)=>((F.results||{}).score||0)-((V.results||{}).score||0))[0];D&&(v(D.track),x+=D.track.length/2);break}}}let A=T=>{let L=new Float32Array(_*_);for(let I=0;I<_;I++)for(let D=0;D<_;D++){let V=0,F=0;for(let q=-1;q<=1;q++)for(let z=-1;z<=1;z++){let nt=D+z,it=I+q;if(nt>=0&&nt<_&&it>=0&&it<_){let at=z===0&&q===0?4:z===0||q===0?2:1;V+=T[it*_+nt]*at,F+=at}}L[I*_+D]=V/F}return L},R=A(A(M)),E=0;for(let T of R)E=Math.max(E,T);let b=y/_;if(E>0)for(let T=0;T<_;T++)for(let L=0;L<_;L++){let I=R[T*_+L]/E;if(I<.03)continue;let D=Math.min(.9,.15+.85*Math.sqrt(I)),V=255,F=Math.round(200-140*I),q=Math.round(80-60*I);d.fillStyle=`rgba(${V},${F},${q},${D})`,d.fillRect(L*b,y-(T+1)*b,b+.5,b+.5)}d.strokeStyle="rgba(255,255,255,.12)",d.lineWidth=1;for(let T=Math.ceil(g.x0/1e4)*10;T*1e3<=g.x1;T+=10){let L=(T*1e3-g.x0)/(g.x1-g.x0)*y;d.beginPath(),d.moveTo(L,0),d.lineTo(L,y),d.stroke()}for(let T=Math.ceil(g.z0/1e4)*10;T*1e3<=g.z1;T+=10){let L=y-(T*1e3-g.z0)/(g.z1-g.z0)*y;d.beginPath(),d.moveTo(0,L),d.lineTo(y,L),d.stroke()}h.textContent=Math.round(x)+" points from "+e.filter(T=>T.m.level===s.level).length+" matches. North is up; grid lines every 10 km. Darker orange = more."};this.terrains.has(s.level)?f(this.terrains.get(s.level)):ro(s.level).then(u=>{this.terrains.set(s.level,u),f(u)})}compare(t){let e=this.sel().filter(u=>u.me);if(!e.length){t.appendChild(ut("div","pageMsg","You are not in the selected matches."));return}let n=this.host.settings.units,s=this.meName(),r=[],o=[],a=[],l=[];for(let u of e){let y=(u.m.players||[]).filter(p=>p.name.toLowerCase()!==s);r.push(this.metrics(u.me));let g=[...y].sort((p,_)=>((_.results||{}).score||0)-((p.results||{}).score||0))[0];g&&o.push(this.metrics(g));for(let p of y)a.push(this.metrics(p));let m=new Set(u.me.vehicles||[]);for(let p of y)(p.vehicles||[]).some(_=>m.has(_))&&l.push(this.metrics(p))}t.appendChild(ut("p","fine","Averages per match over the "+e.length+' selected matches you played. "Top scorer" = the highest-scoring other player of each match. "Same aircraft" = other players who flew one of your aircraft in that match ('+l.length+" player-matches)."));let c=(u,y)=>Dn(u.map(g=>g[y])),h=[["Kills","kills",u=>u.toFixed(2),!0],["Deaths","deaths",u=>u.toFixed(2),!1],["Missiles fired","shots",u=>u.toFixed(1),!0],["Share of missiles that killed","killRate",u=>cn(u),!0],["Share of poor shots","poorShare",u=>cn(u),!1],["Average direct range","shotRangeKm",u=>pe(u*1e3,n),!0],["Horizontal range as share of max range","rangeRatio",u=>cn(u),!1],["Reaction time to launches","reaction",u=>u.toFixed(1)+" s",!1],["Notch held","notch",u=>cn(u),!0],["Missiles survived","survived",u=>cn(u),!0],["First shot in engagements","firstShot",u=>cn(u),!0],["Flying alone","alone",u=>cn(u),!1],["Average altitude","alt",u=>le(u,n),!0]],d=ut("div","tbl cmp"),f=ut("div","tr th");for(let u of["","You","Top scorer","Same aircraft","Lobby average"])f.appendChild(ut("div","",u));d.appendChild(f);for(let[u,y,g]of h){let m=ut("div","tr");m.appendChild(ut("div","",u));for(let p of[r,o,l,a]){let _=c(p,y);m.appendChild(ut("div","num"+(p===r?" me":""),isFinite(_)?g(_):"\u2014"))}d.appendChild(m)}t.appendChild(d)}};var Xa=Math.PI/180,hr=i=>(i%360+360)%360;function vx(i,t,e=20,n=3.5){let s=Math.hypot(i.x,i.z),r=Math.hypot(s,i.y),o=Math.hypot(t.x,t.z)*s/r,a=t.y*i.y/r;if(!(s>0&&o>0&&e>0&&Number.isFinite(o+a+e)))return null;let l=M=>Math.acos(Math.max(-1,Math.min(1,M)))/Xa,c=l((e-a)/o),h=l((-e-a)/o);if(c>=h||h-c>=180)return null;let d=hr(Math.atan2(i.x,i.z)/Xa),f=hr(Math.atan2(t.x,t.z)/Xa),u=hr(f-d+180)-180,y=(u<0?-1:1)*l(-a/o)-u,g=-(t.x*i.x+t.y*i.y+t.z*i.z)/r,m=Math.atan2(-i.y,s)/Xa<n,p=Math.atan2(t.y,Math.hypot(t.x,t.z)),_=Math.atan2(i.y,s);return{bearing:d,course:f,turn:y,radial:g,down:m,half:e,lo:c,hi:h,offset:u,climb:p,emitterElevation:_}}var ws=(i,t)=>Fe(i,t,{}),id=(i,t)=>i?.n&&t>=i.tStart&&t<=i.tEnd,sd=(i,t)=>({x:i.x-t.x,y:i.y-t.y,z:i.z-t.z});function rd(i,t){return i.launches.filter(e=>e.target===t.id&&(e.guidance==="ARH"||e.guidance==="SARH")&&i.units[e.missile]?.n).map(e=>{let n=i.units[e.missile],s=i.units[e.shooter??n.parent],r=n.seekerMode?.indexOf(2)??-1,a=(i.radars?.byAircraft?.[s?.cls.toLowerCase()]||[]).map(l=>i.radars.sensors[l]).find(l=>l?.notchWidthMs>0);return{m:n,launcher:s,radar:a,first:r,start:Math.max(e.t,n.tStart,t.tStart),end:Math.min(n.tEnd,t.tEnd),arh:e.guidance==="ARH",name:(e.model||n.name)+" #"+n.id,source:e.targetSource||"estimated"}}).filter(e=>e.end>=e.start).sort((e,n)=>e.start-n.start)}function ad(i,t,e){if(e<i.start||e>i.end||!id(t,e))return null;let{m:n,launcher:s,first:r,arh:o}=i,a=ws(t,e),l=ws(n,e),c=l.i,h=Math.hypot(a.x-l.x,a.y-l.y,a.z-l.z),d=o&&r>=0&&e>=n.t[r],f=d?n:s,u=d?"Active seeker":o?n.seekerMode?.[c]?"Launcher estimate":"Launcher \xB7 seeker unknown":"SARH launcher",y=b=>({range:h,phase:u,reason:b,g:null,verified:!1});if(!id(f,e))return y("Launcher unavailable");let g="",m=d?null:ei(s,e),p=!!m?.on&&m.targets.includes(t.id);if(d&&n.seekerMode?.[c]!==2)g=n.seekerMode?.[c]===1?"Seeker searching":"Seeker data unavailable";else if(d){let b=ws(t,n.t[c]),T=Math.hypot((n.tex?.[c]??NaN)-b.x,(n.tey?.[c]??NaN)-b.y,(n.tez?.[c]??NaN)-b.z);T>250&&(g="Seeker track diverged"),p=T<=250}let _=Math.max(t.t[0],e-100),M=Math.min(t.t[t.n-1],e+100),v=(M-_)/1e3;if(!(v>0)||t.t[a.i+1]-t.t[a.i]>=2e3)return y("Velocity unavailable");let x=sd(ws(t,M),ws(t,_)),S={x:x.x/v,y:x.y/v,z:x.z/v},A=d?null:i.radar,R=vx(sd(d?l:ws(f,e),a),S,A?.notchWidthMs/2||20,A?.notchMaxElevationDeg||3.5);if(!R)return y("No distinct heading window");let E=g||(R.down?p?"":"Track unverified":"Radar looking up");return{range:h,phase:u,reason:E,g:R,verified:p}}var _x=Math.PI/180,Ts={transparent:!0,depthWrite:!1,depthTest:!1},Sc=new U(0,1,0);function Ya(i,t){let e=i*_x,n=Math.cos(t);return new U(n*Math.sin(e),Math.sin(t),-n*Math.cos(e))}function Ec(i,t,e){return new ie(new Pi(i,i,t,10),new ze({...Ts,color:e}))}function Mx(i){let t=document.createElement("canvas");t.width=t.height=64;let e=t.getContext("2d");e.font="bold 44px Segoe UI",e.textAlign="center",e.textBaseline="middle",e.strokeStyle="#101824",e.lineWidth=8,e.strokeText(i,32,32),e.fillStyle="white",e.fillText(i,32,32);let n=new pa(new tr({...Ts,map:new jn(t)}));return n.scale.setScalar(19),n}var qa=class{constructor(t){W(this,"vertices",new jt(new Float32Array(396),3));W(this,"surface",new de);W(this,"edges",new de);W(this,"fill",new ze({...Ts,side:Te,opacity:.36}));W(this,"line",new er({...Ts}));let e=[],n=[];for(let o=0;o<128;o+=4)e.push(o,o+1,o+4,o+1,o+5,o+4,o+2,o+3,o+6,o+3,o+7,o+6),n.push(o,o+4,o+2,o+6,o+3,o+7);n.push(0,1,128,129,2,3,130,131),this.surface.setAttribute("position",this.vertices),this.surface.setIndex(e),this.edges.setAttribute("position",this.vertices),this.edges.setIndex(n);let s=new ie(this.surface,this.fill),r=new va(this.edges,this.line);s.frustumCulled=r.frustumCulled=!1,s.renderOrder=2,r.renderOrder=3,t.add(s,r)}update(t,e,n){this.fill.color.set(n),this.line.color.set(n);for(let s=0;s<=32;s++){let r=Ya(t.bearing+e*(t.lo+(t.hi-t.lo)*s/32),t.climb);this.vertices.setXYZ(s*4,r.x*23,r.y*23,r.z*23),r.multiplyScalar(126),this.vertices.setXYZ(s*4+1,r.x,r.y,r.z),this.vertices.setXYZ(s*4+2,r.x,r.y-6,r.z),this.vertices.setXYZ(s*4+3,r.x,r.y+6,r.z)}this.vertices.needsUpdate=!0}},Za=class{constructor(){W(this,"group",new xn);W(this,"left",new qa(this.group));W(this,"right",new qa(this.group));W(this,"shaft",Ec(1.8,73,"white"));W(this,"tip",new ie(new pi(6,16,12),this.shaft.material));W(this,"marker",new ie(new Sa(6),new ze({...Ts,color:"white"})));W(this,"ray",new xn);W(this,"labels",[]);this.group.name="Notch compass",this.group.renderOrder=100,this.group.visible=!1;let t=new ie(new wa(96,.72,6,128),new ze({...Ts,color:14938111,opacity:.85}));t.rotation.x=Math.PI/2,this.group.add(t,this.shaft,this.tip,this.marker,this.ray);for(let e=0;e<24;e++){let n=Ya(e*15,0),s=Ec(.8,e%3?4:8,"white");if(s.position.copy(n).multiplyScalar(e%3?94:92),s.quaternion.setFromUnitVectors(Sc,n),this.group.add(s),e%6===0){let r=Mx("NESW"[e/6]);r.position.copy(n).multiplyScalar(108),this.labels.push(r),r.renderOrder=4,this.group.add(r)}}for(let e=24;e<120;e+=9){let n=Ec(.85,5,"white");n.position.y=e,this.ray.add(n)}this.tip.renderOrder=this.shaft.renderOrder=this.marker.renderOrder=5}show(t,e,n,s,r,o,a,l,c){let h=this.group;h.position.set(a,l,c);let d=-h.position.clone().applyMatrix4(t.matrixWorldInverse).z;if(h.visible=d>t.near&&e>0,!h.visible)return;let f=Math.min(1.25,e/440);h.scale.setScalar(f*2*d/(e*t.projectionMatrix.elements[5]));let u=t.position.clone().sub(h.position).normalize(),y=23*Math.max(0,1-Math.abs(u.y)/.48);for(let{position:p}of this.labels)p.y=-y*(p.x*u.x+p.z*u.z)/108;this.left.update(n,-1,r),this.right.update(n,1,o);let g=Ya(n.course,n.climb);this.shaft.material.color.set(s),this.shaft.position.copy(g).multiplyScalar(59.5),this.tip.position.copy(g).multiplyScalar(104),this.shaft.quaternion.setFromUnitVectors(Sc,g),this.tip.quaternion.copy(this.shaft.quaternion);let m=Ya(n.bearing,n.emitterElevation);this.ray.quaternion.setFromUnitVectors(Sc,m),this.marker.position.copy(m).multiplyScalar(124)}};var ur=Math.PI/180,Ka="#50ffac",od="#ffca57",bx="#ff7777",Ja="#d4dfeb",Sx=i=>String(Math.round(hr(i))%360).padStart(3,"0")+"\xB0";function wc(i,t,e){return t===Ja?Ja:t===Ka&&e*i.offset>=0?Ka:"#c391ff"}function Ex(i,t,e){let n=i.getContext("2d");n.setTransform(2,0,0,2,240,240),n.clearRect(-120,-120,240,240),n.shadowColor="#060916",n.shadowBlur=5,n.lineWidth=1.5,n.strokeStyle="#ebf4ffbb",n.beginPath(),n.arc(0,0,80,0,2*Math.PI),n.stroke(),n.font="bold 12px Segoe UI",n.textAlign="center",n.textBaseline="middle";for(let s=0;s<360;s+=15){let r=s*ur;n.save(),n.rotate(r),n.beginPath(),n.moveTo(0,-80),n.lineTo(0,s%45?-76:-72),n.stroke(),n.restore(),s%90||(n.fillStyle="#ffffff",n.fillText("NESW"[s/90],91*Math.sin(r),-91*Math.cos(r)))}n.save(),n.rotate(t.bearing*ur);for(let s of[-1,1]){let r=(s*t.lo-90)*ur,o=(s*t.hi-90)*ur,a=wc(t,e,s);n.fillStyle=a+(e===Ja?"22":"66"),n.strokeStyle=a,n.beginPath(),n.arc(0,0,106,r,o,s<0),n.arc(0,0,20,o,r,s>0),n.closePath(),n.fill(),n.stroke()}n.strokeStyle="white",n.setLineDash([4,4]),n.beginPath(),n.moveTo(0,-20),n.lineTo(0,-98),n.stroke(),n.fillStyle="white",n.translate(0,-103),n.rotate(Math.PI/4),n.fillRect(-4,-4,8,8),n.restore(),n.save(),n.rotate(t.course*ur),n.strokeStyle=e,n.lineWidth=3.5,n.beginPath(),n.moveTo(0,-15),n.lineTo(0,-77),n.moveTo(-6,-66),n.lineTo(0,-77),n.lineTo(6,-66),n.stroke(),n.restore()}var As=i=>document.getElementById(i),$a=class{constructor(t){W(this,"spatial");W(this,"canvas",As("notchRing"));W(this,"panel",As("notchPanel"));W(this,"picker",As("notchPick"));W(this,"next",As("notchNext"));W(this,"status",As("notchStatus"));W(this,"detail",As("notchDetail"));W(this,"target");W(this,"shots",[]);W(this,"key","");W(this,"jump",0);this.next.onclick=()=>t(this.jump)}update(t,e,n,s){this.panel.hidden=!s;let r=e.vis[e.selected],o=s&&r?.u.kind==="aircraft"?r.u:void 0;if(this.target!==o&&(this.target=o,this.shots=o?rd(t,o):[],this.key="",this.picker.replaceChildren()),e.notchRingTarget=-1,this.spatial&&(this.spatial.group.visible=!1),!s){this.canvas.hidden=!0;return}let a=this.shots.find(p=>p.start>n);this.next.hidden=!a,a&&(this.jump=Math.min(a.start+500,a.end));let l=o?this.shots.flatMap(p=>{let _=ad(p,o,n);return _?[{shot:p,r:_}]:[]}):[],c=l.map(p=>p.shot.m.id).join(",");if(c!==this.key){this.key=c;let p=this.picker.value;this.picker.replaceChildren(new Option("Auto ("+l.length+")",""),...l.map(_=>new Option(_.shot.name,String(_.shot.m.id)))),l.some(_=>String(_.shot.m.id)===p)&&(this.picker.value=p)}this.picker.hidden=l.length<2;let h=p=>p.verified?0:p.g?1:2,d=l.find(p=>String(p.shot.m.id)===this.picker.value)||l.sort((p,_)=>h(p.r)-h(_.r)||p.r.range-_.r.range)[0],f=Ja,u=o?"No assigned radar missile in flight":"Select an aircraft",y="",g=d?.r.g,m=g&&r?.shown&&r.onScreen;if(this.canvas.hidden=!m||e.mode!=="2d",d){let{shot:p,r:_}=d;if(y=p.name+" \xB7 "+(_.range/1e3).toFixed(1)+` km
`+_.phase+" \xB7 "+p.source+" attribution",u=_.reason,g){let M=Math.abs(g.radial);if(_.reason||(f=M<g.half?Ka:M<2*g.half?od:bx,u=f===Ka?"Inside notch":f===od?"Near notch":"Outside notch"),!_.reason){let v=Math.round(Math.abs(g.turn));u+=" \xB7 "+(v?(g.turn<0?"L ":"R ")+v+"\xB0 \u2192 ":"")+Sx(g.course+g.turn)}y+=_.reason?`
Reference only \xB7 no turn guidance`:`
Radial `+Math.round(g.radial)+" m/s \xB7 window \xB1"+g.half+" m/s",m?(e.notchRingTarget=r.u.id,e.mode==="3d"?(this.spatial||(this.spatial=new Za,e.scene.add(this.spatial.group)),this.spatial.show(e.camera,e.renderer.domElement.clientHeight,g,f,wc(g,f,-1),wc(g,f,1),r.px,r.py,r.pz)):(this.canvas.style.transform="translate("+Math.round(r.sx-120)+"px,"+Math.round(r.sy-120)+"px)",Ex(this.canvas,g,f))):y+=`
Aircraft outside view or hidden`}}this.status.textContent!==u&&(this.status.textContent=u),this.status.style.color=f,this.detail.textContent!==y&&(this.detail.textContent=y)}};var dt=i=>document.getElementById(i);function Nt(i,t="",e=""){let n=document.createElement(i);return t&&(n.className=t),e&&(n.textContent=e),n}var wx=i=>"#"+i.toString(16).padStart(6,"0"),hd={me:"spurzz",wingmen:"",pkScope:"all",liveRecord:!1,activeMark:!0,units:"metric",labels:"all",lblName:!0,lblType:!0,lblAlt:!0,lblSpeed:!1,missileLabels:!0,acTrail:30,msTrail:-1,missiles:!0,cms:!0,bombs:!0,ground:!0,ai:!0,dead:!1,sticks:!0,radar:"focus",desig:"focus",seeker:!0,msKeep:"focus",view:"3d",scanZone:!0,airfields:!0,areas:!1,trailStyle:"ribbon",lineWidth:2,vector:!1,dlz:!0,notchAssist:!0,shade:!0,grid:!0,shells:!0,mgRounds:!0,shellKeep:10,gunLines:"focus",objects:!0,trees:!0},Ot=Object.assign({},hd),pr=Zc(Ot,hd),Rs=pr.save,ot=new Ba(dt("canvasHost"),dt("labels"),Ot),Tx=new $a(rn);ot.updateNotch=(i,t)=>Tx.update(i,ot,t,Ot.notchAssist&&i.units[ot.selected]?.kind==="aircraft");var Z=null,ee=0,Ni=!1,dr=1,ld=performance.now(),ja=[.25,.5,1,2,4,8,16,32,64],Me={x:0,y:0,z:0,heading:0,pitch:0,roll:0,i:0,f:0},sn={x:0,y:0,z:0,heading:0,pitch:0,roll:0,i:0,f:0};function ud(i){return Z&&i.owner>=0&&Z.playerBySlot.get(i.owner)||null}function Ve(i){let t=i.kind==="aircraft"||i.kind==="ground"?ud(i):null;return t?t.name:i.ai?i.name+" (AI)":i.name}function Cc(i,t){if(!Z||!i.units.length)return null;let e=null,n=1/0;for(let s of i.units){let r=Z.units[s];if(!r)continue;let o=t<r.tStart?r.tStart-t:t>r.tEnd?t-r.tEnd:0;o<n&&(n=o,e=r)}return e}function Ax(i){if(i.missile!==void 0&&Z.units[i.missile])return Z.units[i.missile].name;let t=String(i.weapon||"");return t?/^\d+(\.\d+)?mm_/i.test(t)||/ball/i.test(t)?oo(t):t.replace(/^[a-z]{2,3}_/,"").replace(/_/g," ").toUpperCase():""}async function Cx(){await pr.load(),Ot.liveRecord&&md(!0),pr.bind(()=>{ot.paintTerrain(),ot.restyle()}),dt("playerSearch").oninput=dd,Jc(),Hx(),kx(),Fx(),Vx(),jc(Rc),Oa();let i;try{i=await(await fetch("/api/sessions")).json()}catch{Cs(`Could not reach the viewer program.
Is wtviewer still running?`);return}let t=dt("session");if(!i.sessions.length){Cs(`No converted matches found in
`+i.sessionsFolder+`

Use \u201C+ Add match\u201D to browse recent battles or paste a replay link,
or drag a downloaded replay zip onto tools\\convert.bat.`);return}for(let n of i.sessions){let s=document.createElement("option");s.value=n.id;let r=n.startTimeUtc?new Date(n.startTimeUtc).toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";s.textContent=Rc(n.level)+" \u2014 "+r+(n.terrain?"":" (no terrain)"),t.appendChild(s)}let e=new URLSearchParams(location.search).get("s");e&&i.sessions.some(n=>n.id===e)&&(t.value=e),t.onchange=()=>Pc(t.value),await Pc(t.value),requestAnimationFrame(vd)}function Rc(i){return(i||"").replace(/^(air|avg)_/,"").replace(/_/g," ").replace(/\b\w/g,t=>t.toUpperCase())}function Cs(i){dt("loading").style.display=i===null?"none":"flex",i!==null&&(dt("loadingText").textContent=i)}async function Pc(i){Ni=!1,Dc(),Cs("Loading\u2026");try{Z=await ih(i,Cs)}catch(r){Cs(`Could not open this match.
`+(r&&r.message||r));return}dt("playerSearch").value="",pr.enter(Z.ground),$c(Z.ground),Uc("display"),ot.setSession(Z),Sn();let t=dt("decodeWarning"),e=(Z.manifest.selfChecks||[]).filter(r=>r.status==="fail");t.hidden=e.length===0,t.textContent=e.length+" decoder check"+(e.length===1?"":"s")+" failed \xB7 Match data may be inaccurate  \xD7",t.title=e.map(r=>r.name+" \u2014 "+r.value).join(`
`)+`
Click to dismiss`,t.onclick=()=>{t.hidden=!0},Lx(i),ki.invalidate(),dt("debrief").hidden||ki.open(),ot.onSelect=(r,o)=>En(r,o),ot.onFollowChange=()=>Sn(),ot.onHover=(r,o,a)=>{let l=dt("tip");if(r<0||!Z){l.hidden=!0;return}let c=Z.units[r];Fe(c,Math.min(Math.max(ee,c.tStart),c.tEnd),sn);let h=c.speed?Fn(c.speed,sn,c.n):yd(c,ee);l.textContent=(c.kind==="aircraft"?Ve(c)+" \xB7 "+c.name:c.name+(c.parent>=0&&Z.units[c.parent]?" from "+Ve(Z.units[c.parent]):""))+`
`+le(sn.y,Ot.units)+" \xB7 "+De(h,Ot.units),l.style.transform=`translate(${Math.round(o+14)}px, ${Math.round(a+14)}px)`,l.hidden=!1};let n=ot.meSlot>=0?Z.playerBySlot.get(ot.meSlot):null;n&&(n.highlight=!0),ot.restyle(),ee=Z.t0;let s=Z.manifest.match;dt("matchInfo").textContent=Rc(Z.levelName)+" \xB7 "+je(Z.t1-Z.t0)+" \xB7 "+Z.players.length+" players"+(Z.terrain?"":" \xB7 no terrain file for this map"),dt("dur").textContent=je(Z.t1-Z.t0),Fi(),fr(),Is(),gi(!0),mr(Ot.view==="2d"?"2d":"3d"),Cs(null)}function Fi(){let i=dt("players");if(i.innerHTML="",!Z)return;let t=[...new Set(Z.players.map(e=>e.team))].sort((e,n)=>e===ot.myTeam?-1:n===ot.myTeam?1:e-n);for(let e of t){let n=Z.players.filter(c=>c.team===e).sort((c,h)=>(h.results.score||0)-(c.results.score||0)),s=Nt("div","team"),r=Nt("i"),o=n[0]&&Z.units[n[0].units[0]],a=o?o.team===(ot.myTeam||1)?He.friend:He.enemy:He.neutral;r.style.background=wx(a),s.appendChild(r),s.appendChild(Nt("span","",(ot.myTeam?e===ot.myTeam?"My team":"Enemy team":"Team "+e)+" \xB7 "+n.length));let l=Nt("button","",n.every(c=>c.hidden)?"Show":"Hide");l.onclick=()=>{let c=!n.every(h=>h.hidden);for(let h of n)h.hidden=c;ot.restyle(),Fi()},s.appendChild(l),i.appendChild(s);for(let c of n){let h=Nt("div","pl"+(c.slot===ot.meSlot?" me":"")+(c.hidden?" hidden":""));h.dataset.slot=String(c.slot);let d=Nt("button","ic"+(c.hidden?"":" on"),c.hidden?"\u25CB":"\u25CF");d.title=c.hidden?"Show this player":"Hide this player",d.onclick=p=>{p.stopPropagation(),c.hidden=!c.hidden,ot.restyle(),Fi()};let f=Nt("button","ic star"+(c.highlight?" on":""),c.highlight?"\u2605":"\u2606");f.title="Highlight this player",f.onclick=p=>{p.stopPropagation(),c.highlight=!c.highlight,ot.restyle(),Fi()};let u=Nt("div");u.appendChild(Nt("div","nm",c.name));let y=Z.units[c.units[0]];u.appendChild(Nt("div","ac",y?[...new Set(c.units.map(p=>Z.units[p].name))].join(", "):Z.ground?"did not play":"did not fly"));let g=c.results,m=Nt("div","kd",Z.ground?(g.groundKills||0)+(g.kills||0)+" / "+(g.deaths||0):(g.kills||0)+" / "+(g.deaths||0));m.title=Z.ground?"Kills (ground + air) / deaths":"Air kills / deaths",h.append(d,f,u,m),h.tabIndex=0,h.title="Select \xB7 Double-click to follow",h.onkeydown=p=>{p.key==="Enter"&&p.target===h&&h.click()},h.onclick=()=>{let p=Cc(c,ee);p&&En(p.id,!1)},h.ondblclick=()=>{let p=Cc(c,ee);p&&(En(p.id,!1),ot.setFollow(p.id),Sn())},i.appendChild(h)}}eo(),dd()}function dd(){let i=dt("playerSearch").value.trim().toLowerCase();for(let t of dt("players").querySelectorAll(".pl"))t.hidden=!t.textContent.toLowerCase().includes(i);for(let t of dt("players").querySelectorAll(".team")){let e=t.nextElementSibling;for(;e?.classList.contains("pl")&&e.hidden;)e=e.nextElementSibling;t.hidden=!e?.classList.contains("pl")}}function eo(){if(!Z)return;let i=ot.selected>=0?Z.units[ot.selected]:null;for(let t of Array.from(dt("players").querySelectorAll(".pl"))){let e=Z.playerBySlot.get(Number(t.dataset.slot)),n=e.units.length?Z.units[e.units[e.units.length-1]]:null;t.classList.toggle("down",!!n&&n.destroyed&&ee>n.tEnd),t.classList.toggle("sel",!!i&&i.owner===e.slot)}}function Rx(){let i=new Set;if(!Z||ot.meSlot<0)return i;let t=ot.meSlot;i.add(t);let e=new Set(Z.playerBySlot.get(t).units),n=s=>{if(s===void 0)return;let r=Z.units[s];r&&r.owner>=0&&i.add(r.owner)};for(let s of Z.events)if(s.type==="kill"){let r=s.victim!==void 0&&Z.units[s.victim]?Z.units[s.victim].owner:-1;s.killerPlayer===t&&n(s.victim),r===t&&(s.killerPlayer!==void 0&&i.add(s.killerPlayer),n(s.killer))}else if(s.type==="message"&&s.units&&s.units.some(r=>e.has(r)))for(let r of s.units)n(r);for(let s of Z.units){if(!s.radar)continue;let r=e.has(s.id);for(let o of s.radar)for(let a of o.targets)r?n(a):e.has(a)&&i.add(s.owner)}return i.delete(-1),i}function En(i,t){Z&&(t&&ot.selected>=0&&i!==ot.selected?ot.measure=i:(ot.selected=i,ot.measure===i&&(ot.measure=-1)),ot.restyle(),eo(),Uc("selected"),Is())}function fd(){ot.selected=-1,ot.measure=-1,ot.setFollow(-1),ot.restyle(),eo(),gi(!0),Sn(),Is()}function Sn(){gi(!0),dt("btnFollow").classList.toggle("on",ot.follow>=0),dt("btnFollow").textContent=ot.follow>=0?"Following":"Follow"}var Qa=-2;function gi(i){let t=dt("selBody");if(!Z||ot.selected<0){Qa!==-1&&(t.className="muted",t.textContent="Click an aircraft, vehicle or missile.",Qa=-1);return}let e=Z.units[ot.selected];if(i||Qa!==e.id){Qa=e.id,t.className="",t.innerHTML="";let d=ud(e);t.appendChild(Nt("div","selName",e.kind==="aircraft"||e.kind==="ground"?Ve(e):e.name));let f="";if(e.kind==="aircraft"||e.kind==="ground"&&d)f=e.name+(d&&d.clan?" \xB7 "+d.clan:"");else if(e.kind==="missile"){let M=e.parent>=0?Z.units[e.parent]:null;f=(e.missile&&e.missile.guidance?Dx(e.missile.guidance)+" \xB7 ":"")+(M?"launched by "+Ve(M):"")}if(t.appendChild(Nt("div","selSub",f)),d&&d.units.length>1&&(e.kind==="ground"||e.kind==="aircraft")){let M=document.createElement("select");M.id="spawn",M.setAttribute("aria-label","Switch vehicle or spawn");for(let v of d.units){let x=Z.units[v];M.add(new Option(je(x.tStart-Z.t0)+" \xB7 "+x.name,String(v)))}M.value=String(e.id),M.onchange=()=>{let v=Z.units[Number(M.value)],x=ot.follow===e.id;rn(v.tStart),En(v.id,!1),x&&(ot.setFollow(v.id),Sn())},t.appendChild(M)}let u=Nt("div","btnRow"),y=Nt("button",ot.follow===e.id?"on":"",ot.follow===e.id?"Following":"Follow");if(y.onclick=()=>{ot.setFollow(ot.follow===e.id?-1:e.id),Sn()},u.appendChild(y),e.kind==="aircraft"||e.kind==="ground"){let M=e.kind==="ground"?"shells":"notchAssist",v=Nt("button","",(Ot[M]?"Hide ":"Show ")+(M==="shells"?"shell arcs":"notch assist"));v.onclick=()=>{document.querySelector("[data-set="+M+"]").click(),gi(!0)},u.appendChild(v)}if(e.kind==="missile"&&e.parent>=0){let M=Nt("button","","Select launcher");M.onclick=()=>En(e.parent,!1),u.appendChild(M)}let g=Nt("button","","Go to start");g.onclick=()=>rn(e.tStart),u.appendChild(g);let m=Nt("button","","Clear");m.onclick=fd,u.appendChild(m),t.appendChild(u);let p=Nt("div","kv");if(p.id="selKV",t.appendChild(p),e.kind==="missile"){let M=Z.launchByMissile.get(e.id);t.appendChild(Nt("div","cap","Missile energy"));let v=e.seekerMode?Array.from(e.seekerMode).indexOf(2):-1;ki.energyChart(t,{missile:e.id,target:M&&M.target!==void 0?M.target:-1,activeT:v>=0?e.t[v]:null})}let _=[["alt","Altitude"],["spd","Speed"]];if(Ps.has(e.id)&&_.push(["oG","G (from your game)"],["oAoA","Angle of attack (from your game)"],["oIAS","Indicated airspeed (from your game)"]),e.kind==="ground"&&_.splice(0,1),e.kind==="aircraft"||e.kind==="missile"||e.kind==="ground")for(let[M,v]of _){let x=Nt("div","chart"),S=Nt("div","cap");S.append(Nt("span","",v),Nt("span","","")),S.id="cap-"+M;let A=document.createElement("canvas");A.id="chart-"+M,A.onclick=R=>{let E=A.getBoundingClientRect();rn(e.tStart+(e.tEnd-e.tStart)*(R.clientX-E.left)/E.width)},x.append(S,A),t.appendChild(x)}}let n=dt("selKV");n.innerHTML="";let s=(d,f,u=!1)=>{let y=Nt("div",u?"wide":"");y.append(Nt("span","",d),Nt("b","",f)),n.appendChild(y)};ee>=e.tStart&&ee<=e.tEnd||s("Status",ee<e.tStart?"Not yet in the match (starts "+je(e.tStart-Z.t0)+")":(e.destroyed?"Destroyed at ":"Ended at ")+je(e.tEnd-Z.t0),!0);let o=Math.min(Math.max(ee,e.tStart),e.tEnd);Fe(e,o,Me);let a=e.speed?Fn(e.speed,Me,e.n):yd(e,o),l=e.mach?Fn(e.mach,Me,e.n):NaN,c=e.agl?Fn(e.agl,Me,e.n):NaN;if(e.kind==="ground"){Ix(e,o,a,s),Ac("spd",e,d=>Ic(e,d),d=>De(d,Ot.units));return}if(s("Altitude",le(Me.y,Ot.units)+(isFinite(c)?" ("+le(Math.max(0,c),Ot.units)+" above ground)":""),isFinite(c)),s("Speed",De(a,Ot.units)),isFinite(l)&&s("Mach",l.toFixed(2)),e.kind==="aircraft"){s("Heading",String(Math.round((Me.heading+360)%360)).padStart(3,"0")+"\xB0"),s("G (estimated)",Fn(e.g,Me,e.n).toFixed(1)),s("Pitch",Me.pitch.toFixed(0)+"\xB0"),s("Roll",Me.roll.toFixed(0)+"\xB0");let d=ei(e,o);d&&(s("Radar",(d.sensor||"Radar")+" \u2014 "+(d.on?d.label||d.state:"off"),!0),d.targets.length&&s("Locked on",d.targets.map(g=>Z.units[g]?Ve(Z.units[g]):"?").join(", "),!0));let f=[];for(let g of Z.units){if(g.kind!=="aircraft"||!g.radar||g.id===e.id)continue;let m=ei(g,o);m&&m.targets.includes(e.id)&&o>=g.tStart&&o<=g.tEnd&&f.push(Ve(g))}f.length&&s("Locked by",f.join(", "),!0);let u=Ps.get(e.id);if(u&&o>=u.T[0]&&o<=u.T[u.T.length-1]){let g=pd(u,o);s("From your game","IAS "+De(u.IAS[g]/3.6,Ot.units)+" \xB7 AoA "+u.AoA[g].toFixed(1)+"\xB0 \xB7 G "+u.Ny[g].toFixed(1),!0),s("Throttle",Math.round(u.Throttle[g])+"%"),s("Fuel",Math.round(u.Fuel[g])+" kg"+(u.FuelMax[g]>0?" ("+Math.round(100*u.Fuel[g]/u.FuelMax[g])+"%)":"")),s("Matched","clock offset "+(u.offsetMs/1e3).toFixed(2)+" s \xB7 fit "+u.correlation.toFixed(2)+" \xB7 height error "+u.rmseAltM.toFixed(0)+" m",!0)}let y=e.owner>=0?Z.stats.get(e.owner):null;y&&(s("Flight time (match)",je(y.flightTimeS*1e3)),s("Distance flown",pe(y.distanceKm*1e3,Ot.units)),s("Highest G",y.maxG.toFixed(1)),s("Top speed","Mach "+y.maxMach.toFixed(2)),s("Missiles fired / kills",y.missilesFired+" / "+y.missileKills),s("Missiles fired at them",String(y.missilesFiredAtPlayer)))}else if(e.kind==="missile"){let d=Ne(e,o),f=e.seekerMode?e.seekerMode[d]:0;s("Seeker",f===2?"Tracking":f===1?"Searching":"\u2014"),s("Flight time",((o-e.tStart)/1e3).toFixed(1)+" s");let u=e.missile&&e.missile.spec;u&&u.maxG&&(s("Missile limit",u.maxG+" G"),s("Top speed (game data)","Mach "+u.machMax));let y=Z.launchByMissile.get(e.id);if(y)y.target!==void 0&&Z.units[y.target]&&s("Fired at",Ve(Z.units[y.target])+" ("+Z.units[y.target].name+")",!0),y.rangeM!==void 0&&(s("Launch range",pe(y.rangeM,Ot.units)),s("Target aspect",y.aspectDeg===void 0?"\u2014":y.aspectDeg+"\xB0 "+(y.aspectDeg<60?"(head-on)":y.aspectDeg>120?"(tail)":"(beam)"))),y.closureMs!==void 0&&(s("Closure at launch",De(y.closureMs,Ot.units)),s("Off the nose",y.offBoresightDeg+"\xB0")),s(y.outcome==="kill"?"Result":"Result (estimate, "+y.confidence+" confidence)",ao(y),!0);else{let g=Z.kills.find(m=>m.missile===e.id);s("Result",g?"Kill":"No kill recorded",!0)}}Ac("alt",e,d=>e.y[d],d=>le(d,Ot.units)),Ac("spd",e,d=>Ic(e,d),d=>De(d,Ot.units));let h=Ps.get(e.id);h&&(Tc("oG",h,h.Ny,e,d=>d.toFixed(1)+" G"),Tc("oAoA",h,h.AoA,e,d=>d.toFixed(0)+"\xB0"),Tc("oIAS",h,h.IAS,e,d=>De(d/3.6,Ot.units)))}var Px={cannon:"Cannon",mg:"Machine gun",atgm:"Missile launcher",smoke:"Smoke",unknown:"Other"};function Ix(i,t,e,n){if(n("Speed",De(e,Ot.units)),n("Hull heading",String(Math.round((Me.heading+360)%360)).padStart(3,"0")+"\xB0"),i.pitch&&isFinite(Me.pitch)&&n("Hull tilt","pitch "+Me.pitch.toFixed(0)+"\xB0 \xB7 roll "+Me.roll.toFixed(0)+"\xB0"),i.gunBearing){let c=Ne(i,t),h=i.gunBearing[c];if(isFinite(h)){let d=(h-Me.heading+540)%360-180;n("Gun",String(Math.round((h+360)%360)).padStart(3,"0")+"\xB0 \xB7 "+(Math.abs(d)<3?"straight ahead":Math.round(Math.abs(d))+"\xB0 "+(d>0?"right":"left"))+(i.gunElev&&isFinite(i.gunElev[c])?" \xB7 elevation "+i.gunElev[c].toFixed(1)+"\xB0":""),!0)}}let s=Z.shots?Z.shots.byUnit.get(i.id)||[]:[];if(!s.length)return;let r=new Map;for(let c of s){if(c.t>t)break;let h=r.get(c.weapon);h||(h=[],r.set(c.weapon,h)),h.push(c)}let o=[...r.keys()].sort((c,h)=>c-h);for(let c of o){let h=r.get(c),d=h[h.length-1],f=d.t+d.reloadS*1e3,u=Px[d.cls]+(d.caliberMm?" "+(d.caliberMm<20?d.caliberMm.toFixed(1):Math.round(d.caliberMm))+" mm":""),y=h.length+(d.cls==="mg"?" bursts":" shots");d.cls!=="mg"&&d.cls!=="smoke"&&(y+=" \xB7 last "+(d.shell?oo(d.shell)+(d.shellSource==="guess"?" (guessed)":""):"?"),d.reloadS>=1?y+=t<f?" \xB7 reloading, ready in "+((f-t)/1e3).toFixed(1)+" s":" \xB7 ready":d.reloadS>0&&d.cls==="cannon"&&(y+=" \xB7 "+Math.round(60/d.reloadS)+" rounds/min"),d.ammoLeft>=0&&(y+=" \xB7 "+d.ammoLeft+" of that round left")),n(u,y,!0)}let a=s.filter(c=>c.kill&&c.t<=t).length;a&&n("Kills by its shots (so far)",String(a));let l=s.filter(c=>c.t<=t&&c.cls==="cannon").pop();if(l){let c=l.hit>=0?Z.units[l.hit]:null,h=l.kill?"killed "+(c?Ve(c):"?"):l.end==="vehicle"&&c?"arc reaches "+Ve(c):l.end==="ground"?"arc lands on the ground":l.end==="range"?"flew out of range":"\u2014";n("Last cannon shot",je(l.t-Z.t0)+" \xB7 "+h+(l.elevAdj?" (arc fitted to the target, "+l.elevAdj.toFixed(2)+"\xB0)":""),!0)}}var Ps=new Map;async function Lx(i){Ps=new Map;try{let e=await(await fetch("/api/ownship/"+i+"?me="+encodeURIComponent(Ot.me||""))).json();if(!Z||Z.id!==i)return;for(let n of e.lives||[])Ps.set(n.unit,n);Ps.size&&gi(!0)}catch{}}function pd(i,t){let e=0,n=i.T.length-1;for(;e<n;){let s=e+n+1>>1;i.T[s]<=t?e=s:n=s-1}return e}function Tc(i,t,e,n,s,r="#ffb347"){let o=document.getElementById("chart-"+i);if(!o)return;let a=window.devicePixelRatio||1,l=o.clientWidth,c=o.clientHeight;if(!l)return;o.width!==Math.round(l*a)&&(o.width=Math.round(l*a),o.height=Math.round(c*a));let h=o.getContext("2d");h.setTransform(a,0,0,a,0,0),h.clearRect(0,0,l,c);let d=1/0,f=-1/0;for(let M of e)M<d&&(d=M),M>f&&(f=M);if(!isFinite(d))return;f-d<1&&(f=d+1);let u=M=>(M-n.tStart)/Math.max(1,n.tEnd-n.tStart)*l,y=M=>c-5-(M-d)/(f-d)*(c-10),g=Math.max(1,Math.floor(e.length/l));h.strokeStyle=r,h.lineWidth=1.5,h.lineJoin="round",h.beginPath();for(let M=0;M<e.length;M+=g){let v=u(t.T[M]),x=y(e[M]);M===0?h.moveTo(v,x):h.lineTo(v,x)}h.stroke();let m=Math.min(Math.max(ee,n.tStart),n.tEnd),p=pd(t,m);h.strokeStyle="rgba(255,255,255,.55)",h.lineWidth=1,h.beginPath(),h.moveTo(u(m),0),h.lineTo(u(m),c),h.stroke(),h.fillStyle="#fff",h.beginPath(),h.arc(u(m),y(e[p]),3,0,7),h.fill();let _=document.getElementById("cap-"+i);_&&(_.lastChild.textContent=s(d)+" \u2013 "+s(f))}async function md(i){try{await fetch("/api/live?on="+(i?1:0),{method:"POST"})}catch{}gd()}async function gd(){let i=dt("liveBadge"),t=dt("liveInfo");try{let e=await(await fetch("/api/live")).json();i.hidden=!e.on,i.classList.toggle("rec",!!e.recording),i.textContent=e.recording?"\u25CF REC "+e.aircraft:e.error?"Game not found":"Waiting for the game",t.textContent=e.on?e.recording?"Recording "+e.aircraft+" ("+e.samples+" samples)."+(e.savedThisSession?" "+e.savedThisSession+" flight(s) saved.":""):(e.error?e.error+". ":"Waiting for you to spawn. ")+(e.savedThisSession?e.savedThisSession+" flight(s) saved.":""):"Off. When on, keep this viewer open while you play; each flight is saved in sessions\\live."}catch{}}setInterval(()=>{Ot.liveRecord&&gd()},3e3);function Dx(i){return{ARH:"Active radar",SARH:"Semi-active radar",IR:"Infrared"}[i]||i}function Ic(i,t){if(i.speed)return i.speed[t];let e=Math.max(0,t-2),n=Math.min(i.n-1,t+2),s=(i.t[n]-i.t[e])/1e3;return s>0?Math.hypot(i.x[n]-i.x[e],i.y[n]-i.y[e],i.z[n]-i.z[e])/s:0}function yd(i,t){return Ic(i,Ne(i,t))}function Ac(i,t,e,n){let s=document.getElementById("chart-"+i);if(!s)return;let r=window.devicePixelRatio||1,o=s.clientWidth,a=s.clientHeight;if(!o)return;s.width!==Math.round(o*r)&&(s.width=Math.round(o*r),s.height=Math.round(a*r));let l=s.getContext("2d");l.setTransform(r,0,0,r,0,0),l.clearRect(0,0,o,a);let c=1/0,h=-1/0,d=Math.max(1,Math.floor(t.n/o));for(let p=0;p<t.n;p+=d){let _=e(p);_<c&&(c=_),_>h&&(h=_)}if(!isFinite(c))return;h-c<1&&(h=c+1);let f=p=>(p-t.tStart)/Math.max(1,t.tEnd-t.tStart)*o,u=p=>a-5-(p-c)/(h-c)*(a-10);l.strokeStyle="#4da3ff",l.lineWidth=2,l.lineJoin="round",l.beginPath();for(let p=0;p<t.n;p+=d){let _=f(t.t[p]),M=u(e(p));p===0?l.moveTo(_,M):l.lineTo(_,M)}l.stroke();let y=Math.min(Math.max(ee,t.tStart),t.tEnd),g=Ne(t,y);l.strokeStyle="rgba(255,255,255,.55)",l.lineWidth=1,l.beginPath(),l.moveTo(f(y),0),l.lineTo(f(y),a),l.stroke(),l.fillStyle="#fff",l.beginPath(),l.arc(f(y),u(e(g)),3,0,7),l.fill();let m=document.getElementById("cap-"+i);m&&(m.lastChild.textContent=n(c)+" \u2013 "+n(h))}function Ux(){let i=dt("measure");if(!Z||ot.selected<0||ot.measure<0){i.hidden=!0;return}let t=Z.units[ot.selected],e=Z.units[ot.measure];if(ee<t.tStart||ee>t.tEnd||ee<e.tStart||ee>e.tEnd){i.hidden=!0;return}let n=d=>(Fe(t,d,Me),Fe(e,d,sn),Math.hypot(Me.x-sn.x,Me.y-sn.y,Me.z-sn.z)),s=n(Math.max(t.tStart,e.tStart,ee-250)),r=n(ee),o=(Math.atan2(sn.x-Me.x,sn.z-Me.z)*180/Math.PI+360)%360,a=(s-r)/Math.max(.05,Math.min(250,ee-Math.max(t.tStart,e.tStart))/1e3),l=sn.y-Me.y;i.hidden=!1,i.innerHTML="",i.append(Nt("b","",Ve(t)),document.createTextNode(" \u2192 "),Nt("b","",Ve(e)),document.createTextNode("   range "+pe(r,Ot.units)+" \xB7 bearing "+String(Math.round(o)).padStart(3,"0")+"\xB0 \xB7 "+(l>=0?"+":"\u2212")+le(Math.abs(l),Ot.units)+" \xB7 closing "+De(a,Ot.units)));let c=ot.dlzInfo;if(c&&c.rmax>0){let d=c.rne>0&&c.range<=c.rne?"inside no-escape range":c.range<=c.rmax?"inside max range only":"out of range";i.appendChild(Nt("div","dlz",c.missile+" \xB7 horizontal max "+pe(c.rmax,Ot.units)+" \xB7 no-escape "+pe(c.rne,Ot.units)+" \u2014 "+d+" (estimate)"))}let h=Nt("button","","\xD7");h.onclick=()=>{ot.measure=-1,ot.restyle()},i.appendChild(h)}function Nx(i,t){let e=ot.meSlot,n=0;for(let s of Z.launches){if(!Z.units[s.missile])continue;let o=e>=0&&s.shooterPlayer===e,a=e>=0&&s.targetPlayer===e;if(t&&!o&&!a)continue;let l=Nt("div","ev"+(o?" mine":a?" lost":""));l.appendChild(Nt("div","tm",je(s.t-Z.t0)));let c=Nt("div"),h=s.shooter!==void 0&&Z.units[s.shooter]?Ve(Z.units[s.shooter]):"?",d=s.target!==void 0&&Z.units[s.target]?Ve(Z.units[s.target]):"?";c.appendChild(Nt("div","",h+" \u2192 "+d)),c.appendChild(Nt("div","wp",s.model+(s.rangeM!==void 0?" \xB7 "+pe(s.rangeM,Ot.units):"")+" \xB7 "+ao(s))),l.appendChild(c),l.onclick=()=>{rn(s.t-2e3),En(s.missile,!1)},i.appendChild(l),n++}n||i.appendChild(Nt("div","muted",Z.launches.length?"No missile shots to show.":"This match was converted before shot records existed. Convert it again to see them."))}function fr(){let i=dt("events");if(i.innerHTML="",!Z)return;let t=dt("evMine").checked,e=ot.meSlot;if(dt("evKind").value==="shots"){Nx(i,t);return}let n=0;for(let s of Z.kills){let r=s.victim!==void 0?Z.units[s.victim]:null,o=s.killer!==void 0?Z.units[s.killer]:null;if(!r||r.kind!=="aircraft"&&!(Z.ground&&r.kind==="ground"&&r.player>=0))continue;let a=s.killerPlayer!==void 0?s.killerPlayer:o?o.owner:-1,l=e>=0&&a===e,c=e>=0&&r.owner===e;if(t&&!l&&!c)continue;let h=Nt("div","ev"+(l?" mine":c?" lost":""));h.appendChild(Nt("div","tm",je(s.t-Z.t0)));let d=Nt("div"),f=a>=0&&Z.playerBySlot.get(a)?Z.playerBySlot.get(a).name:o?Ve(o):"",u=Nt("div");u.textContent=(f?f+" \u2192 ":"Lost: ")+Ve(r),s.teamKill&&u.appendChild(Nt("span","tk","  team kill")),d.appendChild(u);let y=Ax(s),g="";o&&r.kind==="ground"&&(Fe(o,s.t,Me),Fe(r,s.t,sn),g=" \xB7 "+Math.round(Math.hypot(Me.x-sn.x,Me.z-sn.z))+" m"),d.appendChild(Nt("div","wp",(o?o.name+" \xB7 ":"")+(y||"crash / unknown")+" \u2192 "+r.name+g)),h.appendChild(d),h.onclick=()=>{rn(s.t-8e3),En(s.missile!==void 0?s.missile:r.id,!1)},i.appendChild(h),n++}n||i.appendChild(Nt("div","muted",Z.ground?"No kills to show.":"No shoot-downs to show."))}function Is(){let i=dt("strip");if(!Z)return;let t=window.devicePixelRatio||1,e=i.clientWidth,n=i.clientHeight;if(!e)return;(i.width!==Math.round(e*t)||i.height!==Math.round(n*t))&&(i.width=Math.round(e*t),i.height=Math.round(n*t));let s=i.getContext("2d");s.setTransform(t,0,0,t,0,0),s.clearRect(0,0,e,n);let r=l=>6+(l-Z.t0)/Math.max(1,Z.t1-Z.t0)*(e-12),o=24;if(s.fillStyle="#2f3948",s.fillRect(6,o-2,e-12,4),ot.selected>=0){let l=Z.units[ot.selected];s.fillStyle="#5a6b8a",s.fillRect(r(l.tStart),o-2,Math.max(2,r(l.tEnd)-r(l.tStart)),4)}s.fillStyle="#27deec",s.fillRect(6,o-2,r(ee)-6,4);let a=ot.meSlot;for(let l of Z.kills){let c=l.victim!==void 0?Z.units[l.victim]:null;if(!c||c.kind!=="aircraft")continue;let h=a>=0&&l.killerPlayer===a,d=a>=0&&c.owner===a;s.fillStyle=h?"#ffe14d":d?"#ff6a3d":"#7b8696";let f=h||d?14:7;s.fillRect(Math.round(r(l.t))-1,o-5-f,2,f)}if(a>=0){s.fillStyle="#e6eaf0";for(let l of Z.events)l.type==="launch"&&Z.units[l.unit]&&Z.units[l.unit].kind==="missile"&&Z.units[l.unit].owner===a&&(s.beginPath(),s.arc(r(l.t),o+8,2,0,7),s.fill())}s.fillStyle="#fff",s.beginPath(),s.arc(r(ee),o,6,0,7),s.fill()}function rn(i){Z&&(ee=Math.min(Z.t1,Math.max(Z.t0,i)),xd(!0))}window.wtrvTest={seek:i=>rn(i),select:i=>En(i,!1),viewer:()=>ot,ses:()=>Z};function Dc(){dt("play").textContent=Ni?"\u275A\u275A":"\u25B6"}function Fx(){let i=dt("speed");for(let s of ja){let r=document.createElement("option");r.value=String(s),r.textContent=s+"\xD7",i.appendChild(r)}i.value="1",i.onchange=()=>{dr=Number(i.value)},dt("play").onclick=Lc;let t=dt("strip"),e=!1,n=s=>{let r=t.getBoundingClientRect();rn(Z.t0+(Z.t1-Z.t0)*Math.min(1,Math.max(0,(s.clientX-r.left-6)/(r.width-12))))};t.addEventListener("pointerdown",s=>{Z&&(e=!0,t.setPointerCapture(s.pointerId),n(s))}),t.addEventListener("pointermove",s=>{e&&Z&&n(s)}),t.addEventListener("pointerup",()=>{e=!1}),window.addEventListener("resize",Is),window.addEventListener("keydown",s=>{if(dt("settingsDialog").open)return;if(!dt("fetchBox").hidden){s.key==="Escape"&&dt("fetchClose").click();return}let r=s.target.tagName;if(!(r==="INPUT"||r==="SELECT"))if(s.code==="Space")Lc(),s.preventDefault();else if(s.code==="ArrowLeft")rn(ee-(s.shiftKey?3e4:5e3));else if(s.code==="ArrowRight")rn(ee+(s.shiftKey?3e4:5e3));else if(s.key===","||s.key==="."){let o=ja.indexOf(dr)+(s.key==="."?1:-1);o>=0&&o<ja.length&&(dr=ja[o],i.value=String(dr))}else s.key==="f"||s.key==="F"?dt("btnFollow").click():s.key==="m"||s.key==="M"?dt("btnMe").click():s.key==="t"||s.key==="T"?ot.topView():s.key==="2"?mr("2d"):s.key==="3"?mr("3d"):s.key==="h"||s.key==="H"?(ot.homeCamera(),Sn()):s.key==="Escape"&&(!dt("debrief").hidden||!dt("library").hidden?mi(""):fd())})}function Lc(){Z&&(!Ni&&ee>=Z.t1&&(ee=Z.t0),Ni=!Ni,Dc())}function kx(){dt("btnHome").onclick=()=>{ot.homeCamera(),Sn()},dt("btnTop").onclick=()=>ot.topView(),dt("btn3d").onclick=()=>mr("3d"),dt("btn2d").onclick=()=>mr("2d"),dt("btnDebrief").onclick=()=>mi(dt("debrief").hidden?"debrief":""),dt("btnLibrary").onclick=()=>mi(dt("library").hidden?"library":""),dt("btnMe").onclick=()=>{if(!Z||ot.meSlot<0)return;let n=Z.playerBySlot.get(ot.meSlot),s=Cc(n,ee);s&&(En(s.id,!1),ot.setFollow(s.id),Sn())},dt("btnFollow").onclick=()=>{ot.follow>=0?ot.setFollow(-1):ot.selected>=0&&ot.setFollow(ot.selected),Sn()};let i=dt("units");i.value=Ot.units,i.onchange=()=>{Ot.units=i.value,Rs(),gi(!0),fr()};let t=dt("me");t.value=Ot.me,t.onchange=()=>{if(Ot.me=t.value.trim(),Rs(),!Z)return;for(let s of Z.players)s.highlight=!1;ot.resolveMe();let n=Z.playerBySlot.get(ot.meSlot);n&&(n.highlight=!0),ot.restyle(),Fi(),fr(),Is(),to.reset(),ki.invalidate()};let e=dt("wingmen");e.value=Ot.wingmen||"",e.onchange=()=>{Ot.wingmen=e.value.trim(),Rs(),to.reset(),ki.invalidate()},dt("btnAll").onclick=()=>{if(Z){for(let n of Z.players)n.hidden=!1;ot.restyle(),Fi()}},dt("btnInvolved").onclick=()=>{if(!Z)return;let n=Rx();if(n.size){for(let s of Z.players)s.hidden=!n.has(s.slot);ot.restyle(),Fi()}},dt("evMine").onchange=fr,dt("evKind").onchange=fr}var Ox="Drag: rotate around the screen centre \xB7 Right-drag: move \xB7 Wheel: zoom to the cursor \xB7 Click: select \xB7 Double-click: follow (or centre on the ground) \xB7 Shift-click: measure",Bx="Drag: move \xB7 Wheel: zoom \xB7 Click: select \xB7 Double-click: follow \xB7 Shift-click: measure";function mr(i){ot.setMode(i),Ot.view!==i&&(Ot.view=i,Rs()),dt("btn3d").classList.toggle("on",i==="3d"),dt("btn2d").classList.toggle("on",i==="2d"),dt("btnTop").disabled=i==="2d",dt("hint").textContent=i==="2d"?Bx:Ox,dt("scale").hidden=i!=="2d"}function zx(){if(ot.mode!=="2d")return;let i=ot.metresPerPx(),t=Ot.units==="aviation",e=t?1852:1e3,n=[.1,.2,.5,1,2,5,10,20,50,100],s=n[0];for(let r of n)r*e/i<=160&&(s=r);dt("scaleBar").style.width=Math.round(s*e/i)+"px",dt("scaleTxt").textContent=s+(t?" nm":" km")}function Hx(){for(let i of Array.from(document.querySelectorAll("[data-set]"))){let t=i.dataset.set;i instanceof HTMLInputElement?i.checked=!!Ot[t]:i.value=String(Ot[t]),i.onchange=()=>{Ot[t]=i instanceof HTMLInputElement?i.checked:i.dataset.num?Number(i.value):i.value,t!=="liveRecord"&&pr.customize(),Rs(),(t==="shade"||t==="grid")&&ot.paintTerrain(),t==="liveRecord"&&md(!!Ot.liveRecord)}}}function Uc(i){i==="selected"&&gi(!0);for(let t of Array.from(document.querySelectorAll(".tabs button")))t.classList.toggle("on",t.dataset.tab===i);for(let t of["display","selected","events"])dt("tab-"+t).hidden=t!==i}function Vx(){for(let i of Array.from(document.querySelectorAll(".tabs button")))i.onclick=()=>Uc(i.dataset.tab)}function mi(i){dt("debrief").hidden=i!=="debrief",dt("library").hidden=i!=="library",dt("btnDebrief").classList.toggle("on",i==="debrief"),dt("btnLibrary").classList.toggle("on",i==="library"),i==="debrief"?ki.open():i==="library"&&to.open()}var ki=new Ga(dt("debrief"),{ses:()=>Z,settings:Ot,meSlot:()=>ot.meSlot,unitTitle:Ve,seek:i=>{mi(""),rn(i)},watch:(i,t,e)=>{mi(""),!(i<0||!Z)&&(rn(i),t>=0&&(En(t,!1),e&&(ot.setFollow(t),Sn())))}}),to=new Wa(dt("library"),{settings:Ot,saveSettings:()=>Rs(),close:()=>mi(""),openMatch:async i=>{mi("");let t=dt("session");t.value!==i&&(t.value=i,await Pc(i))}}),cd=0;function xd(i){let t=performance.now();!i&&t-cd<120||(cd=t,Z&&(dt("clock").textContent=je(ee-Z.t0),Is(),gi(!1),Ux(),eo(),zx(),dt("needle").style.transform="rotate("+-ot.viewHeading()+"deg)"))}function vd(i){let t=Math.min(100,i-ld);ld=i,Z&&(Ni&&(ee+=t*dr,ee>=Z.t1&&(ee=Z.t1,Ni=!1,Dc())),ot.update(ee),xd(!1)),requestAnimationFrame(vd)}window.wtrv={viewer:ot,seek:rn,select:En,showPage:mi,debrief:ki,library:to,get t(){return ee},get ses(){return Z},play:Lc};Cx();})();
/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
