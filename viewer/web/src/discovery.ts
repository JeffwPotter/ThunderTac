type Battle = {id:string, level:string, start:string, mission:string, libraryId?:string};
type Discovery = {battles:Battle[], folders:string[], skipped:number, duplicates:number};
type Job = {id:string, state:string, pieces:number, bytes:number, message?:string};

export function bindFetch(prettyLevel:(s:string)=>string) {
  const $ = (id:string) => document.getElementById(id)!;
  const button = (id:string) => $(id) as HTMLButtonElement;
  const box = $('fetchBox'), input = $('fetchId') as HTMLInputElement;
  const recent = $('battles'), info = $('scanInfo'), msg = $('fetchMsg');
  const latest = button('latestBattle'), refresh = button('rescan'), go = button('fetchGo');
  const date = new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const open = (id:string) => location.assign(location.pathname+'?s='+encodeURIComponent(id));
  const say = (text:string, error=false) => { msg.textContent=text; msg.classList.toggle('err',error); };
  let busy=false, pending:Promise<Battle|undefined>|undefined, previous='';
  function setBusy(value:boolean) {
    busy=value;
    latest.disabled=go.disabled=input.disabled=refresh.disabled=value;
    for(const b of recent.querySelectorAll('button')) b.disabled=value;
  }

  async function scan():Promise<Battle|undefined> {
    if (pending) return pending;
    pending = (async () => {
      try {
        const res = await fetch('/api/discovery',{cache:'no-store'});
        if (!res.ok) throw Error();
        const data:Discovery = await res.json();
        const first=data.battles[0], key=JSON.stringify(data);
        if(previous===key) return first;
        previous=key;
        latest.hidden=!first;
        if(first) {
          latest.textContent=first.libraryId?'Open latest':'Import latest';
          latest.title=prettyLevel(first.level)+' · '+date.format(new Date(first.start));
        }
        info.title=data.folders.join('\n');
        info.textContent=!data.folders.length ? 'No replay folder found. Set WTRV_REPLAYS to your War Thunder Replays folder or paste a link below.' :
          data.battles.length+(data.battles.length===1?' recent battle · ':' recent battles · ')+data.battles.filter(b=>b.libraryId).length+' in library'+
          (data.duplicates?' · '+data.duplicates+(data.duplicates===1?' duplicate grouped':' duplicates grouped'):'')+
          (data.skipped?' · '+data.skipped+' incomplete or unsupported':'');
        const items=document.createDocumentFragment();
        for(const b of data.battles) {
          const row=document.createElement('div'), name=document.createElement('span');
          const time=document.createElement('time'), action=document.createElement('button');
          row.className='battle'; row.dataset.session=b.id;
          name.textContent=prettyLevel(b.level);
          name.title=b.mission+' · '+b.id;
          time.dateTime=b.start; time.textContent=date.format(new Date(b.start));
          action.textContent=b.libraryId?'Open':'Import';
          action.className=b.libraryId?'imported':'on';
          action.disabled=busy;
          action.onclick=()=>b.libraryId?open(b.libraryId):start(b.id,prettyLevel(b.level));
          row.append(name,time,action); items.append(row);
        }
        recent.replaceChildren(items);
        return first;
      } catch {
        previous=''; latest.hidden=true; recent.replaceChildren();
        info.textContent='Could not scan replays. Refresh to retry.';
        return undefined;
      }
    })();
    try {return await pending;} finally {pending=undefined;}
  }

  async function start(raw:string, label='Match') {
    if(busy) return;
    if(!raw){say('Paste a replay link or session ID first.',true);return;}
    setBusy(true);
    box.hidden=false; say('Checking '+label+'…');
    try {
      let response=await fetch('/api/fetch?id='+encodeURIComponent(raw),{method:'POST'});
      if(!response.ok) throw Error(await response.text());
      for(;;) {
        const job:Job=await response.json();
        if(job.state==='done') {
          if(!box.hidden) {open(job.id);return;}
          say(label+' is ready. Choose Open to view it.');
          await scan(); return;
        }
        if(job.state==='failed') {
          const reason=job.message || 'Import failed.';
          if(reason.startsWith('conversion failed')) {
            const last=reason.trim().split('\n').pop();
            throw Error(label+' · Conversion failed. Downloaded pieces kept for retry. No match added.\n'+last);
          }
          throw Error(reason);
        }
        say(label+' · '+(job.state==='converting'?'Converting…':'Downloading…')+
          ' '+job.pieces+' pieces · '+(job.bytes/1e6).toFixed(1)+' MB');
        await new Promise(resolve=>setTimeout(resolve,700));
        response=await fetch('/api/fetch/'+encodeURIComponent(job.id),{cache:'no-store'});
        if(!response.ok) throw Error('Progress unavailable. Refresh to check the library.');
      }
    } catch(e) {say(e instanceof Error?e.message:'Could not reach the viewer.',true);}
    finally {setBusy(false);}
  }

  latest.onclick=async()=>{
    if(busy)return;
    const first=await scan();
    if(!first){box.hidden=false;return;}
    if(first.libraryId)open(first.libraryId);
    else await start(first.id,prettyLevel(first.level));
  };
  $('btnFetch').onclick=()=>{box.hidden=false;void scan();};
  $('fetchClose').onclick=()=>{box.hidden=true;};
  refresh.onclick=()=>{if(!busy){say('');void scan();}};
  input.onkeydown=e=>{if(e.key==='Enter')go.click();};
  go.onclick=()=>start(input.value.trim());
  const update=()=>{if(!busy && !document.hidden)void scan();};
  window.addEventListener('focus',update);
  window.setInterval(update,60000);
  void scan();
}
