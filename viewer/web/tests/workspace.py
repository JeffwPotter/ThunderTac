"""Run with Playwright, Edge and test copies of .wtr files. See viewer/README.md."""
from pathlib import Path
import os, re, subprocess, sys, time
from playwright.sync_api import sync_playwright

exe, sessions, assets, output = [Path(arg).resolve() for arg in sys.argv[1:]]
output.mkdir(parents=True, exist_ok=True)
proc = subprocess.Popen([exe, '-no-open', '-sessions', sessions, '-terrain', assets/'terrain',
                         '-catalog', assets/'catalog'], env=dict(os.environ, LOCALAPPDATA=str(output)),
                        creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
try:
    log = output/'WTReplayViewer/viewer.log'
    for _ in range(60):
        time.sleep(.25)
        if log.exists():
            url = re.search('http://127.0.0.1:[0-9]+/', log.read_text())
            if url:
                break
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='msedge', args=['--enable-unsafe-swiftshader'])
        p = b.new_page(viewport={'width':1366,'height':768})
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url[0])
        p.wait_for_function("!!window.wtrv?.ses")
        ids = p.locator('#session option').evaluate_all('os=>os.map(o=>o.value)')
        assert ids and len(ids) == len(list(sessions.glob('*.wtr')))
        for button in ['settingsBtn', 'settingsDialog .done', 'openPlayers', 'closePlayers',
                       'closeRight', 'openRight', 'btnFetch', 'fetchClose', 'btn2d', 'btn3d']:
            p.click('#'+button)
        modes = {}
        for sid in ids:
            p.select_option('#session', sid)
            p.wait_for_function('id=>wtrv.ses?.id===id', arg=sid)
            level, ground = p.evaluate('[wtrv.ses.levelName, wtrv.ses.ground]')
            print(level,ground)
            assert p.inner_text('#battleMode') == ('Ground RB' if ground else 'Air RB')
            assert p.locator('#quick [data-set]').count() == 4
            assert p.is_visible('#quick [data-set='+('shells' if ground else 'notchAssist')+']')
            assert not p.is_visible('#decodeWarning')
            p.evaluate('wtrvTest.seek((wtrv.ses.t0+wtrv.ses.t1)/2)')
            p.wait_for_timeout(150)
            assert p.evaluate("document.querySelector('#canvasHost canvas').clientWidth>500")
            if ground not in modes:
                modes[ground] = sid
                p.screenshot(path=output/('ground.png' if ground else 'air.png'))
                p.click('#groups summary >> nth=0')
                p.click('#groups summary >> nth=0')
                p.click('#quick input >> nth=0')
                p.click('#quick input >> nth=0')
                p.click('#btnMe')
                p.click('[data-tab=events]')
                p.click('[data-tab=display]')
        assert len(modes) == 2
        assert not errors, errors[:3]
        print('PASS', len(ids), 'matches')
        b.close()
finally:
    proc.terminate()
    proc.wait()
