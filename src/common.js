(function(){
'use strict';
const E=window.Engine;
const COLORS=[['Rojo','#e5383b'],['Azul','#2f7de1'],['Verde','#2a9d4a'],['Naranja','#f28c18'],['Morado','#8e5bd9'],['Turquesa','#0fa3a3'],['Rosa','#e0559b'],['Gris','#8a939e']];
const SYM=['●','▲','■','◆'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tileHTML(id,cls,extra){
  const t=E.tile(id);
  return '<div class="t '+(t.j?'tj':'c'+t.c)+(cls?' '+cls:'')+'" data-id="'+id+'"'+(extra||'')+' role="img" aria-label="'+(t.j?'comodín':t.n+' '+E.COLOR_NAMES[t.c])+'">'+
    (t.j?'<b>★</b><i>comodín</i>':'<b>'+t.n+'</b><i>'+SYM[t.c]+'</i>')+'</div>';
}
const mmss=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const LEVELS={facil:'fácil',medio:'medio',dificil:'difícil'};
function rulesHTML(o){
  const t=id=>tileHTML(id,'mini');
  return '<h3>Objetivo</h3><p>Quedarte sin fichas. Hay 106: del 1 al 13 en 4 colores, dos de cada, y 2 comodines (con más de 4 jugadores se usan dos juegos). Cada uno empieza con 14.</p>'+
  '<h3>Combinaciones</h3><p><b>Grupo</b>: 3 o 4 fichas del mismo número y colores distintos.</p><div class="ex">'+t(6)+t(19)+t(32)+'</div><p><b>Escalera</b>: 3 o más seguidas del mismo color. El 1 no va detrás del 13.</p><div class="ex">'+t(3)+t(4)+t(5)+t(6)+'</div>'+
  '<h3>Tu turno</h3><p><b>Primera bajada</b>: al menos '+o.minMeld+' puntos solo con fichas tuyas, sin tocar la mesa.</p><p>Después puedes reorganizar la mesa como quieras, siempre que al terminar todo sea válido y hayas puesto al menos una ficha tuya.</p><p>Si no juegas, robas 1 ficha. Si terminas con la mesa mal, se deshace todo y robas 3 de castigo.</p>'+
  '<h3>Comodín</h3><div class="ex">'+t(104)+'</div><p>Vale lo que sustituye. En la primera bajada cuenta como esa ficha. Puedes recuperarlo (una vez hecha tu primera bajada) poniendo en su sitio la ficha que representa, y tienes que usarlo en ese mismo turno. En el atril, al final, resta 30 puntos.</p>'+
  '<h3>Final y puntos</h3><p>Gana quien se queda sin fichas. Los demás restan lo que les queda y el ganador suma ese total. Si se acaba el pozo y nadie puede jugar, gana quien tenga menos puntos en el atril.</p>'+
  '<h3>Orden de turno</h3><p>Cada uno roba una ficha: la más alta empieza y siguen de mayor a menor. Los empatados vuelven a robar.</p>'+
  '<h3>Opciones activadas</h3><ul><li><b>Temporizador</b>: '+(o.timer?o.timer+' segundos por turno. Si se acaba, se acepta lo que haya si es válido; si la mesa está mal, castigo de 3; si no has puesto nada, robas 1.':'desactivado.')+'</li><li><b>Primera bajada</b>: '+o.minMeld+' puntos.</li><li><b>Partida</b>: '+(o.rounds>1?o.rounds+' rondas con marcador acumulado.':'una sola ronda.')+'</li><li><b>Reloj del turno</b>: siempre visible; amarillo a los 2 minutos y rojo a los 4.</li></ul>'+
  '<p class="cred">Sonidos: SFX Kit de Wyzowl (CC0, dominio público). Código QR: qrcode-generator de Kazuhiko Arase (licencia MIT). QR Code es marca registrada de DENSO WAVE.</p>';
}
/* solo toca el DOM si cambia: así un mensaje de la tele no se come un toque a medias */
const setHTML=(el,h)=>{if(el.__h===h)return false;el.__h=h;el.innerHTML=h;return true;};
window.UI={setHTML,COLORS,SYM,esc,tileHTML,mmss,rulesHTML,LEVELS,$:(s,r)=>(r||document).querySelector(s)};
})();
