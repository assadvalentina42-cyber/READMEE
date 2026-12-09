# Design

Each template in this repository owns its own visual world. Worlds are not shared between templates.

## inmobiliaria/ — "La hora en que se prenden las ventanas"

A plan becomes a building and the building lights up at dusk. Availability is literally light.

### Color (tokens in `inmobiliaria/config.js` → CSS custom properties)

| Token | Default | Role |
| --- | --- | --- |
| `--piedra` | `#E4E2DC` | Page ground: grey limestone, not cream |
| `--piedra-sombra` | `#CFCAC0` | Image frames, panels |
| `--verde` | `#0F3B3E` | Deep teal fields: building, map, closing (~45% of the page) |
| `--verde-claro` | `#1B5458` | Hover and secondary on teal |
| `--tinta` | `#123F42` | Text on stone |
| `--luz` | `#F4A259` | Sunset light. **Only** for available, selected and favorite |
| `--brillo` | `#FBD9A8` | Selected surfaces, text accents on teal |

Strategy: committed. Teal owns whole regions; amber never decorates.

### Type

One self-hosted variable family, Archivo, in three widths that mirror drawing types:
- **Elevation:** `font-stretch: 125%`, weight 640, uppercase. Headings and wordmark.
- **Plan:** `100%`, weight 400. Body text.
- **Dimension:** `72%`, weight 560, uppercase, `.06em` tracking, about .8rem. Labels, notes, units.

Tabular numerals everywhere.

### Components and states

- Image frames are always 4:5. Text never sits on an image; captions live in stone or teal bands.
- Unit states (never color alone): available = amber fill, reserved = dashed outline, sold = plan hatching.
- Dimension line with tick marks: the tour progress control and its scene buttons.
- Buttons: square corners, 1.5px border; teal fill as primary, outline as secondary.
- Fixed WhatsApp button: teal with a stone ring. Every text band reserves `--wa-reserva` (5.5rem) at the bottom so the button never covers text.

### Motion

One authored sequence: the scroll tour (zoom, plan lines drawing, plan flattening and stacking into floors, windows lighting). Everything else is short state transitions with `cubic-bezier(.16,1,.3,1)`. Under `prefers-reduced-motion`, or once the tour has been skipped, the tour renders static.

### Known detector notes (deliberate)

- The stone ground is flagged as cream/beige. It is pinned by the brief ("piedra clara") and kept grey-leaning.
- Hatching for sold units is flagged as decorative stripes. It is the plan convention and carries state.
