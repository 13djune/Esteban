// Base64 images and configuration from Esteban Daudén's original farewell showcase
export const IMAGES = {
  hero: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=82",
  friends: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=82",
  racing: "https://images.unsplash.com/photo-1763514354318-4dc78884b26c?auto=format&fit=crop&w=800&q=85",
  cat: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=650&q=82",
  music: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=650&q=82",
  space: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=650&q=82",
  halloween: "https://images.unsplash.com/photo-1509557965875-b88c97052f0e?auto=format&fit=crop&w=900&q=82",
  mate1: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=650&q=82",
  mate2: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=650&q=82",
  mate3: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=650&q=82",
  mate4: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=82",
  mate5: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=750&q=82",
  mate6: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=650&q=82",
  volcano: "https://images.unsplash.com/photo-1508873696983-2df57046475a?auto=format&fit=crop&w=900&q=82",
  momotombo: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=82"
};

export interface ProjectItem {
  title: string;
  label: string;
  image: string;
  short: string;
  story: string;
  anecdote: string;
  color: string;
  tropicalTitle?: string;
  tropicalStory?: string;
}

export interface TeamPerson {
  name: string;
  title: string;
  tag: string;
  rating: string;
  image: string;
  description: string;
  badge: string;
  tropicalTitle?: string;
  tropicalTag?: string;
}

export interface Achievement {
  title: string;
  category: string;
  icon: string;
  description: string;
  tropicalTitle?: string;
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
  tropicalTitle?: string;
  tropicalText?: string;
}

export interface CouponItem {
  title: string;
  subtitle: string;
  code: string;
  label: string;
}

export interface SongItem {
  title: string;
  artist: string;
  image: string;
  query: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    title: 'Día de la Amistad',
    label: 'PERSONAS & CULTURA',
    image: IMAGES.friends,
    short: 'Compartir mola más. También las ideas.',
    story: 'Una selección para celebrar lo que se comparte: libros, música, planes y buenos ratos. La idea era que cada categoría tuviese su momento y todo contase una misma historia.',
    anecdote: 'Anécdota de ejemplo: el auténtico Día de la Amistad fue cuando alguien dijo «te ayudo con ese último cambio».',
    color: '#dba9ae',
    tropicalTitle: 'Día de la Amistad Pinolera',
    tropicalStory: 'Celebrando con un buen vaso de pinolillo y cacao con los broderes de batalla.'
  },
  {
    title: 'LEGO Fórmula 1',
    label: 'CONSTRUYENDO CAMPAÑAS',
    image: IMAGES.racing,
    short: 'La campaña entró en boxes. Salió a tiempo.',
    story: 'Velocidad, piezas y una parrilla de ideas. Una campaña que une el universo de la competición con la creatividad de construir algo desde cero.',
    anecdote: 'Anécdota de ejemplo: la versión final hizo más paradas en boxes que un Gran Premio con lluvia.',
    color: '#b63629',
    tropicalTitle: 'Carretas a Toda Máquina',
    tropicalStory: 'Más veloz que bajando el Cerro Negro en tabla de arena.'
  },
  {
    title: 'Día Mundial del Gato',
    label: 'CONTENIDO CON SIETE VIDAS',
    image: IMAGES.cat,
    short: 'El único briefing con permiso para maullar.',
    story: 'Una excusa perfecta para conectar cultura, merchandising y ese amor inexplicable por los compañeros de piso con bigotes.',
    anecdote: 'Anécdota de ejemplo: el gato de la creatividad aprobó el diseño. Se sentó encima del teclado.',
    color: '#b4c2a5',
    tropicalTitle: 'Día del Michi Nica',
    tropicalStory: 'Ronroneando bajo la sombra de un árbol de mango de Masaya.'
  },
  {
    title: 'Especial Shakira',
    label: 'ESTA CAMPAÑA SÍ FACTURA',
    image: IMAGES.music,
    short: 'Un buen ritmo también necesita un buen banner.',
    story: 'Música, personalidad y una selección con mucho movimiento. Una oportunidad para convertir una artista en un universo visual y comercial.',
    anecdote: 'Anécdota de ejemplo: la campaña salió a la primera. La frase del banner, a la decimocuarta.',
    color: '#b392d1',
    tropicalTitle: 'Cumbia y Marimba Tropical',
    tropicalStory: '¡A bailar el Güegüense con orgullo y marimba de arco!'
  },
  {
    title: 'Semana Mundial del Espacio',
    label: 'IDEAS EN OTRA ÓRBITA',
    image: IMAGES.space,
    short: 'Un pequeño clic. Un gran salto para la landing.',
    story: 'Una exploración de libros, cine y tecnología para gente que siempre mira un poco más allá. La misión: aterrizar muchas categorías en una misma historia.',
    anecdote: 'Anécdota de ejemplo: Houston, tenemos un cambio de última hora. Otra vez.',
    color: '#355168',
    tropicalTitle: 'El Cielo Estrellado de Ometepe',
    tropicalStory: 'Mirando la Vía Láctea reflejada en las aguas del Gran Lago Cocibolca.'
  },
  {
    title: 'Halloween',
    label: 'NO TODO EL TERROR ESTÁ EN EL CINE',
    image: IMAGES.halloween,
    short: 'El verdadero miedo: publicar y ver una errata.',
    story: 'Cine, gaming, libros y pequeños sustos en una campaña con personalidad propia. Una selección para disfrutar del miedo desde todos los ángulos.',
    anecdote: 'Anécdota de ejemplo: el susto final no estaba en el banner. Era el asunto «URGENTE» a las 18:59.',
    color: '#bd6e32',
    tropicalTitle: 'Leyendas de la Cegua y la Mocuana',
    tropicalStory: 'Cuentos de camino y espantos de media noche bajo la luna llena.'
  }
];

