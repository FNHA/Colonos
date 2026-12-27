# Guion del narrador. P = lo que va detrás del nombre («Fernando…» + frase); el resto son frases enteras.
import json
G={}
def F(k,*L):
  for i,t in enumerate(L):G[f'{k}_{i+1}']=t
F('turno','tiene la palabra.','a los dados.','mueve ficha.','toma el mando.','le toca.','la isla aguarda su decisión.','entra en escena.','y toda la mesa mira de reojo.')
for n,w in {2:'Dos',3:'Tres',4:'Cuatro',5:'Cinco',6:'Seis',8:'Ocho',9:'Nueve',10:'Diez',11:'Once',12:'Doce'}.items():G[f'num_{n}']=f'¡{w}!'
F('nada','Nadie cobra.','Y la isla no da ni una triste oveja.','Silencio en los campos.','Hoy no hay reparto.')
F('mucho','hace caja.','llena los graneros.','no sabe ya dónde guardar tanto.')
F('rep','Otra vez.','Este número está de moda.','Los dados tienen un favorito.')
F('raro','Una rareza.','Casi nadie contaba con él.')
F('normal','Las tierras despiertan.','A recoger.','Hay cosecha.','Buen reparto.')
F('siete','¡Siete! El ladrón despierta.','¡Siete! Esconded las cartas.','¡Un siete! Alguien va a llorar.','¡Siete! Y el ladrón se frota las manos.','¡Siete! Se acabó la paz.')
F('siete2','¡Otro siete! El ladrón no descansa.','¿Otro siete? Esto empieza a ser personal.')
F('descarta','Quien mucho guarda… mucho pierde.','Demasiadas cartas. Toca tirar la mitad.')
F('robo','roba una carta. La víctima…','mete la mano en saco ajeno. La víctima…')
F('robado','acaba de perder una carta.','ya tiene un motivo para la venganza.','se queda con los bolsillos más ligeros.')
F('rival','la tiene tomada con…')
F('poblado','funda un nuevo poblado.','levanta un poblado donde solo había hierba.','planta su bandera en nuevas tierras.','ya tiene otro techo en la isla.','crece. Nuevo poblado.')
F('ciudad','alza una ciudad. Sus murallas se verán desde el mar.','convierte un poblado en una gran ciudad.','hace repicar las campanas. ¡Ciudad nueva!','ya manda en otra ciudad. Dos puntos bien ganados.')
F('ciudad1','La primera ciudad de la isla lleva su nombre.')
F('via','Se abre un nuevo camino.','El camino avanza.','Otra carretera. La isla se hace pequeña.','Ladrillo y madera. El camino crece.')
F('barco','se hace a la mar.','suelta amarras.','pone rumbo a lo desconocido.')
F('largo','tiene el camino más largo. Dos puntos.','domina los caminos de la isla. Dos puntos más.')
F('largoq','le arrebata el camino más largo a…')
F('ejer','manda el mayor ejército de la isla. Dos puntos.','ya tiene quien le proteja. El mayor ejército, y dos puntos.')
F('ejerq','se queda con el mayor ejército. Hasta ahora lo tenía…')
F('cab','envía a sus caballeros.','llama a la caballería.','mueve al ladrón a punta de espada.')
F('dosvias','abre dos caminos de una vez.');F('abund','vive un año de abundancia.');F('mono','lo quiere todo. ¡Monopolio!')
for r,t in dict(wood='Toda la madera',brick='Todo el ladrillo',sheep='Toda la lana',wheat='Todo el trigo',ore='Todo el mineral').items():G['todo_'+r]=t+' de la isla cambia de manos.'
F('compra','compra una carta… y sonríe.','guarda un secreto.','mira su carta. Cara de póquer.')
F('trato','Trato cerrado.','Hay trato.','Negocio redondo… para alguien.','Los dos sonríen. Uno de ellos se equivoca.','Se dan la mano. Y luego se cuentan los dedos.')
F('oferta','ofrece un trato.','busca socio. ¿Alguien se anima?')
F('banco','El banco siempre gana.','El banco acepta, encantado.')
F('lider','se pone en cabeza.','manda ahora en la isla.');F('empate','Empate en lo más alto.')
F('auno','está a un solo punto de la victoria.','roza la corona con los dedos. Le falta un punto.');F('ados','está a dos puntos de la gloria.','acelera. Le faltan dos puntos.')
F('escapa','se escapa. Que alguien haga algo.');F('remonta','venía de muy atrás… y ya está en la pelea.');F('cola','cierra la clasificación. Pero la isla da muchas vueltas.')
G.update(ronda_5='Ronda cinco. En cabeza…',ronda_10='Ronda diez. Manda…',ronda_15='Quince rondas ya. Por delante…',ronda_20='Veinte rondas. Esta isla se resiste. Sigue mandando…')
F('piensa','lo está pensando… mucho.','medita. Y la isla envejece.','busca la jugada perfecta. Sin prisa… pero sin pausa.')
F('seco','lleva cinco tiradas sin cobrar. Un aplauso, por favor.')
G['tiempo_1']='¡Se acabó el tiempo!'
F('intro','Escuchad, colonos. Más allá del mar hay una isla sin dueño. Hoy tendrá uno.','Hubo un tiempo en que esta isla no tenía rey. Hoy, eso cambia.','Bienvenidos a la isla. Entráis como amigos. Veremos cómo salís.','Madera, ladrillo, lana, trigo y mineral. Con eso se construye un reino… o se arruina una amistad.')
G.update(introx_fish='Las redes están listas y el mar viene generoso. Bienvenidos a la isla de los pescadores.',introx_rivers='Dos ríos cruzan la isla, y en sus orillas brilla el oro.',introx_caravan='Del desierto llega una caravana. Quien la tenga cerca, prosperará.',introx_barb='Velas negras en el horizonte. Los bárbaros se acercan. Afilad las espadas.',introx_pirates='El mapa está incompleto, y hay tesoros enterrados. ¡Todos a bordo!',introx_oil='Bajo la tierra duerme un tesoro negro. Despertarlo tiene un precio.',introx_volcano='La isla respira fuego. Dará oro a los valientes… y lava a los confiados.',introx_stone='Antes de los reinos hubo piedra, frío y oscuridad. Hasta que alguien descubrió el fuego.',introx_space='Muy lejos de casa, entre las estrellas, flota una isla. Buena suerte, colonos.',introx_xmas='Cae la nieve sobre la isla, y huele a turrón. Feliz Navidad, colonos.',introx_rapida='Partida rápida, colonos. Aquí, quien duda, pierde.')
F('orden','Los dados deciden. Empieza…','Abre la partida…');F('colocar','Elegid bien vuestro primer hogar. No todas las tierras son iguales.')
F('empieza','La isla ya está repartida. Que hablen los dados.','Se acabó la cortesía. Empieza la partida.')
G.update(wx_clear_1='El cielo se despeja.',wx_clear_2='Vuelve el sol.',wx_clouds_1='Se nubla el cielo.',wx_clouds_2='Nubes sobre la isla.',wx_rain_1='Empieza a llover.',wx_rain_2='Lluvia sobre los campos.',wx_storm_1='Se acerca una tormenta. Cerrad las ventanas.',wx_storm_2='Truena sobre el mar.',wx_fog_1='La niebla cubre la isla. Buen momento para esconder cosas.',wx_fog_2='Niebla. Ni el ladrón encuentra el camino.',wx_snow_1='Empieza a nevar.',wx_snow_2='La nieve cubre los tejados.')
F('noche','Cae la noche sobre la isla.','Se encienden las antorchas. Es de noche.');F('dia','Amanece en la isla.','Canta un gallo. Nuevo día en la isla.')
F('dragon','En lo alto de la montaña, el dragón abre un ojo. Atacará en dos rondas. ¡Reunid a vuestros caballeros!');F('dragonv','Los caballeros resisten, y el dragón huye con el rabo entre las piernas.');F('dragond','El fuego del dragón cae sobre la isla. Y llega la hora de contar los daños.')
G.update(ev_harvest='Gran cosecha. Esta ronda, el trigo vale por dos.',ev_gold='Fiebre del mineral. Esta ronda, las montañas producen el doble.',ev_seastorm='Temporal en el mar. Esta ronda, los puertos están cerrados.',ev_merchant='Llega un mercader. Esta ronda, el banco cambia a tres por uno.',ev_plague='Peste en los rebaños. Quien tenga tres lanas o más, pierde una.',ev_fire='Arde el bosque. Esta ronda no habrá madera.',ev_wind='Sopla buen viento. Esta ronda, cada carretera cuesta solo un ladrillo.',ev_gift='El rey es generoso. Quien va por detrás recibe dos recursos.',ev_bandits='El ladrón huye al desierto. Disfrutad de la tregua.',ev_feast='¡Fiesta en la isla! Trigo para todos.')
F('pesca','El mar es generoso. Hay pescado.');F('pezladron','espanta al ladrón… a golpe de pescado.');F('caravana','La caravana avanza.')
F('barbaros','¡Bárbaros a la vista!','Desembarcan más bárbaros.');F('barb3','Una tierra ha caído en manos de los bárbaros.');F('expulsa','expulsa a los bárbaros.')
F('cofre','encuentra un cofre lleno de tesoros.');F('mapa','encuentra un mapa del tesoro.');F('corona','encuentra la corona pirata. Un punto.');F('descubre','descubre una isla entre la niebla.');F('mar','Solo agua. Nada más que agua.')
F('refina','refina petróleo. El cielo se oscurece.');F('hunde','El mar sube, y se traga un trozo de isla.');F('guarda','guarda su petróleo bajo tierra. La isla lo agradece.')
F('volcan','El volcán ruge… pero la lava no alcanza a nadie.');F('lavac','ve cómo la lava rebaja su ciudad.');F('lavap','pierde un poblado bajo la lava.')
G.update(av_fire='descubre el fuego.',av_wheel='inventa la rueda. A partir de ahora, todo irá rodado.',av_farm='aprende a cultivar la tierra.',av_write='inventa la escritura. Y, con ella, las facturas.')
F('nave','Una nave alienígena desciende sobre la isla… y trae regalos.');F('meteoro','¡Un meteorito cae sobre la isla!');F('noel','¡Jo, jo, jo! Regalos para todos.')
F('mision','cumple su misión secreta. Un punto.');F('logro','se lleva un título…')
G.update(ach_wood='Señor del bosque.',ach_brick='Rey del ladrillo.',ach_sheep='Pastor legendario.',ach_wheat='Granero del reino.',ach_ore='Corazón de piedra.',ach_thief='Ladrón compulsivo.',ach_victim='Víctima favorita.',ach_jinx='Gafe de los dados.',ach_seven='El séptimo sello.',ach_roads='Constructor incansable.',ach_cities='Urbanita.',ach_trader='Mercader astuto.',ach_explorer='Explorador del mar.')
F('relevo','se toma un descanso. Un bot ocupa su silla.');F('vuelve','ha vuelto a la mesa.');F('pausa','La isla contiene la respiración.');F('sigue','Seguimos.');F('perdido','Hemos perdido la señal de…')
F('gana','¡Se acabó! La isla ya tiene dueño.','Callad los dados. Ya hay vencedor.');F('ganab','reinará para siempre. O hasta la revancha.','conquista la isla. Que lo canten los siglos.');F('justo','Por los pelos.');F('paliza','Sin discusión posible.');F('larga','Ha costado, pero ha merecido la pena.');F('equipo','Victoria en equipo. La isla se reparte entre dos.')
F('revancha','Segunda parte. Las rencillas siguen vivas.','Otra partida. Esta vez, sin llorar.')
F('prueba','Soy la voz que narrará vuestra leyenda.');F('repeticion','Repetición de la partida.');F('subasta','¡Subasta abierta!')
F('cuento','Dicen que, en el bosque más viejo, los árboles susurran el próximo número.','Las ovejas de esta isla no han ganado nunca una partida. Pero las han decidido todas.','Cuentan que el ladrón fue, una vez, un colono honrado.','En el puerto ya se apuesta por el resultado. Las ovejas también.','Nadie sabe quién puso ahí el desierto. Nadie se lo perdona.','Se oyen martillos a lo lejos. Alguien tiene un plan.','El viejo farero asegura que hoy habrá una sorpresa.','Una isla, un solo trono, y demasiados amigos.','Las amistades se forjan en los puertos. Y se rompen en el mercado.','El mar está en calma. La mesa, no tanto.')
G.update(tut_hi='¡Bienvenido! Gana quien llegue a diez puntos. Primero, cada uno coloca dos poblados y dos carreteras.',tut_s1='Toca un punto brillante del mapa para tu poblado. Verás una vista previa. Los números seis y ocho salen más a menudo.',tut_r1='Ahora coloca una carretera pegada a tu poblado. Sirve para llegar a nuevos sitios.',tut_s2='Tu segundo poblado te da ya una carta de cada casilla que toca. ¡Elige bien!',tut_roll='Pulsa tirar dados. Cada casilla con ese número da recursos a los poblados que la tocan.',tut_hand='Mantén pulsado el ojo para ver tus cartas sin que miren los demás.',tut_build='Con cartas construyes. Si un botón está apagado, tócalo y te diré qué te falta.',tut_trade='¿Te falta algo? Cambia con el banco, o con los demás jugadores.',tut_end='Cuando acabes, pulsa terminar turno, y juegan los demás.',tut_seven='¡Un siete! Quien tenga más de siete cartas descarta la mitad. Y quien tiró, mueve al ladrón.',tut_pts='Un poblado vale un punto. Una ciudad, dos. El camino más largo y el ejército más grande dan dos puntos más.',tut_bye='¡Ya sabes jugar! Sigue esta partida, o empieza una nueva con tus amigos.')
for i,c in enumerate(['rojo','azul','gris','morado','naranja','verde','rosa','celeste']):G[f'c_{i}']=f'El jugador {c}…'
B={'barbanegra':'Barbanegra','lucio':'El mercader Lucio','arquitecta':'Lady Arquitecta','sabio':'El Viejo Sabio','lobo':'Lobo Gris','elsa':'La granjera Elsa','bot':'Un bot'}
for k,v in B.items():G['b_'+k]=v+'…'
NOM='''Fernando Fer Nando Alejandro Álex Ale Álvaro Adrián Andrés Antonio Toni Toño Arturo Alberto Alfonso Alfredo Ángel Aitor Borja Bruno Carlos Carlitos César Cristian Cristóbal Dani Daniel Darío David Diego Domingo Eduardo Edu Emilio Enrique Quique Ernesto Esteban Eloy Fabián Félix Fede Federico Felipe Fran Francisco Paco Curro Gabriel Gabi Gerardo Germán Gonzalo Guillermo Guille Gustavo Héctor Hugo Ignacio Nacho Iker Íñigo Isaac Ismael Iván Jaime Javier Javi Jesús Joaquín Joan Jordi Jorge José Josema Joselu Juan Juanjo Juanma Julián Julio Kike Leo Lorenzo Lucas Luis Luismi Manu Manuel Manolo Marcos Marc Mario Martín Mateo Mauro Miguel Miki Moisés Nico Nicolás Óscar Pablo Pau Pedro Pepe Pol Rafa Rafael Ramón Raúl Ricardo Roberto Rober Rodrigo Rubén Salva Samuel Samu Santi Santiago Sergio Simón Tomás Unai Víctor Vicente Xavi
Ana Alba Alicia Amaia Amparo Andrea Ángela Ainhoa Aroa Bea Beatriz Belén Begoña Blanca Candela Carla Carlota Carmen Carolina Carol Celia Chelo Clara Claudia Cris Cristina Diana Elena Elsa Elisa Emma Esther Estela Eva Fátima Gema Gloria Helena Inés Irene Iria Isabel Isa Jimena Julia Laura Leire Lidia Lola Lorena Lucía Luisa Maite Mamá Papá Mar Marina María Marta Merche Mercedes Miriam Mónica Montse Nadia Natalia Nerea Noa Noelia Nuria Olga Olivia Paloma Paola Patricia Patri Paula Pilar Raquel Rocío Rosa Sandra Sara Silvia Sofía Sonia Susana Tamara Tere Teresa Valeria Vanesa Vero Verónica Victoria Yolanda
Lukas Max Felix Jonas Leon Paul Anna Lena Marie Sophie Thomas Stefan Michael Markus Florian Tobias Marco Matteo Luca Giulia Francesca Chiara Pierre Antoine Camille Chloé João Pedro Tiago Kevin Jonathan Alexander Sebastián Bernardo Abuela Abuelo'''.split()
import unicodedata
def clave(n):return ''.join(c for c in unicodedata.normalize('NFD',n.lower()) if c.isalnum())
N={}
for n in NOM:N.setdefault(clave(n),n)
for k,n in N.items():G['n_'+k]=n+'…'
if __name__=='__main__':json.dump(G,open('guion.json','w'),ensure_ascii=False,indent=0);print(len(G),'frases,',len(N),'nombres,',sum(len(x) for k,x in G.items()),'letras')
