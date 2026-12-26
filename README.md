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
- `python3 build.py artefacto` escribe además `dist/colonos.html`: un solo archivo con todo dentro, para el artefacto de Claude.
- `a/` guarda sonidos, texturas y modelos; los `.json` de la raíz dicen cuál es cada uno.
- Los móviles hablan con la tele por MQTT (protocolo de mensajería) cifrado, con tres servidores públicos de reserva. La misma dirección con `?diag` enseña los fps (fotogramas por segundo).
- Los bots difíciles (`src/js/06b-bot-dificil.js`) no miran las cartas de nadie: calculan cuántos turnos tardarán en poder pagar cada plan. Sus pesos se afinan con `herramientas/entrenar-bot.js`.

## Pruebas (`tests/`, también en cada cambio con GitHub Actions)
| Archivo | Qué comprueba |
|---|---|
| `sim.js` | Partidas completas en todas las expansiones, mapas y números de jugadores |
| `niveles.js` | Que cada nivel de bot gana al anterior |
| `vieja.js` | Que se pueden continuar partidas guardadas con la versión anterior |
| `mesa.mjs` | Tele y 3 móviles: 👑, asientos, pausa, tratos, relevos, móvil perdido, recarga, revancha |
| `monos.mjs` | Móviles que tocan botones al azar en varios modos |
| `sinred.mjs` | Copia sin conexión y puesta al día automática |
| `artefacto.mjs` | El archivo único, con la sala de Claude simulada |
| `capturas.mjs` | Capturas para revisar a ojo |

`prueba-conexion` (Actions, a mano) repite la prueba de la mesa en directo contra los servidores públicos.
