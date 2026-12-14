/* ==========================================================================
   dev0l.com — Interactive Instruments
   1. Creative Space Live Hub State Machine (IDLE -> SPACES -> ARMED -> COMMIT)
   2. Ember Mechanical Plate Stack (Open plate + Held Lineage Rails)
   3. App Capture Viewers (accessible keyboard + button switching)
   4. Denim Detector Live Threshold Simulator
   5. Ember Mechanical Round-Trip Simulator (case study)
   ========================================================================== */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mast = document.querySelector(".mast-shell");
if (mast && "ResizeObserver" in window) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--mast-height", mast.offsetHeight + "px");
  }).observe(mast);
}

// ── 1. Creative Space Live Hub State Machine ──
(function initCreativeHub() {
  const instrument = document.querySelector("[data-hub-instrument]");
  if (!instrument) return;

  const livePane = instrument.querySelector("[data-hub-pane='live']");
  const capturePane = instrument.querySelector("[data-hub-pane='captures']");
  const modeButtons = [...instrument.querySelectorAll("[data-hub-mode]")];
  const motionButton = instrument.querySelector("[data-motion-toggle]");
  let paused = false;
  try { paused = sessionStorage.getItem("dev0l.hub.paused") === "yes"; } catch { /* Offline storage may be unavailable. */ }
  function motionPreference() {
    motionButton.hidden = reducedMotion.matches || livePane.hidden;
    instrument.dataset.motion = paused || reducedMotion.matches ? "still" : "live";
    const label = paused ? "Resume" : "Pause";
    motionButton.setAttribute("aria-label", label + " hub motion");
    motionButton.querySelector("[data-motion-label]").textContent = label;
  }
  motionButton.addEventListener("click", () => {
    paused = !paused;
    try { sessionStorage.setItem("dev0l.hub.paused", paused ? "yes" : "no"); } catch { /* In-memory only. */ }
    motionPreference();
  });
  reducedMotion.addEventListener("change", motionPreference);
  motionPreference();
  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.hubMode;
      for (const b of modeButtons) b.setAttribute("aria-pressed", String(b === btn));
      if (livePane) livePane.hidden = mode !== "live";
      if (capturePane) capturePane.hidden = mode !== "captures";
      motionPreference();
      render();
    });
  }

  const arena = instrument.querySelector("[data-hub-arena]");
  const orb = instrument.querySelector("[data-hub-orb]");
  const stateBadge = instrument.querySelector("[data-hub-state]");
  const hudTitle = instrument.querySelector("[data-hub-title]");
  const hudSub = instrument.querySelector("[data-hub-sub]");
  const commitBtn = instrument.querySelector("[data-hub-commit]");
  const caseLink = instrument.querySelector("[data-hub-case]");
  const unwindBtn = instrument.querySelector("[data-hub-unwind]");

  if (!arena || !orb) return;

  const nodes = [...arena.querySelectorAll("[data-hub-node]")];
  const paths = [...arena.querySelectorAll("[data-circuit]")];
  const pulses = [...arena.querySelectorAll("[data-electron]")];

  let state = "SPACES"; // IDLE | SPACES | ARMED
  let armedSlug = null;
  let holdTimer = null;
  let heldTriggered = false;

  function setAccent(accent) {
    instrument.dataset.accent = accent || "cyan";
  }

  function render() {
    arena.dataset.state = state;
    const hint = { IDLE: "Show projects", SPACES: "Hide projects", ARMED: "Clear selection" };
    orb.setAttribute("aria-label", hint[state]);
    stateBadge.textContent = capturePane.hidden
      ? { IDLE: "Rest", SPACES: "Explore", ARMED: "Selected" }[state] : "Android";

    for (const n of nodes) {
      n.disabled = state === "IDLE";
      n.setAttribute("aria-hidden", String(n.disabled));
      const active = state === "ARMED" && n.dataset.slug === armedSlug;
      n.classList.toggle("active", active);
      n.setAttribute("aria-pressed", String(active));
    }
    for (const p of paths) {
      p.classList.toggle("active", state === "ARMED" && p.dataset.circuit === armedSlug);
    }
    for (const e of pulses) {
      e.classList.toggle("active", state === "ARMED" && e.dataset.electron === armedSlug);
    }

    if (state === "IDLE") {
      setAccent("cyan");
      hudTitle.textContent = "The hub is at rest";
      hudSub.textContent = "Tap the light or press Enter to reveal all five projects.";

      if (commitBtn) commitBtn.hidden = true;
      if (caseLink) caseLink.hidden = true;
      if (unwindBtn) unwindBtn.hidden = true;
    } else if (state === "SPACES") {
      setAccent("cyan");
      hudTitle.textContent = "Choose a project";
      hudSub.textContent = "Select a name to preview it. The centre light takes you back one step.";

      if (commitBtn) commitBtn.hidden = true;
      if (caseLink) caseLink.hidden = true;
      if (unwindBtn) {
        unwindBtn.hidden = false;
        unwindBtn.textContent = "Hide projects";
      }
    } else if (state === "ARMED") {
      const node = nodes.find(n => n.dataset.slug === armedSlug);
      const accent = node ? node.dataset.accent : "cyan";
      setAccent(accent);
      hudTitle.textContent = node.dataset.name;
      if (hudSub) hudSub.textContent = node.dataset.line;
      if (commitBtn) {
        commitBtn.hidden = false;
        commitBtn.classList.toggle("amber", accent === "amber");
        commitBtn.textContent = "Open plate";
        commitBtn.setAttribute("aria-label", `Open plate for ${node.dataset.name}`);
      }
      if (caseLink) {
        caseLink.hidden = false;
        caseLink.href = node.dataset.href;
        caseLink.setAttribute("aria-label", `Case study for ${node.dataset.name}`);
      }
      if (unwindBtn) {
        unwindBtn.hidden = false;
        unwindBtn.textContent = "Clear";
      }
    }
  }

  function unwind() {
    if (state === "IDLE") return;
    const previous = nodes.find(n => n.dataset.slug === armedSlug);
    const keyboard = instrument.contains(document.activeElement);
    state = previous ? "SPACES" : "IDLE";
    armedSlug = null;
    render();
    if (keyboard) (previous || orb).focus({preventScroll: true});
  }

  function commit() {
    if (state !== "ARMED" || !armedSlug) return;
    const targetSlug = armedSlug;
    state = "SPACES";
    armedSlug = null;
    render();
    if (!reducedMotion.matches && !paused) {
      orb.classList.add("burst");
      setTimeout(() => orb.classList.remove("burst"), 480);
    }
    openPlateBySlug(targetSlug, "hub");
  }

  function reveal() {
    state = "SPACES";
    orb.classList.remove("charging");
    render();
  }

  // A short tap, native button activation and a sustained press can all reveal the hub.
  function cancelHold() {
    clearTimeout(holdTimer);
    orb.classList.remove("charging");
  }
  orb.addEventListener("pointerdown", ev => {
    if (!ev.isPrimary || ev.button !== 0) return;
    heldTriggered = false;
    if (state !== "IDLE") return;
    clearTimeout(intro);
    orb.classList.add("charging");
    holdTimer = setTimeout(() => {
      heldTriggered = true;
      reveal();
    }, 420);
  });
  for (const event of ["pointerup", "pointerleave", "pointercancel", "lostpointercapture", "blur"]) {
    orb.addEventListener(event, cancelHold);
  }
  orb.addEventListener("click", event => {
    clearTimeout(intro);
    if (event.detail && heldTriggered) {
      heldTriggered = false;
      return;
    }
    if (state === "IDLE") reveal();
    else unwind();
  });

  // Node click -> arm (or double-click -> commit!)
  for (const node of nodes) {
    node.addEventListener("click", () => {
      if (state === "ARMED" && armedSlug === node.dataset.slug) {
        commit();
        return;
      }
      armedSlug = node.dataset.slug;
      state = "ARMED";
      render();
    });
  }

  if (commitBtn) commitBtn.addEventListener("click", commit);
  if (unwindBtn) unwindBtn.addEventListener("click", unwind);

  // Escape key unwinds when interacting inside the Hub
  instrument.addEventListener("keydown", event => {
    if (event.key === "Escape" && !livePane.hidden) {
      cancelHold();
      clearTimeout(intro);
      unwind();
    }
  });

  // Preserve the short first reveal. Never override a user’s choice.
  let intro;
  if (!reducedMotion.matches && !paused && !location.hash) {
    state = "IDLE";
    intro = setTimeout(reveal, 450);
  }
  render();
})();