export const TEAM_DATA: TeamPerson[] = [
  {
    name: 'Álex · compañero',
    title: 'El que siempre salva los marrones.',
    tag: 'RESOLUTIVO NIVEL PRO',
    rating: '5,0',
    image: IMAGES.mate1,
    description: 'Entra cuando todo parece perdido y sale diciendo «era una tontería». Spoiler: no lo era.',
    badge: 'Rescate en tiempo récord. Envío inmediato.',
    tropicalTitle: 'El más deacachimba resolviendo',
    tropicalTag: 'BRAVO COMO EL MOMOTOMBO'
  },
  {
    name: 'Marta · compañera',
    title: 'La reina de las urgencias.',
    tag: 'ENTREGA PARA AYER',
    rating: '5,0',
    image: IMAGES.mate2,
    description: 'Gestiona tres campañas, dos cambios y una llamada con una tranquilidad sospechosa.',
    badge: 'Compatible con todos los «es solo un momento».',
    tropicalTitle: 'La capitana sin miedo al volcán',
    tropicalTag: 'PURA ENERGÍA PINOLERA'
  },
  {
    name: 'Lucía · compañera',
    title: 'Top ventas en buen rollo.',
    tag: 'IMPRESCINDIBLE',
    rating: '5,0',
    image: IMAGES.mate3,
    description: 'Sube el ánimo del equipo sin necesidad de actualizar la página. Efecto inmediato.',
    badge: 'Buen humor incluido. Sin suscripción.',
    tropicalTitle: 'Alegre como la flor de Sacuanjoche',
    tropicalTag: 'SONRISA NICARAGÜENSE'
  },
  {
    name: 'Diego · compañero',
    title: 'Disponible para reuniones eternas.',
    tag: 'BATERÍA INFINITA',
    rating: '4,9',
    image: IMAGES.mate4,
    description: 'Puede encontrar el hilo de una reunión incluso después del cuarto «ya que estamos».',
    badge: 'Autonomía superior a cualquier agenda.',
    tropicalTitle: 'Paciencia de sabio de Granada',
    tropicalTag: 'RESISTENCIA VOLCÁNICA'
  },
  {
    name: 'Pablo · compañero',
    title: 'El solucionador universal.',
    tag: 'COMPATIBLE CON TODO',
    rating: '5,0',
    image: IMAGES.mate5,
    description: 'No sabes qué se ha roto, pero sabes a quién preguntar. Su superpoder: entenderlo a la primera.',
    badge: 'Manual de instrucciones innecesario.',
    tropicalTitle: 'El baqueano de los códigos',
    tropicalTag: 'MAESTRO DE MONIMBÓ'
  }
];

