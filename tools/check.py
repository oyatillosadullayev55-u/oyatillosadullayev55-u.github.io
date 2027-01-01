"""Run from repository root with Chrome and Python Playwright installed."""
from urllib.parse import urlsplit
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=root))
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}/'
Path('previews').mkdir(exist_ok=True)
errors = []

def api(route):
    if '/Meva-market/' in route.request.url:
        route.fulfill(json={'assets': [
            {'name': name, 'state': 'uploaded', 'size': 3000000,
             'browser_download_url': 'https://github.com/oyatillosadullayev55-u/Meva-market/releases/download/v1/' + name}
            for name in ('app.apk','debug.apk','source.zip')]})
    else:
        route.fulfill(status=404, json={})

with sync_playwright() as app:
    browser = app.chromium.launch(channel='chrome')
    page = browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(4500)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('https://api.github.com/**', api)
    for code, file in [('uz','index.html'),('en','en.html'),('ru','ru.html')]:
        page.goto(base + file)
        assert page.locator('html').get_attribute('lang') == code
        assert page.locator('h1').count() == 1
        json.loads(page.locator('script[type="application/ld+json"]').text_content())
        for url in page.locator('[href],[src]').evaluate_all(
                "els=>els.map(e=>e.getAttribute('href') || e.getAttribute('src'))"):
            if url.startswith('#'):
                assert page.locator(url).count() == 1, url
            elif not url.startswith(('https:', 'mailto:', 'data:')):
                assert (root / urlsplit(url).path).is_file(), url
        for width in (320,390,768,820,1024,1440):
            page.set_viewport_size({'width':width,'height':900})
            page.evaluate('window.scrollTo(0, 0)')
            page.screenshot(path=f'previews/{code}-{width}.png',full_page=True)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (code, width)
            assert page.locator('.device img').count() == 3
            assert page.locator('.device img').evaluate_all('els=>els.every(e=>e.naturalWidth>0)')
            page.click('#next')
            assert page.locator('.front img').get_attribute('src') == 'assets/restaurants.png'
            page.click('#prev')
            assert page.locator('.front img').get_attribute('src') == 'assets/osongo.png'
            page.click('#find')
            page.wait_for_selector('dialog[open]')
            page.click('dialog button')
            page.wait_for_selector('dialog', state='hidden')
            if width <= 800:
                page.click('#menu')
                page.click('nav a[href="#work"]')
                assert not page.is_visible('nav')
        for category, total in [('mobile',7),('web',1),('backend',1),('all',9)]:
            page.click(f'[data-filter="{category}"]')
            assert page.locator('article:visible').count() == total
        page.locator('[data-release="Meva-market"]').scroll_into_view_if_needed()
        page.wait_for_selector('.apk')
        assert page.locator('.apk').count() == 1
        page.keyboard.press('Control+k')
        page.fill('dialog input','EDUCENTER')
        assert page.locator('dialog a').count() == 1
        page.keyboard.press('Escape')
        page.wait_for_selector('dialog', state='hidden')
        page.click('#theme')
        theme = page.locator('html').get_attribute('data-theme')
        page.reload()
        assert page.locator('html').get_attribute('data-theme') == theme
        with page.expect_download() as download:
            page.click('[download]')
        assert download.value.path().read_bytes().startswith(b'%PDF')
        print(code, 'passed')
    page.select_option('#language', 'en.html')
    page.wait_for_url('**/en.html*')
    card = page.locator('article').first
    assert card.evaluate('e=>getComputedStyle(e).animationName') == 'none'
    page.emulate_media(reduced_motion='no-preference')
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.wait_for_function("document.querySelector('.pearl').getAnimations().length > 0")
    assert page.locator('h1 em').evaluate('e=>getComputedStyle(e).animationName') == 'spectrum'
    for width in (390, 1440):
        page.set_viewport_size({'width':width,'height':900})
        card.evaluate('''e => window.scrollTo({top:e.offsetTop - innerHeight + 80, behavior:"instant"})''')
        page.wait_for_function('''() => {
            const style = getComputedStyle(document.querySelector('article'));
            return style.animationName === 'rise' && +style.opacity > .16 && +style.opacity < 1;
        }''')
        page.evaluate("window.scrollBy({top:330,behavior:'instant'})")
        page.wait_for_function("() => +getComputedStyle(document.querySelector('article')).opacity > .99")
        page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.click('#motion')
    assert card.evaluate('e=>getComputedStyle(e).animationName') == 'none'
    assert page.locator('h1 em').evaluate('e=>e.getAnimations().length') == 0
    assert page.locator('.pearl').evaluate('e=>e.getAnimations().length') == 0
    page.reload()
    assert page.locator('#motion').get_attribute('aria-pressed') == 'true'
    page.click('#motion')
    scene = page.locator('.scene').bounding_box()
    x = scene['x'] + scene['width'] / 2
    y = scene['y'] + scene['height'] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 100, y, steps=6)
    page.mouse.up()
    assert page.locator('.front img').get_attribute('src') == 'assets/restaurants.png'
    assert not errors, errors
    browser.close()
server.shutdown()
