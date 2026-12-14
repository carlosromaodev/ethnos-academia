"""Teste do frontend ETHNOS. Requer Python, Playwright e Chrome.
Execute depois do build com o servidor de preview activo.
"""
from argparse import ArgumentParser
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

routes = ('entrar registo verificar recuperar boasvindas catalogo painel curso curso-4 '
          'pagamento pedido meus-cursos aula mural agenda certificados compras perfil '
          'ajuda formadores mentoria educador videos editor calendario convite admin '
          'conciliacao turmas reembolso').split()
sizes = [320,390,768,1024,1280,1728]


def check_layout(page, base):
    page.emulate_media(reduced_motion='reduce')
    page.goto(base+'#entrar')
    page.wait_for_selector('[data-action=login]')
    page.locator('[name=password]').fill('00000')
    page.locator('[data-action=login]').click()
    page.wait_for_selector('.rail')
    for width in sizes:
        page.set_viewport_size({'width': width, 'height': 840})
        for name in routes:
            page.goto(base+'#'+name)
            page.wait_for_function("""name=>document.querySelector('#academy').getAttribute('data-page')===name""",arg=name)
            page.evaluate('document.fonts.ready')
            page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
            bad=page.evaluate("""()=>{
                const alerts=[];
                if(document.documentElement.scrollWidth>innerWidth)alerts.push('body');
                for(const el of document.querySelectorAll('#academy *')){
                    if(el.closest('.segments,.track,.staff-head nav,.filters,.my-course-filters,.table-scroll,[style*="overflow-x: auto"],.identity')) continue;
                    const box=el.getBoundingClientRect();
                    if(!box.width || !box.height || box.right<=innerWidth+2 && box.left>=-2)continue;
                    const label=el.innerText?.trim()||el.getAttribute('aria-label');
                    if(label && !Array.from(el.children).some(c=>c.getBoundingClientRect().right>innerWidth+2))alerts.push(label.slice(0,28));
                }
                return alerts.slice(0,4);
            }""")
            assert not bad,(width,name,bad)
        print(width, len(routes), 'vistas sem transbordo lateral',flush=True)


def check_access(p, base):
    def go(name):
        p.goto(base+'#'+name)
        p.wait_for_function("n=>document.getElementById('academy').dataset.page===n",arg=name)
    def click(selector):
        p.locator(selector).first.click()
    def paste_code(value):
        p.locator('.code-grid input').first.evaluate("""(input,value)=>{
            const data=new DataTransfer();
            data.setData('text/plain',value);
            input.dispatchEvent(new ClipboardEvent("paste",{clipboardData:data,bubbles:true,cancelable:true}));
        }""",value)
    p.set_viewport_size({'width':390,'height':844})
    go('entrar')
    expect(p.locator('[name=phone]')).to_have_value('940000000')
    password=p.locator('[name=password]')
    expect(password).to_be_empty()
    click('[data-action=login]')
    expect(password).to_be_focused()
    password.fill('00000')
    click('button:has-text("Mostrar")')
    expect(password).to_have_attribute('type','text')
    click('button:has-text("Ocultar")')
    expect(password).to_have_attribute('type','password')
    if '127.0.0.1' in base:
        password.fill('incorrecta')
        click('[data-action=login]')
        expect(p.locator('#login-error')).to_contain_text('Verifique')
        assert p.request.post(base.split('/academia.html')[0]+'/api/portal',
            data={'action':'demo-login','phone':'940000000'}).status == 401
    click('a[href="#recuperar"]')
    click('[data-action=next]')
    expect(p.locator('.code-grid input')).to_have_count(6)
    p.locator('.code-grid input').first.press_sequentially('381')
    p.keyboard.press('Backspace')
    expect(p.locator('.code-grid input').nth(2)).to_have_value('')
    p.keyboard.type('1948')
    expect(p.locator('[role=alert]')).to_contain_text('incorrecto')
    click('.code-channel')
    expect(p.locator('.verify-destination')).to_contain_text('WhatsApp')
    paste_code('381 947')
    expect(p.locator('.code-actions')).to_contain_text('Número verificado')
    click('[data-action=next]')
    p.locator('[name=password]').fill('Exemplo2026')
    p.locator('[name=repeat]').fill('Exemplo2026')
    click('[data-action=next]')
    click('[data-action=next]')
    expect(p.locator('[name=phone]')).to_be_visible()
    go('registo')
    for _ in range(3):
        click('[data-action=next]')
    expect(p.locator('.code-grid input')).to_have_count(6)
    expect(p.locator('.verify-summary')).to_be_visible()
    p.locator('.code-grid input').first.press_sequentially('381947')
    expect(p.locator('.code-actions')).to_contain_text('Número verificado')
    p.locator('#accept-demo').check()
    click('[data-action=next]')
    expect(p.locator('.portraits')).to_be_visible()
    click('[data-action=next]')
    p.wait_for_selector('[data-view=AlM10f]')
    p.set_viewport_size({'width':1440,'height':900})
    go('verificar')
    expect(p.locator('[data-view=AlD0d]')).to_be_visible()
    cells=p.locator('.code-grid input')
    assert cells.evaluate_all('(xs)=>xs.length===6 && xs.every(x=>x.offsetHeight===84 && x.offsetWidth===72)')
    paste_code('381947')
    expect(p.locator('.code-actions')).to_contain_text('Número verificado')
    expect(p.locator('.portrait-step')).to_be_visible()
    p.set_viewport_size({'width':390,'height':844})
    expect(p.locator('[data-view=AlM10e]')).to_be_visible()
    expect(cells.nth(5)).to_have_value('7')
    expect(p.locator('.code-actions')).to_contain_text('Número verificado')
    p.set_viewport_size({'width':1440,'height':900})
    go('entrar')
    click('.google-login')
    click('dialog .secondary')
    expect(p.locator('[name=phone]')).to_have_value('aluna@example.com')
    p.locator('[name=remember]').check()
    password.fill('00000')
    password.press('Enter')
    p.wait_for_selector('.rail')
    print('Entrada, palavra-passe, código em seis casas, recuperação e registo verificados.',flush=True)