// ── 2. Ember Mechanical Plate Stack ──
// The same fragment works when following a breadcrumb, sharing a URL or opening the files offline.
function openPlateBySlug(slug, via) {
  const stack = document.querySelector("[data-plate-stack]");
  if (!stack) return;
  const plates = [...stack.querySelectorAll("[data-plate]")];
  const target = plates.find(plate => plate.dataset.slug === slug);
  if (slug && !target) return;
  const previous = plates.find(plate => plate.dataset.open === "true");
  const shift = target && previous && Number(previous.dataset.index) < Number(target.dataset.index);
  // Settle any earlier drawer before scrolling to its neighbour.
  const instant = via !== "rail" || shift;
  if (instant) stack.classList.add("settling");
  for (const plate of plates) {
    const active = plate === target;
    plate.dataset.open = String(active);
    plate.querySelector("[data-plate-toggle]").setAttribute("aria-expanded", String(active));
    plate.querySelector("[data-plate-badge]").textContent = active ? "OPEN" : "HELD";
    const drawer = plate.querySelector(".plate-drawer");
    drawer.toggleAttribute("inert", !active);
    drawer.setAttribute("aria-hidden", String(!active));
  }
  const label = document.querySelector("[data-active-plate-label]");
  label.textContent = target ? `${target.dataset.index} · ${target.dataset.name}` : "All projects";
  if (instant) {
    void stack.offsetHeight;
    stack.classList.remove("settling");
  }
  if (via !== "fragment") {
    const hash = target ? "#" + target.id : "#projects";
    if (hash !== location.hash) history.replaceState(history.state, "", hash);
  }
  if (!target) return;
  const btn = target.querySelector("[data-plate-toggle]");
  if (via !== "rail") btn.focus({ preventScroll: true });
  const top = target.getBoundingClientRect().top;
  if (via !== "rail" || top < mast.getBoundingClientRect().bottom || top > innerHeight * .42) {
    target.scrollIntoView({block:"start", behavior: via === "fragment" || reducedMotion.matches ? "instant" : "smooth"});
  }
}

