# Plantilla inmobiliaria · Alero (marca ficticia)

Página única, sin compilación ni APIs. Abrí `index.html` en el navegador (o subí la carpeta a cualquier hosting estático).

**Todo lo que se personaliza está en `config.js`:** marca, textos, colores, moneda, WhatsApp, imágenes, zonas del edificio, unidades, propiedades del barrio, mapa y palabras del buscador. No hace falta tocar `index.html`, `styles.css` ni `app.js`.

Todos los datos que trae son **de ejemplo** y lo dicen en pantalla. Reemplazalos antes de publicar.

## Qué incluye

- Recorrido por scroll en 5 escenas: vista aérea → el plano se levanta → fachada con ventanas encendidas → interior al atardecer. El botón "Saltear recorrido" lleva al edificio y el navegador lo recuerda: en la próxima visita el recorrido aparece quieto, con un botón para verlo.
- Con "reducir movimiento" activado en el sistema, el recorrido se muestra quieto, sin animaciones.
- Fachada con zonas tocables (capa SVG sobre la foto) y una botonera de pisos equivalente, que también se usa con teclado. Al tocar una unidad se abre su ficha.
- Mapa del barrio dibujado en SVG y lista sincronizados: lo que elegís en uno se marca en el otro, y también en la fachada.
- Filtros y favoritos guardados en el navegador.
- Buscador escrito con reglas simples ("3 dormitorios cerca de escuelas", "hasta 100 mil con balcón", "piso alto disponible"). Muestra qué entendió y deja quitar cada condición.
- Botón fijo "Consultar por WhatsApp" que arma el mensaje con la propiedad elegida.

## Cambios frecuentes en `config.js`

| Querés cambiar | Dónde |
| --- | --- |
| Nombre y marca | `marca` |
| Colores | `colores` (cualquier color CSS) |
| Moneda | `moneda.simbolo` (`'USD'`, `'US$'`, `'$'`…) y `moneda.alias` para el buscador |
| Número y mensaje de WhatsApp | `whatsapp.numero` (código de país + área + número, sin `+`) y las plantillas `mensajePropiedad` / `mensajeGeneral` |
| Textos | `textos` |
| Unidades del edificio | `unidades` (`estado`: `disponible`, `reservado` o `vendido`) |
| Otras propiedades | `propiedades` (`x`, `y` = posición en el mapa, de 0 a 100) |
| Escuelas, plazas, estación | `mapa.lugares`; `mapa.cerca` define qué distancia cuenta como "cerca" |
| Palabras del buscador | `buscador` |

## Imágenes (carpeta `assets/`)

Mientras no subas las fotos se muestran dibujos de reemplazo (`reemplazo-*.svg`), y la página avisa qué archivo falta. Subí con estos nombres:

| Archivo | Proporción | Ancho | Peso máx. (WebP) |
| --- | --- | --- | --- |
| `aerea.webp` + `aerea-1200.webp` | 4:5 vertical | 2000 px y 1200 px | 380 KB / 180 KB |
| `fachada.webp` + `fachada-1200.webp` | 4:5 vertical | 2000 px y 1200 px | 380 KB / 200 KB |
| `interior.webp` + `interior-1200.webp` | 4:5 vertical | 2000 px y 1200 px | 380 KB / 180 KB |
| `compartir.jpg` | 1200 × 630 | 1200 px | 150 KB |

Reglas para las tres fotos: misma hora dorada con el sol entrando desde la derecha; **sin texto** (carteles, números de calle, marcas, patentes); sin caras reconocibles; nada importante en el **10 % exterior** de cada lado.

**Dónde llegan los efectos** (en % desde arriba a la izquierda):

- **Aérea:** toma cenital o casi cenital. El acercamiento se ancla en (52, 55) y amplía hasta 1,3×. El lote tiene que caer en x 38–66, y 42–68, y su contorno exacto se ajusta en `lote`.
- **Fachada:** de frente y con las verticales rectas, ventanas apagadas. La guía muestra 8 pisos, pero sirve cualquier cantidad: ajustá `edificio.pisos`, los bordes y las unidades a tu foto con `?calibrar`. La foto actual tiene 7 pisos (y 10–86 %) y planta baja hasta 97 %.
- **Interior:** ventanal en x 58–92, y 18–70. El acercamiento se ancla en (72, 42) y amplía hasta 1,12×.

### Ajustar las zonas a tu foto

Abrí la página con `?calibrar` al final de la dirección (por ejemplo `index.html?calibrar`). Aparece una grilla en % sobre cada imagen y las zonas tocables marcadas. Leé dónde caen los pisos de tu foto y corregí `edificio.arriba`, `abajo`, `plantaBaja`, `izquierda`, `derecha` y `cortes`. Para una unidad con forma distinta, agregale `zona: { x, y, w, h }` en `unidades`. Para el lote de la vista aérea, corregí `lote`.

## Créditos

Tipografía Archivo (SIL Open Font License, ver `fonts/OFL-Archivo.txt`), servida desde la carpeta `fonts/`.
