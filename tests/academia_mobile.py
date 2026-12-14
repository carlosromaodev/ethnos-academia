"""Gestos na web móvel. Usar após o build com o servidor de preview activo."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import gettempdir
from playwright.sync_api import sync_playwright, expect

cli = ArgumentParser()
cli.add_argument('--origin',default='http://127.0.0.1:49828')
cli.add_argument('--shots',action='store_true')
args=cli.parse_args()
root=args.origin.rstrip('/')
base=root+'/academia.html#'
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    ctx=browser.new_context(viewport={'width':375,'height':455},has_touch=True,is_mobile=True)
    p=ctx.new_page()
    p.set_default_timeout(35000)
    cdp=ctx.new_cdp_session(p)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def shot(name):
        if args.shots:
            p.screenshot(path=Path(gettempdir())/('eth-mobile-'+name+'.jpg'),quality=86)
    def touch(kind, x=185, y=143):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,
            touchPoints=[] if kind in ['End','Cancel'] else [dict(x=x,y=y)]))
    def pull(dy, dx=0):
        touch('Start')
        for part in range(1,9):
            touch('Move',185+dx*part/8,143+dy*part/8)
    def release(reload):
        if reload:
            with p.expect_navigation(wait_until='domcontentloaded',timeout=20000):
                touch('End')
            p.wait_for_function("performance.getEntriesByType('navigation')[0].type==='reload'")
        else:
            touch('End')
            p.wait_for_timeout(600)
            expect(p.locator('[data-ethnos-pull]')).to_be_hidden()
    p.goto(base+'entrar')
    header=p.locator('.access-form header')
    header.wait_for()
    p.evaluate('document.fonts.ready')
    p.wait_for_timeout(650)
    y=header.bounding_box()['y']
    p.evaluate('window.scrollTo(0, document.body.scrollHeight)')
    p.wait_for_timeout(280)
    assert p.evaluate('scrollY')>0
    assert abs(y-header.bounding_box()['y'])<1
    shot('fixo')
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_timeout(200)
    pull(42,110)
    release(False)
    pull(54)
    expect(p.locator('[data-ethnos-pull]')).to_be_visible()
    release(False)
    assert p.evaluate("performance.getEntriesByType('navigation')[0].type")!='reload'
    pull(175)
    p.wait_for_timeout(140)
    shot('marca')
    expect(p.locator('[data-ethnos-pull]')).to_have_attribute('data-state','ready')
    release(True)
    p.wait_for_selector('[name=password]')
    p.set_viewport_size({'width':390,'height':844})
    p.goto(base+'verificar')
    p.locator('.code-grid input').first.press_sequentially('381947')
    p.locator('#accept-demo').check()
    expect(p.locator('[data-action=next]')).to_contain_text('Criar conta')
    expect(p.locator('.mini-pass,.id-card')).to_have_count(0)
    p.locator('[data-action=next]').click()
    p.wait_for_selector('.account-reveal',state='attached')
    p.wait_for_selector('.photo-picker')
    p.wait_for_timeout(650)
    shot('foto')
    image=p.locator('input[data-photo-file]')
    image.set_input_files({'name':'falsa.jpg','mimeType':'image/jpeg','buffer':b'bad-image'})
    expect(p.locator('.photo-picker [role=alert]')).to_be_visible()
    image.set_input_files(str(Path('assets/estudante-teresa.jpg')))
    expect(p.locator('.photo-preview img')).to_have_attribute('data-source','local')
    p.wait_for_timeout(300)
    shot('retrato')
    p.locator('[data-action=next]').click()
    p.wait_for_selector('[data-view=AlM10f]')
    expect(p.locator('[data-avatar=local]')).to_be_visible()
    p.reload()
    p.wait_for_selector('[data-avatar=local]')
    p.wait_for_timeout(800)
    shot('cartao')
    print('Cabeçalho, gesto de actualizar, foto e cartão verificados.',flush=True)
    p.goto(root+'/')
    p.wait_for_selector('[data-ethnos-scroll]')
    p.wait_for_timeout(500)
    pull(170)
    release(True)
    p.wait_for_selector('[data-ethnos-scroll]')
    print('Gesto verificado também na página institucional.', flush=True)
    assert not errors,errors
    browser.close()
