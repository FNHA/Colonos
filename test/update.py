"""Se publica una versión nueva: la tele se recarga sola y sigue la partida."""
import asyncio, subprocess, sys, pathlib, json
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).parent.parent
async def main():
    srv=subprocess.Popen([sys.executable,'-m','http.server','8766'],cwd=R,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    orig=(R/'version.json').read_text()
    try:
        await asyncio.sleep(1)
        async with async_playwright() as p:
            br=await p.chromium.launch(); pg=await br.new_page(); await pg.add_init_script("window.__MQTT=['ws://localhost:1']")
            await pg.goto('http://localhost:8766/'); await pg.wait_for_function('window.__test')
            for l in ('facil','medio'): await pg.locator(f'[data-a="bot"][data-v="{l}"]').click()
            await pg.locator('[data-a="start"]').click(); await pg.locator('[data-a="go"]').click(); await asyncio.sleep(2)
            before=await pg.evaluate('__test.state().turnNo')
            (R/'version.json').write_text(json.dumps({'v':'prueba99'}))
            await pg.wait_for_url('**v=prueba99*', timeout=40000); await pg.wait_for_function('window.__test && __test.state()', timeout=15000)
            after=await pg.evaluate('__test.state().turnNo'); assert after>=before, (before,after); print('actualización ok', before, after)
            await br.close()
    finally:
        (R/'version.json').write_text(orig); srv.kill()
asyncio.run(main())
