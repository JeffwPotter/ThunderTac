"""Run against a dedicated library of complete Ground RB study sessions only."""
import math
import os
import re
import sqlite3
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path

from playwright.sync_api import sync_playwright


def check(db, sid, result):
    cells = defaultdict(lambda: [0, 0])
    routes = []
    samples = [0, 0]
    previous = None
    for unit, team, spawn, t, x, z in db.execute("""
        SELECT unit,team,spawn_no,t_ms,x,z FROM positions
        JOIN spawns USING(session_id,unit) JOIN players USING(session_id,slot)
        WHERE session_id=? ORDER BY unit,t_ms""", (sid,)):
        samples[team-1] += 1
        if previous is None or previous[0] != unit:
            start = t
            if spawn == 1:
                routes.append(dict(Team=team, Points=[]))
        else:
            _, at, east, north = previous
            if 0 < t-at <= 2000:
                cells[east//0.5, north//0.5][team-1] += t-at
        if spawn == 1 and t-start <= 120000:
            routes[-1]['Points'].append([math.floor(x*100), math.floor(z*100), t-start])
        previous = unit, t, x, z
    assert result['Samples'] == samples
    assert result['Routes'] == routes
    assert result['Cells'] == [[*k, *cells[k]] for k in sorted(cells)]
    assert len(result['Objectives']) == 3
    print(sid, samples, len(cells), 'cells', len(routes), 'routes', flush=True)


def combat(page, db, sid, result, output, name):
    teams = dict(db.execute('SELECT slot,team FROM players WHERE session_id=?', (sid,)))
    expected = defaultdict(lambda: [0, 0])
    for row in db.execute("""SELECT killer_kind,victim_kind,killer_slot,victim_slot,
                            coalesce(shooter_x,killer_x),coalesce(shooter_z,killer_z),victim_x,victim_z,team_kill,attribution
                            FROM engagements LEFT JOIN firing_positions USING(session_id,event_no) WHERE session_id=?""", (sid,)):
        for side in (0, 1):
            x, z = row[4+2*side:6+2*side]
            team = teams.get(row[2+side])
            other = teams.get(row[3-side])
            if row[side] != 'ground' or None in (x,z,team):
                continue
            if not side and (row[8] or team==other):
                continue
            quality = {'matched':1,'aligned':2}.get(row[9],0)
            counts = expected[x//0.5,z//0.5,team,side,quality]
            counts[0] += 1
            counts[1] += int(row[1-side]=='ground' and other==3-team and not row[8])
    assert sorted(result['Combat']) == sorted([*k[:4],*v,k[4]] for k,v in expected.items())

    def verify(layer, size=100, team=0, duel=False, minimum=0, confidence=0):
        cells = defaultdict(lambda: [0,0])
        for (x,z,t,side,quality), counts in expected.items():
            if quality < confidence: continue
            if not team or t==team:
                cells[x*0.5//size,z*0.5//size][side] += counts[int(duel)]
        cells = {k:v for k,v in cells.items() if sum(v)>=max(1,minimum)}
        k = sum(v[0] for v in cells.values())
        d = sum(v[1] for v in cells.values())
        side = int(layer=='deaths')
        shown = [v for v in cells.values() if layer=='kd' or v[side]]
        summary = f'{k} kills · {d} deaths' if layer=='kd' else f'{[k,d][side]} {layer} · Peak {max((v[side] for v in shown),default=0)}'
        assert page.inner_text('#gmSummary') == (f'{summary} · {len(shown)} cells' if shown else 'No matching cells')
        return k,d,len(shown)

    for layer in ('kills','deaths','kd'):
        page.click('#gmLayer [value='+layer+']')
        for size in [1,2.5,5,10,25,50,200,100]:
            page.click(f'#gmSize [value="{size}"]')
            verify(layer,size=size)
            if size==10:
                for _ in range(4):
                    page.click('#gmZoom button:first-child')
                page.wait_for_timeout(400)
                page.mouse.move(3,3)
                page.screenshot(path=output/(name+'-'+layer+'-10m.png'))
                page.click('#gmZoom button:last-child')
        page.evaluate("window.tiles=[]")
        page.click('#gmLayer [value='+layer+']')
        k,d,n = verify(layer)
        # Check every painted cell and its K/D or count colour at 100 m.
        tiles = page.evaluate("window.tiles")
        assert len(tiles)==n,(layer,len(tiles),n,tiles[:2])
        bounds = list(result['Objectives'])
        for key, width in [('Cells',0.5),('Combat',0.5)]:
            for x,z,*_ in result[key]:
                bounds.extend([(x*width,z*width),((x+1)*width,(z+1)*width)])
        bounds.extend((x/100,z/100) for r in result['Routes'] for x,z,_ in r['Points'])
        xs,zs = zip(*bounds)
        cx,cz = (max(xs)+min(xs))/2,(max(zs)+min(zs))/2
        width,height = page.eval_on_selector('#gmPlot canvas','c=>[c.clientWidth,c.clientHeight]')
        cells = defaultdict(lambda:[0,0])
        for (x,z,t,side,quality),counts in expected.items():
            cells[x//200,z//200][side]+=counts[0]
        seen = set()
        for px,py,w,h,color in tiles:
            scale = (w+1.2)/100
            i = (cx+(px-0.6-width/2)/scale)/100
            j = (cz-(py-0.6-height/2)/scale)/100-1
            key = round(i),round(j)
            assert abs(i-key[0])+abs(j-key[1])<0.0001 and key not in seen
            seen.add(key)
            a,b = cells[key]
            if layer=='kd':
                assert color==['#f25169','#ff9c69','#e4ddaa','#55d6aa','#53c8ff'][4 if not b else 3 if a>b else 2 if a==b else 1 if a else 0]
            else:
                assert (a if layer=='kills' else b)>0
        page.mouse.move(3,3)
        page.screenshot(path=output/(name+'-'+layer+'.png'))
        for team in [1,2,0]:
            page.click(f'#gmTeams [value="{team}"]')
            verify(layer,team=team)
    print('combat',name,k,d,n,flush=True)
    for level in [1,2,0]:
        page.select_option('#gmQuality',str(level))
        verify('kd',confidence=level)
    page.check('#gmDuel')
    verify('kd',duel=True)
    page.uncheck('#gmDuel')
    for size in (5,10,25,50,200,100):
        page.click(f'#gmSize [value="{size}"]')
        verify('kd',size=size)
    page.check('#gmMin')
    verify('kd',minimum=3)
    page.uncheck('#gmMin')


exe, sessions, assets, output = [Path(arg).resolve() for arg in sys.argv[1:]]
output.mkdir(parents=True, exist_ok=True)
env = dict(os.environ, LOCALAPPDATA=str(output))
args = [exe, '-sessions', sessions, '-terrain', assets/'terrain', '-catalog', assets/'catalog']
subprocess.run(args+['-index-ground'], env=env, creationflags=subprocess.CREATE_NO_WINDOW, check=True)
db = sqlite3.connect(sessions/'ground.sqlite')
proc = subprocess.Popen(args+['-no-open'], env=env, creationflags=subprocess.CREATE_NO_WINDOW)
try:
    log = output/'WTReplayViewer/viewer.log'
    for _ in range(80):
        time.sleep(.15)
        url = re.search(r'http://127.0.0.1:[0-9]+/', log.read_text())
        if url:
            break
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width':1366,'height':800})
        page.set_default_timeout(15000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("""{
          const rect = CanvasRenderingContext2D.prototype.fillRect;
          window.tiles = [];
          CanvasRenderingContext2D.prototype.fillRect = function(...args) {
            if (this.canvas.closest('#gmPlot') && args[2]===args[3] && args[2]>5 && this.getTransform().b===0)
              window.tiles.push([...args,this.fillStyle]);
            return rect.apply(this,args);
          };
          const original = CanvasRenderingContext2D.prototype.arc;
          CanvasRenderingContext2D.prototype.arc = function(...args) {
            if (this.canvas.closest('#gmPlot')) window.markers.push(args.slice(0,2));
            return original.apply(this,args);
          };
          window.markers = [];
        }""")
        page.goto(url[0])
        page.wait_for_function("!!window.wtrv?.ses")
        ids = page.locator('#session option').evaluate_all('os=>os.map(o=>o.value)')
        assert len(ids) == 5
        for index, name in enumerate(ids):
            if page.input_value('#session') != name:
                page.select_option('#session', name)
            page.wait_for_function('id=>wtrv.ses.id===id', arg=name)
            sid = page.evaluate('wtrv.ses.manifest.source.sessionId')
            with page.expect_response('**/api/ground-map/*?scope=match') as resp:
                page.click('#btnGroundMaps')
            result = resp.value.json()
            check(db, sid, result)
            page.wait_for_selector('#gmStatus',state='hidden')
            assert 'ground spawns' in page.inner_text('#gmSummary')
            page.screenshot(path=output/(name+'-density.png'))
            for size in [1,2.5,5,10,25,50,100,200]:
                page.click(f'#gmSize [value="{size}"]')
                times = defaultdict(int)
                for x,z,a,b in result['Cells']:
                    times[x*0.5//size,z*0.5//size] += a+b
                peak = float(page.inner_text('#gmPeak').replace(' s','').replace(',',''))
                assert abs(peak-max(times.values())/1000)<0.006
                if size==5:
                    for _ in range(3):
                        page.click('#gmZoom button:first-child')
                    page.wait_for_timeout(450)
                    page.mouse.move(3,3)
                    page.screenshot(path=output/(name+'-density-5m.png'))
                    page.click('#gmZoom button:last-child')
            page.click('#gmSize [value="10"]')
            combat(page, db, sid, result, output, name)
            page.click('#gmLayer [value=routes]')
            for seconds in [30,60,120]:
                page.evaluate('window.markers=[]')
                page.click(f'#gmTime [value="{seconds}"]')
                assert page.get_attribute(f'#gmTime [value="{seconds}"]','aria-pressed') == 'true'
                # Each route draws a start ring and its last in-window sample.
                points = page.evaluate("window.markers")
                assert len(points) == 2*len(result['Routes'])
                ends = [next(p for p in reversed(r['Points']) if p[2]<=seconds*1000)
                        for r in result['Routes']]
                # Infer the uniform canvas transform from two distinct starts.
                starts = [r['Points'][0] for r in result['Routes']]
                a, b = min(range(len(starts)), key=lambda i: starts[i][0]), max(range(len(starts)), key=lambda i: starts[i][0])
                scale = (points[2*b][0]-points[2*a][0])/(starts[b][0]-starts[a][0])
                assert scale > 0
                for i,(x,z,_) in enumerate(ends):
                    assert abs(points[2*i+1][0]-points[2*a][0]-(x-starts[a][0])*scale)<0.01
                    assert abs(points[2*i+1][1]-points[2*a][1]+(z-starts[a][1])*scale)<0.01
            page.screenshot(path=output/(name+'-routes.png'))
            for team in [1,2,0]:
                page.click(f'#gmTeams [value="{team}"]')
                count = sum(not team or r['Team']==team for r in result['Routes'])
                assert page.inner_text('#gmSummary') == f'{count} first-spawn routes'
            page.click('#gmZoom button:first-child')
            page.click('#gmZoom button:last-child')
            page.click('#gmCaps')
            page.click('#gmLayer [value=density]')
            for team in [1,2]:
                page.click(f'#gmTeams [value="{team}"]')
                assert page.inner_text('#gmSummary').startswith(str(result['Spawns'][team-1])+' ')
            page.select_option('#gmScope','mission')
            page.wait_for_function("document.querySelector('#gmCount').textContent.includes('1 indexed match')")
            if not index:
                page.set_viewport_size({'width':1024,'height':680})
                page.screenshot(path=output/'compact.png')
                assert page.evaluate('document.querySelector("#top").scrollWidth<=innerWidth')
                page.set_viewport_size({'width':1366,'height':800})
            page.keyboard.press('Escape')
            page.wait_for_selector('#groundMaps',state='hidden')
            assert not errors, errors
        browser.close()
        print('PASS Ground RB field maps')
finally:
    db.close()
    proc.terminate()
    proc.wait()
