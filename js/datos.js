'use strict';

/*
 * Datos editables de la web. Lo normal es tocar solo este archivo.
 * Los ids de SALIDAS y EVENTOS tienen que coincidir con backend/lib/catalogo.js.
 */

const CONFIG = {
  // En local (Live Server, localhost) usa el backend arrancado con «npm run dev».
  api: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:3000' : 'https://centuria-backend-xef0.onrender.com',
  whatsapp: '34687549223',
  telefono: '+34 687 549 223',
  maxPersonas: 8,
  // Señal: salidas privadas, importe fijo por reserva; fechas especiales (barco compartido), por persona.
  senalFija: 50,
  senalPorPersona: 20,
  // Ley 11/2021: operaciones de 1.000 € o más no se pueden pagar en efectivo.
  limiteEfectivo: 1000,
  mesesValidezBono: 12,
  email: 'info@centuriaseaadventure.com',
  redes: {
    instagram: 'https://www.instagram.com/centuria_sea_adventure/',
    facebook: 'https://www.facebook.com/centuriaseaadventure',
    tiktok: 'https://www.tiktok.com/@centuria.sea.adventure',
    youtube: 'https://www.youtube.com/@CenturiaSeaAdventure'
  },
  // Ficha de la empresa en Google Maps (botón «Compartir» > «Copiar enlace»)
  urlGoogleMaps: 'https://share.google/A1wiRXLTEsKEWQeVw',
  // Enlace para dejar reseña: https://search.google.com/local/writereview?placeid=TU_PLACE_ID
  // Es el que el patrón manda a sus clientes después de cada salida.
  urlEscribirResena: 'https://search.google.com/local/writereview?placeid=ChIJsyY_-axZcg0REtVLGbdAzBM',
  // Nota de Google mientras no esté conectada la API de reseñas (actualízala a mano de vez en cuando).
  // Si la API está configurada en el backend, se usa la nota real y esto se ignora.
  notaGoogleManual: { nota: 5.0, total: 5 },
};

// Franjas del día. Tienen que coincidir con backend/lib/catalogo.js.
const TURNOS = {
  manana: { es: 'Mañana', en: 'Morning', inicio: '10:00', fin: '14:00' },
  // Hueco entre la salida de mañana y la de tarde: no se ofrece, pero lo ocupan las salidas largas.
  mediodia: { es: 'Mediodía', en: 'Midday', inicio: '14:00', fin: '16:00' },
  tarde: { es: 'Tarde', en: 'Afternoon', inicio: '16:00', fin: '20:00' }
};
// Salidas con hora de inicio libre (6 y 8 horas): entre qué horas y cada cuánto.
const JORNADA = { primeraSalida: '10:00', ultimaVuelta: '20:00', pasoMinutos: 30 };
// Para calcular la puesta de sol (Puerto Deportivo El Candado). El atardecer sale 2 h 30 min antes.
const PUERTO = { lat: 36.7165, lon: -4.3505, atardecerAntesMin: 150 };

