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
        activation_match = None
        for sid in ids:
            if p.input_value('#session') != sid:
                p.select_option('#session', sid)
            p.wait_for_function('id=>wtrv.ses?.id===id', arg=sid)
            level, ground = p.evaluate('[wtrv.ses.levelName, wtrv.ses.ground]')
            print(level,ground, p.locator('.ev').count(), 'events', p.locator('.ev strong',has_text='Radar active').count(), 'activations')
            assert p.locator('.ev').count() > 0
            if level == 'avg_northern_india' or (not activation_match and p.locator('.ev strong',has_text='Radar active').count()):
                activation_match = sid
            assert p.evaluate('''[...document.querySelectorAll("#quick label")].every(l=>l.scrollWidth<=l.clientWidth+1)''')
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
        def load(ground):
            if p.input_value('#session') != modes[ground]:
                p.select_option('#session', modes[ground])
            p.wait_for_function('id=>wtrv.ses?.id===id', arg=modes[ground])
        for ground in [False, True]:
            load(ground)
            names = p.locator('#preset option').all_text_contents()
            assert len(names) == 6
            for name in names:
                p.select_option('#preset', name)
                assert p.input_value('#preset') == name
            p.select_option('#preset','Tactical')
            p.select_option('[data-set=labels]', 'off' if ground else 'focus')
            assert p.input_value('#preset') == 'Custom'
            p.select_option('#preset','Clean')
            p.select_option('#preset','Custom')
            assert p.input_value('[data-set=labels]') == ('off' if ground else 'focus')
            p.click('#openPlayers')
            p.fill('#playerSearch', 'xyz-no-match')
            assert not p.locator('.pl:visible').count()
            p.fill('#playerSearch', '')
            assert p.locator('.pl:visible').count() > 20
            p.click('.pl .nm >> nth=0')
            p.click('#closePlayers')
            if ground:
                p.evaluate('wtrvTest.select(wtrv.ses.players.find(p=>p.units.length>1).units[0])')
                p.select_option('#spawn', index=1)
                assert p.input_value('#spawn') == str(p.evaluate('wtrv.viewer.selected'))
            p.click('[data-tab=display]')
        p.wait_for_timeout(300)
        assert not p.is_visible('#saveWarning')
        p.reload()
        p.wait_for_function("!!window.wtrv?.ses")
        for ground in [True, False]:
            load(ground)
            assert p.input_value('[data-set=labels]') == ('off' if ground else 'focus')
            p.select_option('#preset','Tactical')
        print('PASS presets, search, spawns and saved profiles')
        for ground in [False, True]:
            load(ground)
            p.click('#eventFilter')
            count = p.locator('.ev').count()
            p.click('#evMine')
            assert 0 < p.locator('.ev').count() < count
            p.click('#evMine')
            p.select_option('#evKind','ground' if ground else 'shots')
            assert p.locator('.ev').count() > 1
            p.click('#nextEvent')
            first = p.inner_text('.ev.current')
            p.click('#nextEvent')
            assert p.inner_text('.ev.current') != first
            p.click('#prevEvent')
            assert p.inner_text('.ev.current') == first
            p.select_option('#evKind','kills')
            rect = p.locator('#strip').bounding_box()
            x = p.evaluate('''() => {
              const s=wtrv.ses, v=s.kills.find(k=>s.units[k.victim]?.kind==='aircraft' ||
                (s.units[k.victim]?.kind==='ground' && s.units[k.victim]?.player>=0));
              return 6+(v.t-s.t0)/(s.t1-s.t0)*(document.querySelector('#strip').clientWidth-12)
            }''')
            p.mouse.move(rect['x']+x,rect['y']+7)
            p.wait_for_selector('#eventTip:visible')
            p.mouse.click(rect['x']+x,rect['y']+7)
            assert p.locator('.ev.current').count() == 1
            p.mouse.move(rect['x']+20,rect['y']+20)
            p.mouse.down()
            p.mouse.move(rect['x']+rect['width']/2,rect['y']+20,steps=4)
            p.mouse.up()
            assert p.evaluate('Math.abs((wtrv.t-wtrv.ses.t0)/(wtrv.ses.t1-wtrv.ses.t0)-.5)<.01')
            p.select_option('#evKind','all')
            p.click('[data-tab=display]')
        print('PASS event filtering, next/previous, hover, click and drag')
        if activation_match:
            p.select_option('#session',activation_match)
            p.wait_for_function('id=>wtrv.ses.id===id',arg=activation_match)
            p.click('#eventFilter')
            p.select_option('#evKind','active')
            expected = p.evaluate('''wtrv.ses.launches.filter(l=>l.guidance==='ARH' &&
                wtrv.ses.units[l.missile]?.seekerMode?.includes(2)).length''')
            assert expected and p.locator('.ev').count() == expected
            p.click('.ev >> nth=0')
            assert p.evaluate("wtrv.ses.units[wtrv.viewer.selected].kind==='missile'")
            print('PASS',expected,'activation markers')
            p.select_option('#evKind','all')
            p.click('#btnMe')
            p.wait_for_selector('#notchPanel:visible')
            p.click('#btn2d')
            p.click('#btn3d')
            p.click('#btnHome')
            p.click('#btnDebrief')
            p.wait_for_selector('#debrief:visible')
            p.click('#btnDebrief')
            p.click('#btnLibrary')
            p.wait_for_selector('#library:visible')
            p.click('#btnLibrary')
            p.click('[data-tab=display]')
            p.set_viewport_size({'width':1024,'height':680})
            assert p.evaluate('document.querySelector("#top").scrollWidth<=innerWidth')
            p.click('#openPlayers')
            assert p.is_visible('#playerSearch')
            p.click('#closePlayers')
            print('PASS notch panel, analysis pages and compact layout')
        assert not errors, errors[:3]
        print('PASS', len(ids), 'matches')
        b.close()
finally:
    proc.terminate()
    proc.wait()
