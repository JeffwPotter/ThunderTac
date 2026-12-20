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
                cells[east//25, north//25][team-1] += t-at
        if spawn == 1 and t-start <= 120000:
            routes[-1]['Points'].append([math.floor(x*100), math.floor(z*100), t-start])
        previous = unit, t, x, z
    assert result['Samples'] == samples
    assert result['Routes'] == routes
    assert result['Cells'] == [[*k, *cells[k]] for k in sorted(cells)]
    assert len(result['Objectives']) == 3
    print(sid, samples, len(cells), 'cells', len(routes), 'routes', flush=True)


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
