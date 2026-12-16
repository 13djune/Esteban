// Editorial imagery, pixel-art game backgrounds, and curated content for Esteban Daudén's farewell site

import heroImg from '../assets/images/hero_esteban_editorial_1797408487542.jpg';

import pixelOfficeMorningImg from '../assets/images/pixel_office_morning_1797409665880.jpg';
import pixelYagoOfficeImg from '../assets/images/pixel_yago_office_1797409664848.jpg';
import pixelDiningOfficeImg from '../assets/images/pixel_dining_office_1797409671014.jpg';
import pixelGarageExitImg from '../assets/images/pixel_garage_exit_1797409678492.jpg';

export const IMAGES = {
  hero: '/assets/aistudio/Esteban-MUSICA_9e448e4c.png',
  heroEditorial: heroImg,
  manifesto: '/assets/aistudio/image_c9e195cc.png',
  friends: '/assets/aistudio/amigos-general_0fc66d0d.webp',
  racing: '/assets/aistudio/megamobile-F1_e67df3fe.jpg',
  cat: '/assets/aistudio/mobile-dia-del-gato_6f4e7579.jpg',
  roundOne: '/assets/aistudio/megamobile-ROUND-ONE_121cd6ac.jpg',
  collector: '/assets/aistudio/megamobile-COLECCIONISTA-19102026_02c6113f.jpg',
  gaming: '/assets/aistudio/megamobile-MES-GAMING_17ea0beb.jpg',
};

export const GAME_BACKGROUNDS = {
  morningOffice: pixelOfficeMorningImg,
  yagoOffice: pixelYagoOfficeImg,
  diningRoom: pixelDiningOfficeImg,
  garageExit: pixelGarageExitImg,
};

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  category: string;
  image: string | null;
  imageAlt: string;
  imageBg?: string;
  imageFit?: 'cover' | 'contain-bottom';
  short: string;
  story: string;
  anecdote: string;
  posterTheme: 'black' | 'yellow' | 'gray';
  posterSymbol: 'orbit' | 'moon' | 'grid';
}

export interface TeamPerson {
  id: string;
  name: string;
  initials: string;
  image: string | null;
  quote: string;
  detail: string;
  accent: 'yellow' | 'black' | 'gray';
}

export interface AchievementItem {
  id: string;
  icon: string;
  title: string;
  category: string;
  description: string;
}

export interface CouponItem {
  id: string;
  code: string;
  title: string;
  validity: string;
  description: string;
  redeemNote: string;
}

export interface QuizQuestion {
  question: string;
  answers: string[];
  correct: number;
  feedback: string;
}

export interface AnecdoteItem {
  title: string;
  text: string;
}

export interface SongItem {
  title: string;
  artist: string;
  duration: string;
  note: string;
  query: string;
}

