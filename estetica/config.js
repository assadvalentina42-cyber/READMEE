/* ============================================================
   Plantilla "Hebra" · salón de estética y peluquería
   TODO lo que cambia entre un cliente y otro está en este archivo.
   Marca, nombres, precios, horarios y teléfono son de EJEMPLO.
   ============================================================ */
window.SITIO = {

  /* ---------- Marca ---------- */
  marca: {
    nombre: 'hebra',
    bajada: 'estudio de pelo y piel',
    titulo: 'Hebra · Plantilla de ejemplo para salón de estética y peluquería',
  },

  /* ---------- Colores (cualquier color CSS) ---------- */
  colores: {
    algodon: '#E6E2EA',        // fondo de la página
    algodonSombra: '#D5CFDC',  // marcos y paneles
    ciruela: '#4A1E3A',        // franjas oscuras
    ciruelaClara: '#6B3955',   // hover y secundarios sobre ciruela
    tinta: '#2A1A26',          // texto sobre algodón
    suave: '#5A4856',          // texto secundario sobre algodón
    hebra: '#8B6A82',          // color de las hebras antes de elegir un servicio
  },

  /* ---------- Moneda ---------- */
  moneda: {
    simbolo: '$',       // '$', 'US$', '€'…
    locale: 'es-AR',    // formato de miles: 18.000
  },

  /* ---------- WhatsApp ---------- */
  whatsapp: {
    numero: '5491100000000', // código de país + área + número, sin "+" (EJEMPLO)
    // {servicio} y {dia} se reemplazan solos
    mensajeReserva: 'Hola, quiero reservar {servicio} para el {dia}.',
    mensajeGeneral: 'Hola, quisiera consultar por turnos.',
  },

  /* ---------- Horarios (0 = domingo … 6 = sábado). Los días sin entrada están cerrados ---------- */
  horarios: {
    ventana: 7, // cuántos días mostrar para reservar
    dias: {
      2: { abre: '10:00', cierra: '19:00' },
      3: { abre: '10:00', cierra: '19:00' },
      4: { abre: '10:00', cierra: '20:00' },
      5: { abre: '10:00', cierra: '20:00' },
      6: { abre: '09:00', cierra: '17:00' },
    },
  },

  contacto: {
    direccion: 'Calle Ejemplo 123, Barrio Ejemplo',
    nota: 'Dirección, teléfono y horarios de ejemplo.',
  },

  /* ---------- Textos ---------- */
  textos: {
    avisoEjemplo: 'Plantilla de ejemplo: marca, precios, perfiles e imágenes ilustrativas son ficticios.',
    reservar: 'Reservar',
    saltear: 'Saltear recorrido',
    verRecorrido: 'Ver el recorrido animado',
    serviciosTitulo: 'servicios',
    serviciosBajada: 'Precios “desde” y duraciones de ejemplo. El valor final se confirma al reservar.',
    estilistasTitulo: 'estilistas',
    estilistasBajada: 'Perfiles de ejemplo. Reemplazá las fotos por las de tu equipo (sin caras si preferís).',
    reservaTitulo: 'reservá en dos toques',
    reservaBajada: 'Elegí el servicio y el día. Se abre WhatsApp con el mensaje escrito.',
    cierreTitulo: 'pasá por el estudio',
    pieEjemplo: 'Plantilla de ejemplo. Nombres, precios y direcciones ficticios.',
  },

  /* ---------- Recorrido por scroll (4 escenas, en orden) ---------- */
  recorrido: {
    destacados: ['color', 'balayage', 'hidratacion'], // servicios que se ofrecen en la última escena
    escenas: [
      { id: 'entrada',  corto: 'entrada',  imagen: 'entrada',  titulo: null, texto: 'peluquería y estética · datos de ejemplo' },
      { id: 'espejos',  corto: 'espejos',  imagen: 'encendidos',  titulo: 'la luz justa para ver el resultado', texto: 'Dos puestos con luz pareja, para que el color se vea como es.' },
      { id: 'sillon',   corto: 'sillón',   imagen: 'sillon',   titulo: 'un sillón, una persona, sin apuro', texto: 'Cada turno es de una sola clienta, con el tiempo que lleva.' },
      { id: 'productos', corto: 'productos', imagen: 'productos', titulo: 'elegí un servicio', texto: 'Tocá uno y mirá cómo cambian las hebras.' },
    ],
  },

  /* ---------- Imágenes (carpeta assets/) ----------
     src: foto final · chica: versión de 1200 px para celular (opcional) · reemplazo: dibujo que se ve mientras falta la foto.
     Todas 4:5 vertical. */
  imagenes: {
    entrada:   { src: 'assets/entrada.webp', chica: 'assets/entrada-1200.webp', reemplazo: 'assets/reemplazo-entrada.svg',
                 puerta: { x: 35, y: 33, w: 30, h: 46 }, foco: { x: 50, y: 55 }, zoom: 1.35 },
    apagados:  { src: 'assets/espejos-apagados.webp',   reemplazo: 'assets/reemplazo-espejos-apagados.svg' },
    encendidos:{ src: 'assets/espejos-encendidos.webp', reemplazo: 'assets/reemplazo-espejos-encendidos.svg' },
    sillon:    { src: 'assets/sillon.webp',    reemplazo: 'assets/reemplazo-sillon.svg',    foco: { x: 50, y: 65 }, zoom: 1.15 },
    productos: { src: 'assets/productos.webp', reemplazo: 'assets/reemplazo-productos.svg' },
    estilista: { reemplazo: 'assets/reemplazo-estilista.svg' },
  },

  /* ---------- Zonas de los espejos (en % desde arriba a la izquierda). Se encienden de a uno, en este orden ---------- */
  espejos: [
    { x: 16, y: 26, w: 33, h: 35 },
    { x: 52, y: 26, w: 33, h: 35 },
  ],
  /* Si tu foto encendida no coincide exacto con la apagada, poné true: los espejos se encienden con un brillo
     calculado sobre la foto apagada (y espejos-encendidos.webp ya no hace falta). */
  espejosBrillo: false,

  /* ---------- Servicios (8 de ejemplo) ----------
     desde: precio mínimo · duracion: minutos · color: tiñe las hebras, la guarda y la fila elegida
     antes / despues: fotos reales opcionales (4:5). Si faltan se dibuja una imagen ilustrativa.
     ilustrativa: poné false cuando uses fotos reales y quieras quitar el rótulo. */
  servicios: [
    { id: 'corte',       nombre: 'corte',                  desde: 18000, duracion: 45,  color: '#4B4A52', texto: 'Lavado, corte a tu medida y secado.',                        antes: 'assets/antes-corte.webp',       despues: 'assets/despues-corte.webp' },
    { id: 'brushing',    nombre: 'brushing',               desde: 14000, duracion: 40,  color: '#6C7FB8', texto: 'Lavado y brushing con la terminación que elijas.',            antes: 'assets/antes-brushing.webp',    despues: 'assets/despues-brushing.webp' },
    { id: 'color',       nombre: 'color',                  desde: 45000, duracion: 150, color: '#B8693E', texto: 'Tintura de raíz o largo completo, con tono a medida.',        antes: 'assets/antes-color.webp',       despues: 'assets/despues-color.webp' },
    { id: 'balayage',    nombre: 'balayage',               desde: 95000, duracion: 240, color: '#D9A84E', texto: 'Luces pintadas a mano, degradadas y de bajo mantenimiento.',  antes: 'assets/antes-balayage.webp',    despues: 'assets/despues-balayage.webp' },
    { id: 'alisado',     nombre: 'alisado',                desde: 85000, duracion: 180, color: '#8E5C9C', texto: 'Alisado de larga duración. Se evalúa el cabello antes.',      antes: 'assets/antes-alisado.webp',     despues: 'assets/despues-alisado.webp' },
    { id: 'hidratacion', nombre: 'hidratación',            desde: 28000, duracion: 60,  color: '#4E9A94', texto: 'Tratamiento intensivo para recuperar suavidad y brillo.',     antes: 'assets/antes-hidratacion.webp', despues: 'assets/despues-hidratacion.webp' },
    { id: 'cejas',       nombre: 'cejas y pestañas',       desde: 22000, duracion: 60,  color: '#A8566B', texto: 'Perfilado de cejas y lifting de pestañas.',                    antes: 'assets/antes-cejas.webp',       despues: 'assets/despues-cejas.webp' },
    { id: 'facial',      nombre: 'limpieza facial',        desde: 30000, duracion: 75,  color: '#7BA05B', texto: 'Limpieza profunda, exfoliación y máscara según tu piel.',      antes: 'assets/antes-facial.webp',      despues: 'assets/despues-facial.webp' },
  ],

  /* ---------- Estilistas (3 de ejemplo) ----------
     foto: opcional (4:5, sin caras). dias: texto libre. servicios: ids de arriba. */
  estilistas: [
    { nombre: 'Lucía Ferrer',  rol: 'colorista · balayage y color',      dias: 'martes a sábado',   foto: 'assets/estilista-1.webp', servicios: ['color', 'balayage', 'hidratacion'],
      texto: 'Trabaja con paletas suaves y raíces que crecen sin cortes marcados.' },
    { nombre: 'Tomás Quiroga', rol: 'corte y peinado',                   dias: 'miércoles a sábado', foto: 'assets/estilista-2.webp', servicios: ['corte', 'brushing', 'alisado'],
      texto: 'Corte pensado para cómo te peinás todos los días, no solo el día del turno.' },
    { nombre: 'Belén Roca',    rol: 'estética facial, cejas y pestañas', dias: 'jueves a sábado',   foto: 'assets/estilista-3.webp', servicios: ['cejas', 'facial'],
      texto: 'Tratamientos cortos y sin apuro, con productos para piel sensible.' },
  ],
};
