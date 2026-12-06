// input.js — mouse and keyboard: click to walk, click to use.
// Walking answers at once (Wren turns and strides toward the click),
// and the hovered hotspot names its verb so the cursor says what answers back.

import { hotspotAt, clampToPath, useHotspot, toggleSelect } from "./world.js";
import { inventoryRects } from "./render.js";
import { advanceDialogue, chooseReply, choiceAt } from "./dialogue.js";

export function attachInput(canvas, state, hooks) {
  const toScene = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height),
    };
  };

  canvas.addEventListener("pointermove", (ev) => {
    const p = toScene(ev);
    state.mouse = p;
    state.hover = state.dialogue ? null : hotspotAt(state, p.x, p.y);
    canvas.style.cursor = state.hover ? "pointer" : "default";
  });

  canvas.addEventListener("pointerdown", (ev) => {
    const p = toScene(ev);
    hooks.onAnyInput();
    if (hooks.screen() === "title") { hooks.startGame(); return; }
    if (state.flags.won) {
      if (p.x >= 530 && p.x <= 750 && p.y >= 404 && p.y <= 452) hooks.restart();
      return;
    }
    // dialogue first: choices, then advance
    if (state.dialogue) {
      const ci = choiceAt(state, p.x, p.y);
      if (ci >= 0) chooseReply(state, ci);
      else advanceDialogue(state);
      return;
    }
    // inventory strip: select / deselect an item
    for (const r of inventoryRects(state)) {
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        toggleSelect(state, r.item);
        hooks.announce(describeSelection(state));
        return;
      }
    }
    // hotspot: walk there, then use it on arrival
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      const dest = clampToPath(h.walk);
      state.wren.tx = dest.x; state.wren.ty = dest.y;
      state.pendingHotspot = h.id;
      return;
    }
    // plain ground: just walk
    const dest = clampToPath(p);
    state.wren.tx = dest.x; state.wren.ty = dest.y;
    state.pendingHotspot = null;
  });

  window.addEventListener("keydown", (ev) => {
    hooks.onAnyInput();
    if (hooks.screen() === "title" && (ev.key === "Enter" || ev.key === " ")) { hooks.startGame(); return; }
    if (state.flags.won && (ev.key === "r" || ev.key === "R")) { hooks.restart(); return; }
    if (state.dialogue) {
      if (ev.key === "1") chooseReply(state, 0);
      else if (ev.key === "2") chooseReply(state, 1);
      else if (ev.key === " " || ev.key === "Enter") advanceDialogue(state);
      else if (ev.key === "Escape") state.dialogue = null;
      return;
    }
    const step = 46;
    const w = state.wren;
    if (ev.key === "ArrowLeft" || ev.key === "a") w.tx = Math.max(60, w.tx - step);
    else if (ev.key === "ArrowRight" || ev.key === "d") w.tx = Math.min(1220, w.tx + step);
    else if (ev.key === "ArrowUp" || ev.key === "w") w.ty = Math.max(470, w.ty - step * 0.5);
    else if (ev.key === "ArrowDown" || ev.key === "s") w.ty = Math.min(630, w.ty + step * 0.5);
    else if (ev.key === "Enter") {
      // use the nearest hotspot to Wren
      let best = null, bestD = 1e9;
      for (const h of [state.hover].filter(Boolean)) { best = h; bestD = 0; }
      if (!best) {
        // fall back to any hotspot whose walk point is close
        state.pendingHotspot = null;
      }
      if (best) {
        const dest = clampToPath(best.walk);
        w.tx = dest.x; w.ty = dest.y; state.pendingHotspot = best.id;
      }
    }
  });
}

function describeSelection(state) {
  if (!state.selected) return "Nothing selected.";
  return `Selected. Click where to use it.`;
}

// Called each frame: stride toward the target, fire the pending hotspot on arrival.
export function updateWalking(state, dtMs) {
  const w = state.wren;
  const dx = w.tx - w.x, dy = w.ty - w.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    w.walking = false;
    if (state.pendingHotspot) {
      const id = state.pendingHotspot;
      state.pendingHotspot = null;
      const result = useHotspot(state, id);
      if (result && result.dialogue) state.dialogue = result.dialogue;
      if (state.flags.won && !state.wonAt) state.wonAt = performance.now();
    }
    return;
  }
  w.walking = true;
  w.face = dx >= 0 ? 1 : -1;
  const speed = 0.32 * dtMs; // pixels per frame-ish; brisk, never leaves you waiting
  const move = Math.min(dist, speed);
  w.x += (dx / dist) * move;
  w.y += (dy / dist) * move * 0.55;
  w.step += dtMs * 0.02;
}