export interface MemoryPhoto {
  id: string;
  src: string;
  thumb?: string;
  alt: string;
  title: string;
  caption: string;
  tag: string;
  objectPosition?: string;
  collage?: {
    src: string;
    thumb?: string;
    alt: string;
  }[];
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'dia-amistad',
    title: 'Día de la Amistad',
    year: '2026',
    category: 'Cultura y comunidad',
    image: IMAGES.friends,
    imageAlt: 'Grupo de amigos compartiendo juegos, cámara instantánea, vinilos y regalos en el salón',
    imageBg: '#FCFAF6',
    imageFit: 'cover',
    short: 'Una selección pensada para celebrar los libros, la música, las fotos y los planes que se disfrutan mejor en compañía.',
    story:
      'Buscábamos que cada categoría tuviera su propio espacio sin perder el hilo común. Más allá de los productos destacados, lo que mejor funcionó fue darle un tono cercano a cada bloque para que se notase que detrás de la pantalla había personas disfrutando del proceso.',
    anecdote:
      'El momento más memorable no ocurrió en el lanzamiento, sino cuando todo el equipo se quedó cinco minutos extra para ajustar juntos el último titular antes de publicar.',
    posterTheme: 'black',
    posterSymbol: 'grid',
  },
  {
    id: 'f1-pole',
    title: 'Fnac te pone en la Pole',
    year: '2026',
    category: 'Especial Fórmula 1',
    image: IMAGES.racing,
    imageAlt: 'Campaña La F1 se vive aquí, Fnac te pone en la pole con libros, Blu-ray, F1 25 y volante',
    imageBg: '#111111',
    imageFit: 'cover',
    short: 'Libros, cine, videojuegos y volantes en una parrilla de salida montada a contrarreloj hasta la bandera a cuadros.',
    story:
      'Unimos el ritmo de la competición con todo el universo motor del catálogo de Fnac. Cada cambio de última hora nos obligó a afinar la composición visual hasta dejar una página rápida, limpia y directa.',
    anecdote:
      'La campaña hizo tantas paradas en boxes como un Gran Premio con lluvia imprevista, pero cruzó la meta sin un solo píxel fuera de sitio.',
    posterTheme: 'yellow',
    posterSymbol: 'grid',
  },
  {
    id: 'dia-gato',
    title: 'Día del Gato',
    year: '2026',
    category: 'Campaña especial',
    image: IMAGES.cat,
    imageAlt: 'Banner 8 de agosto Día del Gato: celebra a quien llena tu hogar de ronroneos',
    imageBg: '#FEBA8D',
    imageFit: 'contain-bottom',
    short: 'La ocasión del calendario en la que un briefing nos dio permiso explícito para llenar la portada de humor felino y ronroneos.',
    story:
      'Conectamos lecturas, ilustración y curiosidades en una landing que demostró que el buen humor y el orden visual conviven sin estorbarse. Fue una de las piezas más disfrutadas por el equipo y por quienes entraron a curiosear.',
    anecdote:
      'Cuando revisábamos las pruebas desde casa, el gato aprobó la jerarquía tipográfica sentándose con absoluta autoridad encima de la barra espaciadora.',
    posterTheme: 'gray',
    posterSymbol: 'grid',
  },
  {
    id: 'round-one',
    title: 'Round One',
    year: '2026',
    category: 'Lucha y cultura pop',
    image: IMAGES.roundOne,
    imageAlt: 'Campaña Round One del 12 al 18 de octubre: combates para jugar, ver y coleccionar',
    imageBg: '#080204',
    imageFit: 'cover',
    short: 'Combates para jugar, ver y coleccionar en una semana con estética arcade, energía al máximo y barras de vida.',
    story:
      'Convertir los grandes clásicos de lucha en un recorrido visual con pegada propia nos permitió jugar con contrastes oscuros, tipografía contundente y guiños directos a los recreativos.',
    anecdote:
      'La composición salió limpia a la primera ronda, mientras el debate sobre qué luchador merecía el protagonismo del banner nos dio para toda la tarde.',
    posterTheme: 'black',
    posterSymbol: 'grid',
  },
  {
    id: 'lado-coleccionista',
    title: 'Tu lado más coleccionista',
    year: '2026',
    category: 'Figuras y colección',
    image: IMAGES.collector,
    imageAlt: 'Campaña Dale vida a tu lado más coleccionista con Fnac con figuras sobre una estantería',
    imageBg: '#C8924A',
    imageFit: 'cover',
    short: 'Una vitrina cálida de figuras, Funkos y maquetas para darle protagonismo a las piezas que acaban en la mejor estantería.',
    story:
      'El reto consistía en reunir universos muy distintos —videojuegos, cine, fantasía y fotografía clásica— bajo una misma luz cálida y cuidada sin saturar la portada.',
    anecdote:
      'Cada vez que entraba una figura nueva en la selección, alguien de la 2ª planta confesaba que esa acabaría seguro en su estantería de casa.',
    posterTheme: 'yellow',
    posterSymbol: 'orbit',
  },
  {
    id: 'mes-gaming',
    title: 'Mes Gaming y Tecnología',
    year: '2026',
    category: 'Gaming y tecnología',
    image: IMAGES.gaming,
    imageAlt: 'Campaña Juega y equípate en Gaming y Tecnología hasta menos 50 por ciento',
    imageBg: '#7D64A5',
    imageFit: 'cover',
    short: 'Un mes entero de periféricos, consolas y ofertas potentes con tipografía pixelada y ritmo de gran campaña.',
    story:
      'Preparamos una batería completa de creatividades y escaparates para acompañar casi un mes de promociones en gaming y tecnología, manteniendo siempre la claridad del mensaje y la fuerza visual.',
    anecdote:
      'Entre ajustes de descuentos, códigos de producto y creatividades de última hora, terminamos el mes casi tan equipados como el protagonista del banner.',
    posterTheme: 'black',
    posterSymbol: 'moon',
  },
];

