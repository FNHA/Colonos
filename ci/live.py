"""Prueba en directo: tele + 2 móviles contra los repetidores públicos reales (juntos y uno a uno)."""
import asyncio, subprocess, sys, pathlib, json
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).parent.parent
URL = 'http://localhost:8765/'
BROKERS = ['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://broker-cn.emqx.io:8084/mqtt']

async def one(br, brokers):
    async def page(**kw):
        ctx = await br.new_context(**kw); await ctx.add_init_script('window.__MQTT=%s' % json.dumps(brokers)); return await ctx.new_page()
    tv = await page(viewport={'width':1536,'height':864}); await tv.goto(URL)
    await tv.wait_for_function('window.__test && __test.net() && __test.net().links().some(x=>x)', timeout=25000)
    url = await tv.evaluate('__test.join()'); phones=[]
    for n in ('Ana','Beto'):
        p = await page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True); await p.goto(url)
        await p.locator('.box input').fill(n, timeout=30000); await p.locator('[data-p="join"]').tap(); await p.locator('.box h2', has_text='Dentro').wait_for(timeout=20000); phones.append(p)
    await tv.locator('[data-a="start"]').click(); await tv.locator('[data-a="go"]').click()
    for turn in range(12):
        i = await tv.evaluate('__test.state().turn'); no = await tv.evaluate('__test.state().turnNo')
        await phones[i].locator('[data-p="draw"]:not([disabled])').tap(timeout=20000)
        await tv.wait_for_function('__test.state().turnNo>%d' % no, timeout=20000)
    await tv.context.close()
    for p in phones: await p.context.close()

async def main():
    srv = subprocess.Popen([sys.executable,'-m','http.server','8765'], cwd=R, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    res = {}
    try:
        await asyncio.sleep(1)
        async with async_playwright() as p:
            br = await p.chromium.launch()
            for name, b in [('los tres', BROKERS)] + [(u.split('//')[1], [u]) for u in BROKERS]:
                try: await one(br, b); res[name] = 'OK'
                except Exception as e: res[name] = 'FALLO ' + str(e).split('\n')[0][:150]
                print(name, res[name], flush=True)
            await br.close()
    finally: srv.kill()
    (R/'resultado.txt').write_text('\n'.join(f'{k}: {v}' for k,v in res.items()))
    sys.exit(0 if res.get('los tres') == 'OK' else 1)
asyncio.run(main())