// horas: duración. modo: cómo se elige la hora (igual que en el backend):
//   'turno'  -> el cliente elige franja (turnos) y sale al empezar la franja
//   'inicio' -> el cliente elige la hora de salida
//   'sol'    -> la hora la marca la puesta de sol de ese día
// precio: euros por salida para todo el grupo, IVA y gasolina incluidos. Sin precio = «a consultar».
const SALIDAS = [
  {
    id: 'paseo',
    precio: 465,
    fotos: ['imagenes/paseo_centuria_atardecer.jpg', 'imagenes/paseo_grupo_amigas.jpg', 'imagenes/clientes_grupo_despedida.jpg', 'imagenes/clientes_paddle_flotador.jpg', 'imagenes/clientes_chicas_flotador2.jpg', 'imagenes/paseo_perro_proa.jpg', 'imagenes/clientes_rosco.jpg', 'imagenes/paseo_salto_mortal.mp4', 'imagenes/centuria_bocana.jpg', 'imagenes/paseo_salto_amigas.mp4', 'imagenes/paseo_perro_chaleco.jpg', 'imagenes/paseo_bano_acantilado.jpg'],
    horas: 4,
    modo: 'turno',
    turnos: ['manana', 'tarde'],
    es: {
      nombre: 'Paseo por la costa',
      duracion: '4 horas',
      texto: 'Salimos hacia los Baños del Carmen y la bahía o hacia el Peñón del Cuervo, La Araña y el Cantal, según el viento. Fondeamos en una cala y os dais un baño.',
      mas: 'La salida para quien quiera tener una experiencia en el mar sin complicarse. El patrón elige la cala según el viento de ese día, para que el fondeo sea tranquilo y el agua esté limpia. Hay tiempo para un par de baños, para tomar algo en cubierta y para volver sin prisas.',
      plan: ['Embarque en el Puerto Deportivo El Candado y explicación rápida de seguridad', 'Navegación por la costa hasta la cala elegida', 'Fondeo, baño y snorkel', 'Vuelta a puerto bordeando la costa']
    },
    en: {
      nombre: 'Coastal trip',
      duracion: '4 hours',
      texto: 'We head to Baños del Carmen and the bay, or to Peñón del Cuervo, La Araña and El Cantal, depending on the wind. We anchor in a cove and you go for a swim.',
      mas: 'The trip for anyone who wants to enjoy the sea without fuss. The skipper picks the cove according to the day’s wind, so the anchorage is calm and the water clear. There is time for a couple of swims, a drink on deck and an unhurried trip back.',
      plan: ['Boarding at the Puerto Deportivo El Candado marina and a quick safety briefing', 'Cruise along the coast to the chosen cove', 'Anchor, swim and snorkel', 'Back to port along the coastline']
    }
  },
  {
    // Salidas cortas: se piden por WhatsApp y las confirma el patrón según disponibilidad.
    id: 'paseo-2h',
    ventanas: ['manana', 'tarde'],
    grupo: 'paseo',
    confirmar: true,
    precio: 275,
    // Solo estas horas de salida: así encajan con los turnos de 2 h sin romper otras salidas.
    horasInicio: ['10:00', '12:00', '16:00', '18:00'],
    fotos: ['imagenes/centuria_proa_nueva.jpg', 'imagenes/clientes_flotadores.jpg'],
    horas: 2,
    modo: 'inicio',
    es: { nombre: 'Paseo por la costa', duracion: '2 horas', texto: 'Salida corta por la bahía con parada para un baño. Sujeta a confirmación del patrón según disponibilidad.' },
    en: { nombre: 'Coastal trip', duracion: '2 hours', texto: 'Short trip around the bay with a stop for a swim. Subject to the skipper’s confirmation, depending on availability.' }
  },
  {
    id: 'paseo-3h',
    ventanas: ['manana', 'tarde'],
    grupo: 'paseo',
    confirmar: true,
    precio: 385,
    // Texto corto del horario: sin acotar horas, se elige mañana o tarde y se ve la disponibilidad.
    textoHorario: { es: 'eliges mañana o tarde, según disponibilidad', en: 'you choose morning or afternoon, depending on availability' },
    fotos: ['imagenes/centuria_bocana.jpg', 'imagenes/clientes_paddle_flotador.jpg'],
    horas: 3,
    modo: 'inicio',
    es: { nombre: 'Paseo por la costa', duracion: '3 horas', texto: 'Salida por la costa con fondeo en una cala y baño. Sujeta a confirmación del patrón según disponibilidad.' },
    en: { nombre: 'Coastal trip', duracion: '3 hours', texto: 'Coastal trip with a stop in a cove for a swim. Subject to the skipper’s confirmation, depending on availability.' }
  },
  {
    id: 'celebracion',
    precio: 465,
    fotos: ['imagenes/celebracion_sombreros.jpg', 'imagenes/celebracion_despedida.jpg', 'imagenes/celebracion_copas_cuatro.jpg', 'imagenes/celebracion_amigas_sol.jpg', 'imagenes/celebracion_cumple.jpg', 'imagenes/celebracion_megafono.mp4', 'imagenes/celebracion_pareja_copas2.jpg', 'imagenes/clientes_fiesta_grupo.jpg', 'imagenes/clientes_cava.jpg', 'imagenes/clientes_grupo_hawaiana.jpg', 'imagenes/celebracion_picnic_proa.jpg', 'imagenes/celebracion_salto.mp4'],
    horas: 4,
    modo: 'turno',
    turnos: ['manana', 'tarde'],
    es: {
      nombre: 'Celebración a bordo',
      duracion: '4 horas',
      texto: 'Cumpleaños, despedidas o una pedida de mano. Traed vuestra comida y bebida; nosotros ponemos el barco y la nevera.',
      mas: 'El barco es solo para vuestro grupo, así que la celebración la montáis a vuestro gusto: música, tarta, cava o lo que queráis traer. Si lo preferís, os lo dejamos preparado con los extras de decoración, cava o el pack de pedida de mano. Hay opción de 4 o de 6 horas.',
      plan: ['Embarque con todo preparado', 'Navegación y primer baño', 'Fondeo para comer, brindar y celebrar', 'Vuelta a puerto']
    },
    en: {
      nombre: 'Celebration on board',
      duracion: '4 hours',
      texto: 'Birthdays, hen and stag parties or a proposal. Bring your own food and drinks; we provide the boat and the cool box.',
      mas: 'The boat is just for your group, so you set the party up your way: music, cake, cava or whatever you bring. If you prefer, we can have it ready with the decoration, cava or proposal pack extras. Choose 4 or 6 hours.',
      plan: ['Boarding with everything ready', 'Cruise and a first swim', 'Anchor to eat, toast and celebrate', 'Back to port']
    }
  },
  {
    // Variante larga de la celebración. Se muestra en la misma fila que la de 4 horas.
    id: 'celebracion-6h',
    grupo: 'celebracion',
    precio: 780,
    fotos: ['imagenes/clientes_fiesta_flotadores.jpg', 'imagenes/clientes_grupo_amigos.jpg', 'imagenes/cascada_maro_dron.jpg'],
    horas: 6,
    modo: 'inicio',
    ultimaSalida: '15:00',
    es: {
      nombre: 'Celebración a bordo',
      duracion: '6 horas',
      texto: 'La celebración con más tiempo. Elegís vosotros a qué hora salir.'
    },
    en: {
      nombre: 'Celebration on board',
      duracion: '6 hours',
      texto: 'The longer celebration. You choose what time to set off.'
    }
  },
  {
    id: 'delfines',
    precio: 465,
    fotos: ['imagenes/delfines_portada.mp4', 'imagenes/delfines_video1.mp4', 'imagenes/delfines_video2.mp4', 'imagenes/delfines_video3.mp4'],
    horas: 4,
    modo: 'turno',
    turnos: ['manana', 'tarde'],
    es: {
      nombre: 'Avistamiento de delfines',
      duracion: '4 horas',
      texto: 'Salimos con el mar en calma a buscar delfines mar adentro. Son animales salvajes y no podemos garantizar verlos. Nos acercamos despacio, sin perseguirlos y guardando la distancia que marca la normativa.',
      mas: 'A primera hora el mar suele estar más quieto y es más fácil ver las aletas. Navegamos unas millas mar adentro y vamos parando a mirar. Cuando aparecen, reducimos la velocidad, apagamos el motor si se acercan y dejamos que sean ellos quienes decidan. Si hay suerte, nadan junto al barco.',
      plan: ['Salida temprano con el mar en calma', 'Navegación mar adentro buscando señales', 'Observación con el motor al ralentí o parado', 'Baño en una cala de vuelta, si apetece']
    },
    en: {
      nombre: 'Dolphin watching',
      duracion: '4 hours',
      texto: 'We go out while the sea is calm to look for dolphins offshore. They are wild animals, so we cannot guarantee a sighting. We approach slowly, never chase them and keep the legal distance.',
      mas: 'Early in the morning the sea is usually flatter and fins are easier to spot. We head a few miles offshore and stop to look around. When they show up we slow down, cut the engine if they come close and let them decide. With luck, they swim alongside the boat.',
      plan: ['Early departure on a calm sea', 'Cruise offshore looking for signs', 'Watching with the engine idling or off', 'A swim in a cove on the way back, if you like']
    }
  },
  {
    // Avistamientos cortos: se piden por WhatsApp y los confirma el patrón según disponibilidad.
    id: 'delfines-2h',
    grupo: 'delfines',
    confirmar: true,
    ventanas: ['manana', 'tarde'],
    precio: 275,
    fotos: ['imagenes/delfines.jpg', 'imagenes/centuria_bocana.jpg'],
    horas: 2,
    modo: 'inicio',
    es: { nombre: 'Avistamiento de delfines', duracion: '2 horas', texto: 'Salida corta a buscar delfines. Sujeta a confirmación del patrón según disponibilidad.' },
    en: { nombre: 'Dolphin watching', duracion: '2 hours', texto: 'Short trip to look for dolphins. Subject to the skipper’s confirmation, depending on availability.' }
  },
  {
    id: 'delfines-3h',
    grupo: 'delfines',
    confirmar: true,
    ventanas: ['manana', 'tarde'],
    precio: 385,
    fotos: ['imagenes/delfines.jpg', 'imagenes/clientes_esqui.jpg'],
    horas: 3,
    modo: 'inicio',
    es: { nombre: 'Avistamiento de delfines', duracion: '3 horas', texto: 'Avistamiento de delfines de 3 horas. Sujeto a confirmación del patrón según disponibilidad.' },
    en: { nombre: 'Dolphin watching', duracion: '3 hours', texto: '3-hour dolphin watching trip. Subject to the skipper’s confirmation, depending on availability.' }
  },
  {
    id: 'dia',
    precio: 960,
    fotos: ['imagenes/cascada_maro_dron.jpg', 'imagenes/cascada_maro2.jpg', 'imagenes/banos_del_carmen.jpg', 'imagenes/maro_nerja_balcon.jpg', 'imagenes/maro_1.jpg', 'imagenes/maro_3.jpg', 'imagenes/maro_4.jpg', 'imagenes/maro_5.jpg'],
    horas: 6,
    modo: 'inicio',
    // Es una tirada larga hacia el este: la última salida es a las 14:00.
    ultimaSalida: '14:00',
    es: {
      nombre: 'Salida a Maro',
      duracion: '6 horas',
      texto: 'Navegamos hacia levante hasta los acantilados y la cascada de Maro, con paradas para bañarse y comer fondeados.',
      mas: 'La salida más completa. Recorremos la costa hacia levante, pasando por Rincón de la Victoria y Torre del Mar, hasta los acantilados de Maro y Cerro Gordo, un paraje natural que solo se ve bien desde el agua. Allí está la cascada que cae directamente al mar. Paramos en alguna cala para bañarnos y comemos fondeados. Elegís la hora de salida, desde las 10:00 hasta las 14:00.',
      plan: ['Embarque en El Candado a la hora que hayáis elegido', 'Navegación hacia levante por la costa', 'Acantilados y cascada de Maro, baño y comida fondeados', 'Vuelta con alguna parada más']
    },
    en: {
      nombre: 'Trip to Maro',
      duracion: '6 hours',
      texto: 'We sail east to the Maro cliffs and waterfall, stopping to swim and to have lunch at anchor.',
      mas: 'Our most complete trip. We cruise eastwards (levante) past Rincón de la Victoria and Torre del Mar to the cliffs of Maro and Cerro Gordo, a protected natural area best seen from the water, with a waterfall that drops straight into the sea. We stop at a cove to swim and have lunch at anchor. You choose the departure time, any time from 10:00 to 14:00.',
      plan: ['Boarding at El Candado at the time you chose', 'Cruise east along the coast', 'Maro cliffs and waterfall, swim and lunch at anchor', 'Return with another stop or two']
    }
  },
  {
    id: 'atardecer',
    precio: 385,
    fotos: ['imagenes/atardecer_naranja.jpg', 'imagenes/atardecer_chica_proa.jpg', 'imagenes/atardecer_bandera.jpg', 'imagenes/atardecer_portada_recta.jpg', 'imagenes/atardecer_mar.jpg'],
    horas: 3,
    modo: 'sol',
    es: {
      nombre: 'Puesta de sol',
      duracion: '3 horas',
      texto: 'Salimos con tiempo para un baño y volvemos con Málaga encendiéndose detrás. La hora cambia con la estación.',
      mas: 'La hora de salida se ajusta a la puesta de sol de ese día: en pleno verano salimos sobre las 19:00 y en invierno hacia las 15:30. Al reservar te decimos la hora exacta de ese día. Nos bañamos con la luz de la tarde y, cuando baja el sol, fondeamos frente a la bahía para verlo con la ciudad de fondo. Es la salida que más se reserva para aniversarios y pedidas.',
      plan: ['Embarque dos horas y media antes de la puesta de sol', 'Baño en una cala con la luz de la tarde', 'Fondeo frente a la bahía para ver ponerse el sol', 'Vuelta a puerto con las luces de Málaga']
    },
    en: {
      nombre: 'Sunset trip',
      duracion: '3 hours',
      texto: 'We leave in time for a swim and come back as Málaga lights up behind us. The time changes with the season.',
      mas: 'Departure time follows that day’s sunset: around 19:00 in midsummer and about 15:30 in winter. When you book we show you the exact time for that day. We swim in the afternoon light and, as the sun goes down, anchor off the bay to watch it with the city behind. It is the trip most often booked for anniversaries and proposals.',
      plan: ['Boarding two and a half hours before sunset', 'Swim in a cove in the afternoon light', 'Anchor off the bay to watch the sunset', 'Back to port with Málaga lit up']
    }
  },
  {
    id: 'pesca',
    precio: 465,
    fotos: ['imagenes/pesca_captura_soleada.jpg', 'imagenes/pesca_caballas.jpg', 'imagenes/pesca_calamares.jpg', 'imagenes/pesca_grupo_puerto.jpg', 'imagenes/pesca_cana_mar.jpg'],
    horas: 4,
    modo: 'turno',
    turnos: ['manana', 'tarde'],
    incluye: {
      es: ['Patrón durante toda la salida', 'Barco solo para vuestro grupo', 'Cañas, cebo y material de pesca', 'Baño completo a bordo', 'Gasolina, amarre, seguros e IVA'],
      en: ['Skipper for the whole trip', 'The boat just for your group', 'Rods, bait and fishing tackle', 'Full bathroom on board', 'Fuel, mooring, insurance and VAT']
    },
    es: {
      nombre: 'Pesca con el patrón',
      duracion: '4 horas',
      texto: 'Pesca recreativa a fondo o al curricán, en los sitios que el patrón conoce. Llevamos el material; las capturas siguen la normativa de pesca recreativa.',
      mas: 'El patrón lleva años pescando en esta costa y sabe dónde suele haber movimiento según la época. El barco lleva localizador de peces, depósito de cebo vivo y portacañas. Ponemos cañas, cebo y todo lo necesario, y os enseñamos a montar y a lanzar si no habéis pescado nunca. Se respetan tallas mínimas y cupos, y lo que no se pueda quedar vuelve al agua. También pescamos al curricán, con el barco en marcha. Hay opción de 4 o de 6 horas.',
      plan: ['Embarque y preparación del material', 'Navegación a los primeros fondos, al curricán por el camino', 'Pesca a fondo o al curricán en dos o tres puntos según la picada', 'Vuelta a puerto con lo pescado']
    },
    en: {
      nombre: 'Fishing with the skipper',
      duracion: '4 hours',
      texto: 'Recreational bottom fishing or trolling over grounds the skipper knows well. Gear included; catches follow recreational fishing rules.',
      mas: 'The skipper has fished this coast for years and knows where the fish usually are in each season. The boat has a fish finder, live bait well and rod holders. We provide rods, bait and everything else, and show you how to rig and cast if you have never fished. Minimum sizes and limits are respected, and anything that cannot be kept goes back in. We also troll with the boat under way. Choose 4 or 6 hours.',
      plan: ['Boarding and gear preparation', 'Cruise to the first grounds, trolling on the way', 'Bottom fishing or trolling at two or three spots depending on the bite', 'Back to port with your catch']
    }
  },
  {
    // Jornada larga de pesca. Se muestra en la misma fila que la de 4 horas. Se puede salir antes (8:30).
    id: 'pesca-6h',
    grupo: 'pesca',
    precio: 780,
    fotos: ['imagenes/pesca_grupo_popa.jpg', 'imagenes/pesca_cana_mar.jpg', 'imagenes/pesca_captura_dia.jpg'],
    horas: 6,
    modo: 'inicio',
    primeraSalida: '08:30',
    ultimaSalida: '15:00',
    es: {
      nombre: 'Pesca con el patrón',
      duracion: '6 horas',
      texto: 'Jornada completa de pesca: más tiempo para buscar fondos lejos de la costa y parar a comer fondeados.'
    },
    en: {
      nombre: 'Fishing with the skipper',
      duracion: '6 hours',
      texto: 'A full fishing day: more time to reach grounds further offshore and stop for lunch at anchor.'
    }
  }
];