export const TEAM_DATA: TeamPerson[] = [
  {
    id: 'ana',
    name: 'Ana',
    initials: 'AN',
    image: '/assets/aistudio/Ana-LEGO-2_a3a7217e.png',
    quote: 'Siempre dispuesta a echarte una mano.',
    detail:
      'Gracias por sostener tantas campañas con una sonrisa y hacer que todo parezca más fácil.',
    accent: 'yellow',
  },
  {
    id: 'susana',
    name: 'Susana',
    initials: 'SU',
    image: '/assets/aistudio/Susi-FUNKO-2_c6125b72.png',
    quote: 'Ojo infalible para cada detalle.',
    detail:
      'Tu precisión nos ha salvado en mil cierres. Trabajar contigo ha sido un lujo diario.',
    accent: 'black',
  },
  {
    id: 'laura',
    name: 'Laura',
    initials: 'LA',
    image: '/assets/aistudio/Lau-FOTO_37e1489a.png',
    quote: 'La risa justa en cualquier lunes.',
    detail:
      'Cambias el ambiente de la oficina sin esfuerzo. Me llevo todos esos buenos ratos.',
    accent: 'gray',
  },
  {
    id: 'maria',
    name: 'María',
    initials: 'MA',
    image: '/assets/aistudio/Maria-PAPELERIA_41993ddc.png',
    quote: 'Calma, buen criterio y generosidad.',
    detail:
      'Esas charlas breves arreglaron más días que muchas reuniones. Gracias por escuchar siempre.',
    accent: 'yellow',
  },
  {
    id: 'belen',
    name: 'Belén',
    initials: 'BE',
    image: '/assets/aistudio/Belen-SONIDO_a080a91c.png',
    quote: 'Buen ritmo y orden milimétrico.',
    detail:
      'Gracias por poner orden cuando el calendario apretaba y cuidar cada detalle de esta despedida.',
    accent: 'black',
  },
  {
    id: 'henry',
    name: 'Henry',
    initials: 'HE',
    image: '/assets/aistudio/henry_87eb7a59.png',
    quote: 'Soluciones rápidas y cero dramas.',
    detail:
      'Siempre al quite cuando algo se atascaba en el último minuto. Un placer compartir equipo contigo.',
    accent: 'gray',
  },
];

export const ACHIEVEMENTS_DATA: AchievementItem[] = [
  {
    id: 'black-friday',
    icon: 'BF',
    title: 'Superviviente del Black Friday',
    category: 'Campaña mayor',
    description: 'Cuatro campañas seguidas publicando portadas, revisando precios y manteniendo el buen humor hasta el cierre.',
  },
  {
    id: 'ultimo-minuto',
    icon: '59',
    title: 'Rescate a las 18:59',
    category: 'Reflejos de equipo',
    description: 'Capaz de corregir un enlace, subir un banner y apagar el ordenador antes de que el reloj cambie de minuto.',
  },
  {
    id: 'pestanas',
    icon: '99+',
    title: 'Arquitecto de pestañas abiertas',
    category: 'Productividad',
    description: 'Mantener abiertas decenas de fichas de producto a la vez y recordar exactamente en cuál sonaba la música.',
  },
  {
    id: 'cafe-frio',
    icon: 'CF',
    title: 'Maestro del café recalentado',
    category: 'Oficina',
    description: 'Preparar un café caliente antes del lanzamiento de las nueve y terminarlo cuando ya toca preparar el comedor.',
  },
  {
    id: 'ctrl-s',
    icon: 'v9',
    title: 'Coleccionista de versiones finales',
    category: 'Diseño web',
    description: 'Desde FINAL_v1 hasta FINAL_ahora_si_definitivo_v9 sin perder jamás la paciencia ni la carpeta correcta.',
  },
  {
    id: 'equipo-cinco',
    icon: '5X',
    title: 'Complicidad en la mesa',
    category: 'Lo mejor de todo',
    description: 'Haber compartido cuatro años con un equipo que convierte cualquier semana intensa en un recuerdo estupendo.',
  },
];

