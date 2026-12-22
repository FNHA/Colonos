"""Tele + 2 móviles (vertical y horizontal) contra un MQTT local; arrastre táctil real y capturas."""
import asyncio, subprocess, sys, time, json, pathlib
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).parent.parent
OUT = R / 'test/capturas'; OUT.mkdir(exist_ok=True)
BASE = 'http://localhost:8765/'

async def touch_drag(cdp, a, b):
    b=(b[0], b[1]+42)  # la ficha arrastrada se ve por encima del dedo
    await cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]})
    for i in range(1,13):
        await cdp.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':a[0]+(b[0]-a[0])*i/12,'y':a[1]+(b[1]-a[1])*i/12}]})
        await asyncio.sleep(.02)
    await cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    await asyncio.sleep(.4)

async def center(page, sel):
    bb = await page.locator(sel).first.bounding_box(); return (bb['x']+bb['width']/2, bb['y']+bb['height']/2)

async def main():
    procs=[subprocess.Popen(['node','test/broker.js','8888'],cwd=R), subprocess.Popen([sys.executable,'-m','http.server','8765'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)]
    errors=[]
    try:
        await asyncio.sleep(1)
        async with async_playwright() as p:
            br = await p.chromium.launch()
            async def make(name, **kw):
                ctx = await br.new_context(**kw); await ctx.add_init_script("window.__MQTT=['ws://localhost:8888']")
                pg = await ctx.new_page(); pg.on('pageerror', lambda e: errors.append(name+': '+str(e))); pg.on('console', lambda m: m.type=='error' and errors.append(name+': '+m.text)); return ctx,pg
            _,tv = await make('tele', viewport={'width':1536,'height':864})
            await tv.goto(BASE); await tv.wait_for_function('window.__test && __test.net()')
            await tv.wait_for_function('__test.net().links()[0]')
            url = await tv.evaluate('__test.join()')
            phones=[]
            for name,vp in (('Marta',{'width':390,'height':844}),('Luis',{'width':844,'height':390})):
                ctx,pg = await make(name, viewport=vp, is_mobile=True, has_touch=True, device_scale_factor=2)
                await pg.goto(url); await pg.locator('.box input').fill(name); await pg.locator('[data-p="join"]').tap()
                await pg.locator('.box h2', has_text='Dentro').wait_for(); phones.append((ctx,pg))
            await tv.locator('[data-a="bot"][data-v="dificil"]').click(); await tv.locator('[data-a="bot"][data-v="facil"]').click()
            await asyncio.sleep(.5); await tv.screenshot(path=OUT/'01-menu.png'); await phones[0][1].screenshot(path=OUT/'02-movil-espera.png')
            await tv.locator('[data-a="start"]').click(); await asyncio.sleep(3); await tv.screenshot(path=OUT/'03-sorteo.png')
            await tv.locator('[data-a="go"]').click()
            # preparar un estado conocido: empieza Marta con una primera bajada posible y una mesa con cosas
            await tv.evaluate('''()=>{const G=__test.state();const id=(n,c)=>c*13+n-1;
              G.turn=0;G.turnNo++;
              G.players[0].rack=[id(9,0),id(10,0),id(11,0),id(5,1),null,id(7,2),id(7,3),id(1,0),id(3,2),id(12,3),null,id(2,1),id(13,2),id(4,3),104];
              G.players[1].rack=[id(1,1),id(2,2),id(8,3),id(13,0),id(6,0),id(4,1),id(9,2),id(11,3),id(12,1),id(5,2),id(3,3),id(10,1),id(8,0),id(2,0)];
              G.table=[{id:1,t:[id(3,1)+52,id(4,1)+52,id(5,1)+52,id(6,1)+52]},{id:2,t:[id(8,0)+52,id(8,1)+52,id(8,3)+52]},{id:3,t:[id(11,2)+52,id(12,2)+52,id(13,2)+52]}];G.nextSet=4;
              G.turnStart=Date.now()-125000;G.draft={table:JSON.parse(JSON.stringify(G.table)),rack:G.players[0].rack.slice(),dirty:false};__test.cmd(-1,{k:'x'});__test.render();__test.save();}''')
            await asyncio.sleep(3.8)
            ctx,m = phones[0]; cdp = await ctx.new_cdp_session(m)
            await m.screenshot(path=OUT/'04-movil-turno.png')
            # arrastrar el 9 rojo a "Nueva combinación"
            await touch_drag(cdp, await center(m,'.atril .t[data-id="8"]'), await center(m,'.newset'))
            n = await tv.evaluate('__test.state().draft.table.length'); assert n==4, ('arrastre a nueva',n)
            # arrastrar el 10 y el 11 a esa combinación (soltando sobre su mitad derecha)
            for tid in (9,10):
                bb = await m.locator('.set[data-set="4"]').bounding_box()
                if not bb: print(await m.evaluate("document.querySelector('.sets').innerHTML")[:1500] if False else (await m.evaluate("document.querySelector('.sets').innerHTML"))[-900:]); await m.screenshot(path=OUT/'dbg.png')
                await touch_drag(cdp, await center(m,f'.atril .t[data-id="{tid}"]'), (bb['x']+bb['width']-6, bb['y']+bb['height']*.5))
            t = await tv.evaluate('__test.state().draft.table.find(s=>s.id===4).t'); assert t==[8,9,10], ('escalera',t)
            await asyncio.sleep(.6); await tv.screenshot(path=OUT/'05-tele-en-directo.png'); await m.screenshot(path=OUT/'06-movil-valido.png')
            # tocar para seleccionar y tocar para colocar: 5 azul suelto sobre el grupo (inválido) y deshacer
            await m.locator('.atril .t[data-id="17"]').tap(); await m.locator('.set[data-set="2"] .add').tap(); await asyncio.sleep(.5)
            await m.screenshot(path=OUT/'07-movil-invalido.png'); msg = await m.locator('.msg').inner_text(); print('aviso:',msg)
            await m.locator('[data-p="undo"]').tap(); await asyncio.sleep(.6)
            assert await tv.evaluate('__test.state().draft.table.length')==3
            assert await tv.evaluate('__test.state().draft.rack.filter(x=>x!==null).length')==13
            # mover una ficha dentro del atril y ordenar
            await touch_drag(cdp, await center(m,'.atril .t[data-id="0"]'), await center(m,'.slot[data-slot="17"]'))
            assert await tv.evaluate('__test.state().draft.rack[17]')==0, 'mover en atril'
            await m.locator('[data-p="sortc"]').tap(); await asyncio.sleep(.5); await m.screenshot(path=OUT/'08-movil-ordenado.png')
            # selección múltiple y terminar
            for tid in (8,9,10): await m.locator(f'.atril .t[data-id="{tid}"]').tap()
            await m.locator('[data-p="new"]').tap(); await asyncio.sleep(.5)
            await m.locator('[data-p="end"]').tap(); await tv.wait_for_function('__test.state().turn!==0'); await asyncio.sleep(1)
            assert await tv.evaluate('__test.state().players[0].opened')
            await tv.screenshot(path=OUT/'09-tele-jugada.png')
            # emoji, reglas
            await m.locator('[data-p="emo"]').tap(); await m.locator('[data-e="🔥"]').tap(); await asyncio.sleep(.5); await tv.screenshot(path=OUT/'10-tele-emoji.png')
            await m.locator('[data-p="info"]').tap(); await m.screenshot(path=OUT/'11-movil-reglas.png'); await m.locator('.doc .close').tap()
            # recargar tele y móvil: la partida sigue y cada uno recupera su asiento
            await m.reload(); await tv.reload(); await tv.locator('[data-a="resume"]').click()
            await m.locator('.pad:not(.lobby) .atril .t').first.wait_for(timeout=20000); print('reconexión ok')
            # turno de Luis en horizontal
            await tv.wait_for_function('__test.state().turn===1', timeout=60000); await asyncio.sleep(1.5)
            l = phones[1][1]; await l.screenshot(path=OUT/'12-movil-horizontal.png')
            await l.locator('[data-p="draw"]').tap(); await tv.wait_for_function('__test.state().turn!==1')
            assert await tv.evaluate('__test.state().players[1].rack.filter(x=>x!==null).length')==15
            # temporizador: se acaba solo y roba
            await tv.wait_for_function('__test.state().turn===0', timeout=60000)
            before = await tv.evaluate('__test.state().turnNo')
            await tv.evaluate('()=>{const G=__test.state();G.opts.timer=60;G.turnStart=Date.now()-61000}'); await tv.wait_for_function(f'__test.state().turnNo>{before}'); print('temporizador ok')
            await tv.locator('[data-a="rules"]').click(); await tv.screenshot(path=OUT/'13-tele-reglas.png'); await tv.locator('#modal .close').click()
            # mesa muy llena y 8 jugadores
            await tv.evaluate('''()=>{const G=__test.state();G.opts.timer=0;const t=[];let k=1;for(let c=0;c<4;c++)for(let s=0;s<2;s++){const b=s*52+c*13;t.push({id:k++,t:[b,b+1,b+2,b+3]},{id:k++,t:[b+4,b+5,b+6]},{id:k++,t:[b+7,b+8,b+9,b+10,b+11,b+12]})}
               G.table=t;G.turn=0;G.turnNo++;G.turnStart=Date.now();G.draft={table:t,rack:G.players[0].rack,dirty:false};__test.render()}''')
            await asyncio.sleep(1); await tv.screenshot(path=OUT/'14-tele-llena.png'); await m.screenshot(path=OUT/'15-movil-mesa-llena.png')
            await tv.evaluate('''()=>{const G=__test.state();G.turn=0;G.turnNo++;G.table=[];G.players[0].rack=[0,1,2];G.players[0].opened=true;G.turnStart=Date.now();G.draft={table:[{id:1,t:[0,1,2]}],rack:[],dirty:true};__test.finishTurn('play')}''')
            await asyncio.sleep(1.5); await tv.screenshot(path=OUT/'16-tele-final.png'); await m.screenshot(path=OUT/'17-movil-final.png')
            _,a = await make('artefacto', viewport={'width':1280,'height':720}); await a.goto(BASE+'dist/fichazo-artefacto.html')
            await a.evaluate('localStorage.clear()'); await a.reload()
            await a.screenshot(path=OUT/'18-artefacto-menu.png')
            await a.locator('[data-a="local"]').click(); await a.locator('[data-a="bot"][data-v="medio"]').click(); await a.locator('[data-a="start"]').click(); await a.locator('[data-a="go"]').click()
            await a.locator('#local .atril .t').first.wait_for(timeout=40000); await asyncio.sleep(1); await a.screenshot(path=OUT/'19-artefacto-atril.png')
            await br.close()
    finally:
        for pr in procs: pr.kill()
    print('errores de página:', errors[:10])
    if errors: sys.exit(1)
    print('E2E OK')
asyncio.run(main())