def check_flows(p, base):
    def open_page(name):
        p.goto(base+'#'+name)
        p.wait_for_function("n=>document.getElementById('academy').dataset.page===n",arg=name)

    def click(selector):
        p.locator(selector).first.click()

    def escape():
        p.keyboard.press('Escape')
        expect(p.locator('dialog')).to_have_count(0)

    p.set_viewport_size({'width':390,'height':844})
    open_page('catalogo')
    expect(p.locator('[data-course]')).to_have_count(6)
    click('[data-filter="Organizações"]')
    expect(p.locator('[data-course]')).to_have_count(1)
    click('[data-filter="Iniciante"]')
    expect(p.locator('.empty')).to_be_visible()
    click('.result-summary .text-link')
    click('[data-course="1"] [data-action=favorite]')
    expect(p.locator('[data-course="1"] [data-action=favorite]')).to_have_attribute('aria-pressed','true')
    click('[data-course="1"] a')
    expect(p.locator('[data-a=acc]')).to_have_count(6)
    click('[data-action=enrol]')
    expect(p.locator('[name=phone]')).to_have_value('940000000')
    p.locator('[name=password]').fill('00000')
    click('[data-action=login]')
    click('[data-action=cohort]')
    click('dialog button:has-text("Turma B")')
    click('[data-a="pay:express"]')
    express=p.locator('.mcx-strip')
    expect(express).to_contain_text('Turma B')
    expect(express).to_contain_text('35.000')
    p.locator('.mcx-label input').fill('9')
    click('dialog .primary')
    expect(p.locator('.mcx [role=alert]')).to_be_visible()
    p.locator('.mcx-label input').fill('940000000')
    click('dialog .primary')
    expect(p.locator('.mcx-notification')).to_be_visible()
    p.wait_for_selector('[data-view=AlM14]')
    p.reload()
    expect(p.locator('#academy')).to_contain_text('Turma B')
    click('[data-action=order]')
    click('dialog .primary')
    expect(p.locator('.outcome')).to_contain_text('Turma B')
    click('.outcome .primary')
    p.wait_for_selector('video')
    click('[data-a=qa]')
    p.locator('dialog textarea').fill('Que notas devo levar para a aula?')
    click('dialog .primary')
    expect(p.locator('dialog')).to_contain_text('Que notas')
    escape()
    click('[data-action=notes],[data-a=notes]')
    p.locator('dialog textarea').fill('Nota privada de teste')
    click('dialog .primary')
    escape()
    open_page('mural')
    expect(p.locator('#academy')).to_contain_text('Que notas')
    expect(p.locator('#academy')).not_to_contain_text('Nota privada')
    click('[data-filter=Tarefas]')
    expect(p.locator('[data-tabp=Tarefas]')).to_be_visible()
    open_page('certificados')
    p.locator('.cert-name').fill('Amélia Costa')
    click('[data-a=cert]')
    click('dialog .primary')
    expect(p.locator('dialog .seal')).to_be_visible()
    escape()
    p.reload()
    expect(p.locator('.cert-name')).to_have_value('Amélia Costa')
    open_page('painel')
    click('.rail-controls button[aria-label=Seguinte]')
    p.wait_for_function("()=>document.querySelector('.track').scrollLeft>0")
    click('[data-action=menu]')
    click('dialog button:has-text("Áreas")')
    click('dialog button:has-text("Educador")')
    click('.staff-message')
    expect(p.locator('dialog')).to_contain_text('Que notas')
    escape()
    open_page('editor')
    click('.add-blocks button')
    p.locator('.lesson-block textarea').last.fill('Conteúdo fictício')
    click('button:has-text("Guardar rascunho")')
    p.reload()
    expect(p.locator('.lesson-block textarea').last).to_have_value('Conteúdo fictício')
    open_page('videos')
    p.locator('.upload-zone input').set_input_files(str(Path('academia/excerto.mp4')))
    expect(p.locator('[data-action=submitVideo]')).to_be_enabled()
    click('[data-action=submitVideo]')
    expect(p.locator('.video-info')).to_contain_text('Revisão simulada')
    p.set_viewport_size({'width':1366,'height':872})
    open_page('curso-2')
    click('[data-filter=Sobre]')
    expect(p.locator('.course-pane')).to_contain_text('filmar')
    click('[data-filter=Programa]')
    expect(p.locator('[data-a=acc]')).to_have_count(6)
    click('[data-action=enrol]')
    click('[data-choice="1"]')
    click('[data-action=pay1]')
    expect(p.locator('dialog')).to_contain_text('Turma B')
    expect(p.locator('.ref-details')).to_contain_text('38.000')
    click('.ref-methods button:has-text("Express")')
    expect(p.locator('.ref-help')).to_contain_text('Multicaixa')
    with p.expect_download() as event:
        click('.ref-actions button:has-text("Guardar PDF")')
    pdf=event.value
    assert pdf.suggested_filename.endswith('.pdf') and pdf.path().read_bytes().startswith(b'%PDF')
    click('dialog .primary')
    click('[data-action=order]')
    click('dialog .secondary:has-text("sem vaga")')
    expect(p.locator('.outcome')).to_contain_text('sem vaga')
    open_page('compras-1')
    expect(p.locator('.purchases')).to_contain_text('35.000')
    click('.purchases button:has-text("reembolso")')
    p.locator('textarea').fill('Alteração de horário')
    click('button:has-text("Simular pedido")')
    expect(p.locator('body')).to_contain_text('EA-R-1042')
    open_page('ajuda')
    p.locator('.new-ticket textarea').fill('Como posso rever as minhas notas?')
    click('.new-ticket .primary')
    expect(p.locator('dialog')).to_contain_text('rever as minhas notas')
    escape()
    open_page('agenda')
    click('[data-filter="Mês"]')
    expect(p.locator('.days button')).to_have_count(31)
    open_page('turmas')
    click('[data-action=cohort]')
    p.locator('dialog [type=number]').fill('21')
    click('dialog .primary')
    expect(p.locator('dialog')).to_contain_text('21 lugares')
    print('Percursos de aluno, educador e administração verificados.',flush=True)


if __name__=='__main__':
    cli=ArgumentParser()
    cli.add_argument('--layout',action='store_true')
    cli.add_argument('--origin',default='http://127.0.0.1:49828')
    args=cli.parse_args()
    base=args.origin.rstrip('/')+'/academia.html'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        errors=[]
        for check in ([check_access,check_flows,check_layout] if args.layout else [check_access,check_flows]):
            page=browser.new_page()
            page.set_default_timeout(15000 if '127.0.0.1' in base else 60000)
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 and not r.url.endswith('/api/portal') else None)
            expect.set_options(timeout=12000 if '127.0.0.1' in base else 30000)
            check(page,base)
            page.close()
        browser.close()
        assert not errors,errors