(function initPlateStack() {
  const stack = document.querySelector("[data-plate-stack]");
  if (!stack) return;
  for (const plate of stack.querySelectorAll("[data-plate]")) {
    plate.querySelector("[data-plate-toggle]").addEventListener("click", () => {
      openPlateBySlug(plate.dataset.open === "true" ? null : plate.dataset.slug, "rail");
    });
  }
  function restore() {
    if (location.hash.startsWith("#plate-")) openPlateBySlug(location.hash.slice(7), "fragment");
  }
  restore();
  window.addEventListener("hashchange", restore);
  // Back can reinstate the old scroll position after the HTML and scripts load.
  // Align the selected heading after that step and after measuring the sticky header.
  window.addEventListener("pageshow", () => {
    if (location.hash.startsWith("#plate-")) requestAnimationFrame(() => requestAnimationFrame(restore));
  });
})();

// ── 3. App Capture Frame Viewers ──
for (const viewer of document.querySelectorAll("[data-viewer]")) {
  const controls = viewer.querySelector("[data-controls]");
  if (!controls) continue;
  const buttons = [...controls.querySelectorAll("button")];
  const image = viewer.querySelector("[data-image]");
  const caption = viewer.querySelector("[data-caption-text]");
  const counter = viewer.querySelector("[data-counter]");

  function select(button) {
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    image.alt = button.dataset.alt;
    image.width = Number(button.dataset.width);
    image.height = Number(button.dataset.height);
    image.src = button.dataset.file;
    const fullSize = viewer.querySelector("[data-zoom]");
    fullSize.href = button.dataset.file;
    fullSize.setAttribute("aria-label", "Full size in a new tab. " + image.alt);
    if (caption) caption.textContent = button.dataset.caption;
    if (counter) {
      const pos = String(buttons.indexOf(button) + 1).padStart(2, "0");
      counter.textContent = `${pos} / ${String(buttons.length).padStart(2, "0")}`;
    }
  }

  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => select(button));
    button.addEventListener("keydown", event => {
      const map = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1 };
      if (!(event.key in map)) return;
      event.preventDefault();
      const next = buttons[(map[event.key] + buttons.length) % buttons.length];
      next.focus();
      select(next);
    });
  }
  controls.hidden = false;
}

