# Plantilla estética y peluquería · Hebra (marca ficticia)

Página única, sin compilación ni APIs. Abrí `index.html` en el navegador (o subí la carpeta a cualquier hosting estático).

**Todo lo que se personaliza está en `config.js`:** marca, textos, colores, moneda, WhatsApp, horarios, imágenes, servicios, estilistas y zonas de los espejos. No hace falta tocar `index.html`, `styles.css` ni `app.js`.

Todos los datos que trae son **de ejemplo** y lo dicen en pantalla. Reemplazalos antes de publicar.

## Qué incluye

- Recorrido por scroll en 4 escenas: entrada → espejos que se encienden de a uno → sillón → productos. Las escenas cambian doblando el paño (borde de pliegue con sombra). "Saltear recorrido" lleva a los servicios y el navegador lo recuerda; con "reducir movimiento" el recorrido se ve quieto.
- Botón fijo **Reservar**, siempre visible, que abre una hoja de dos toques.
- Servicios con precio "desde" y duración. Al elegir uno se abre su **antes y después** deslizable (dedo, mouse o flechas del teclado), rotulado "Imagen ilustrativa".
- **Hebras**: líneas fluidas que toman el color del servicio elegido (en el recorrido y sobre la lista de servicios).
- Perfiles de estilistas con foto reemplazable.
- **Reserva en dos toques**: 1) servicio, 2) día. Se abre WhatsApp con el mensaje escrito. Los días salen de `horarios` (los días sin horario aparecen "cerrado").

## Cambios frecuentes en `config.js`

| Querés cambiar | Dónde |
| --- | --- |
| Nombre y bajada | `marca` |
| Colores | `colores` (cualquier color CSS) |
| Moneda | `moneda.simbolo` y `moneda.locale` (formato de miles) |
| Número y mensaje de WhatsApp | `whatsapp.numero` (código de país + área + número, sin `+`), `mensajeReserva` (`{servicio}` y `{dia}`) y `mensajeGeneral` |
| Días y horarios | `horarios.dias` (0 = domingo … 6 = sábado) y `horarios.ventana` (cuántos días se ofrecen) |
| Servicios, precios, duración y color | `servicios` (`desde` en números, `duracion` en minutos, `color`) |
| Estilistas | `estilistas` (`servicios` son ids de arriba) |
| Textos | `textos` y `recorrido.escenas` |
| Servicios que se ofrecen en la última escena | `recorrido.destacados` |

## Imágenes (carpeta `assets/`)

Mientras falte una foto se muestra un dibujo de reemplazo (`reemplazo-*.svg`) y la página avisa qué archivo falta. Subí con estos nombres, todas **4:5 vertical**:

| Archivo | Ancho | Peso máx. (WebP) |
| --- | --- | --- |
| `entrada.webp` + `entrada-1200.webp` | 1600–2000 px y 1200 px | 380 KB / 180 KB |
| `espejos-apagados.webp` y `espejos-encendidos.webp` | 1200 px | 200 KB c/u |
| `sillon.webp` | 1200 px | 200 KB |
| `productos.webp` | 1200 px | 200 KB |
| `estilista-1.webp` … `estilista-3.webp` | 800 px | 120 KB |
| `antes-<id>.webp` y `despues-<id>.webp` (opcional, por servicio) | 1000 px | 150 KB |
| `compartir.jpg` | 1200 × 630 | 150 KB |

Reglas: luz suave de mañana desde la izquierda; **sin texto** (carteles, marcas, números); **sin caras**, tampoco reflejadas; nada importante en el 10 % exterior de cada lado; dejá libre arriba a la derecha (25 % × 12 %) para el botón "Saltear recorrido".

**Dónde llegan los efectos** (en % desde arriba a la izquierda): la puerta de la entrada (`imagenes.entrada.puerta`, hoy x 35–65, y 33–79) es por donde la cámara pasa a los espejos; los espejos (`espejos`) son las zonas que se encienden; el sillón (`imagenes.sillon.foco`) es el punto del acercamiento.

### Espejos que se encienden

`espejos-encendidos.webp` tiene que ser **exactamente la misma foto** que `espejos-apagados.webp`, con las luces prendidas. Cada zona de `espejos` revela la encendida sobre la apagada. Si tu encendida no coincide exacto, poné `espejosBrillo: true`: se usa solo la apagada y las luces se simulan con un brillo cálido (ya no hace falta `espejos-encendidos.webp`).

### Ajustar las zonas

Abrí la página con `?calibrar` al final de la dirección (por ejemplo `index.html?calibrar`). Se dibujan las zonas de los espejos (amarillo) y la puerta (celeste) sobre el recorrido. Corregí `espejos` e `imagenes.entrada.puerta` en `config.js`.

## Antes y después

Cada servicio busca `assets/antes-<id>.webp` y `assets/despues-<id>.webp`. Si faltan, se dibuja una imagen ilustrativa del color del servicio con el rótulo "Imagen ilustrativa". Cuando uses fotos reales, poné `ilustrativa: false` en ese servicio para quitar el rótulo.

## Créditos

Tipografía Bricolage Grotesque (SIL Open Font License, en `fonts/`). Imágenes en `assets/`: ver `assets/ORIGEN.md`.