export const COUPONS_DATA: CouponItem[] = [
  {
    id: 'cupon-video',
    code: 'HOLA-NICARAGUA',
    title: 'Videollamada desde Nicaragua',
    validity: 'Sin fecha de caducidad',
    description: 'Canjeable cualquier tarde (ajustando la diferencia horaria) para ponernos al día con calma al otro lado del charco.',
    redeemNote: 'Vale guardado: cuadramos huso horario y conectamos cámara desde Nicaragua.',
  },
  {
    id: 'cupon-sos',
    code: 'SOS-BANNER',
    title: 'Consulta rápida de emergencia',
    validity: 'Válido para siempre',
    description: 'Si alguna tarde un titular se resiste o una portada pide una segunda opinión con cariño, el teléfono sigue igual de abierto.',
    redeemNote: 'Cupón activado: línea directa abierta incluso desde Nicaragua.',
  },
  {
    id: 'cupon-brindis',
    code: 'BRINDIS-2026',
    title: 'Ronda pendiente a la vuelta',
    validity: 'Canjeable en la próxima visita',
    description: 'Reservado para brindar por estos cuatro años juntos, repasar anécdotas y celebrar todo lo bueno en cuanto vuelva de visita.',
    redeemNote: 'Cupón registrado: nos vemos en el próximo brindis con los seis de siempre.',
  },
];

export const QUIZ_DATA: QuizQuestion[] = [
  {
    question: '¿Qué suena casi siempre en la 2ª planta cuando toca cerrar una campaña un viernes?',
    answers: [
      'Una playlist con buen ritmo y alguien diciendo «una cosita rápida»',
      'Silencio absoluto de biblioteca durante ocho horas seguidas',
      'Una alarma gigante que apaga todos los monitores de golpe',
    ],
    correct: 0,
    feedback: 'En la 2ª planta nunca faltan ni el buen ritmo ni esa mítica «cosita rápida» antes de cerrar.',
  },
  {
    question: '¿Cuál ha sido mi cargo oficial durante estos cuatro años en la 2ª planta?',
    answers: [
      'Responsable del café de la 2ª planta',
      'Web Merchandiser',
      'Probador oficial de consolas y vinilos',
    ],
    correct: 1,
    feedback: 'Web Merchandiser, aunque la candidatura espontánea para probar consolas nunca quedó descartada.',
  },
  {
    question: '¿A qué hora exacta arranca la famosa fuga hacia el garaje?',
    answers: [
      'A las 14:00, en cuanto huele a comida',
      'A las 16:45 en punto, antes del último aviso de Teams',
      'A las 21:00, cuando se apagan las luces solas',
    ],
    correct: 1,
    feedback: 'A las 16:45 en punto, esquivando charcos, impresoras rebeldes y mensajes de última hora.',
  },
  {
    question: '¿Cuál es el nombre más típico que ha tenido un archivo antes de publicar?',
    answers: [
      'banner_ok.jpg',
      'FINAL_ahora_si_definitivo_v9.jpg',
      'primera_prueba_sin_cambios.jpg',
    ],
    correct: 1,
    feedback: 'Ninguna campaña estaba cerrada de verdad hasta pasar por la mítica versión v9.',
  },
  {
    question: '¿Cuál es el próximo destino que figura en el ticket de este carrito?',
    answers: [
      'Otra mesa a dos metros en la 2ª planta',
      'Nicaragua, con el equipo siempre a una videollamada',
      'La cola infinita de cambios de última hora',
    ],
    correct: 1,
    feedback: 'Rumbo a Nicaragua con la maleta llena de buenos recuerdos y ganas de seguir en contacto.',
  },
];

