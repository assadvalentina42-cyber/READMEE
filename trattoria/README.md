# Trattoria La Farina

Página única (`index.html`, sin build). Recorrido cinematográfico de noche: al scrollear, una cámara avanza por las cuatro fotos a pantalla completa (vidriera con zoom a la ventana → salón → cocina → mesa servida). Un hilo de partículas de harina y vapor cruza entre escena y escena sin pasar por el texto. Después del recorrido viene el menú con precios.

Se puede saltear: botón «Saltar recorrido» en la cabecera, «Ver el menú» en la primera pantalla y el enlace de teclado. Con «reducir movimiento» activado no hay cámara ni partículas: las escenas se apilan, foto y texto, sin animación.

## Qué editar

Todo está en el bloque `LOCAL`, arriba de todo en `index.html`:

- `whatsapp`: número con código de país, sin `+` ni espacios (ej. `5491123456789`).
- `cerrado`: días sin servicio (0 domingo … 6 sábado). Aparecen tachados en la reserva.
- `diasAReservar`, `maxPersonas`: cuántos días y personas se ofrecen.
- `direccion`, `horario`.
- `menu`: categorías con `[plato, descripción, precio]`. El precio va como número (`16900` → `$16.900`).

## Cambiar las fotos

Reemplazá `img/vidriera.jpg`, `salon.jpg`, `cocina.jpg` y `mesa.jpg` (1600 px de ancho, JPG, ~300 KB). La cámara de cada foto (hacia dónde mira y cuánto zoom) está en el objeto `CAM` del script, en coordenadas de la foto de 0 a 1; `l` es la versión horizontal y `p` la vertical (celu). La curva del hilo está en `CTRL`. El nombre sobre el cartel de la fachada es el texto `.sign`.

## Reserva

Botón **Reservar** (barra fija abajo en celular, cabecera en escritorio) → hoja con el día (hoy viene marcado) y la cantidad de personas. Tocar la cantidad abre WhatsApp con el mensaje listo, por ejemplo: «¡Hola La Farina! Quiero reservar una mesa para 4 personas, el viernes 11 de diciembre. ¿Qué horarios tienen?».

El nombre, la dirección, el número, el menú y los precios son de ejemplo.