// Salidas en fechas concretas. precioPersona: euros por persona, IVA y gasolina incluidos.
// horario: hora de salida y de vuelta. Ocupa las franjas con las que se solapa
// (turnos solo hace falta ponerlo si cae fuera de franja). provisional: la organización aún no ha dado la fecha.
const EVENTOS = [
  {
    id: 'legion-2027',
    precioPersona: 180,
    horario: { inicio: '09:00', fin: '11:30' },
    fecha: '2027-03-25',
    provisional: false,
    fotos: ['imagenes/legion_1.jpg', 'imagenes/legion_2.jpg', 'imagenes/legion_3.jpg', 'imagenes/legion_4.jpg', 'imagenes/legion_5.jpg', 'imagenes/legion_6.jpg'],
    es: {
      duracion: '2,5 horas',
      nombre: 'Desembarco de la Legión',
      texto: 'Jueves Santo. Vemos desde el agua la llegada del buque al puerto de Málaga, siempre fuera de la zona que acote Capitanía Marítima ese día.'
    },
    en: {
      duracion: '2.5 hours',
      nombre: 'Spanish Legion landing',
      texto: 'Maundy Thursday. We watch the ship arrive at Málaga port from the water, outside whatever area the Harbour Master closes that day.'
    }
  },
  {
    id: 'virgen-submarinistas-2027',
    precioPersona: 150,
    horario: { inicio: '10:00', fin: '13:00' },
    fecha: '2027-07-17',
    provisional: true,
    fotos: ['imagenes/virgen_submarinistas_1.jpg', 'imagenes/virgen_submarinistas_2.jpg'],
    es: {
      duracion: '3 horas',
      nombre: 'Virgen del Carmen de los submarinistas',
      texto: 'El sábado siguiente al 16 de julio, la Virgen de los submarinistas, que está en La Malagueta, se encuentra en el mar con la Virgen del Carmen del Perchel, que sale del puerto de Málaga embarcada en un remolcador. Lo vemos desde el agua. La hora la confirma la organización.'
    },
    en: {
      duracion: '3 hours',
      nombre: 'Virgen del Carmen of the divers',
      texto: 'On the Saturday after 16 July, the divers’ Virgin, kept at La Malagueta, meets at sea the Virgen del Carmen of El Perchel, who leaves Málaga port on board a tugboat. We watch from the water. Time to be confirmed by the organisers.'
    }
  },
  {
    id: 'virgen-carmen-2027',
    precioPersona: 200,
    horario: { inicio: '19:00', fin: '22:00' },
    fecha: '2027-07-16',
    provisional: false,
    fotos: ['imagenes/virgen_carmen.mp4', 'imagenes/virgen_carmen_entera.jpg'],
    es: {
      duracion: '3 horas',
      nombre: 'Virgen del Carmen',
      texto: 'Acompañamos desde el mar la procesión marítima de la Virgen del Carmen frente a El Palo y Pedregalejo.'
    },
    en: {
      duracion: '3 hours',
      nombre: 'Virgen del Carmen',
      texto: 'We follow the Virgen del Carmen sea procession off El Palo and Pedregalejo.'
    }
  },
  {
    id: 'eclipse-2027',
    precioPersona: 200,
    horario: { inicio: '09:30', fin: '12:00' },
    fecha: '2027-08-02',
    provisional: false,
    fotos: ['imagenes/eclipse_1.jpg', 'imagenes/eclipse_2.jpg'],
    es: {
      duracion: '2,5 horas',
      nombre: 'Eclipse total de sol',
      texto: 'Málaga queda dentro de la franja de totalidad: hacia las 10:48 el sol se tapa entero durante casi dos minutos. Lo vemos fondeados. Hacen falta gafas con norma ISO 12312-2.'
    },
    en: {
      duracion: '2.5 hours',
      nombre: 'Total solar eclipse',
      texto: 'Málaga is inside the path of totality: around 10:48 the sun is fully covered for almost two minutes. We watch it at anchor. You need ISO 12312-2 eclipse glasses.'
    }
  },
  {
    id: 'fuegos-feria-2027',
    precioPersona: 210,
    horario: { inicio: '21:00', fin: '01:00' },
    fecha: '2027-08-13',
    turnos: ['tarde'],
    provisional: true,
    fotos: ['imagenes/feria_fuegos.mp4', 'imagenes/feria_fuegos_4.jpg', 'imagenes/feria_fuegos_1.jpg', 'imagenes/feria_fuegos_2.jpg', 'imagenes/feria_fuegos_3.jpg'],
    es: {
      duracion: '4 horas',
      nombre: 'Fuegos artificiales de la Feria de Málaga',
      texto: 'Los fuegos que abren la Feria se lanzan a medianoche frente a La Malagueta. Los vemos fondeados en primera fila, sin el gentío de la playa.'
    },
    en: {
      duracion: '4 hours',
      nombre: 'Málaga Fair fireworks',
      texto: 'The fireworks that open the Fair go off at midnight off La Malagueta. We watch them at anchor from the front row, away from the beach crowds.'
    }
  },
  {
    id: 'festival-aereo-2027',
    precioPersona: 220,
    horario: { inicio: '11:00', fin: '16:00' },
    fecha: '2027-09-05',
    provisional: true,
    fotos: ['imagenes/festival_aereo_1.jpg', 'imagenes/festival_aereo_2.jpg', 'imagenes/festival_aereo_3.jpg', 'imagenes/festival_aereo_4.jpg', 'imagenes/festival_aereo_5.jpg'],
    es: {
      duracion: '5 horas',
      nombre: 'Festival Aéreo de Torre del Mar',
      texto: 'Suele ser el primer fin de semana de septiembre. Vemos la exhibición del domingo desde el mar, frente a la playa de Torre del Mar.'
    },
    en: {
      duracion: '5 hours',
      nombre: 'Torre del Mar Air Show',
      texto: 'Usually the first weekend of September. We watch the Sunday display from the sea, off Torre del Mar beach.'
    }
  }
];