// ── 4. Denim Detector Sensor Rule Simulator ──
const sensor = document.querySelector("[data-sensor]");
if (sensor) {
  const movement = sensor.querySelector("#variance");
  const light = sensor.querySelector("#light");
  const movementValue = sensor.querySelector("[data-variance-value]");
  const lightValue = sensor.querySelector("[data-light-value]");
  const result = sensor.querySelector("[data-result]");
  const tones = [...sensor.querySelectorAll("[data-tone]")];
  const next = sensor.querySelector("[data-next-message]");
  const message = sensor.querySelector("[data-message]");
  const shake = sensor.querySelector("[data-shake]");
  const drawStatus = sensor.querySelector("[data-draw-count]");
  let draws = 0;
  let tone = "humour", index = 0;
  let previousResult;

  function update() {
    const suspected = movement.valueAsNumber > 20 && light.valueAsNumber < 3;
    movementValue.textContent = movement.valueAsNumber.toFixed(2);
    lightValue.textContent = `${light.valueAsNumber.toFixed(1)} lx`;
    if (previousResult !== suspected) {
      result.textContent = suspected ? "Pocket activity suspected" : "No pocket alert";
      result.dataset.triggered = String(suspected);
      previousResult = suspected;
    }
    const lines = sensor.querySelectorAll(`[data-line="${tone}"]`);
    const line = suspected ? lines[index % lines.length].textContent : "No message. Both conditions must be true.";
    if (message.textContent !== line) message.textContent = line;
    next.disabled = shake.disabled = !suspected;
    drawStatus.textContent = suspected && draws ? "Random draw " + draws : "";
    for (const button of tones) button.setAttribute("aria-pressed", String(button.dataset.tone === tone));
  }
  tones.forEach(button => button.addEventListener("click", () => {
    draws = 0;
    tone = button.dataset.tone;
    index = 0;
    update();
  }));
  next.addEventListener("click", () => { draws = 0; index++; update(); });
  shake.addEventListener("click", () => {
    if (shake.disabled) return;
    const available = sensor.querySelectorAll(`[data-line="${tone}"]`).length;
    // The source picks independently each time. The same joke can come up twice.
    index = Math.floor(Math.random() * available);
    draws++;
    update();
    if (!reducedMotion.matches && shake.animate) {
      shake.getAnimations().filter(a => a.id === "pocket").forEach(a => a.cancel());
      shake.animate([0,-3,3,-2,2,0].map(x => ({transform: `translateX(${x}px) rotate(${x * .45}deg)`})),
        { id: "pocket", duration: 280, easing: "ease-out" });
    }
  });
  sensor.addEventListener("input", () => { draws = 0; update(); });

  sensor.addEventListener("reset", () => {
    draws = 0;
    tone = "humour";
    index = 0;
    requestAnimationFrame(update);
  });

  sensor.addEventListener("submit", ev => ev.preventDefault());
  sensor.hidden = false;
  update();
}

