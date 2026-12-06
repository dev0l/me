/* ==========================================================================
   dev0l.com — Interactive Instruments
   1. Creative Space Live Hub State Machine (IDLE -> SPACES -> ARMED -> COMMIT)
   2. Ember Mechanical Plate Stack (Open plate + Held Lineage Rails)
   3. App Capture Viewers (accessible keyboard + button switching)
   4. Denim Detector Live Threshold Simulator
   5. Ember Mechanical Round-Trip Simulator (case study)
   ========================================================================== */

// ── 1. Creative Space Live Hub State Machine ──
(function initCreativeHub() {
  const instrument = document.querySelector("[data-hub-instrument]");
  if (!instrument) return;

  const livePane = instrument.querySelector("[data-hub-pane='live']");
  const capturePane = instrument.querySelector("[data-hub-pane='captures']");
  const modeButtons = [...instrument.querySelectorAll("[data-hub-mode]")];

  for (const btn of modeButtons) {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.hubMode;
      for (const b of modeButtons) b.setAttribute("aria-pressed", String(b === btn));
      if (livePane) livePane.hidden = mode !== "live";
      if (capturePane) capturePane.hidden = mode !== "captures";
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
    if (stateBadge) stateBadge.textContent = state;

    for (const n of nodes) {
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
      if (hudTitle) hudTitle.textContent = "Hub at rest · IDLE";
      if (hudSub) hudSub.textContent = "Hold or click the orb (“The Bulb Drinks”) to fire electrons and reveal all five projects.";
      if (commitBtn) commitBtn.hidden = true;
      if (caseLink) caseLink.hidden = true;
      if (unwindBtn) unwindBtn.hidden = true;
    } else if (state === "SPACES") {
      setAccent("cyan");
      if (hudTitle) hudTitle.textContent = "Electrons energized · Choose a node";
      if (hudSub) hudSub.textContent = "Select any glowing branch to arm it, or tap the centre orb to unwind back to rest.";
      if (commitBtn) commitBtn.hidden = true;
      if (caseLink) caseLink.hidden = true;
      if (unwindBtn) {
        unwindBtn.hidden = false;
        unwindBtn.textContent = "Unwind → Idle";
      }
    } else if (state === "ARMED") {
      const node = nodes.find(n => n.dataset.slug === armedSlug);
      const accent = node ? node.dataset.accent : "cyan";
      setAccent(accent);
      if (hudTitle) hudTitle.textContent = `${node.dataset.name} · ARMED`;
      if (hudSub) hudSub.textContent = node.dataset.line;
      if (commitBtn) {
        commitBtn.hidden = false;
        commitBtn.classList.toggle("amber", accent === "amber");
        commitBtn.textContent = "Spread · Open Plate";
      }
      if (caseLink) {
        caseLink.hidden = false;
        caseLink.href = node.dataset.href;
      }
      if (unwindBtn) {
        unwindBtn.hidden = false;
        unwindBtn.textContent = "Unwind";
      }
    }
  }

  function unwind() {
    if (state === "ARMED") {
      armedSlug = null;
      state = "SPACES";
      render();
    } else if (state === "SPACES") {
      state = "IDLE";
      render();
    }
  }

  function commit() {
    if (state !== "ARMED" || !armedSlug) return;
    const targetSlug = armedSlug;
    if (stateBadge) stateBadge.textContent = "COMMIT";
    orb.classList.add("burst");
    setTimeout(() => {
      orb.classList.remove("burst");
      openPlateBySlug(targetSlug, true);
      state = "SPACES";
      armedSlug = null;
      render();
    }, 460);
  }

  // Orb press-and-hold ("The Bulb Drinks") + accessible click
  function onOrbDown(ev) {
    if (ev.type === "mousedown" && ev.button !== 0) return;
    if (state !== "IDLE") return;
    heldTriggered = false;
    orb.classList.add("charging");
    if (stateBadge) stateBadge.textContent = "CHARGING";
    holdTimer = setTimeout(() => {
      heldTriggered = true;
      orb.classList.remove("charging");
      state = "SPACES";
      render();
    }, 420);
  }

  function onOrbUp() {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    orb.classList.remove("charging");
    if (state === "IDLE" && !heldTriggered && stateBadge) {
      stateBadge.textContent = "IDLE";
    }
  }

  orb.addEventListener("mousedown", onOrbDown);
  orb.addEventListener("mouseup", onOrbUp);
  orb.addEventListener("mouseleave", onOrbUp);
  orb.addEventListener("touchstart", onOrbDown, { passive: true });
  orb.addEventListener("touchend", onOrbUp);

  orb.addEventListener("click", () => {
    if (heldTriggered) {
      heldTriggered = false;
      return;
    }
    if (state === "IDLE") {
      // Quick-tap accessibility: brief charging pulse then discover
      orb.classList.add("charging");
      setTimeout(() => {
        orb.classList.remove("charging");
        state = "SPACES";
        render();
      }, 220);
    } else {
      unwind();
    }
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
  instrument.addEventListener("keydown", ev => {
    if (ev.key === "Escape") unwind();
  });

  // Start at IDLE for a brief beat, then spark open into SPACES so visitors witness the electrons live!
  state = "IDLE";
  render();
  setTimeout(() => {
    if (state === "IDLE") {
      state = "SPACES";
      render();
    }
  }, 450);
})();

// ── 2. Ember Mechanical Plate Stack ──
function openPlateBySlug(slug, shouldScroll = false) {
  const stack = document.querySelector("[data-plate-stack]");
  if (!stack) return;
  const plates = [...stack.querySelectorAll("[data-plate]")];
  let matched = null;

  for (const plate of plates) {
    const isTarget = plate.dataset.slug === slug;
    if (isTarget) matched = plate;
    plate.dataset.open = String(isTarget);
    const btn = plate.querySelector("[data-plate-toggle]");
    const badge = plate.querySelector("[data-plate-badge]");
    if (btn) btn.setAttribute("aria-expanded", String(isTarget));
    if (badge) badge.textContent = isTarget ? "OPEN" : "HELD";
  }

  const activeLabel = document.querySelector("[data-active-plate-label]");
  if (activeLabel && matched) {
    activeLabel.textContent = `${matched.dataset.index} · ${matched.dataset.name}`;
  }

  if (shouldScroll && matched) {
    matched.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

(function initPlateStack() {
  const stack = document.querySelector("[data-plate-stack]");
  if (!stack) return;
  const plates = [...stack.querySelectorAll("[data-plate]")];

  for (const plate of plates) {
    const btn = plate.querySelector("[data-plate-toggle]");
    if (!btn) continue;
    btn.addEventListener("click", () => {
      const currentlyOpen = plate.dataset.open === "true";
      if (currentlyOpen) {
        // Collapse to neutral overview (all held)
        for (const p of plates) {
          p.dataset.open = "false";
          const b = p.querySelector("[data-plate-toggle]");
          const badge = p.querySelector("[data-plate-badge]");
          if (b) b.setAttribute("aria-expanded", "false");
          if (badge) badge.textContent = "HELD";
        }
        const activeLabel = document.querySelector("[data-active-plate-label]");
        if (activeLabel) activeLabel.textContent = "All plates held";
      } else {
        openPlateBySlug(plate.dataset.slug, false);
      }
    });
  }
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

  function update() {
    const suspected = movement.valueAsNumber > 20 && light.valueAsNumber < 3;
    movementValue.textContent = movement.valueAsNumber.toFixed(2);
    lightValue.textContent = `${light.valueAsNumber.toFixed(1)} lx`;
    result.textContent = suspected ? "Pocket activity suspected" : "No pocket alert";
    result.dataset.triggered = String(suspected);
  }
  sensor.addEventListener("input", update);
  sensor.addEventListener("reset", () => requestAnimationFrame(update));
  sensor.addEventListener("submit", ev => ev.preventDefault());
  sensor.hidden = false;
  update();
}

// ── 5. Ember Mechanical Round-Trip Simulator (Ember Case Study) ──
const emberSim = document.querySelector("[data-ember-sim]");
if (emberSim) {
  const buttons = [...emberSim.querySelectorAll("[data-sim-step]")];
  const layers = [...emberSim.querySelectorAll("[data-sim-layer]")];
  const note = emberSim.querySelector("[data-sim-note]");

  const notes = {
    split: "Split view at the Horizon Seam: Embers above, Sparks below. Catch a Spark in one step without losing either territory.",
    ember: "Opening “Idea” keeps its parent collection stacked above it as a Held Rail, while Sparks rests cleanly at the lower edge.",
    sparks: "Switching focus down to Sparks compresses the upper stack into Held Rails — order and open Ember stay preserved in memory.",
    return: "Returning to Embers reopens “Idea” immediately with its parent collection intact above it (verified on Android, 14 Oct 2026)."
  };

  function setStep(step) {
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.simStep === step));
    for (const layer of layers) {
      const id = layer.dataset.simLayer;
      let isActive = false;
      let roleText = "HELD RAIL";
      if (step === "split") {
        isActive = id === "embers" || id === "sparks";
        roleText = id === "idea" ? "CLOSED" : "SPLIT TERRITORY";
      } else if (step === "ember" || step === "return") {
        isActive = id === "idea";
        roleText = id === "idea" ? "ACTIVE PLATE" : "HELD RAIL";
      } else if (step === "sparks") {
        isActive = id === "sparks";
        roleText = id === "sparks" ? "ACTIVE PLATE" : "HELD IN STACK";
      }
      layer.classList.toggle("active", isActive);
      const roleEl = layer.querySelector(".sim-role");
      if (roleEl) roleEl.textContent = roleText;
    }
    if (note) note.textContent = notes[step] || "";
  }

  for (const b of buttons) {
    b.addEventListener("click", () => setStep(b.dataset.simStep));
  }
  setStep("ember");
}
