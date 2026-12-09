/**
 * Contenido semilla: 14 notas de ejemplo sobre festivales en Mexico.
 *
 * Se usa en dos lugares:
 *  1. `demo-data.ts` — lo que ve el sitio cuando aun no hay Firebase.
 *  2. El boton "Cargar notas de prueba" del panel /admin, que las escribe en
 *     Firestore con IDs fijos (recargar no duplica nada).
 *
 * Son textos editoriales de ejemplo, no reportajes verificados: reemplazalos
 * por tu contenido real antes de publicar el sitio.
 */

export interface SeedPost {
  id: string;
  title: string;
  slug: string;
  category: "festivales" | "noticias" | "resenas" | "coberturas";
  excerpt: string;
  coverImage: string;
  coverImageAlt: string;
  author: string;
  featured: boolean;
  tags: string[];
  /** Dias hacia atras desde hoy, para que el feed siempre se vea reciente. */
  daysAgo: number;
  content: string;
}

export const SEED_POSTS: SeedPost[] = [
  {
    id: "seed-vive-latino",
    title: "Vive Latino: la logística detrás del festival que abre el año",
    slug: "vive-latino-logistica-detras-del-festival",
    category: "festivales",
    excerpt:
      "Tres escenarios, más de un centenar de actos y un recinto que se transforma en menos de 48 horas. Así se arma el arranque de temporada en el Foro Sol.",
    coverImage: "/images/real/escenario-noche.jpg",
    coverImageAlt: "Escenario de festival de noche con luces y multitud al frente",
    author: "Redacción Vive Fest",
    featured: true,
    tags: ["Vive Latino", "Foro Sol", "CDMX"],
    daysAgo: 1,
    content: `
<p>Hay un momento, la noche anterior a la primera puerta abierta, en el que el recinto deja de ser una plancha de concreto y se convierte en un organismo. Los andamios ya están arriba, las torres de sonido están alineadas y alguien camina el perímetro con una tabla en la mano contando salidas de emergencia.</p>

<p>El festival que abre la temporada en la Ciudad de México no se mide en cartel: se mide en horas de montaje. Y esas horas son las que deciden si el público escucha bien, si las filas avanzan y si la lluvia de marzo arruina la tarde.</p>

<h2>Lo que no se ve desde el pasto</h2>

<p>Un festival de esta escala opera como una ciudad temporal. Cocina, sanitarios, atención médica, control de accesos, logística de artistas y una red eléctrica que no admite un corte de dos segundos. Cada una de esas áreas tiene su propio jefe de zona y su propio radio.</p>

<blockquote>
  <p>El público percibe el festival por el sonido. Nosotros lo medimos por los tiempos de respuesta.</p>
</blockquote>

<p>La parte más delicada suele ser el cambio de escenario entre actos. Cuando un artista termina y el siguiente ya está en backstage, hay entre doce y veinte minutos para desmontar, mover y volver a calibrar. Si ese reloj se rompe, se rompe toda la tarde.</p>

<h3>Tres cosas que definen la experiencia</h3>

<ul>
  <li><strong>Sonido por zonas:</strong> la calibración cambia según la densidad de público, no solo según el escenario.</li>
  <li><strong>Flujo de accesos:</strong> abrir más puertas no siempre es mejor; importa cómo se reparte la gente.</li>
  <li><strong>Clima:</strong> en temporada de lluvia, cada escenario necesita un plan B de cables y cubiertas.</li>
</ul>

<h2>El cartel es el 40%</h2>

<p>La conversación pública gira alrededor de los nombres. Pero quien compra boleto y vuelve al año siguiente lo hace por la experiencia completa: poder caminar, poder ver, poder escuchar y no perder una hora en una fila.</p>

<p>Por eso los festivales que sobreviven son los que invierten en lo aburrido. Grúa, vallas, señalización, personal capacitado. Nada de eso aparece en un póster, y todo eso es lo que hace que el póster tenga sentido.</p>

<div class="gallery">
  <img src="/images/real/festival-dia.jpg" alt="Público frente al escenario principal durante el día" />
  <img src="/images/real/escenario-noche.jpg" alt="Luces de escenario sobre una multitud de noche" />
  <img src="/images/real/banda-en-vivo.jpg" alt="Banda tocando en vivo sobre un escenario iluminado" />
</div>

<p>La temporada arranca y con ella vuelve la misma pregunta de cada año: ¿vale la pena el precio? La respuesta corta es que depende de cuánto valores tu tiempo dentro del recinto. La larga es que ese tiempo se diseña meses antes, en juntas que nadie graba.</p>
`,
  },
  {
    id: "seed-corona-capital",
    title: "Corona Capital: cómo se arma un cartel que mezcla generaciones",
    slug: "corona-capital-cartel-mezcla-generaciones",
    category: "noticias",
    excerpt:
      "El festival del Autódromo vive de un equilibrio delicado: nombres que llenan estadios junto a bandas que apenas empiezan a sonar en playlist.",
    coverImage: "/images/real/festival-dia.jpg",
    coverImageAlt: "Público frente al escenario principal de un festival durante el día",
    author: "Mariana Robles",
    featured: false,
    tags: ["Corona Capital", "Autódromo Hermanos Rodríguez", "CDMX"],
    daysAgo: 3,
    content: `
<p>Armar un cartel de dos días con dos generaciones de público es un ejercicio de malabarismo. El headliner de la noche del sábado tiene que sostener a quien lleva veinte años yendo a festivales; el acto de las seis de la tarde tiene que capturar a quien llegó por TikTok.</p>

<h2>El orden importa más que los nombres</h2>

<p>Un cartel no es una lista, es una curva. La energía del recinto sube y baja por horas, y cada bloque de tiempo tiene una función distinta: abrir, sostener, calentar, cerrar.</p>

<blockquote>
  <p>Si pones el acto correcto a la hora equivocada, el mejor show del fin de semana se pierde frente a un público cansado.</p>
</blockquote>

<p>En el Autódromo, además, hay un factor que ningún algoritmo resuelve: la distancia. Caminar entre escenarios puede costar veinte minutos, así que el público decide con los pies y con el reloj.</p>

<h3>Lo que se está moviendo</h3>

<ul>
  <li>Bandas de rock alternativo en español que vuelven a llenar escenarios medianos.</li>
  <li>Proyectos de electrónica mexicana que ya no son "teloneros locales".</li>
  <li>Reuniones de bandas de los 2000, con demanda medida en preventa.</li>
</ul>

<p>La temporada de anuncios se ha vuelto tan importante como el festival mismo. Un cartel filtrado genera más conversación que un comunicado oficial, y los organizadores lo saben.</p>

<p>Lo que queda claro es que el modelo de "un headliner gigante y relleno" ya no alcanza. El público compara, graba, publica y decide en tiempo real.</p>
`,
  },
  {
    id: "seed-pal-norte",
    title: "Tecate Pa'l Norte: el festival que se volvió peregrinación",
    slug: "tecate-pal-norte-festival-peregrinacion",
    category: "coberturas",
    excerpt:
      "Parque Fundidora recibe a un público que viaja de todo el país. Crónica de tres días entre calor, industria y filas que se vuelven comunidad.",
    coverImage: "/images/real/publico-festival.jpg",
    coverImageAlt: "Miles de asistentes en las gradas de un anfiteatro durante un festival",
    author: "Diego Salas",
    featured: false,
    tags: ["Pa'l Norte", "Parque Fundidora", "Monterrey"],
    daysAgo: 6,
    content: `
<p>Llegar a Monterrey en marzo es aceptar dos cosas: que vas a caminar mucho y que el calor no va a negociar. El resto lo pone el recinto.</p>

<p>Parque Fundidora tiene algo que pocos espacios de festival tienen: memoria industrial. Los hornos, las naves, las estructuras de acero que se ven al fondo de los escenarios no son decorado, son el lugar.</p>

<h2>El día empieza en la fila</h2>

<p>La fila de acceso es el primer show del día. Ahí se conoce gente, se comparten bloqueadores, se compara el cartel impreso con la app. Para muchos asistentes, esa espera es parte del viaje.</p>

<blockquote>
  <p>Vine desde Guadalajara en camión. Llevo ocho horas parado y todavía no empieza lo bueno.</p>
</blockquote>

<p>El festival se ha convertido en un destino turístico: hoteles llenos, vuelos caros y un público que no viene solo por una banda, viene por tres días completos.</p>

<h3>Tres momentos del fin de semana</h3>

<ul>
  <li>El primer atardecer en la Explanada, cuando baja la temperatura y sube el volumen.</li>
  <li>El bloque de electrónica de la noche, con el público ya sin energía para fingir.</li>
  <li>El cierre, con la multitud caminando junta hacia la salida como un río lento.</li>
</ul>

<div class="gallery">
  <img src="/images/real/recinto-atardecer.jpg" alt="Escenario al aire libre visto desde la distancia" />
  <img src="/images/real/dj-set.jpg" alt="DJ mezclando en vivo en un festival" />
</div>

<p>Al día siguiente, la ciudad sigue su curso y el parque vuelve a ser parque. Pero durante tres días, ese pedazo de acero viejo fue el centro del país.</p>
`,
  },
  {
    id: "seed-edc-mexico",
    title: "EDC México: la producción como parte del espectáculo",
    slug: "edc-mexico-produccion-como-espectaculo",
    category: "festivales",
    excerpt:
      "Fuegos, pantallas curvas y un despliegue escénico que compite con la música. Lo que hay detrás del montaje del festival de electrónica más grande del país.",
    coverImage: "/images/real/ceremonia-escenario.jpg",
    coverImageAlt: "Escenario de festival de noche con luces y multitud al frente",
    author: "Redacción Vive Fest",
    featured: false,
    tags: ["EDC México", "Autódromo", "Electrónica"],
    daysAgo: 9,
    content: `
<p>En un festival de electrónica, el escenario es un instrumento más. La diferencia entre un buen set y uno memorable muchas veces no está en el tracklist, está en lo que pasa en la pantalla y en el aire.</p>

<h2>Un escenario que se diseña como set</h2>

<p>Las estructuras principales de estos festivales se conciben con tiempo de anticipación, como una escenografía teatral: alturas, ángulos de visión, puntos de pirotecnia y zonas donde el público se acumula sin bloquear pasillos.</p>

<blockquote>
  <p>La gente no recuerda el nombre de la canción. Recuerda el momento en que todo el recinto se iluminó al mismo tiempo.</p>
</blockquote>

<p>La producción también impone límites técnicos: consumo eléctrico, permisos de fuego, ruido hacia colonias vecinas. Cada efecto que se ve en el cielo pasó por una lista de verificación.</p>

<h3>Lo que hace que funcione</h3>

<ul>
  <li><strong>Sincronía:</strong> luces, pantallas y audio responden al mismo reloj.</li>
  <li><strong>Redundancia:</strong> cada sistema crítico tiene respaldo.</li>
  <li><strong>Ritmo:</strong> los momentos grandes se dosifican, no se saturan.</li>
</ul>

<p>El resultado es un espectáculo que se puede disfrutar desde el frente o desde el fondo del recinto, y que se sostiene incluso cuando el set no es el mejor de la noche.</p>
`,
  },
  {
    id: "seed-resena-vinilo",
    title: "Reseña: el disco que devolvió el vinilo a la conversación",
    slug: "resena-disco-devolvio-vinilo-conversacion",
    category: "resenas",
    excerpt:
      "Un álbum grabado en cinta, mezclado en analógico y masterizado para sonar cálido. Escuchamos la edición física y esto es lo que encontramos.",
    coverImage: "/images/real/tornamesa.jpg",
    coverImageAlt: "Tornamesa Technics reproduciendo un disco de vinilo",
    author: "Ana Karen Ibarra",
    featured: false,
    tags: ["Reseña", "Vinilo", "Producción"],
    daysAgo: 12,
    content: `
<p>Hay discos que existen para el streaming y discos que existen para una sala. Este pertenece a la segunda categoría, y lo dice desde el primer segundo: el ruido de la cinta está ahí, sin disimular.</p>

<h2>Lo que se escucha</h2>

<p>La producción apuesta por el rango medio. Las guitarras no compiten con el bajo, se acomodan. La batería suena a cuarto, no a plugin. Y la voz está al frente sin necesidad de compresión agresiva.</p>

<blockquote>
  <p>No es un disco que suene "mejor" en vinilo. Es un disco que fue pensado para ese formato y se nota.</p>
</blockquote>

<h3>Puntos altos</h3>

<ul>
  <li>La mezcla deja respirar los silencios entre secciones.</li>
  <li>El lado B sostiene la tensión mejor que el lado A.</li>
  <li>La masterización no castiga los pasajes suaves.</li>
</ul>

<h3>Puntos bajos</h3>

<ul>
  <li>La edición física llega con un inserto mínimo para el precio.</li>
  <li>Algunos temas alargan el final sin necesidad.</li>
</ul>

<p>Como objeto, es un disco que invita a ponerlo completo. Como escucha digital, pierde parte de la intención. Vale la pena la versión física si te interesa cómo se grabó, no solo qué se canta.</p>
`,
  },
  {
    id: "seed-radio-guia",
    title: "Radio de festival: por qué el AutoDJ nunca duerme",
    slug: "radio-festival-por-que-autodj-nunca-duerme",
    category: "noticias",
    excerpt:
      "Entre un locutor en vivo y una lista automatizada hay una arquitectura completa. Cómo funciona una estación 24/7 y qué necesita para no caerse.",
    coverImage: "/images/real/dj-set.jpg",
    coverImageAlt: "DJ mezclando en vivo durante un festival",
    author: "Redacción Vive Fest",
    featured: false,
    tags: ["Radio", "AutoDJ", "Streaming"],
    daysAgo: 16,
    content: `
<p>Una estación que transmite todo el día tiene dos estados: hay alguien al micrófono, o hay una máquina decidiendo qué sigue. La transición entre ambos es donde se gana o se pierde la audiencia.</p>

<h2>El AutoDJ no es una playlist</h2>

<p>Un AutoDJ real programa con reglas: separación de artistas, rotación por categoría, cuñas cada cierto número de canciones y respeto de la hora del día. No es "poner todo en shuffle".</p>

<blockquote>
  <p>El oyente perdona una canción que no le gusta. No perdona veinte segundos de silencio.</p>
</blockquote>

<h3>Qué necesita una estación para no caerse</h3>

<ul>
  <li><strong>Un origen de audio estable:</strong> el servidor de streaming hace el trabajo pesado.</li>
  <li><strong>Metadatos:</strong> título, artista y carátula para que el reproductor muestre algo.</li>
  <li><strong>Un plan de reconexión:</strong> la red se cae, el reproductor debe volver solo.</li>
</ul>

<p>Del lado del oyente, todo esto se resume en una barra que dice qué está sonando. Del lado técnico, es una cadena de servicios que tienen que hablar el mismo idioma.</p>

<p>Por eso una estación moderna se diseña desacoplada: el reproductor no sabe si del otro lado hay AzuraCast, Icecast o un widget. Solo sabe pedir audio y leer metadatos.</p>
`,
  },
  {
    id: "seed-cartel-temporada",
    title: "La temporada de festivales en México ya no cabe en un verano",
    slug: "temporada-festivales-mexico-ya-no-cabe-verano",
    category: "noticias",
    excerpt:
      "Lo que antes era una corrida de abril a septiembre hoy se reparte en todo el año. El calendario se estiró y la producción tuvo que seguirlo.",
    coverImage: "/images/real/recinto-atardecer.jpg",
    coverImageAlt: "Escenario al aire libre al atardecer junto al agua",
    author: "Mariana Robles",
    featured: false,
    tags: ["Calendario", "Producción", "Industria"],
    daysAgo: 19,
    content: `
<p>Durante años, el calendario de festivales en México tuvo una forma reconocible: arrancaba con el Vive Latino, atravesaba la primavera y se apagaba con las últimas lluvias. Hoy esa línea se rompió.</p>

<p>Los recintos grandes aprendieron a operar en temporadas más cortas y más espaciadas. Donde antes había tres fines de semana seguidos, ahora hay uno cada seis semanas. El público no cambió de hábitos: cambió la oferta.</p>

<h2>El costo de estirar el año</h2>

<p>Producir fuera de temporada encarece todo. La renta de estructura sube porque hay menos oferta disponible, el personal técnico se contrata con más anticipación y el clima deja de ser un aliado.</p>

<blockquote>
  <p>Antes competíamos por el mejor cartel. Ahora competimos por la mejor fecha.</p>
</blockquote>

<p>Del lado del público, el efecto es ambivalente: hay más fines de semana con algo que ver, pero cada uno cuesta más y exige más planeación.</p>

<h3>Lo que se movió</h3>

<ul>
  <li>Festivales de dos días que se volvieron de uno, con producción más concentrada.</li>
  <li>Recintos cerrados que ganaron terreno frente al aire libre.</li>
  <li>Carteles más cortos, con menos actos y más minutos por set.</li>
</ul>

<p>El resultado no es un año más lleno. Es un año más largo, y eso cambia la forma en que se planea cada edición.</p>
`,
  },
  {
    id: "seed-sonido-recinto",
    title: "Por qué el sonido cambia cuando el recinto se llena",
    slug: "por-que-sonido-cambia-cuando-recinto-se-llena",
    category: "coberturas",
    excerpt:
      "La prueba de audio de la mañana no se parece en nada al show de la noche. Caminamos un recinto vacío y otro lleno para medir la diferencia.",
    coverImage: "/images/real/banda-en-vivo.jpg",
    coverImageAlt: "Banda tocando en vivo sobre un escenario iluminado",
    author: "Diego Salas",
    featured: false,
    tags: ["Sonido", "Producción", "Cobertura"],
    daysAgo: 22,
    content: `
<p>A las once de la mañana, un recinto vacío suena a sala de ensayo. Hay eco, hay rebote, hay un técnico caminando el perímetro con una tableta midiendo presión sonora. A las nueve de la noche, con quince mil personas adentro, el mismo sistema suena distinto.</p>

<p>No es una impresión. El cuerpo humano absorbe frecuencias, sobre todo altas. Un recinto lleno es, acústicamente, otro recinto.</p>

<h2>Lo que se ajusta entre la prueba y el show</h2>

<p>Los ingenieros de sala lo saben y compensan: suben un poco los agudos, revisan la respuesta en las zonas laterales y ajustan el retardo de las torres de refuerzo.</p>

<blockquote>
  <p>La mezcla de la mañana es una hipótesis. La de la noche es el resultado.</p>
</blockquote>

<h3>Tres puntos donde se nota</h3>

<ul>
  <li><strong>Las primeras filas:</strong> donde el público absorbe más y el escenario rebota menos.</li>
  <li><strong>Las zonas laterales:</strong> donde el sonido directo llega tarde y hay que alinearlo.</li>
  <li><strong>El fondo del recinto:</strong> donde solo existe el refuerzo, y ahí se decide si el show se entiende.</li>
</ul>

<p>Caminar el recinto antes y durante el show es la parte del oficio que el público nunca ve, y la que más se nota cuando se hace mal.</p>
`,
  },
  {
    id: "seed-festival-ciudad",
    title: "Un festival dentro de la ciudad: lo que cambia cuando no hay estacionamiento",
    slug: "festival-dentro-ciudad-cuando-no-hay-estacionamiento",
    category: "festivales",
    excerpt:
      "Montar en el centro de una ciudad impone reglas distintas: accesos peatonales, horarios de cierre y una relación con los vecinos que hay que cuidar.",
    coverImage: "/images/real/crowd-surfing.jpg",
    coverImageAlt: "Asistente haciendo crowd surfing sobre el público de un festival",
    author: "Ana Karen Ibarra",
    featured: false,
    tags: ["CDMX", "Movilidad", "Recintos"],
    daysAgo: 26,
    content: `
<p>Un festival en la periferia puede permitirse un estacionamiento del tamaño de una colonia. Uno en el centro no. Ahí el acceso se vuelve el problema de diseño principal, y todo lo demás se organiza alrededor.</p>

<h2>El acceso como decisión editorial</h2>

<p>Cuando no hay coches, el flujo peatonal manda. Eso cambia la ubicación de los escenarios, la apertura de puertas y hasta el horario del último acto: si el transporte público cierra, el show tiene que terminar antes.</p>

<blockquote>
  <p>En el centro, el festival no termina cuando se apaga el último amplificador. Termina cuando el último asistente llega a su casa.</p>
</blockquote>

<h3>Lo que se negocia con la ciudad</h3>

<ul>
  <li>Cierres viales y rutas de evacuación acordadas con la autoridad.</li>
  <li>Horarios de prueba de sonido que no despierten a los vecinos.</li>
  <li>Un canal directo con las colonias alrededor, no un buzón de quejas.</li>
</ul>

<p>Es menos glamoroso que un cartel, pero es lo que decide si la edición del año siguiente se puede volver a montar en el mismo lugar.</p>
`,
  },
  {
    id: "seed-resena-ep-live",
    title: "Reseña: un EP en vivo que sí vale la pena escuchar en casa",
    slug: "resena-ep-en-vivo-vale-pena-escuchar-casa",
    category: "resenas",
    excerpt:
      "Grabado en tres noches distintas y mezclado sin retoques de estudio. El resultado conserva el desorden que hace que un show funcione.",
    coverImage: "/images/real/voz-escenario.jpg",
    coverImageAlt: "Cantante interpretando en vivo sobre el escenario con micrófono",
    author: "Ana Karen Ibarra",
    featured: false,
    tags: ["Reseña", "En vivo", "EP"],
    daysAgo: 30,
    content: `
<p>Hay dos maneras de publicar un disco en vivo: limpiarlo hasta que parezca de estudio, o dejarlo sonar como sonó. Este EP toma la segunda ruta, y por eso funciona.</p>

<p>Las tres noches se escuchan. Hay una toma donde la banda entra antes de tiempo, hay una voz que se queda sin aire en el segundo coro, y hay un público que canta más fuerte que el monitoreo.</p>

<h2>Lo que se gana y lo que se pierde</h2>

<p>Se gana presencia: el disco tiene el peso de un cuarto lleno de gente. Se pierde precisión: algunas transiciones quedan sucias y una canción se alarga más de lo que pide.</p>

<blockquote>
  <p>Un disco en vivo que no tiene errores es un disco de estudio con aplausos.</p>
</blockquote>

<h3>Los tres momentos</h3>

<ul>
  <li>El arranque, con la banda todavía buscándose en el escenario.</li>
  <li>La balada del medio, donde la voz se sostiene sin red.</li>
  <li>El cierre, con el público tomando el control del estribillo.</li>
</ul>

<p>No es un disco para escuchar en el tráfico. Es un disco para poner cuando quieras recordar por qué vale la pena ir a un show.</p>
`,
  },
  {
    id: "seed-campamento",
    title: "Dormir en el festival: la logística del campamento",
    slug: "dormir-en-el-festival-logistica-campamento",
    category: "festivales",
    excerpt:
      "Cuando el recinto también es hotel, el montaje empieza por las tiendas. Duchas, carga de celular y el orden de las filas a las siete de la mañana.",
    coverImage: "/images/real/campamento.jpg",
    coverImageAlt:
      "Tiendas de campaña instaladas en el área de campamento de un festival",
    author: "Mariana Robles",
    featured: false,
    tags: ["Campamento", "Logística", "Festivales"],
    daysAgo: 2,
    content: `
<p>Hay un momento del festival que nadie fotografía: las siete de la mañana del segundo día, cuando el pasto está mojado y la fila de las duchas ya da la vuelta a la manzana. Ahí se decide si el asistente aguanta la jornada completa o se va a dormir a su casa.</p>

<p>El campamento dejó de ser un extra. En varios festivales europeos y cada vez más en México, es la razón por la que la gente compra el boleto de tres días en lugar del de uno.</p>

<h2>Lo que se planea antes que el cartel</h2>

<p>Un área de campamento es una ciudad con horario. Se define cuántas hectáreas, cuántas salidas de emergencia, dónde va el punto de carga eléctrica y cuántos metros de tubería para las regaderas.</p>

<blockquote>
  <p>El cartel vende el boleto. El campamento decide si la persona vuelve el año siguiente.</p>
</blockquote>

<h3>Los tres cuellos de botella</h3>

<ul>
  <li><strong>Duchas:</strong> el pico es entre 7 y 9 de la mañana. Con una regadera por cada 80 personas la fila avanza.</li>
  <li><strong>Carga de celular:</strong> sin enchufes, la gente se queda sin batería y sin forma de encontrar a su grupo.</li>
  <li><strong>Basura:</strong> el olor del día tres es lo que la gente recuerda, no el show.</li>
</ul>

<p>Nada de esto aparece en un póster. Todo esto aparece en las encuestas de salida, y es lo que separa un festival que repite de uno que no.</p>
`,
  },
  {
    id: "seed-consola",
    title: "La consola: donde se decide cómo suena el festival",
    slug: "la-consola-donde-se-decide-como-suena-festival",
    category: "coberturas",
    excerpt:
      "Cuarenta canales, un técnico y una decisión por segundo. Pasamos una hora detrás de la consola durante la prueba de sonido.",
    coverImage: "/images/real/consola-sonido.jpg",
    coverImageAlt:
      "Técnico de audio ajustando una consola de mezcla durante una prueba de sonido",
    author: "Diego Salas",
    featured: false,
    tags: ["Sonido", "Producción", "Cobertura"],
    daysAgo: 4,
    content: `
<p>Desde el pasto, la consola es una caja negra al fondo del recinto. De cerca es un tablero con cuarenta tiras de canales, cada una con su propio nombre escrito en cinta: bombo, tarola, bajo, guitarra uno, guitarra dos, voz principal.</p>

<p>El técnico no escucha el show como lo escucha el público. Escucha secciones. Aísla el bombo, lo compara con el bajo, ajusta el corte de frecuencias y vuelve a juntarlos.</p>

<h2>La prueba de sonido no es un ensayo</h2>

<p>La banda toca fragmentos. Un coro, dos compases, silencio. El técnico pide "otra vez el estribillo" y mueve una perilla dos milímetros. Ese movimiento se repite en cada canción del repertorio.</p>

<blockquote>
  <p>El público escucha una mezcla. Nosotros escuchamos cuarenta decisiones que tienen que caer bien al mismo tiempo.</p>
</blockquote>

<h3>Lo que se ajusta en esa hora</h3>

<ul>
  <li><strong>Ganancia de entrada:</strong> que ninguna señal sature antes de llegar al procesador.</li>
  <li><strong>Ecualización por canal:</strong> quitar lo que estorba, no agregar lo que falta.</li>
  <li><strong>Retardos:</strong> alinear las torres de refuerzo con el escenario para que el sonido llegue junto.</li>
</ul>

<p>Cuando el recinto se llena, todo eso cambia otra vez. La consola no se configura una vez: se conduce durante dos horas.</p>
`,
  },
  {
    id: "seed-banos",
    title: "Lo que nadie reseña: baños, agua y basura en un festival",
    slug: "lo-que-nadie-resena-banos-agua-basura-festival",
    category: "noticias",
    excerpt:
      "La infraestructura sanitaria no aparece en ninguna crónica, pero es el termómetro real de cómo se organizó un evento.",
    coverImage: "/images/real/sanitarios-festival.jpg",
    coverImageAlt:
      "Módulos de baños portátiles alineados en el área de un festival",
    author: "Ana Karen Ibarra",
    featured: false,
    tags: ["Infraestructura", "Operación", "Festivales"],
    daysAgo: 7,
    content: `
<p>Ninguna crónica de festival empieza con los baños. Y sin embargo, es el primer tema del que habla la gente al salir.</p>

<p>La cuenta es simple y poco glamorosa: un módulo portátil por cada cierta cantidad de asistentes, con servicio programado varias veces al día. Cuando esa cuenta se queda corta, el problema escala en horas.</p>

<h2>El cálculo que define la experiencia</h2>

<p>Los organizadores trabajan con proporciones según la duración del evento y si hay consumo de bebida. Un festival de un día con venta de alcohol necesita una densidad distinta a uno de tres días con campamento.</p>

<blockquote>
  <p>La fila del baño es el único indicador de calidad que el público mide sin cronómetro.</p>
</blockquote>

<h3>Los tres frentes de la operación sanitaria</h3>

<ul>
  <li><strong>Servicio:</strong> camiones que vacían y limpian durante el evento, no solo al final.</li>
  <li><strong>Agua:</strong> puntos de recarga gratuitos, porque el agua embotellada se agota y se encarece.</li>
  <li><strong>Residuos:</strong> separación en origen y rutas de retiro que no crucen el flujo del público.</li>
</ul>

<p>Es la parte del festival que nadie va a fotografiar. También es la que decide si la gente vuelve.</p>
`,
  },
  {
    id: "seed-boleto",
    title: "El boleto como objeto: de la taquilla al celular",
    slug: "el-boleto-como-objeto-de-taquilla-al-celular",
    category: "resenas",
    excerpt:
      "Un boleto de 1991 guardado treinta años dice más sobre la industria que cualquier informe. Lo que se ganó y lo que se perdió al digitalizarlo.",
    coverImage: "/images/real/boleto.jpg",
    coverImageAlt:
      "Boleto de concierto impreso de 1991 con sección, fila y asiento marcados",
    author: "Ana Karen Ibarra",
    featured: false,
    tags: ["Industria", "Boletos", "Historia"],
    daysAgo: 11,
    content: `
<p>El boleto impreso tenía una virtud que el QR no tiene: era un objeto. Se guardaba en una caja de zapatos, se arrugaba en la cartera, se prestaba para mostrar dónde te tocó sentarte.</p>

<p>Los datos que traía eran mínimos y suficientes: sección, fila, asiento, precio con impuestos incluidos, hora de apertura de puertas. Nada más.</p>

<h2>Lo que se ganó</h2>

<p>La digitalización resolvió el problema más caro de la industria: la reventa falsa y el control de acceso. Un código que se valida en medio segundo y no se puede duplicar cambió la operación de las puertas por completo.</p>

<blockquote>
  <p>El boleto de papel se podía falsificar. El problema es que también se podía recordar.</p>
</blockquote>

<h3>Lo que se perdió</h3>

<ul>
  <li>El objeto físico como memoria: hoy el comprobante es un correo que se borra.</li>
  <li>La lectura inmediata: en un papel se veía la sección sin abrir una app.</li>
  <li>La transferencia simple: prestar un boleto era entregar un papel.</li>
</ul>

<p>Algunos festivales lo entendieron y venden la entrada digital con un recuerdo físico opcional. Es la única forma de tener las dos cosas.</p>
`,
  },
];