// ── 5. Ember Mechanical Round-Trip Simulator (Ember Case Study) ──
// The numbered buttons replay a known detour. The plates also accept free exploration.
// Only the two roots show at the split. Returning to Embers restores what was actually open.
const emberSim = document.querySelector("[data-ember-sim]");
if (emberSim) {
  const buttons = [...emberSim.querySelectorAll("[data-sim-step]")];
  const layers = [...emberSim.querySelectorAll("[data-sim-layer]")];
  const note = emberSim.querySelector("[data-sim-note]");
  const upper = emberSim.querySelector("[data-sim-rail=embers]");
  const lower = emberSim.querySelector("[data-sim-rail=sparks]");
  const item = emberSim.querySelector("[data-sim-rail=idea]");
  let remembered = "embers";

  function setStep(step, replay = false) {
    const split = step === "split";
    const inside = step === "ember" || step === "return";
    if (split || step === "embers") remembered = "embers";
    if (inside || (step === "sparks" && replay)) remembered = "ember";
    const hasItem = remembered === "ember";
    emberSim.dataset.step = step;
    const guide = buttons.find(btn => btn.dataset.simStep === step);
    for (const btn of buttons) btn.setAttribute("aria-pressed", String(btn === guide));
    const active = split ? null : inside ? "idea" : step;
    for (const layer of layers) {
      const id = layer.dataset.simLayer;
      layer.classList.toggle("active", active === id);
      if (id === "idea") {
        layer.toggleAttribute("inert", !inside);
        layer.setAttribute("aria-hidden", String(!inside));
      }
    }
    upper.querySelector(".sim-role").textContent = split ? "Open ↓" : step === "embers" ? "Split view" : inside ? "Collection ↑" : "Return ↓";
    lower.querySelector(".sim-role").textContent = step === "sparks" ? "Split view" : "Open ↑";
    emberSim.querySelector("[data-collection]").hidden = step !== "embers";
    emberSim.querySelector("[data-sparks]").hidden = step !== "sparks";
    note.textContent = step === "sparks" && !hasItem
      ? "Sparks is open. The Embers edge takes you to the collection. You haven’t opened an individual thought yet."
      : guide.dataset.note;
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const step = button.dataset.simStep;
      // A manual visit to Sparks may precede opening any item.
      const emptyReturn = step === "return" && emberSim.dataset.step === "sparks" && remembered === "embers";
      setStep(emptyReturn ? "embers" : step, true);
    });
  }
  upper.addEventListener("click", () => {
    const current = emberSim.dataset.step;
    setStep(current === "embers" ? "split" : current === "sparks" && remembered === "ember" ? "return" : "embers");
  });
  item.addEventListener("click", () => {
    upper.focus({ preventScroll: true });
    setStep("ember");
  });
  lower.addEventListener("click", () => setStep(emberSim.dataset.step === "sparks" ? "split" : "sparks"));
  setStep("split");
  emberSim.querySelector(".sim-controls").hidden = false;
  emberSim.querySelector(".sim-stage").hidden = false;
}

// A read-only comparison of two tested results, separate from the Android engine.
const comparison = document.querySelector("[data-comparison]");
if (comparison) {
  const choices = comparison.querySelectorAll("[data-requirement]");
  const results = comparison.querySelectorAll("[data-result-for]");
  function compare(choice) {
    for (const key of choices) key.setAttribute("aria-pressed", String(key.dataset.requirement === choice));
    for (const panel of results) panel.hidden = panel.dataset.resultFor !== choice;
  }
  for (const key of choices) key.addEventListener("click", () => compare(key.dataset.requirement));
  compare("documents");
  comparison.querySelector(".model-keys").hidden = false;
}

// ── 6. Illustrate what gets ignored when the pen is paused ──
const pen = document.querySelector("[data-pen]");
if (pen) {
  const keys = pen.querySelector("[data-pen-keys]");
  const buttons = [...keys.querySelectorAll("button")];
  const note = pen.querySelector("[data-pen-note]");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const key of buttons) key.setAttribute("aria-pressed", String(key === button));
      pen.dataset.moment = button.dataset.moment;
      note.textContent = button.dataset.note;
    });
  }
  keys.hidden = false;
}


