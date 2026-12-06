# dev0l.com — Signature Portfolio ("The Hearth & The Circuit")

This edition of Marcus Mobark's portfolio fuses the two defining interaction languages from PIA14:

1. **Creative Space Interactive Hub State Menu** (Hero):
   - A live SVG circuit-and-orb state machine (`IDLE` → `CHARGING` → `SPACES` → `ARMED` → `COMMIT`) with traveling electrons, *"The Bulb Drinks"* inward charging animation on press-and-hold, single-step unwinding on centre-orb click or `Escape`, and a radial burst transition that slides directly into the chosen project's plate.
   - Includes a live toggle to switch between the **Live Hub** and the authentic **Android App Captures** (`At rest`, `Open hub`, `Re-Ember`).
2. **Ember Mechanical Plate Stack** (Selected Work):
   - Anchored beneath Ember's glowing **Horizon Seam**, all five projects (**Creative Space**, **Ember**, **Denim Detector**, **Trapp for iOS**, **The Original Portfolio**) live as stacked obsidian-and-brass plates.
   - Opening a plate reveals its connected sub-plate bar and interior showcase while the remaining projects stay visible above and below as **Held Lineage Rails** — preserving stack order and context.

## Build & Deploy

- Run `node portfolio/build.mjs` from `dev0l-portfolio-signature/` (zero external npm dependencies; standard Node ESM only).
- Open `dist/index.html` directly in any browser or deploy `dist/` straight to the `gh-pages` branch of `dev0l/me`.
- Preserves `dist/CNAME`, `dist/ember/privacy/`, all historical redirect pages (`work.html`, `about.html`, `contact.html`, `resume.html`), and bundles the Creative Space Examination Report PDF at `dist/reports/Creative-Space-Examination-Report-Marcus-Mobark.pdf`.
