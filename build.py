#!/usr/bin/env python3
"""Compila Colonos de la Isla.

  python3 build.py             -> index.html, sw.js y version.json en la raíz (lo que sirve GitHub Pages)
  python3 build.py artefacto   -> además dist/: la página y sus archivos para el artefacto de Claude

Fuentes: src/pagina.html (estructura y estilos), src/js/*.js (en orden alfabético) y src/sw.js.
Los recursos (sonidos, texturas, modelos) están en a/ y se nombran en ptex, pmod, amb, mus y nar .json."""
import os, re, sys, json, glob, shutil, base64, hashlib
R = os.path.dirname(os.path.abspath(__file__)); P = lambda *a: os.path.join(R, *a)
rd = lambda f: open(P(f), encoding='utf-8').read()

def main():
    js = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(P('src/js/*.js'))))
    page = rd('src/pagina.html').replace('/*JS*/\n', js)
    h = hashlib.sha1(page.encode())
    for f in ['three.min.js', 'fx.js', 'mus.json', 'nar.json', 'ptex.json', 'pmod.json', 'amb.json', 'src/sw.js']: h.update(open(P(f), 'rb').read())
    h.update('|'.join(sorted(os.listdir(P('a')))).encode())
    V = os.environ.get('V') or h.hexdigest()[:8]
    html = page.replace('__V__', V); open(P('index.html'), 'w', encoding='utf-8').write(html)
    files = ['./', 'index.html'] + [f + '?v=' + V for f in ['three.min.js', 'fx.js', 'mus.json', 'nar.json', 'ptex.json', 'pmod.json', 'amb.json']] \
        + ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-mask.png'] + ['a/' + f for f in sorted(os.listdir(P('a')))]
    open(P('sw.js'), 'w', encoding='utf-8').write(rd('src/sw.js').replace('__V__', V).replace('__FILES__', json.dumps(files)))
    open(P('version.json'), 'w').write(json.dumps({'v': V}))
    print('ok versión', V, len(html) // 1024, 'KB')
    return html

def artefacto(html):
    # Para el artefacto de Claude: la misma página sin copia sin conexión ni aviso de versión nueva (de eso se encarga Claude), con sus archivos al lado.
    D = P('dist'); shutil.rmtree(D, ignore_errors=True); os.makedirs(P('dist/a'))
    def cambia(a, b):
        nonlocal html
        if html.count(a) != 1: sys.exit('build.py: no encuentro ' + a[:60])
        html = html.replace(a, b)
    cambia(html[html.index('<link rel="manifest"'):html.index('</script>') + 9], '')
    i = html.index('<script>window.__LITE='); cambia(html[i:html.index('\n', i)], '<script>window.__LITE=false</script>\n<script src="three.min.js"></script>\n<script src="fx.js"></script>')
    html = re.sub(r'\?v=[0-9a-f]{8}', '', html)
    cambia('<title>Colonos de la Isla</title>', '<title>Colonos de la Isla</title>\n<meta name="claude:search" content="Juego de mesa por turnos para 3 a 8 jugadores en la tele, con los móviles como mandos y bots. Se construyen carreteras, poblados y ciudades en una isla de hexágonos, se comercia con recursos y gana quien llega primero a los puntos. Tablero en 3D, música de orquesta y narrador en español. Juego de estrategia, gestión de recursos, isla, colonos.">')
    open(P('dist/index.html'), 'w', encoding='utf-8').write(html)
    for f in ['three.min.js', 'fx.js', 'mus.json', 'nar.json', 'ptex.json', 'pmod.json', 'amb.json']: shutil.copy(P(f), P('dist/' + f))
    for f in os.listdir(P('a')):
        if f.endswith(('.jpg', '.png', '.mp3')): shutil.copy(P('a/' + f), P('dist/a/' + f))
    # los modelos 3D van dentro de su .json: Claude solo revisa (y deja compartir) imágenes, sonidos y texto
    for j in ['ptex.json', 'pmod.json']:
        t = re.sub(r'"(a/[^"]+\.(?!jpg|png|mp3)\w+)"', lambda m: '"data:application/octet-stream;base64,' + base64.b64encode(open(P(m[1]), 'rb').read()).decode() + '"', rd(j))
        open(P('dist/' + j), 'w', encoding='utf-8').write(t)
    n = sum(len(x[2]) for x in os.walk(D)); print('ok dist/', n, 'archivos', sum(os.path.getsize(os.path.join(d, f)) for d, _, F in os.walk(D) for f in F) // 1024, 'KB')

if __name__ == '__main__':
    h = main()
    if 'artefacto' in sys.argv: artefacto(h)
