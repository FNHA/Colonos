#!/usr/bin/env python3
"""Compila Colonos de la Isla.

  python3 build.py             -> index.html, sw.js y version.json en la raíz (lo que sirve GitHub Pages)
  python3 build.py artefacto   -> además dist/colonos.html: un solo archivo con todo dentro (el artefacto de Claude)

Fuentes: src/pagina.html (estructura y estilos), src/js/*.js (en orden alfabético) y src/sw.js.
Los recursos (sonidos, texturas, modelos) están en a/ y se nombran en ptex, pmod, amb, smp y nar .json."""
import os, re, sys, json, glob, base64, hashlib
R = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(R, *a)
rd = lambda f: open(P(f), encoding='utf-8').read()

def main():
    js = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(P('src/js/*.js'))))
    page = rd('src/pagina.html').replace('/*JS*/\n', js)
    h = hashlib.sha1(page.encode())
    for f in ['three.min.js', 'fx.js', 'smp.json', 'nar.json', 'ptex.json', 'pmod.json', 'amb.json', 'src/sw.js']: h.update(open(P(f), 'rb').read())
    h.update('|'.join(sorted(os.listdir(P('a')))).encode())
    V = os.environ.get('V') or h.hexdigest()[:8]
    html = page.replace('__V__', V); open(P('index.html'), 'w', encoding='utf-8').write(html)
    files = ['./', 'index.html'] + [f + '?v=' + V for f in ['three.min.js', 'fx.js', 'smp.json', 'nar.json', 'ptex.json', 'pmod.json', 'amb.json']] \
        + ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask.png'] + ['a/' + f for f in sorted(os.listdir(P('a')))]
    open(P('sw.js'), 'w', encoding='utf-8').write(rd('src/sw.js').replace('__V__', V).replace('__FILES__', json.dumps(files)))
    open(P('version.json'), 'w').write(json.dumps({'v': V}))
    print('ok versión', V, len(html) // 1024, 'KB')
    return html

MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.exr': 'image/x-exr'}
def datauri(f): return 'data:' + MIME[os.path.splitext(f)[1]] + ';base64,' + base64.b64encode(open(P(f), 'rb').read()).decode()
def dentro(x): return {k: dentro(v) for k, v in x.items()} if isinstance(x, dict) else [dentro(v) for v in x] if isinstance(x, list) else datauri(x) if isinstance(x, str) and x.startswith('a/') else x

def artefacto(html):
    # Un solo archivo: sin copia sin conexión ni aviso de versión nueva (de eso se encarga Claude) y con todos los recursos dentro.
    def cambia(a, b):
        nonlocal html
        if html.count(a) != 1: sys.exit('build.py: no encuentro ' + a[:60])
        html = html.replace(a, b)
    head = html[html.index('<link rel="manifest"'):html.index('</script>') + 9]; cambia(head, '')
    i = html.index('<script>window.__LITE='); lite = html[i:html.index('\n', i)]
    cambia(lite, '<script>window.__LITE=false</script>\n' + '\n'.join('<script>' + rd(f).replace('</script', '<\\/script') + '</script>' for f in ['three.min.js', 'fx.js']))
    for k in ['ptex', 'pmod', 'amb', 'smp', 'nar']:
        i = html.index('<script type="application/json" id="%s" data-src=' % k); old = html[i:html.index('</script>', i)]
        cambia(old, '<script type="application/json" id="%s">' % k + json.dumps(dentro(json.loads(rd(k + '.json'))), separators=(',', ':')))
    cambia('url(a/menu-isla.jpg)', 'url(' + datauri('a/menu-isla.jpg') + ')')
    os.makedirs(P('dist'), exist_ok=True); open(P('dist/colonos.html'), 'w', encoding='utf-8').write(html); print('ok dist/colonos.html', len(html) // 1024, 'KB')

if __name__ == '__main__':
    h = main()
    if 'artefacto' in sys.argv: artefacto(h)
