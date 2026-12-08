# Trattoria La Farina

Página única (`index.html`, sin build). Recorrido ilustrado de noche: vidriera desde la calle → menú con precios → salón con luces cálidas → cocina → mesa servida. Las escenas son fotos en `img/`. Un trazo de harina y vapor une las escenas y se dibuja al bajar.

## Qué editar

Todo está en el bloque `LOCAL`, arriba de todo en `index.html`:

- `whatsapp`: número con código de país, sin `+` ni espacios (ej. `5491123456789`).
- `cerrado`: días sin servicio (0 domingo … 6 sábado). Aparecen tachados en la reserva.
- `diasAReservar`, `maxPersonas`: cuántos días y personas se ofrecen.
- `direccion`, `horario`.
- `menu`: categorías con `[plato, descripción, precio]`. El precio va como número (`16900` → `$16.900`).

## Cambiar las fotos

Reemplazá `img/vidriera.jpg`, `salon.jpg`, `cocina.jpg` y `mesa.jpg` (1600 px de ancho, JPG, ~300 KB). El trazo termina en un punto fijo de cada foto: se ajusta con `data-anchor style="left:%;top:%"` dentro de cada escena. El nombre sobre el cartel de la fachada es el texto `.sign`.

## Reserva

Botón **Reservar** (barra fija abajo en celular, cabecera en escritorio) → hoja con el día (hoy viene marcado) y la cantidad de personas. Tocar la cantidad abre WhatsApp con el mensaje listo, por ejemplo: «¡Hola La Farina! Quiero reservar una mesa para 4 personas, el viernes 11 de diciembre. ¿Qué horarios tienen?».

El nombre, la dirección, el número, el menú y los precios son de ejemplo.