// ── 7. A hand-operated tilt illustration, independent of the four guided stages ──
// Viewport angles are illustrative. As in MotionMapper, only changes of angle
// reach the pen. Pausing ends a stroke while the angle reference keeps updating.
if (pen) {
  const modes = pen.querySelector(".pen-modes");
  const help = pen.querySelector(".try-instructions");
  const manual = pen.querySelector(".manual-pen");
  const pad = pen.querySelector(".tilt-pad");
  const phone = pen.querySelector(".handset");
  const tip = pen.querySelector(".tip");
  const path = pen.querySelector(".ink");
  const pause = pen.querySelector("[data-pause-pen]");
  const reset = pen.querySelector("[data-clear-pen]");
  const status = pen.querySelector("[data-pen-status]");
  const angles = pen.querySelector("[data-angles]");
  const toggleBtns = [...modes.querySelectorAll("button")];
  const directions = { ArrowLeft:[-3,0], ArrowRight:[3,0], ArrowUp:[0,3], ArrowDown:[0,-3] };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  let roll, pitch, x, y, down, stroke, trace, drag;
  let completed = [];

  function showReading() {
    pen.dataset.lifted = String(!down);
    phone.style.setProperty("--roll", roll + "deg");
    phone.style.setProperty("--pitch", pitch + "deg");
    tip.setAttribute("cx", x);
    tip.setAttribute("cy", y);
    const label = "Roll " + Math.round(roll) + "° · Pitch " + Math.round(pitch) + "°";
    angles.textContent = label;
    const state = down ? "Drawing" : "Paused";
    pause.textContent = down ? "Pause" : "Resume";
    pen.querySelector("[data-tracking]").textContent = state;
    angles.setAttribute("aria-label", label + ". Pen at " + Math.round((x-165)/1.72) + "% across, " + Math.round((y-23)/1.14) + "% down.");
  }

  function startOver() {
    roll = pitch = 0;
    x = 251; y = 80;
    stroke = false;
    down = true;
    drag = null;
    completed = [];
    trace = "";
    path.setAttribute("d", trace);
    status.textContent = "Tilt to draw. Pause to move your hand without adding to the line.";
    showReading();
  }

  function changeAngle(nextRoll, nextPitch) {
    const prevRoll = roll, prevPitch = pitch;
    roll = clamp(nextRoll, -32, 32);
    pitch = clamp(nextPitch, -24, 24);
    if (down) {
      const px = x, py = y;
      x = clamp(x + 2.8 * (roll - prevRoll), 165, 337);
      y = clamp(y - 2.8 * (pitch - prevPitch), 23, 137);
      if (x !== px || y !== py) {
        if (!stroke) trace += "M" + px.toFixed(1) + " " + py.toFixed(1);
        stroke = true;
        trace += "L" + x.toFixed(1) + " " + y.toFixed(1);
        path.setAttribute("d", trace);
        // Keep individual path updates bounded on long, high-resolution drags.
        if (trace.length > 10000) {
          const piece = path.cloneNode();
          path.before(piece);
          completed.push(piece);
          stroke = false;
          trace = "";
        }
      }
    }
    showReading();
  }

  function selectPenMode(mode) {
    const trying = mode === "try";
    drag = null;
    pen.dataset.mode = mode;
    for (const button of toggleBtns) button.setAttribute("aria-pressed", String(button.dataset.penMode === mode));
    pen.querySelector("[data-pen-keys]").hidden = pen.querySelector("[data-pen-note]").hidden = trying;
    manual.hidden = help.hidden = !trying;
    if (trying) showReading();
    else {
      tip.setAttribute("cx", "251");
      tip.setAttribute("cy", "80");
    }
  }

  for (const button of toggleBtns) button.addEventListener("click", () => selectPenMode(button.dataset.penMode));
  pause.addEventListener("click", () => {
    stroke = false;
    down = !down;
    status.textContent = down
      ? "Only the next change of angle counts. The line you skipped stays off the page."
      : "Try tilting back. Your angle can change while the tip stays put.";
    showReading();
  });
  reset.addEventListener("click", () => {
    for (const piece of completed) piece.remove();
    startOver();
  });
  function nudge(key) {
    const [dx,dy] = directions[key];
    changeAngle(roll + dx, pitch + dy);
  }
  for (const button of manual.querySelectorAll("[data-angle]")) {
    button.addEventListener("click", () => nudge(button.dataset.angle));
  }
  pen.addEventListener("keydown", event => {
    if (manual.hidden || event.altKey || event.metaKey || event.ctrlKey || !Object.hasOwn(directions,event.key)) return;
    event.preventDefault();
    nudge(event.key);
  });
  // Keep the browser from turning a completed drag into a fling that swallows
  // the next tap. The surrounding page keeps its normal scrolling behaviour.
  function reservePad(event) {
    if (event.touches.length === 1 && event.cancelable) event.preventDefault();
  }
  for (const type of ["touchstart", "touchmove"]) {
    pad.addEventListener(type, reservePad, { passive: false });
  }
  pad.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    const rect = pad.getBoundingClientRect();
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, width:rect.width, height:rect.height };
    pad.setPointerCapture(event.pointerId);
  });
  pad.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = (event.clientX - drag.x) * 64 / drag.width;
    const dy = (event.clientY - drag.y) * 48 / drag.height;
    drag.x = event.clientX;
    drag.y = event.clientY;
    changeAngle(roll + dx, pitch - dy);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(event, e => { if (drag?.id === e.pointerId) drag = null; });
  }
  startOver();
  selectPenMode("guide");
  modes.hidden = false;
}