export const ANECDOTES_DATA: AnecdoteItem[] = [
  {
    title: 'FINAL_final_ahora_si_v9.jpg',
    text: 'La primera versión ya estaba casi lista para subir, pero después llegaron nueve pequeños retoques que cambiaron la página entera.',
  },
  {
    title: 'Era solo cambiar una frase',
    text: 'Empezamos ajustando un titular y acabamos revisando el precio, la foto principal, el botón de compra y la idea completa.',
  },
  {
    title: 'El banner de Schrödinger',
    text: 'Estaba publicado y sin publicar al mismo tiempo, dependiendo únicamente de quién hubiera limpiado la caché del navegador.',
  },
  {
    title: 'La reunión que se multiplicó',
    text: 'Estaba agendada para durar quince minutos exactos y terminó necesitando una segunda llamada para resumir lo que habíamos hablado en la primera.',
  },
  {
    title: 'Houston, tenemos un precio pendiente',
    text: 'La creatividad estaba aprobada y las fotos estaban en su sitio, pero el precio definitivo decidió tomarse cinco minutos extra de margen.',
  },
  {
    title: 'Un minuto de silencio por las pestañas',
    text: 'Doscientas ventanas abiertas a la vez, todas igual de importantes, y una sola reproduciendo música sin que nadie supiera cuál era.',
  },
  {
    title: 'Lo necesitamos para ayer',
    text: 'El briefing llegó por la mañana con fecha de entrega del día anterior y, como siempre en este equipo, la solución apareció a tiempo.',
  },
  {
    title: 'El café que se enfrió en la mesa',
    text: 'Se preparó bien caliente antes de lanzar la campaña de la mañana y terminó bebiéndose cuando el banner ya llevaba horas publicado.',
  },
  {
    title: 'Un viernes a las 18:59',
    text: 'Cuando ya teníamos la mochila cerrada y el monitor apagado apareció en el chat ese mensaje temido que empieza por una cosita rápida.',
  },
  {
    title: 'El mejor Ctrl+S de todos',
    text: 'No sirvió para rescatar un archivo pesado, sino para guardar en la memoria esas tardes en las que todo el equipo acababa riendo.',
  },
];

export const SONGS_DATA: SongItem[] = [
  {
    title: "Don't Stop Me Now",
    artist: 'Queen',
    duration: '03:29',
    note: 'Para los cierres de campaña antes de comer',
    query: "Don't Stop Me Now Queen",
  },
  {
    title: 'La bicicleta',
    artist: 'Carlos Vives y Shakira',
    duration: '03:48',
    note: 'Imprescindible cuando el viernes se acercaba',
    query: 'La bicicleta Carlos Vives Shakira',
  },
  {
    title: 'Vivir mi vida',
    artist: 'Marc Anthony',
    duration: '04:12',
    note: 'Subidón colectivo tras superar un Black Friday',
    query: 'Vivir mi vida Marc Anthony',
  },
  {
    title: 'Mr. Brightside',
    artist: 'The Killers',
    duration: '03:42',
    note: 'Ritmo constante revisando decenas de enlaces',
    query: 'Mr. Brightside The Killers',
  },
  {
    title: 'Unwritten',
    artist: 'Natasha Bedingfield',
    duration: '04:19',
    note: 'La canción justa para abrir una etapa nueva',
    query: 'Unwritten Natasha Bedingfield',
  },
];

