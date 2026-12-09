# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS, no build step, no external APIs or keys. Each template lives in its own folder (`inmobiliaria/`, later `gastronomia/`, `estetica/`) with its own `config.js` and `assets/`. The root `index.html` (Planet Jumping) stays untouched.

## Users

Two audiences:
- **Buyers of the template:** small businesses or freelancers who buy a one-page model and customize it by editing a single configuration file (data, copy, colors, WhatsApp number, currency) and dropping their own photos into `assets/`.
- **Visitors of the finished page:** people browsing on a phone who want to see a property, check price / m² / availability, and ask about it over WhatsApp.

## Product Purpose

Sellable, customizable one-page templates per business type. Success: a buyer can rebrand and refill the page without touching HTML, CSS or JS, and a visitor can go from first impression to a pre-filled WhatsApp message in a few taps.

## Positioning

Each template carries an interactive mechanism specific to its trade, not a generic landing. For real estate: a building photo with tappable floors/units, a hand-drawn SVG neighbourhood map synced with a listing, rule-based written search ("3 dormitorios cerca de escuelas"), favorites saved in the browser, and a WhatsApp message built from the chosen property.

## Capabilities and Constraints

- Mobile first. Text is never covered by effects or images.
- Respects `prefers-reduced-motion`; the scroll tour can always be skipped.
- Data, copy, colors, currency and WhatsApp live in one `config.js` per template.
- No maps APIs, no keys, no 3D: the building is an image with an SVG overlay; the map is drawn SVG.
- Filters and favorites persist in `localStorage`.
- Real estate sample: 8 floors × 2 units in the featured building plus about 8 other properties in a fictitious neighbourhood with sample schools and plazas. Prices in USD by default, currency configurable.

## Brand Commitments

- Fictitious brand only; every sample datum is labelled as an example.
- Each template must have its own identity. Real estate: sunset light, light stone, deep teal (explicitly distinct from a night-time trattoria).

## Evidence on Hand

None. No real photos, prices, customers, statistics, reviews or testimonials exist. Never invent figures, reviews, track records or claims. Photos are supplied later by the buyer into `assets/`; until then, labelled placeholders ship.

## Product Principles

1. The buyer edits one file; nothing else should need touching.
2. The trade's own mechanism is the hero, demonstrated, not described.
3. Honest by construction: sample data says it is sample data.
4. Phone first, legible always, motion optional.

## Accessibility & Inclusion

WCAG AA contrast, keyboard-operable building and map (equivalent button lists), reduced-motion path, states not conveyed by color alone.