export const ACHIEVEMENTS_DATA: Achievement[] = [
  {
    title: 'Sobrevivir a Black Friday',
    category: 'LEGENDARIO',
    icon: 'flame',
    description: 'Seguir reconociendo los días de la semana después del viernes.',
    tropicalTitle: 'Aguantar la Erupción de Ofertas'
  },
  {
    title: 'Campaña en tiempo récord',
    category: 'VELOCISTA',
    icon: 'bolt',
    description: 'El briefing aún estaba caliente cuando ya estaba online.',
    tropicalTitle: 'Más Rápido que Guardabarranco'
  },
  {
    title: 'Dominar Excel',
    category: 'MAESTRÍA',
    icon: 'grid',
    description: 'La celda correcta, la fórmula correcta y la paciencia infinita.',
    tropicalTitle: 'Brujo de las Celdas y Fórmulas'
  },
  {
    title: 'Resolver lo imposible',
    category: 'MISIÓN SECUNDARIA',
    icon: 'wand',
    description: '«Eso no se puede» duró exactamente hasta el siguiente café.',
    tropicalTitle: 'Magia de la Isla de Ometepe'
  },
  {
    title: 'Cerrar 200 pestañas',
    category: 'LIBERACIÓN DE MEMORIA',
    icon: 'tabs',
    description: 'El navegador respiró. El ordenador casi dio las gracias.',
    tropicalTitle: 'Brisa Fresca del Lago Xolotlán'
  },
  {
    title: 'Mantener la calma',
    category: 'MODO ZEN',
    icon: 'sun',
    description: 'Una urgencia más. Una respiración profunda. Un banner menos.',
    tropicalTitle: 'Paz de Tarde en San Juan del Sur'
  }
];

export const QUIZ_DATA: QuizQuestion[] = [
  {
    question: '¿Cuál ha sido mi puesto durante estos cuatro años?',
    answers: ['Probador oficial de consolas', 'Web Merchandiser', 'Responsable del café de la tercera planta'],
    correct: 1,
    feedback: 'Web Merchandiser. Lo de probar consolas era una candidatura espontánea.'
  },
  {
    question: '¿En qué año empezó esta campaña tan larga?',
    answers: ['2022', '2019', 'El día que se inventó el «para ayer»'],
    correct: 0,
    feedback: '2022. Cuatro años después, este carrito viene bastante más lleno.'
  },
  {
    question: '¿Qué campaña tenía siete vidas?',
    answers: ['LEGO Fórmula 1', 'Especial Shakira', 'Día Mundial del Gato'],
    correct: 2,
    feedback: 'El Día Mundial del Gato. Ideal para maullar cada vez que cambiaba el briefing.'
  },
  {
    question: '¿Cuál es el estado de mi ficha de producto?',
    answers: ['Disponible en preventa', 'Descatalogado', 'En revisión por exceso de pestañas'],
    correct: 1,
    feedback: 'Descatalogado. Pero con garantía de buenos recuerdos.'
  },
  {
    question: '¿Qué me llevo como lo más valioso de estos años?',
    answers: ['Un Excel con 48 pestañas', 'El cargador que nadie reclama', 'Las personas y lo aprendido'],
    correct: 2,
    feedback: 'Las personas y lo aprendido. Eso no tiene precio ni se deja en el almacén.'
  }
];

