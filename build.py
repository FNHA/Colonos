#!/usr/bin/env python3
"""Compila: docs de la web (recursos pesados con nombre por hash + version.json) y el artefacto de un solo archivo."""
import base64, hashlib, json, pathlib, shutil
R = pathlib.Path(__file__).parent
WEB = 'https://fnha.github.io/fichazo/'
read = lambda p: (R / p).read_text(encoding='utf-8')
safe = lambda s: s.replace('</script', '<\\/script')
css = read('src/style.css')
js = [('src-engine', 'src/engine.js'), ('src-bots', 'src/bots.js'), ('', 'node_modules/qrcode-generator/qrcode.js'), ('', 'src/net.js'),
      ('', 'src/audio.js'), ('', 'src/common.js'), ('', 'src/tv.js'), ('', 'src/pad.js'), ('', 'src/main.js')]
code = ''.join('<script%s>\n%s\n</script>\n' % (' id="%s"' % i if i else '', safe(read(p))) for i, p in js)
sounds = sorted((R / 'assets').glob('*.mp3'))
def page(flags, body_only=False):
    head = '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a332f"><title>Fichazo</title>'
    return '<!DOCTYPE html>\n<html lang="es"><head>%s<style>\n%s</style></head><body>\n<script>%s</script>\n%s</body></html>\n' % (head, css, flags, code)
version = hashlib.sha256((css + code + ''.join(hashlib.sha256(s.read_bytes()).hexdigest() for s in sounds)).encode()).hexdigest()[:8]
# web
(R / 'a').mkdir(exist_ok=True)
for old in (R / 'a').glob('*'): old.unlink()
urls = {}
for s in sounds:
    name = hashlib.sha256(s.read_bytes()).hexdigest()[:12] + '.mp3'
    shutil.copy(s, R / 'a' / name); urls[s.stem] = 'a/' + name
(R / 'index.html').write_text(page('window.__BUILD=%s;window.__SFX=%s;' % (json.dumps(version), json.dumps(urls))), encoding='utf-8')
(R / 'version.json').write_text(json.dumps({'v': version}))
(R / '.nojekyll').write_text('')
# artefacto
data = {s.stem: 'data:audio/mpeg;base64,' + base64.b64encode(s.read_bytes()).decode() for s in sounds}
(R / 'dist').mkdir(exist_ok=True)
(R / 'dist/fichazo-artefacto.html').write_text(page('window.__ARTIFACT=1;window.__WEB=%s;window.__SFX=%s;' % (json.dumps(WEB), json.dumps(data))), encoding='utf-8')
print(version, (R / 'index.html').stat().st_size, (R / 'dist/fichazo-artefacto.html').stat().st_size)
