# Colonos de la Isla

Juego de construir, comerciar y conquistar una isla, para 3 a 8 jugadores. La tele es el tablero y cada móvil, tu mano de cartas.

**Jugar:** https://fnha.github.io/Colonos/ (se abre en la tele y los móviles se unen con el QR).

## Cómo se juega en casa
1. Abre el enlace en el portátil conectado a la tele. Al decir «Listo para jugar sin conexión», la tele ya no necesita descargar nada más (los móviles sí usan internet).
2. Cada uno escanea el QR y elige su jugador. El primero lleva la 👑: desde su móvil elige modo, número de jugadores y bots, empieza, pausa, pone un bot a quien se va y pide la revancha.
3. Si alguien pierde el móvil o la cobertura, la tele ofrece «Que siga un bot» o «Jugar aquí, sin el móvil». Al volver, recupera su sitio.

Modos de un toque: Clásica, Épica, Rápida, Gran isla, Piratas, Volcán, Espacio y Navidad. Todo lo demás está en «Ajustes a medida».

## Cómo está hecho
- `src/pagina.html` (estructura y estilos), `src/js/01…15` (el juego, en orden) y `src/sw.js` (copia sin conexión).
- `python3 build.py` escribe `index.html`, `sw.js` y `version.json` en la raíz, que es lo que publica GitHub Pages. **No edites esos tres a mano.**
- `python3 build.py artefacto` prepara además `dist/`: la misma página y sus archivos, para el artefacto de Claude.
- `a/` guarda sonidos, texturas y modelos; los `.json` de la raíz dicen cuál es cada uno.
- Los móviles hablan con la tele por MQTT (protocolo de mensajería) cifrado, con tres servidores públicos de reserva. La misma dirección con `?diag` enseña los fps (fotogramas por segundo).
- Los bots difíciles (`src/js/06b-bot-dificil.js`) no miran las cartas de nadie: calculan cuántos turnos tardarán en poder pagar cada plan. Sus pesos se afinan con `herramientas/entrenar-bot.js`.

## Música y narrador
- **Música** (`herramientas/musica/`): once temas originales escritos en `partituras.py` y tocados con grabaciones de una orquesta real de dominio público (CC0): [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) y [VCSL](https://github.com/sgossner/VCSL). Cada tema lleva dos pistas, calma y tensión, y el juego mezcla la segunda según lo reñida que esté la partida (`src/js/10b-musica.js`). `golpes.py` tiene los toques cortos (siete, ciudad, dragón…).
  Para rehacerla: clona las dos bibliotecas en una carpeta, `export SONIDOS=esa/carpeta`, y ejecuta `indice.py`, `render.py`, `golpes.py` y `empaqueta.py <raíz del juego>`.
- **Narrador** (`herramientas/voz/`): el guion está en `guion.py`; la voz es inventada (Qwen3-TTS, Apache 2.0; TTS: conversión de texto a voz) con acento de España. El proceso `voz` de Actions graba varias tomas de cada frase y se queda con la mejor (que se entienda, que pronuncie la z y que suene limpia); `empaqueta.py` las junta en un archivo. Qué dice y cuándo está en `src/js/12b-voz.js`.
  Para añadir un nombre o una frase: escríbelo en `guion.py`, lanza `voz` con esa clave y empaqueta.

## Pruebas (`tests/`, también en cada cambio con GitHub Actions)
| Archivo | Qué comprueba |
|---|---|
| `sim.js` | Partidas completas en todas las expansiones, mapas y números de jugadores |
| `niveles.js` | Que cada nivel de bot gana al anterior |
| `vieja.js` | Que se pueden continuar partidas guardadas con la versión anterior |
| `mesa.mjs` | Tele y 3 móviles: 👑, asientos, pausa, tratos, relevos, móvil perdido, recarga, revancha |
| `monos.mjs` | Móviles que tocan botones al azar en varios modos |
| `sinred.mjs` | Copia sin conexión y puesta al día automática |
| `artefacto.mjs` | La versión para Claude, con su sala simulada |
| `narrador.js` | Que cada frase que pide el juego existe, y cuánto habla |
| `sonido.mjs` | Música y voz medidas en la salida de audio: bucles, tensión, prioridades, silencio |
| `capturas.mjs` | Capturas para revisar a ojo |

`prueba-conexion` (Actions, a mano) repite la prueba de la mesa en directo contra los servidores públicos.

## Ideas de los jugadores
Al salir de la pantalla final, la tele pregunta si alguien tiene una idea para mejorar el juego; se puede saltar. Los móviles la mandan escrita. Se guardan en el navegador de la tele, con las de los demás juegos, y se leen en la página de inicio (botón 💡). El archivo `ideas.js` es el mismo en todos.