export const MEMORIES_DATA: MemoryPhoto[] = [
  {
    id: 'comida-sushi-salvaje',
    src: '/assets/aistudio/image_9973955d.png',
    thumb: '/assets/album-thumbs/comida-sushi-salvaje.jpg',
    alt: 'El equipo comiendo juntos en Sushi Salvaje: Henry, Esteban, María, Ana, Susana y Laura',
    title: 'Comida en Sushi Salvaje',
    caption: 'Palillos en mano, gyozas al centro y las mejores risas fuera de la 2ª planta.',
    tag: 'Equipo',
    objectPosition: '50% 40%',
  },
  {
    id: 'almendros-en-flor',
    src: '/assets/aistudio/image_cf2fdd3a.png',
    thumb: '/assets/album-thumbs/almendros-en-flor.jpg',
    alt: 'Selfie del equipo sonriendo bajo los almendros en flor',
    title: 'Bajo los almendros',
    caption: 'Paseo con el equipo entre almendros en flor.',
    tag: 'Equipo',
    objectPosition: '58% 68%',
  },
  {
    id: 'noche-equipo',
    src: '/assets/aistudio/image_7e2a63db.png',
    thumb: '/assets/album-thumbs/noche-equipo.jpg',
    alt: 'El equipo posando sonriente de fiesta por la noche',
    title: 'Noche con el equipo',
    caption: 'Celebrando fuera de la oficina.',
    tag: 'Fiesta',
    objectPosition: '50% 45%',
  },
  {
    id: 'ascensor-fnac',
    src: '/assets/aistudio/Image__1__3788d954.jpg',
    thumb: '/assets/album-thumbs/ascensor-fnac.jpg',
    alt: 'Esteban y compañera sonriendo en el ascensor con sus acreditaciones de Fnac',
    title: 'En el ascensor',
    caption: 'Con las acreditaciones de Fnac rumbo a la 2ª planta.',
    tag: 'Oficina',
    objectPosition: '50% 18%',
  },
  {
    id: 'selfie-oficina',
    src: '/assets/aistudio/Image__2__a77f12d1.jpg',
    thumb: '/assets/album-thumbs/selfie-oficina.jpg',
    alt: 'Selfie de Esteban y compañera sonriendo en la oficina de Fnac',
    title: 'Selfie en la oficina',
    caption: 'Sonrisas entre campaña y campaña.',
    tag: 'Oficina',
    objectPosition: '55% 48%',
  },
  {
    id: 'espantapajaros-oficina',
    src: '/assets/aistudio/Image__3__4764e4c8.jpg',
    thumb: '/assets/album-thumbs/espantapajaros-oficina.jpg',
    alt: 'Esteban disfrazado de espantapájaros concentrado frente al portátil en la oficina',
    title: 'Espantapájaros al teclado',
    caption: 'Ni disfrazado de espantapájaros se deja una campaña a medias.',
    tag: 'Disfraz',
    objectPosition: '55% 32%',
  },
  {
    id: 'aniversario-fnac',
    src: '/assets/aistudio/Image__4__28e59690.jpg',
    thumb: '/assets/album-thumbs/aniversario-fnac.jpg',
    alt: 'Henry, compañera y Esteban con sombreros brillantes en el 30 aniversario de Fnac',
    title: '30 aniversario Fnac',
    caption: 'Sombreros de purpurina y sonrisa de celebración.',
    tag: 'Evento',
    objectPosition: '50% 25%',
  },
  {
    id: 'cena-lan-lan',
    src: '/assets/aistudio/Image__5__bb37dbfe.jpg',
    thumb: '/assets/album-thumbs/cena-lan-lan.jpg',
    alt: 'Cena de equipo alrededor de la mesa en el restaurante Lan Lan',
    title: 'Cena de equipo',
    caption: 'Mesa larga, buena comida y sobremesa en compañía.',
    tag: 'Cena',
    objectPosition: '50% 35%',
  },
  {
    id: 'siesta-oficina',
    src: '/assets/aistudio/Image__6__3bd5027b.jpg',
    thumb: '/assets/album-thumbs/siesta-oficina.jpg',
    alt: 'Esteban descansando tumbado en el sofá amarillo y negro de la oficina',
    title: 'Pausa estratégica',
    caption: 'Recargando pilas en el rincón amarillo.',
    tag: 'Oficina',
    objectPosition: '62% 58%',
  },
  {
    id: 'comida-al-sol',
    src: '/assets/aistudio/Image__7__d2e717b2.jpg',
    thumb: '/assets/album-thumbs/comida-al-sol.jpg',
    alt: 'Comida al aire libre en las mesas de madera con gafas de sol',
    title: 'Comida al sol',
    caption: 'Tuppers, sol y buen ambiente en la terraza.',
    tag: 'Equipo',
    objectPosition: '55% 58%',
  },
  {
    id: 'nilo-novedades-fnac',
    src: '/assets/aistudio/Image__8__9de08c06.jpg',
    thumb: '/assets/album-thumbs/nilo-novedades-fnac.jpg',
    alt: 'Nilo dormido junto al teclado frente a la pantalla con la web de novedades de libros de Fnac',
    title: 'Nilo revisando portada',
    caption: 'Control de calidad felino frente a la web de Fnac.',
    tag: 'Nilo',
    objectPosition: '50% 52%',
  },
  {
    id: 'celebracion-comedor',
    src: '/assets/aistudio/image_b19f07bb.png',
    thumb: '/assets/album-thumbs/celebracion-comedor.jpg',
    alt: 'Gran foto de grupo con los compañeros celebrando alrededor de la mesa del comedor',
    title: 'Celebración en el comedor',
    caption: 'Toda la planta reunida alrededor de la mesa.',
    tag: 'Equipo',
    objectPosition: '50% 32%',
  },
  {
    id: 'mesa-sushi-azul',
    src: '/assets/aistudio/Image__10__c434809a.jpg',
    thumb: '/assets/album-thumbs/mesa-sushi-azul.jpg',
    alt: 'Cuatro compañeros sonriendo en la mesa redonda de un restaurante de sushi',
    title: 'Ronda de sushi',
    caption: 'Mesa 20, buena conversación y risas aseguradas.',
    tag: 'Comida',
    objectPosition: '50% 45%',
  },
  {
    id: 'halloween-dinosaurio',
    src: '/assets/aistudio/Image__11__eadf1fd5.jpg',
    thumb: '/assets/album-thumbs/halloween-dinosaurio.jpg',
    alt: 'El equipo disfrazado en Halloween con un dinosaurio gigante y Esteban de Mario Bros',
    title: 'Halloween con T-Rex',
    caption: 'Mario Bros, un T-Rex y telarañas por toda la oficina.',
    tag: 'Halloween',
    objectPosition: '50% 42%',
  },
  {
    id: 'halloween-equipo',
    src: '/assets/aistudio/Image__12__d6dafe55.jpg',
    thumb: '/assets/album-thumbs/halloween-equipo.jpg',
    alt: 'Foto de grupo de Halloween con disfraces y Esteban vestido de Mario Bros',
    title: 'Equipo de Halloween',
    caption: 'Disfraces de diez para una tarde inolvidable.',
    tag: 'Halloween',
    objectPosition: '50% 35%',
  },
  {
    id: 'amigo-invisible-navidad',
    src: '/assets/aistudio/image_76994fa2.png',
    thumb: '/assets/album-thumbs/amigo-invisible-navidad.jpg',
    alt: 'Gran foto de grupo del equipo celebrando la Navidad y el amigo invisible con jerséis navideños',
    title: 'Navidad y amigo invisible',
    caption: 'Jerséis navideños, regalos y toda la plantilla reunida.',
    tag: 'Navidad',
    objectPosition: '55% 40%',
  },
  {
    id: 'esteban-guerrero',
    src: '/assets/aistudio/Image__16__3da6aa83.jpg',
    thumb: '/assets/album-thumbs/esteban-guerrero.jpg',
    alt: 'Montaje épico de Esteban como guerrero con una maza dorada',
    title: 'Modo guerrero',
    caption: 'Preparado para cualquier cierre de campaña.',
    tag: 'Humor',
    objectPosition: '50% 28%',
  },
  {
    id: 'esteban-conejo-pascua',
    src: '/assets/aistudio/Image__17__d4ce399b.jpg',
    thumb: '/assets/album-thumbs/esteban-conejo-pascua.jpg',
    alt: 'Montaje divertido de Esteban con abrigo amarillo, zumo de zanahoria y un conejo de Pascua gigante',
    title: 'Especial Pascua',
    caption: 'Abrigo amarillo Fnac, zumo de zanahoria y compañero de reparto.',
    tag: 'Humor',
    objectPosition: '50% 45%',
  },
  {
    id: 'chicas-todo-bien',
    src: '/assets/aistudio/image_962167a5.png',
    thumb: '/assets/album-thumbs/chicas-todo-bien.jpg',
    alt: 'Montaje de oficina con Esteban sonriendo con taza y acreditación de Fnac diciendo Chicas, ¿todo bien? bajo un cartel de Deadlines Forever',
    title: 'Chicas, ¿todo bien?',
    caption: 'Calma absoluta en mitad de la semana de deadlines.',
    tag: 'Humor',
    objectPosition: '50% 50%',
  },
  {
    id: 'collage-funkos',
    src: '/assets/aistudio/MicrosoftTeams-image__1__af59368d.png',
    thumb: '/assets/album-thumbs/funko-faraon.jpg',
    alt: 'Collage de las aventuras en versión Funko Pop del equipo de la 2ª planta',
    title: 'Colección Funko del equipo',
    caption: 'Ocho universos alternativos en versión Funko Pop.',
    tag: 'Collage',
    collage: [
      {
        src: '/assets/aistudio/image__22__531701bc.jpg',
        thumb: '/assets/album-thumbs/funko-bunker-dentro.jpg',
        alt: 'Versión Funko Pop del equipo refugiado dentro del búnker de lujo',
      },
      {
        src: '/assets/aistudio/image__24__a8162b10.jpg',
        thumb: '/assets/album-thumbs/funko-apple.jpg',
        alt: 'Versión Funko Pop en presentación de Apple con un iPhone gigante sobre el equipo',
      },
      {
        src: '/assets/aistudio/image__29__5de1ff25.jpg',
        thumb: '/assets/album-thumbs/funko-bunker-fuera.jpg',
        alt: 'Versión Funko Pop desde el sillón del búnker mirando al equipo fuera',
      },
      {
        src: '/assets/aistudio/image__19__24815dd3.jpg',
        thumb: '/assets/album-thumbs/funko-napoleon.jpg',
        alt: 'Versión Funko Pop de Napoleón frente al equipo en París',
      },
      {
        src: '/assets/aistudio/image__26__fddfd773.jpg',
        thumb: '/assets/album-thumbs/funko-coliseo.jpg',
        alt: 'Versión Funko Pop en el Coliseo romano como emperador con el equipo de gladiadores',
      },
      {
        src: '/assets/aistudio/image__23__3bd8fcac.jpg',
        thumb: '/assets/album-thumbs/funko-oficina.jpg',
        alt: 'Versión Funko Pop en la oficina en plena persecución de película',
      },
      {
        src: '/assets/aistudio/image__21__6e6ccff5.jpg',
        thumb: '/assets/album-thumbs/funko-pirata.jpg',
        alt: 'Versión Funko Pop de capitán pirata con el equipo en la plancha del barco',
      },
      {
        src: '/assets/aistudio/MicrosoftTeams-image__1__af59368d.png',
        thumb: '/assets/album-thumbs/funko-faraon.jpg',
        alt: 'Versión Funko Pop de faraón egipcio en el trono rodeado del equipo',
      },
    ],
  },
  {
    id: 'no-me-movais-el-excel',
    src: '/assets/aistudio/image__20__72d9b491.jpg',
    thumb: '/assets/album-thumbs/no-me-movais-el-excel.jpg',
    alt: 'Montaje divertido de oficina sobre Excel con el cartel No me mováis el Excel',
    title: 'No me mováis el Excel',
    caption: 'Regla sagrada del departamento de hojas de cálculo.',
    tag: 'Humor',
    objectPosition: '55% 42%',
  },
  {
    id: 'esteban-cine-nintendo',
    src: '/assets/aistudio/image__30__cd1fa5fb.jpg',
    thumb: '/assets/album-thumbs/esteban-cine-nintendo.jpg',
    alt: 'Montaje de Esteban con camiseta de Nintendo y palomitas en el cine rodeado de Mario, Pikachu, Sonic y Donkey Kong',
    title: 'Tarde de cine Nintendo',
    caption: 'Palomitas y compañía de lujo en primera fila.',
    tag: 'Humor',
    objectPosition: '50% 48%',
  },
  {
    id: 'esteban-fnac-apocalipsis',
    src: '/assets/aistudio/image__18__9ced8ab7.jpg',
    thumb: '/assets/album-thumbs/esteban-fnac-apocalipsis.jpg',
    alt: 'Montaje épico de Esteban con gabardina negra sonriendo frente a un edificio Fnac postapocalíptico',
    title: 'Superviviente Fnac',
    caption: 'Imperturbable incluso tras el último cierre de campaña.',
    tag: 'Humor',
    objectPosition: '50% 25%',
  },
];
