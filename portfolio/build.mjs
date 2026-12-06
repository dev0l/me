import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { projects, hubFrames, reportPath } from "./content.mjs";

const output = fileURLToPath(new URL("../dist/", import.meta.url));
const github = "https://github.com/dev0l";
const linkedIn = "https://se.linkedin.com/in/marcus-mobark-43358386";
const projectHref = slug => `projects/${slug}.html`;
const escape = value => String(value).replace(/[&<>"']/g, ch => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[ch]);

function frameViewer({ frames, title, base, look, initial = 0 }) {
  const current = frames[initial];
  const media = `${base}folio/media/`;
  const counter = `${String(initial + 1).padStart(2, "0")} / ${String(frames.length).padStart(2, "0")}`;
  const controls = frames.length > 1
    ? `<div class="frame-controls" data-controls hidden role="group" aria-label="${escape(title)} screen selection">
        ${frames.map((f, i) => `<button type="button" data-file="${escape(media + f.file)}" data-alt="${escape(f.alt)}" data-caption="${escape(f.caption)}" data-width="${f.width}" data-height="${f.height}" aria-pressed="${i === initial}">${escape(f.label)}</button>`).join("")}
      </div>`
    : "";
  return `<figure class="viewer ${look}" data-viewer>
    <div class="instrument">
      <div class="instrument-head">
        <span><i class="aperture" aria-hidden="true"></i>${escape(title)}</span>
        ${frames.length > 1 ? `<span class="counter" data-counter aria-hidden="true">${counter}</span>` : ""}
      </div>
      <div class="view-stage">
        <img class="view-image" data-image src="${escape(media + current.file)}" alt="${escape(current.alt)}" width="${current.width}" height="${current.height}">
      </div>
      ${controls}
    </div>
    <figcaption><span class="capture-label">App capture</span><span aria-live="polite" aria-atomic="true" data-caption-text>${escape(current.caption)}</span></figcaption>
  </figure>`;
}

function liveHubInstrument() {
  // Angular circuit traces from center (240, 192) to the 5 nodes
  const circuitCoords = {
    "creative-space": "M240 192 L212 152 L176 154 L106 88",
    "trapp": "M240 192 L268 152 L306 152 L374 88",
    "denim-detector": "M240 192 L214 234 L168 238 L106 286",
    "ember": "M240 192 L268 234 L314 238 L374 286",
    "original-portfolio": "M240 192 L240 264 L240 338"
  };

  const circuitSvgs = projects.map(p => {
    const d = circuitCoords[p.slug];
    return `<path class="circuit-path ${p.accent}" data-circuit="${p.slug}" d="${d}" />
            <path class="electron-pulse ${p.accent}" data-electron="${p.slug}" d="${d}" />`;
  }).join("\n");

  const nodeButtons = projects.map(p => `
    <button type="button"
      class="hub-node ${p.accent}"
      data-hub-node
      data-pos="${p.hubPos}"
      data-slug="${p.slug}"
      data-name="${escape(p.name)}"
      data-accent="${p.accent}"
      data-line="${escape(p.line)}"
      data-href="${projectHref(p.slug)}"
      aria-pressed="false">
      <span class="n-dot" aria-hidden="true"></span>${escape(p.shortLabel)}
    </button>`).join("");

  const captures = frameViewer({
    frames: hubFrames,
    title: "Creative Space · Android Captures",
    base: "",
    look: "hero-captures",
    initial: 1
  });

  return `<div class="hub-instrument" data-hub-instrument data-accent="cyan">
    <div class="hub-topbar">
      <span class="hub-status-wrap">
        <span class="pulse-dot" aria-hidden="true"></span>
        <span>Hub State</span>
        <span class="state-pill" data-hub-state>SPACES</span>
      </span>
      <div class="mode-tabs" role="group" aria-label="Hub view mode">
        <button type="button" data-hub-mode="live" aria-pressed="true">Live Hub</button>
        <button type="button" data-hub-mode="captures" aria-pressed="false">App Captures</button>
      </div>
    </div>

    <div data-hub-pane="live">
      <div class="hub-arena" data-hub-arena data-state="SPACES">
        <svg class="hub-circuits" viewBox="0 0 480 408" preserveAspectRatio="none" aria-hidden="true">
          ${circuitSvgs}
        </svg>

        <button type="button" class="hub-orb-btn" data-hub-orb aria-label="Creative Space hub orb: hold or click to discover, click to unwind">
          <span class="orb-ring" aria-hidden="true"></span>
          <span class="orb-ring r2" aria-hidden="true"></span>
          <span class="orb-core" aria-hidden="true"></span>
        </button>

        ${nodeButtons}

        <div class="hub-idle-hint">Hold or click light to discover projects</div>
      </div>

      <div class="hub-hud">
        <div class="hub-hud-copy">
          <strong data-hub-title>Electrons energized · Choose a node</strong>
          <span data-hub-sub>Select any glowing branch to arm it, or tap the centre orb to unwind.</span>
        </div>
        <div class="hub-hud-actions">
          <button type="button" class="hud-btn subtle" data-hub-unwind>Unwind → Idle</button>
          <button type="button" class="hud-btn" data-hub-commit hidden>Spread · Open Plate</button>
          <a class="hud-btn subtle" data-hub-case href="${projectHref("creative-space")}" hidden>Case Study →</a>
        </div>
      </div>
    </div>

    <div data-hub-pane="captures" hidden style="padding: 1rem;">
      ${captures}
    </div>
  </div>`;
}

function mechanicalPlateStack() {
  return projects.map((p, i) => {
    const isOpen = i === 0;
    const thumbFile = p.slug === "creative-space"
      ? "cs-logo.png"
      : p.slug === "ember"
      ? "ember-logo.png"
      : p.cover;
    const primaryCta = p.slug === "creative-space"
      ? `<a class="btn cyan" href="${projectHref(p.slug)}">Open Case Study &rarr;</a>
         <a class="btn ghost" href="${reportPath}" target="_blank" rel="noopener">Examination Report (PDF)</a>`
      : p.slug === "ember"
      ? `<a class="btn amber" href="${projectHref(p.slug)}">Open Case Study &rarr;</a>
         <a class="btn ghost" href="ember/privacy/index.html">Privacy Policy</a>`
      : p.slug === "trapp"
      ? `<a class="btn cyan" href="${projectHref(p.slug)}">Open Case Study &rarr;</a>
         <a class="btn ghost" href="${escape(p.sources[0][1])}" target="_blank" rel="noopener">App Store</a>`
      : `<a class="btn cyan" href="${projectHref(p.slug)}">Open Case Study &rarr;</a>`;

    return `<article class="mech-plate" data-plate data-slug="${p.slug}" data-index="${p.index}" data-name="${escape(p.name)}" data-accent="${p.accent}" data-open="${isOpen}">
      <button type="button" class="plate-rail" data-plate-toggle aria-expanded="${isOpen}">
        <span class="plate-idx"><span class="rail-dot" aria-hidden="true"></span>${p.index}</span>
        <span class="thumb thumb-${p.visual}" aria-hidden="true"><img src="folio/media/${thumbFile}" alt=""></span>
        <span class="rail-title">
          <strong>${escape(p.name)}</strong>
          <span>${escape(p.line)}</span>
        </span>
        <span class="rail-meta">
          <b>${escape(p.platform)}</b>
          ${escape(p.outcome)}
        </span>
        <span class="plate-status-badge" data-plate-badge>${isOpen ? "OPEN" : "HELD"}</span>
      </button>

      <div class="plate-drawer">
        <div class="plate-drawer-inner">
          <div class="sub-plate-bar">
            <div class="stack-pills">${p.stack.map(s => `<span>${escape(s)}</span>`).join("")}</div>
            <span class="mono-meta" style="color: var(--muted);">${escape(p.category)} &middot; ${escape(p.year)}</span>
          </div>
          <div class="plate-interior">
            <div class="plate-preview-frame">
              <img src="folio/media/${p.cover}" alt="${escape(p.coverAlt)}">
            </div>
            <div class="plate-copy">
              <p class="plate-dek">${escape(p.dek)}</p>
              <ul class="plate-bullets">
                ${p.plateHighlights.map(h => `<li>${escape(h)}</li>`).join("")}
              </ul>
              <div class="plate-actions">
                ${primaryCta}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>`;
  }).join("\n");
}

function documentPage({ title, description, base, body, route = "", social = "creative-hub-spaces.webp" }) {
  const home = base + "index.html";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#0B0E10">
  <link rel="canonical" href="https://www.dev0l.com/${route}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://www.dev0l.com/folio/media/${social}">
  <link rel="icon" href="${base}folio/mark.png" type="image/png">
  <link rel="stylesheet" href="${base}folio/site.css">
  <script src="${base}folio/site.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="mast-shell">
    <header class="mast wrap">
      <a class="brand" href="${home}" aria-label="dev0l home"><i class="mark" aria-hidden="true"><b></b><b></b><b></b></i>dev0l<span class="brand-period">.</span></a>
      <span class="byline"><strong>Marcus Mobark</strong><span>Mobile &amp; interaction developer</span></span>
      <nav aria-label="Main navigation">
        <a href="${home}#projects">Plate Stack</a>
        <a href="${home}#approach">Approach</a>
        <a href="${base}${reportPath}" target="_blank" rel="noopener">Degree Report</a>
        <a class="contact-nav" href="#contact">Contact</a>
      </nav>
    </header>
  </div>
  <main id="main" tabindex="-1">${body}</main>
  <footer id="contact">
    <div class="wrap foot-grid">
      <div>
        <p class="overline amber"><span class="pulse-dot amber" aria-hidden="true"></span>Hand on Hearth &middot; Contact</p>
        <h2>Get in touch<span class="accent-stop">.</span></h2>
        <p class="foot-sub">Marcus Mobark &middot; Mobile &amp; web developer in Sweden (PIA14, Malmö Yrkeshögskola)</p>
      </div>
      <div class="contact-list">
        <a class="email" href="mailto:marcus.mobark@gmail.com">marcus.mobark@gmail.com</a>
        <div>
          <a href="${github}" target="_blank" rel="noopener">GitHub</a>
          <a href="${linkedIn}" target="_blank" rel="noopener">LinkedIn</a>
          <a href="${base}ember/privacy/index.html">Ember Privacy</a>
        </div>
      </div>
    </div>
    <div class="wrap foot-base">
      <span>&copy; 2026 Marcus Mobark &middot; dev0l</span>
      <a href="${home}">dev0l.com</a>
    </div>
  </footer>
</body>
</html>`;
}

function homePage() {
  const body = `<div class="wrap">
    <section class="hero" aria-labelledby="featured-title">
      <div class="hero-copy">
        <p class="overline"><span class="pulse-dot" aria-hidden="true"></span>Interaction &amp; Mobile Engineering &middot; 2019&ndash;2026</p>
        <h1 id="featured-title">Motion, <em>Circuits</em> &amp; <span class="ember-word">Plates</span>.</h1>
        <p class="hero-dek">I design and build tactile mobile instruments where movement, state, and continuity stay visible. Explore the live <strong>Creative Space Hub</strong> here, or slide through the <strong>Ember Mechanical Plate Stack</strong> below.</p>
        <div class="hero-actions">
          <a class="btn cyan" href="#projects">Explore Plate Stack</a>
          <a class="btn ghost" href="${reportPath}" target="_blank" rel="noopener">Read Creative Space Report (PDF)</a>
        </div>
        <div class="dual-legend">
          <div class="legend-chip cyan">
            <strong><span class="pulse-dot" aria-hidden="true"></span>Hub State Menu</strong>
            <span>Hold or tap the orb to energize paths, click a node to arm, spread to commit.</span>
          </div>
          <div class="legend-chip amber">
            <strong><span class="pulse-dot amber" aria-hidden="true"></span>Mechanical Plates</strong>
            <span>Open any project plate below while held rails keep your stack order visible.</span>
          </div>
        </div>
      </div>
      ${liveHubInstrument()}
    </section>

    <div class="horizon-labels" aria-hidden="true">
      <span>&uarr; INTERACTIVE HUB TERRITORY</span>
      <span class="center-seam">HORIZON SEAM &middot; CONTINUITY</span>
      <span>MECHANICAL PLATE STACK &darr;</span>
    </div>
    <div class="horizon-divider" aria-hidden="true"></div>

    <section id="projects" class="work-section" aria-labelledby="work-title">
      <div class="section-heading">
        <div>
          <p class="overline amber"><span class="pulse-dot amber" aria-hidden="true"></span>Ember Plate Navigation &middot; 5 Projects</p>
          <h2 id="work-title">Selected work.</h2>
        </div>
        <span class="plate-stage-hint">Active plate: <strong data-active-plate-label>01 &middot; Creative Space</strong></span>
      </div>

      <div class="plate-stack" data-plate-stack>
        ${mechanicalPlateStack()}
      </div>
    </section>
  </div>

  <section id="approach" class="approach" aria-labelledby="approach-title">
    <div class="wrap approach-grid">
      <div>
        <p class="overline"><span class="pulse-dot" aria-hidden="true"></span>Development notes</p>
        <h2 id="approach-title">How I<br><em>work.</em></h2>
        <p class="approach-sub">Every prototype begins with something I can feel and observe directly on the device — then map cleanly into deterministic state.</p>
      </div>
      <div class="method-cards">
        <article class="method-card">
          <div class="m-num">01 / OBSERVABILITY</div>
          <h3>Start with something I can observe.</h3>
          <p>For Denim Detector, that meant putting the light level and the movement reading on screen together. I could change one condition and see why the alert appeared.</p>
          <a class="text-link" href="${projectHref("denim-detector")}#rule">Try the sensor rule &rarr;</a>
        </article>
        <article class="method-card">
          <div class="m-num">02 / STATE GRAMMAR</div>
          <h3>Draw the transitions.</h3>
          <p>In Creative Space, two states looked like one in the menu code. Mapping what a person could see gave me a way to distinguish opening a space from selecting a tool.</p>
          <a class="text-link" href="${projectHref("creative-space")}#decision">Read the design decision &rarr;</a>
        </article>
        <article class="method-card">
          <div class="m-num">03 / CONTINUITY</div>
          <h3>Test the way back.</h3>
          <p>In Ember, arriving at the right screen was half the test. The other half was switching to Sparks and returning to the same thought, with its place in the collection intact.</p>
          <a class="text-link amber" href="${projectHref("ember")}#plate-sim">Try the round-trip plate test &rarr;</a>
        </article>
      </div>
    </div>
  </section>`;

  return documentPage({
    title: "Marcus Mobark — dev0l | Mobile & Interaction Developer",
    description: "Explore Marcus Mobark’s mobile and web projects through an interactive Creative Space Hub and Ember Mechanical Plate Stack.",
    base: "",
    body
  });
}

function detectorRule() {
  return `<section class="sensor" id="rule">
    <p class="overline" style="color: #FF8E98;">Interactive example</p>
    <h2>Try the detector rule</h2>
    <p>Change the two readings. The default rule flags a sample when movement variance is above 20 and light is below 3 lx. These controls simulate readings from the prototype.</p>
    <form data-sensor hidden>
      <div class="range-row">
        <label for="variance">Movement variance (threshold &gt; 20)</label>
        <output for="variance" data-variance-value>100.64</output>
        <input type="range" id="variance" min="0" max="140" step="0.01" value="100.64">
      </div>
      <div class="range-row">
        <label for="light">Ambient light (threshold &lt; 3 lx)</label>
        <output for="light" data-light-value>2.9 lx</output>
        <input type="range" id="light" min="0" max="12" step="0.1" value="2.9">
      </div>
      <div class="rule-bottom">
        <output class="rule-result" data-result aria-live="polite">Pocket activity suspected</output>
        <button type="reset">Restore capture</button>
      </div>
    </form>
  </section>`;
}

function emberRoundTripSim() {
  return `<section class="ember-sim" id="plate-sim" data-ember-sim>
    <p class="overline amber"><span class="pulse-dot amber" aria-hidden="true"></span>Interactive Plate Continuity Demo</p>
    <h2>Step through the 14 October return journey</h2>
    <p>In Ember, switching territories never destroys your stack. Click the four stages below to watch how an open Ember (“Idea”) stays held in order when visiting Sparks and reopens immediately on return.</p>
    <div class="sim-controls" role="group" aria-label="Ember round-trip stages">
      <button type="button" data-sim-step="split" aria-pressed="false">1. Split Horizon</button>
      <button type="button" data-sim-step="ember" aria-pressed="true">2. Open “Idea”</button>
      <button type="button" data-sim-step="sparks" aria-pressed="false">3. Switch to Sparks</button>
      <button type="button" data-sim-step="return" aria-pressed="false">4. Return to Embers</button>
    </div>
    <div class="sim-stage">
      <div class="sim-layer" data-sim-layer="embers"><span>01 &middot; Embers Collection (Upper Territory)</span><span class="sim-role">HELD RAIL</span></div>
      <div class="sim-layer active" data-sim-layer="idea"><span>02 &middot; Open Ember: “Idea” (Inquiry &amp; Context)</span><span class="sim-role">ACTIVE PLATE</span></div>
      <div class="sim-layer" data-sim-layer="sparks"><span>03 &middot; Sparks Tray (Lower Territory &middot; Quick Capture)</span><span class="sim-role">HELD RAIL</span></div>
    </div>
    <p class="sim-note" data-sim-note></p>
  </section>`;
}

function projectPage(p) {
  const base = "../";
  let feature;
  if (p.slug === "creative-space") {
    feature = frameViewer({ frames: hubFrames, title: "Creative Space · Hub State", base, look: "case-viewer", initial: 1 });
  } else if (p.visual === "archive") {
    feature = `<figure class="archive-cover"><div class="archive-art"><img src="../folio/media/${p.cover}" alt="${escape(p.gallery[0].alt)}" width="960" height="768"><img class="old-mark" src="../folio/media/portfolio-2019-logo.png" alt="The original dev0l mark" width="81" height="63"></div><figcaption>Original home page background and mark, 2019.</figcaption></figure>`;
  } else {
    feature = frameViewer({ frames: p.gallery, title: p.slug === "denim-detector" ? "Sensor alert" : p.name, base, look: `case-viewer ${p.visual}` });
  }

  const records = p.sections.map((s, i) => `
    <section class="story-section" id="${s.id}">
      <p class="overline ${p.accent === "amber" ? "amber" : ""}">${["01 / Starting point", "02 / Development decision", "03 / Outcome"][i]}</p>
      <h2>${escape(s.title)}</h2>
      <p>${escape(s.text)}</p>
    </section>`).join("");

  const hasSources = p.sources.length > 0 || p.slug === "creative-space";
  const sources = hasSources
    ? `<section class="sources">
        <p class="overline">Verification &amp; Code</p>
        <h2>Source material</h2>
        <ul>
          ${p.slug === "creative-space" ? `<li><a class="text-link" href="../${reportPath}" target="_blank" rel="noopener">Read the Creative Space examination report (PDF)</a></li>` : ""}
          ${p.sources.map(([label, url]) => `<li><a class="text-link ${p.accent === "amber" ? "amber" : ""}" href="${escape(url)}" ${url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${escape(label)}</a></li>`).join("")}
        </ul>
      </section>`
    : "";

  const related = p.related.map(rel => {
    const next = projects.find(item => item.slug === rel.slug);
    return `<a class="related-link" href="${next.slug}.html"><span>${escape(rel.line)}</span><strong>${escape(next.name)} &rarr;</strong></a>`;
  }).join("");

  const earlyGallery = p.slug === "creative-space"
    ? `<section class="early-gallery story-section"><p class="overline">Course hand-in</p><h2>${p.galleryTitle}</h2><p style="margin-bottom: 1rem;">${p.galleryNote}</p>${frameViewer({ frames: p.gallery, title: "Drawing menu", base, look: "early" })}</section>`
    : "";

  const heroButtons = p.slug === "creative-space"
    ? `<div class="case-actions"><a class="btn cyan" href="../${reportPath}" target="_blank" rel="noopener">Read Examination Report (PDF)</a></div>`
    : p.slug === "trapp"
    ? `<div class="case-actions"><a class="btn cyan" href="${p.sources[0][1]}" target="_blank" rel="noopener">View on the App Store</a></div>`
    : p.slug === "ember"
    ? `<div class="case-actions"><a class="btn amber" href="#plate-sim">Try Plate Round-Trip Demo</a><a class="btn ghost" href="../ember/privacy/index.html">Ember Privacy Policy</a></div>`
    : "";

  const body = `<div class="wrap">
    <p class="crumb"><a href="../index.html#projects">Plate Stack</a><span aria-hidden="true">/</span>${escape(p.name)}</p>
    <section class="case-hero">
      <div>
        <p class="overline ${p.accent === "amber" ? "amber" : ""}"><span class="pulse-dot ${p.accent === "amber" ? "amber" : ""}" aria-hidden="true"></span>${escape(p.category)} / ${escape(p.platform)}</p>
        <h1>${escape(p.name)}<span style="color: ${p.accent === "amber" ? "var(--amber)" : "var(--cyan)"};">.</span></h1>
        <p class="case-dek">${escape(p.dek)}</p>
        <div class="case-meta">
          <span class="overline">Built with</span><span>${p.stack.map(escape).join(" &middot; ")}</span>
          <span class="overline">Outcome</span><span>${escape(p.outcome)}</span>
        </div>
        ${heroButtons}
      </div>
      ${feature}
    </section>

    <div class="reading">
      <aside>
        <nav aria-label="On this project">
          <p class="overline">On this page</p>
          <a href="#origin">Starting point</a>
          <a href="#decision">Development decision</a>
          <a href="#outcome">Outcome</a>
          ${p.slug === "denim-detector" ? '<a href="#rule">Try the sensor rule</a>' : ""}
          ${p.slug === "ember" ? '<a href="#plate-sim">Plate round-trip demo</a>' : ""}
          ${hasSources ? '<a href="#source-material">Source material</a>' : ""}
        </nav>
      </aside>
      <div class="story">
        ${records}
        ${earlyGallery}
        ${p.slug === "denim-detector" ? detectorRule() : ""}
        ${p.slug === "ember" ? emberRoundTripSim() : ""}
        ${sources ? `<div id="source-material">${sources}</div>` : ""}
      </div>
    </div>

    <section class="related">
      <p class="overline">Connected work</p>
      <div class="related-grid">${related}</div>
    </section>
  </div>`;

  return documentPage({
    title: `${p.name} — Marcus Mobark | dev0l`,
    description: p.line,
    base,
    route: projectHref(p.slug),
    social: p.cover,
    body
  });
}

await mkdir(path.join(output, "projects"), { recursive: true });
await writeFile(path.join(output, "index.html"), homePage());
for (const p of projects) {
  await writeFile(path.join(output, projectHref(p.slug)), projectPage(p));
}
for (const [file, fragment, label] of [
  ["work.html", "projects", "Selected work"],
  ["about.html", "approach", "How I work"],
  ["contact.html", "contact", "Contact Marcus"],
  ["resume.html", "projects", "Marcus Mobark’s portfolio"]
]) {
  const url = `index.html#${fragment}`;
  await writeFile(
    path.join(output, file),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${label} — dev0l</title><meta http-equiv="refresh" content="0; url=${url}"><link rel="canonical" href="https://www.dev0l.com/#${fragment}"></head><body><p><a href="${url}">${label}</a></p></body></html>`
  );
}
console.log("Built dev0l signature portfolio into", output);
