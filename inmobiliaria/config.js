/* ==========================================================================
   CONFIGURACIÓN — el único archivo que tenés que editar.
   Marca, textos, colores, moneda, WhatsApp, imágenes, edificio, mapa y datos.
   Todo lo marcado como "ejemplo" es ficticio: reemplazalo antes de publicar.
   Guía completa: README.md de esta carpeta.
   ========================================================================== */
window.SITIO = {

  /* ---------- Marca ---------- */
  marca: {
    nombre: 'Alero',                       // wordmark grande (marca ficticia de ejemplo)
    bajada: 'Propiedades',                 // segunda línea del wordmark
    edificio: 'Edificio Alero',            // nombre del edificio destacado
    sitio: 'alero-ejemplo.com',            // se usa en el mensaje de WhatsApp
    tituloPestana: 'Alero Propiedades · Plantilla de ejemplo'
  },

  /* ---------- Colores (cualquier color CSS) ---------- */
  colores: {
    piedra: '#E4E2DC',        // fondo principal
    piedraSombra: '#CFCAC0',  // paneles y líneas sobre piedra
    verde: '#0F3B3E',         // verde azulado profundo: edificio, mapa, cierre
    verdeClaro: '#1B5458',    // variaciones sobre el verde
    tinta: '#123F42',         // texto sobre piedra
    luz: '#F4A259',           // luz de atardecer: disponible, elegido, favorito
    brillo: '#FBD9A8'         // brillo suave de la luz
  },

  /* ---------- Moneda ---------- */
  moneda: {
    simbolo: 'USD',           // texto antes del número: 'USD', 'US$', '$', 'ARS'...
    formato: 'es-AR',         // separador de miles: 'es-AR' → 128.000
    // Palabras que el buscador acepta como esta moneda
    alias: ['usd', 'u$s', 'us$', 'dolares', 'dólares', 'dls']
  },

  /* ---------- WhatsApp ---------- */
  whatsapp: {
    numero: '5491100000000',  // EJEMPLO. Código de país + área + número, sin + ni espacios.
    etiqueta: 'Consultar por WhatsApp',
    // {propiedad} {ambientes} {dormitorios} {m2} {precio} {sitio}
    mensajePropiedad: 'Hola, quiero consultar por {propiedad} ({ambientes} amb., {m2} m², {precio}). Lo vi en {sitio}.',
    mensajeGeneral: 'Hola, quiero hacer una consulta sobre sus propiedades. Lo vi en {sitio}.'
  },

  /* ---------- Textos ---------- */
  textos: {
    bajaParaRecorrer: 'Bajá para recorrer',
    saltear: 'Saltear recorrido',
    verRecorrido: 'Ver el recorrido',
    // Una entrada por escena del recorrido. La primera usa el nombre de la marca como título.
    escenas: [
      { titulo: '', texto: 'Departamentos que miran al atardecer, en un barrio con escuelas y plazas a pocas cuadras.' },
      { titulo: 'Desde arriba', texto: 'Así se apoya en la manzana: el lote, la planta y la luz de la tarde.' },
      { titulo: 'El plano se levanta', texto: 'Cada línea, un piso. Siete niveles sobre la planta baja.' },
      { titulo: 'Se prenden las ventanas', texto: 'Las que se encienden están disponibles. Abajo podés tocarlas una por una.' },
      { titulo: 'Adentro', texto: 'Un departamento tipo cuando entra el sol de la tarde.' }
    ],
    edificioTitulo: 'Elegí tu piso',
    edificioTexto: 'Tocá una unidad en la fachada o en la botonera. Las encendidas están disponibles.',
    explorarTitulo: 'El barrio',
    explorarTexto: 'Las unidades del edificio y otras propiedades cerca. Elegí una en el mapa o en la lista.',
    buscadorEtiqueta: 'Qué estás buscando',
    buscadorEjemplo: '3 dormitorios cerca de escuelas',
    cierreTitulo: 'Hablemos',
    cierreTexto: 'Te respondemos por WhatsApp con la ficha completa y horarios para visitar.',
    contacto: [
      ['Oficina', 'Calle Ejemplo 000, Barrio Ejemplo'],
      ['Horario', 'Lunes a viernes, 10 a 18 h (ejemplo)'],
      ['Correo', 'hola@alero-ejemplo.com']
    ],
    avisoEjemplo: 'Marca, datos, precios, mapa e imágenes de ejemplo. Reemplazalos antes de publicar.',
    imagenIlustrativa: 'Imagen ilustrativa'
  },

  /* ---------- Imágenes del recorrido (carpeta assets/) ----------
     Proporción 4:5. Si el archivo no existe, se muestra el dibujo de reemplazo.
     foco: punto que queda quieto al acercarse, en % desde arriba a la izquierda.
     zoom: cuánto se acerca (1 = nada). */
  imagenes: {
    aerea:    { src: 'assets/aerea.webp',    chica: 'assets/aerea-1200.webp',    reemplazo: 'assets/reemplazo-aerea.svg',    alt: 'Vista aérea del edificio y su jardín al atardecer', foco: { x: 50, y: 42 }, zoom: 1.25 },
    fachada:  { src: 'assets/fachada.webp',  chica: 'assets/fachada-1200.webp',  reemplazo: 'assets/reemplazo-fachada.svg',  alt: 'Fachada del edificio al atardecer', foco: { x: 50, y: 50 }, zoom: 1 },
    // El interior es el primer ambiente de `departamento` (más abajo).
  },

  /* ---------- Recorrido por adentro del departamento ----------
     Se entra por la ventana de edificio.entrarPor y se recorren los ambientes en este orden.
     foto: archivo 4:5 en assets/ (null = el ambiente se dibuja en el plano pero no tiene foto).
     paso: rectángulo de la foto (en %) desde donde se abre el ambiente siguiente.
     foco: en el último ambiente, hacia dónde se acerca la cámara.
     plano: posición del ambiente en el plano chico (grilla de 100 × 68).
     m2: aproximados, DE EJEMPLO. */
  departamento: {
    titulo: 'El departamento',
    saltear: 'Saltear el departamento',
    consultar: 'Consultar por este departamento',
    sinFoto: 'sin foto',
    ambientes: [
      { id: 'living',    nombre: 'Living',               m2: 18, foto: 'assets/interior.webp',       texto: 'Ventanal de piso a techo hacia el balcón, con la luz de la tarde.',
        paso: { x: 10, y: 19, w: 17, h: 39 }, plano: { x: 0, y: 28, w: 44, h: 30 } },
      { id: 'comedor',   nombre: 'Comedor y cocina',     m2: 17, foto: 'assets/comedor-cocina.webp', texto: 'Cocina integrada con isla, abierta al comedor.',
        paso: { x: 42, y: 35, w: 30, h: 19 }, plano: { x: 44, y: 28, w: 56, h: 30 } },
      { id: 'principal', nombre: 'Dormitorio principal', m2: 14, foto: 'assets/dormitorio.webp',     texto: 'Ventanal con salida al balcón.',
        paso: { x: 12, y: 16, w: 37, h: 36 }, plano: { x: 62, y: 0, w: 38, h: 28 } },
      { id: 'dorm2',     nombre: 'Dormitorio 2',         m2: 10, foto: null,                         texto: '',
        plano: { x: 0, y: 0, w: 24, h: 28 } },
      { id: 'dorm3',     nombre: 'Dormitorio 3',         m2: 9,  foto: null,                         texto: '',
        plano: { x: 24, y: 0, w: 22, h: 28 } },
      { id: 'bano',      nombre: 'Baño',                 m2: 6,  foto: 'assets/bano.webp',           texto: 'Doble bacha, ducha con mampara y bañera.',
        paso: { x: 61, y: 11, w: 19, h: 71 }, plano: { x: 46, y: 0, w: 16, h: 28 } },
      { id: 'balcon',    nombre: 'Balcón',               m2: 8,  foto: 'assets/balcon.webp',         texto: 'Vista abierta a la ciudad al atardecer.',
        foco: { x: 80, y: 48 }, plano: { x: 0, y: 58, w: 52, h: 10 } }
    ]
  },

  /* Contorno del lote sobre la vista aérea, en % (x, y = esquina superior izquierda). */
  lote: { x: 21, y: 12.5, w: 59, h: 66 },

  /* ---------- Edificio: zonas tocables sobre la fachada ----------
     Medidas en % de la imagen de fachada. Abrí la página con ?calibrar
     al final de la dirección para ver una grilla y ajustar estos números. */
  edificio: {
    arriba: 10,               // borde superior del último piso
    abajo: 86,                // borde inferior del 1.er piso (arriba de la planta baja)
    plantaBaja: 97,           // borde inferior de la planta baja
    izquierda: 7.5,
    derecha: 92.5,
    cortes: [50],             // dónde termina una unidad y empieza la otra (en %)
    columnas: ['A', 'B'],     // nombres de las unidades por piso, de izquierda a derecha
    pisos: 7,
    entrarPor: { piso: 4, unidad: 'A' },   // ventana encendida por la que el recorrido entra al interior
    ubicacion: { x: 47, y: 36 }  // dónde está el edificio en el mapa del barrio
  },

  /* ---------- Unidades del edificio (EJEMPLO) ----------
     estado: 'disponible' | 'reservado' | 'vendido' */
  unidades: [
    { piso: 1, unidad: 'A', ambientes: 3, dormitorios: 2, m2: 68, precio: 121000, estado: 'vendido',    orientacion: 'Contrafrente', extras: ['balcón'] },
    { piso: 1, unidad: 'B', ambientes: 2, dormitorios: 1, m2: 46, precio: 84000,  estado: 'disponible', orientacion: 'Frente',       extras: ['patio', 'mascotas'] },
    { piso: 2, unidad: 'A', ambientes: 3, dormitorios: 2, m2: 68, precio: 123500, estado: 'disponible', orientacion: 'Contrafrente', extras: ['balcón'] },
    { piso: 2, unidad: 'B', ambientes: 2, dormitorios: 1, m2: 46, precio: 85800,  estado: 'vendido',    orientacion: 'Frente',       extras: ['balcón'] },
    { piso: 3, unidad: 'A', ambientes: 3, dormitorios: 2, m2: 68, precio: 126000, estado: 'reservado',  orientacion: 'Contrafrente', extras: ['balcón'] },
    { piso: 3, unidad: 'B', ambientes: 2, dormitorios: 1, m2: 46, precio: 87600,  estado: 'disponible', orientacion: 'Frente',       extras: ['balcón', 'mascotas'] },
    { piso: 4, unidad: 'A', ambientes: 4, dormitorios: 3, m2: 82, precio: 148000, estado: 'disponible', orientacion: 'Contrafrente', extras: ['balcón', 'cochera'] },
    { piso: 4, unidad: 'B', ambientes: 2, dormitorios: 1, m2: 46, precio: 89400,  estado: 'vendido',    orientacion: 'Frente',       extras: ['balcón'] },
    { piso: 5, unidad: 'A', ambientes: 4, dormitorios: 3, m2: 82, precio: 151000, estado: 'vendido',    orientacion: 'Contrafrente', extras: ['balcón', 'cochera'] },
    { piso: 5, unidad: 'B', ambientes: 3, dormitorios: 2, m2: 58, precio: 109000, estado: 'disponible', orientacion: 'Frente',       extras: ['balcón'] },
    { piso: 6, unidad: 'A', ambientes: 4, dormitorios: 3, m2: 82, precio: 154000, estado: 'disponible', orientacion: 'Contrafrente', extras: ['balcón', 'cochera', 'mascotas'] },
    { piso: 6, unidad: 'B', ambientes: 3, dormitorios: 2, m2: 58, precio: 111000, estado: 'reservado',  orientacion: 'Frente',       extras: ['balcón'] },
    { piso: 7, unidad: 'A', ambientes: 4, dormitorios: 3, m2: 86, precio: 162000, estado: 'disponible', orientacion: 'Contrafrente', extras: ['balcón', 'cochera'] },
    { piso: 7, unidad: 'B', ambientes: 3, dormitorios: 2, m2: 58, precio: 113000, estado: 'disponible', orientacion: 'Frente',       extras: ['balcón'] }
  ],

  /* ---------- Otras propiedades del barrio (EJEMPLO) ----------
     x, y: posición en el mapa (0–100). tipo: 'casa' | 'departamento' | 'ph' */
  propiedades: [
    { id: 'laurel',   nombre: 'Casa con patio en Laurel',    tipo: 'casa',         x: 14, y: 22, ambientes: 4, dormitorios: 3, m2: 120, precio: 189000, estado: 'disponible', extras: ['patio', 'cochera', 'mascotas'] },
    { id: 'tilo',     nombre: 'PH al frente en Tilo',        tipo: 'ph',           x: 31, y: 73, ambientes: 3, dormitorios: 2, m2: 74,  precio: 112000, estado: 'disponible', extras: ['patio', 'mascotas'] },
    { id: 'ceibo',    nombre: 'Departamento en Ceibo',       tipo: 'departamento', x: 70, y: 20, ambientes: 3, dormitorios: 2, m2: 62,  precio: 98000,  estado: 'reservado',  extras: ['balcón'] },
    { id: 'jacaranda',nombre: 'Casa en Jacarandá',           tipo: 'casa',         x: 82, y: 80, ambientes: 5, dormitorios: 4, m2: 165, precio: 245000, estado: 'disponible', extras: ['patio', 'cochera', 'mascotas'] },
    { id: 'aromo',    nombre: 'Monoambiente en Aromo',       tipo: 'departamento', x: 56, y: 60, ambientes: 1, dormitorios: 0, m2: 32,  precio: 58000,  estado: 'disponible', extras: ['balcón'] },
    { id: 'sauce',    nombre: 'Departamento en Sauce',       tipo: 'departamento', x: 90, y: 44, ambientes: 2, dormitorios: 1, m2: 44,  precio: 76000,  estado: 'vendido',    extras: [] },
    { id: 'olmo',     nombre: 'Dúplex en Olmo',              tipo: 'ph',           x: 24, y: 45, ambientes: 4, dormitorios: 3, m2: 96,  precio: 158000, estado: 'disponible', extras: ['terraza', 'mascotas'] },
    { id: 'aguaribay',nombre: 'Casa en Aguaribay',           tipo: 'casa',         x: 63, y: 88, ambientes: 4, dormitorios: 3, m2: 132, precio: 176000, estado: 'disponible', extras: ['patio', 'cochera'] }
  ],

  /* ---------- Mapa del barrio (dibujado, no a escala) ----------
     Todo en una grilla de 0 a 100. */
  mapa: {
    nombre: 'Barrio Ejemplo',
    calles: [
      // [x1, y1, x2, y2, nombre, ancho]
      [0, 10, 100, 10, 'Laurel', 2.2],
      [0, 34, 100, 34, 'Av. del Ocaso', 4],
      [0, 58, 100, 58, 'Tilo', 2.2],
      [0, 82, 100, 82, 'Jacarandá', 2.2],
      [8, 0, 8, 100, 'Ceibo', 2.2],
      [38, 0, 38, 100, 'Olmo', 2.2],
      [66, 0, 66, 100, 'Aromo', 2.2],
      [94, 0, 94, 100, 'Sauce', 2.2]
    ],
    // Puntos de interés. tipo: 'escuela' | 'plaza' | 'transporte'
    lugares: [
      { tipo: 'escuela',    nombre: 'Escuela N.º 1 (ejemplo)',         x: 22, y: 30 },
      { tipo: 'escuela',    nombre: 'Colegio del Parque (ejemplo)',    x: 80, y: 66 },
      { tipo: 'plaza',      nombre: 'Plaza Mirador (ejemplo)',         x: 52, y: 46, w: 12, h: 9 },
      { tipo: 'plaza',      nombre: 'Plaza Chica (ejemplo)',           x: 18, y: 70, w: 9, h: 8 },
      { tipo: 'transporte', nombre: 'Estación (ejemplo)',              x: 86, y: 22 }
    ],
    // Distancia (en unidades del mapa) que cuenta como "cerca"
    cerca: 18
  },

  /* ---------- Buscador escrito: palabras que entiende ---------- */
  buscador: {
    cerca: {
      escuela: ['escuela', 'escuelas', 'colegio', 'colegios', 'jardin', 'jardín', 'primaria', 'secundaria'],
      plaza: ['plaza', 'plazas', 'parque', 'parques', 'verde', 'espacio verde'],
      transporte: ['estacion', 'estación', 'tren', 'subte', 'transporte', 'colectivo']
    },
    extras: {
      'balcón': ['balcon', 'balcón', 'balcones'],
      terraza: ['terraza', 'terrazas'],
      patio: ['patio', 'jardín propio', 'jardin propio'],
      cochera: ['cochera', 'garage', 'garaje', 'estacionamiento'],
      mascotas: ['mascota', 'mascotas', 'perro', 'gato', 'apto mascotas']
    },
    tipos: {
      edificio: ['edificio', 'alero', 'a estrenar'],
      casa: ['casa', 'casas'],
      departamento: ['departamento', 'departamentos', 'depto', 'deptos', 'dpto'],
      ph: ['ph', 'dúplex', 'duplex']
    },
    ejemplos: ['3 dormitorios cerca de escuelas', 'hasta 100 mil con balcón', 'casa con patio', 'piso alto disponible']
  }
};