export const ANECDOTES_DATA: AnecdoteItem[] = [
  {
    title: 'FINAL_final_ahora_sí_v9.jpg',
    text: 'La primera versión estaba casi perfecta. Después llegaron los nueve ajustes «pequeñitos».',
    tropicalTitle: '¡Ideay! FINAL_v14_con_gallo_pinto.png',
    tropicalText: 'Dijeron que era el último retoque antes de que cantara el gallo en Masaya.'
  },
  {
    title: 'Era solo cambiar un texto.',
    text: 'Y luego el tamaño, el precio, la fecha, la imagen, el botón y, ya que estamos, la idea.',
    tropicalTitle: '«Solo mové la coma, maje»',
    tropicalText: 'Y terminamos cambiando hasta el color de la bandera.'
  },
  {
    title: 'El banner de Schrödinger.',
    text: 'Estaba publicado y no estaba publicado. Dependía de quién hubiera borrado la caché.',
    tropicalTitle: 'El banner en el Triángulo del Norte',
    tropicalText: 'Aparecía en Managua pero desaparecía en León por arte de magia.'
  },
  {
    title: 'La reunión que se multiplicó.',
    text: 'Duraba quince minutos. Acabó necesitando otra reunión para comentar la primera.',
    tropicalTitle: 'La plática interminable',
    tropicalText: 'Empezamos con café y terminamos buscando vigorón para el almuerzo.'
  },
  {
    title: 'Houston, tenemos un precio.',
    text: 'La creatividad estaba lista. El producto también. El precio decidió tomarse cinco minutos más.',
    tropicalTitle: 'El precio se fue a bañar a Pochomil',
    tropicalText: 'Todo cuadrado menos los córdobas que no aparecían en el sistema.'
  },
  {
    title: 'Un minuto de silencio por las pestañas.',
    text: 'Doscientas abiertas. Todas importantes. Una de ellas reproducía música y nadie sabía cuál.',
    tropicalTitle: '200 pestañas y marimba sonando de fondo',
    tropicalText: 'La computadora sonaba como turbina de lancha en el río San Juan.'
  },
  {
    title: '«Lo necesito para ayer».',
    text: 'El briefing llegó hoy. La fecha límite fue ayer. La solución, como siempre, salió de algún sitio.',
    tropicalTitle: '«¡Para antier era eso, chavalo!»',
    tropicalText: 'Y como buen nica, lo sacamos adelante con ingenio y corazón.'
  },
  {
    title: 'El café que se quedó frío.',
    text: 'Se preparó para empezar la campaña. Se bebió cuando la campaña ya estaba archivada.',
    tropicalTitle: 'El termo de Matagalpa olvidado',
    tropicalText: 'Ese café tenía tanta cafeína que hasta el banner se movió solo.'
  },
  {
    title: 'El viernes a las 18:59.',
    text: 'Todo tranquilo. Todo publicado. Entonces apareció un mensaje: «Una cosita rápida…».',
    tropicalTitle: 'El susto de la Mocuana a las 6:59 PM',
    tropicalText: 'Pensabas que ya ibas a descansar y pum: cambio de última hora.'
  },
  {
    title: 'El mejor Ctrl+S.',
    text: 'No guardó un archivo. Guardó ese momento en el que todo el equipo se echó a reír.',
    tropicalTitle: 'El recuerdo que se queda para siempre',
    tropicalText: 'Las risas, los desvelos y la satisfacción de trabajar con gente deacachimba.'
  }
];

export const COUPONS_DATA: CouponItem[] = [
  {
    title: '10 % MENOS REUNIONES.',
    subtitle: 'Más huecos en la agenda. Mismo cariño.',
    code: 'MENOSMEETINGS',
    label: 'DESCUENTO EN REUNIONES'
  },
  {
    title: 'ENVÍO GRATIS DE MARRONES.',
    subtitle: 'Sin pedido mínimo. Eso nunca lo hubo.',
    code: 'MARRONEXPRESS',
    label: 'LOGÍSTICA EMOCIONAL'
  },
  {
    title: 'UNA CERVEZA PENDIENTE.',
    subtitle: 'Válido para ese «a ver si quedamos».',
    code: 'LAPROXIMAINVITO',
    label: 'EL ÚNICO CUPÓN IMPORTANTE'
  }
];

export const SONGS_DATA: SongItem[] = [
  {
    title: "Don't Stop Me Now",
    artist: 'Queen',
    image: IMAGES.racing,
    query: "Don't Stop Me Now Queen"
  },
  {
    title: 'La bicicleta',
    artist: 'Carlos Vives, Shakira',
    image: IMAGES.friends,
    query: 'La bicicleta Carlos Vives Shakira'
  },
  {
    title: 'Vivir mi vida',
    artist: 'Marc Anthony',
    image: IMAGES.music,
    query: 'Vivir mi vida Marc Anthony'
  },
  {
    title: 'Mr. Brightside',
    artist: 'The Killers',
    image: IMAGES.halloween,
    query: 'Mr. Brightside The Killers'
  },
  {
    title: 'Unwritten',
    artist: 'Natasha Bedingfield',
    image: IMAGES.space,
    query: 'Unwritten Natasha Bedingfield'
  }
];