// Extras. Los de pago se abonan en efectivo el día de la salida.
// gratis: true -> no cuesta nada, pero hay que marcarlo para que el patrón lo lleve.
// aviso: texto que se muestra al marcarlo. grupo: apartado del formulario (ver GRUPOS_EXTRAS).
const GRUPOS_EXTRAS = {
  gratis: { es: 'Gratis, márcalo para que lo llevemos', en: 'Free, tick it so we bring it' },
  agua: { es: 'Water Sports', en: 'Water Sports' },
  comida: { es: 'Comida y bebida', en: 'Food and drinks', nota: { es: 'Precio y disponibilidad a consultar con el patrón según lo que necesitéis.', en: 'Price and availability to be confirmed with the skipper, depending on what you need.' } },
  fiesta: { es: 'Celebraciones y recuerdos', en: 'Celebrations and keepsakes', nota: { es: 'Precio y disponibilidad a consultar con el patrón según lo que necesitéis.', en: 'Price and availability to be confirmed with the skipper, depending on what you need.' } }
};
const EXTRAS = [
  { id: 'snorkel', grupo: 'gratis', es: 'Kit de snorkel (gafas y tubo)', en: 'Snorkel kit (mask and snorkel)', gratis: true },
  {
    id: 'paddle', grupo: 'agua',
    es: 'Tabla de paddle surf', en: 'Paddleboard', precio: '40 €',
    aviso: { es: 'Máximo hora y media de uso.', en: 'Maximum use: an hour and a half.' }
  },
  {
    id: 'esqui', grupo: 'agua',
    es: 'Esquí acuático', en: 'Water skis', precio: '90 €',
    aviso: { es: 'Máximo hora y media de uso.', en: 'Maximum use: an hour and a half.' }
  },
  {
    id: 'rosco', grupo: 'agua',
    es: 'Deslizador (rosco hinchable)', en: 'Towable ring', precio: '60 €',
    aviso: { es: 'Máximo hora y media de uso.', en: 'Maximum use: an hour and a half.' }
  },
  { id: 'refrescos', grupo: 'comida', es: 'Refrescos, agua y hielo', en: 'Soft drinks, water and ice' },
  { id: 'cervezas', grupo: 'comida', es: 'Pack de cervezas frías', en: 'Cold beer pack' },
  { id: 'cava', grupo: 'comida', es: 'Vinos y cava con copas y hielo', en: 'Wine and cava with glasses and ice' },
  { id: 'tardeo', grupo: 'comida', es: 'Pack tardeo (vino blanco, quesos, embutidos y picos)', en: 'Afternoon pack (white wine, cheese, cured meats and breadsticks)' },
  { id: 'quesos', grupo: 'comida', es: 'Productos de la tierra (quesos e ibéricos)', en: 'Local produce (cheese and Iberian ham)' },
  { id: 'menu', grupo: 'comida', es: 'Menú andaluz', en: 'Andalusian food box' },
  { id: 'decoracion', grupo: 'fiesta', es: 'Decoración de celebración (globos y guirnalda)', en: 'Party decoration (balloons and banner)' },
  { id: 'pedida', grupo: 'fiesta', es: 'Pack pedida de mano (flores, cava, decoración y fotos)', en: 'Proposal pack (flowers, cava, decoration and photos)' },
  { id: 'fotos', grupo: 'fiesta', es: 'Fotos con cámara acuática, enviadas por WhatsApp', en: 'Waterproof camera photos, sent on WhatsApp' },
  {
    id: 'mascota', grupo: 'gratis',
    es: 'Viene una mascota',
    en: 'Bringing a pet',
    gratis: true,
    aviso: {
      es: 'El barco admite mascotas, pero confírmalo antes con el patrón por WhatsApp (tamaño, raza, si se marea…).',
      en: 'Pets are welcome, but please check with the skipper on WhatsApp first (size, breed, seasickness…).'
    }
  }
];

