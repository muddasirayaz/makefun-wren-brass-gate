// main.js — boots Wren and the Brass Gate and runs the frame loop.
// Title screen, garden play, dialogue, walking and the win banner all
// live in their own modules; this file only wires them together.

import { freshState } from "./world.js";
import { drawScene, drawTitle } from "./render.js";
import { attachInput, updateWalking } from "./input.js";
import { shotScene } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let state;
let screen = "title";

if (shot) {
  const scene = shotScene(shot);
  state = scene.state;
  screen = scene.screen;
} else {
  state = freshState();
  state.startedAt = performance.now();
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

const hooks = {
  screen: () => screen,
  onAnyInput: () => {},
  announce,
  startGame: () => {
    screen = "play";
    state.startedAt = performance.now();
    announce("Wren stands in the observatory garden. Talk to Tilda by the fountain.");
  },
  restart: () => {
    // Reset in place so the input handlers keep pointing at live state.
    Object.assign(state, freshState());
    state.startedAt = performance.now();
    screen = "play";
    announce("A new evening in the garden. Talk to Tilda by the fountain.");
  },
};

attachInput(canvas, state, hooks);

let last = performance.now();
let shotFrames = 0;

function frame(now) {
  const dt = Math.min(50, now - last);
  last = now;
  if (screen === "play" && !shot) {
    updateWalking(state, dt);
    if (state.flags.won && !state.wonAt) state.wonAt = now;
  }
  if (screen === "title") drawTitle(ctx, state, now);
  else drawScene(ctx, state, now);
  if (shot) {
    // Hold the scene across several frames so a headless screenshot
    // captures a fully composited canvas, then keep redrawing gently.
    shotFrames += 1;
    if (shotFrames > 6) {
      // Freeze time-based twinkle for a stable capture after warm-up.
      drawScene(ctx, state, 5000);
      if (screen === "title") drawTitle(ctx, state, 5000);
    }
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