// Solo reseñas reales. Estas son las 5 opiniones de la ficha de Google Maps de
// Centuria Sea Adventure (todas de 5 estrellas), copiadas tal cual el 28/10/2026.
// Las tres en inglés aparecen con la traducción de Google. Si se configura la API
// de reseñas en el backend (GOOGLE_PLACES_API_KEY y GOOGLE_PLACE_ID), la web usa
// las de Google en directo y esta lista se ignora.
// Formato: { autor: '...', salida: 'fecha o tipo de salida', texto: '...' }
const RESENAS = [
  {
    autor: "Anzhalika Saliannikava",
    salida: "Octubre 2026",
    texto: "Una experiencia maravillosa.\nDesde el primer momento todo estuvo perfectamente organizado y disfrutamos muchísimo de la experiencia. El equipo fue muy profesional, cercano y atento en todo momento, haciendo que nos sintiéramos cómodos y pudiéramos disfrutar al máximo.\nQuiero hacer una mención especial a Juan, por su trato excepcional, su amabilidad y su profesionalidad. Se nota cuando una persona disfruta de su trabajo y se preocupa realmente por que los clientes tengan una experiencia inolvidable. Juan estuvo pendiente de todos los detalles y consiguió que nos sintiéramos como en casa.\nSin duda, una experiencia que recomiendo al 100 %. Volveremos a repetir, y espero volver a coincidir con Juan. ❤️🌊\n¡Muchas gracias por todo!"
  },
  {
    autor: "Inna Nekhorosheva",
    salida: "Octubre 2026",
    texto: "¡Una experiencia maravillosa e inolvidable! ⛵🥂\n\nUn paseo en yate espectacular, con unas vistas preciosas, un ambiente fantástico y un trato excelente. Gracias al capitán Juan por su profesionalidad, amabilidad y por hacernos disfrutar de una experiencia tan especial.\n\n¡Totalmente recomendable! Sin duda, repetiría una y mil veces.🔥"
  },
  {
    autor: "Susan Dalton",
    salida: "Agosto 2026 · traducida por Google",
    texto: "Mi marido, mi perro y yo hicimos una excursión de medio día por la costa con Juan. Fue un viaje perfecto. Pudimos ver Málaga desde el mar y luego navegamos por la costa, fondeando para disfrutar de un almuerzo relajante seguido de un baño increíble en aguas cristalinas. Juan fue muy amable y simpático; nuestro perro congenió con él enseguida, lo cual fue genial. Nosotros nadamos mientras nuestro perrito jugaba con Juan. Recomiendo encarecidamente una excursión con Juan, ¡que creará una aventura a tu medida! Nos organizó el viaje perfecto."
  },
  {
    autor: "Max König",
    salida: "Mayo 2026 · traducida por Google",
    texto: "¡Tuvimos una excursión en barco fantástica! El tiempo no acompañó al principio, pero el capitán Juan fue muy flexible y ajustó el horario para que pudiéramos zarpar en las mejores condiciones posibles, lo cual agradecimos muchísimo. Además, nos sirvieron bebidas bien frías a bordo. En resumen, una excursión estupenda con un servicio excelente. ¡Muy recomendable!"
  },
  {
    autor: "Vicki Leaf",
    salida: "2025 · traducida por Google",
    texto: "Nos encantó nuestro día en el agua con Juan Antonio, un capitán increíble y muy divertido, ¡volveremos! 🤩"
  }
];
