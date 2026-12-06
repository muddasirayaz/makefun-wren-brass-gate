// render.js — paints the moonlit garden, the people and the interface.
// Everything is drawn with canvas shapes and gradients: no image files,
// so the game loads offline from its own folder.

import { VIEW, HOTSPOTS, ITEMS } from "./world.js";

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon);
  g.addColorStop(0, "#101736"); g.addColorStop(0.6, "#1d2a5e"); g.addColorStop(1, "#3a4a8a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.horizon);
  // stars (fixed pseudo-random field, twinkles with t)
  ctx.fillStyle = "#dfe8ff";
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % VIEW.w, y = (i * 97) % 300;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.001 + i));
    ctx.globalAlpha = a * 0.8;
    ctx.fillRect(x, y, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
  }
  ctx.globalAlpha = 1;
  // moon with halo — the scene's focal light
  const halo = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 190);
  halo.addColorStop(0, "rgba(240,244,255,0.55)"); halo.addColorStop(1, "rgba(240,244,255,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(1080, 110, 190, 0, 7); ctx.fill();
  ctx.fillStyle = "#f4f6ff"; ctx.beginPath(); ctx.arc(1080, 110, 46, 0, 7); ctx.fill();
  ctx.fillStyle = "#d9e0f5";
  ctx.beginPath(); ctx.arc(1062, 96, 9, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(1096, 128, 7, 0, 7); ctx.fill();
}

function observatory(ctx) {
  // dome silhouette behind the gate: the destination, lit slit
  ctx.fillStyle = "#232c52";
  ctx.fillRect(930, 250, 300, 190);
  ctx.beginPath(); ctx.arc(1080, 252, 150, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#2e3a6b"; ctx.fillRect(1068, 104, 24, 130);
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(1074, 112, 12, 90);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(980, 330, 26, 34); ctx.fillRect(1150, 330, 26, 34);
  ctx.fillStyle = "#1a2247";
  ctx.beginPath(); ctx.moveTo(930, 440); ctx.lineTo(1230, 440); ctx.lineTo(1230, 452); ctx.lineTo(930, 452); ctx.fill();
}

function ground(ctx) {
  const g = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  g.addColorStop(0, "#2c4a3e"); g.addColorStop(1, "#16281f");
  ctx.fillStyle = g; ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);
  // stone path Wren walks on
  ctx.fillStyle = "#5a6070";
  ctx.beginPath();
  ctx.moveTo(40, 640); ctx.lineTo(1240, 640); ctx.lineTo(1180, 500); ctx.lineTo(120, 500);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b7182";
  for (let i = 0; i < 14; i++) {
    const x = 110 + i * 82, y = 540 + (i % 3) * 30;
    ctx.beginPath(); ctx.ellipse(x, y, 34, 12, 0, 0, 7); ctx.fill();
  }
  // flower beds
  for (const [x, c] of [[180, "#e88bb0"], [820, "#f2c14e"], [1120, "#9db4ff"]]) {
    ctx.fillStyle = "#22402f"; ctx.fillRect(x - 70, 452, 140, 26);
    ctx.fillStyle = c;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x - 55 + i * 18, 458, 5, 0, 7); ctx.fill(); }
  }
}

function fountain(ctx, t, specsFished) {
  const cx = 420, cy = 520;
  ctx.fillStyle = "#8b93a8"; ctx.beginPath(); ctx.ellipse(cx, cy + 40, 130, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#aab2c6"; ctx.beginPath(); ctx.ellipse(cx, cy + 30, 122, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3f7fbf"; ctx.beginPath(); ctx.ellipse(cx, cy + 28, 108, 25, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#7db6e8";
  for (let i = 0; i < 5; i++) {
    const w = 30 + i * 16 + Math.sin(t * 0.004 + i) * 4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 28, w, w * 0.22, 0, 0, 7); ctx.globalAlpha = 0.25; ctx.fill();
  }
  ctx.globalAlpha = 1;
  // central spout with falling water
  ctx.fillStyle = "#9aa3ba"; ctx.fillRect(cx - 9, cy - 60, 18, 90);
  ctx.beginPath(); ctx.arc(cx, cy - 64, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(160,210,255,0.85)"; ctx.lineWidth = 3;
  for (const dx of [-38, -14, 14, 38]) {
    ctx.beginPath(); ctx.moveTo(cx, cy - 70);
    ctx.quadraticCurveTo(cx + dx, cy - 95, cx + dx * 1.7, cy + 26); ctx.stroke();
  }
  // lily pads + the glint of lost spectacles
  ctx.fillStyle = "#3f8f5f";
  ctx.beginPath(); ctx.ellipse(cx - 60, cy + 34, 20, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 66, cy + 22, 16, 6, 0, 0, 7); ctx.fill();
  if (!specsFished) {
    const tw = 0.5 + 0.5 * Math.sin(t * 0.006);
    ctx.fillStyle = `rgba(255,240,180,${0.45 + tw * 0.5})`;
    ctx.beginPath(); ctx.arc(cx + 18, cy + 30, 5 + tw * 3, 0, 7); ctx.fill();
  }
}

function shed(ctx, open) {
  ctx.fillStyle = "#5b4232"; ctx.fillRect(95, 360, 180, 190);
  ctx.fillStyle = "#6e5140";
  for (let i = 0; i < 6; i++) ctx.fillRect(95, 360 + i * 32, 180, 4);
  ctx.fillStyle = "#3d2c20";
  ctx.beginPath(); ctx.moveTo(80, 362); ctx.lineTo(185, 308); ctx.lineTo(290, 362); ctx.closePath(); ctx.fill();
  if (open) {
    ctx.fillStyle = "#241a12"; ctx.fillRect(140, 400, 90, 150);
    ctx.fillStyle = "#7a5c44"; ctx.fillRect(230, 400, 16, 150);
    // net leaning inside, visible until taken (drawn by caller flag via open door glow)
    ctx.fillStyle = "#ffd98a"; ctx.globalAlpha = 0.18; ctx.fillRect(140, 400, 90, 150); ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = "#6e5140"; ctx.fillRect(140, 400, 90, 150);
    ctx.strokeStyle = "#3d2c20"; ctx.lineWidth = 3; ctx.strokeRect(140, 400, 90, 150);
    ctx.fillStyle = "#c8a24a"; ctx.fillRect(216, 468, 12, 20); // rusty latch
  }
}

function bench(ctx, tookOil) {
  ctx.fillStyle = "#6e5140"; ctx.fillRect(725, 500, 210, 16);
  ctx.fillRect(740, 516, 14, 46); ctx.fillRect(905, 516, 14, 46);
  ctx.fillStyle = "#8a6a50"; ctx.fillRect(725, 492, 210, 10);
  // pots and seedlings
  for (let i = 0; i < 4; i++) {
    const x = 745 + i * 46;
    ctx.fillStyle = "#b4653a"; ctx.fillRect(x, 470, 26, 22);
    ctx.fillStyle = "#4fae62";
    ctx.beginPath(); ctx.ellipse(x + 13, 464, 12, 8, 0, 0, 7); ctx.fill();
  }
  if (!tookOil) {
    // oil can waiting to be borrowed
    ctx.fillStyle = "#d8b13c"; ctx.fillRect(888, 462, 24, 30);
    ctx.fillStyle = "#a8842a"; ctx.beginPath();
    ctx.moveTo(900, 462); ctx.lineTo(918, 440); ctx.lineTo(924, 444); ctx.lineTo(908, 462); ctx.fill();
    ctx.fillStyle = "#fff3c4"; ctx.font = "bold 11px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("OIL", 900, 482);
  }
}

function gate(ctx, open) {
  const x = 1050;
  ctx.fillStyle = "#3a3f52"; ctx.fillRect(x - 14, 300, 22, 270); ctx.fillRect(x + 168, 300, 22, 270);
  ctx.fillStyle = "#c8a24a";
  ctx.beginPath(); ctx.arc(x - 3, 292, 12, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 179, 292, 12, 0, 7); ctx.fill();
  if (open) {
    ctx.fillStyle = "#ffe9a8"; ctx.globalAlpha = 0.22; ctx.fillRect(x + 8, 320, 160, 250); ctx.globalAlpha = 1;
    ctx.strokeStyle = "#d8b13c"; ctx.lineWidth = 6;
    ctx.strokeRect(x + 150, 320, 26, 250); // swung-open leaf
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 20px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("OPEN", x + 88, 310);
  } else {
    ctx.strokeStyle = "#d8b13c"; ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      const bx = x + 16 + i * 28;
      ctx.beginPath(); ctx.moveTo(bx, 330); ctx.lineTo(bx, 560); ctx.stroke();
      ctx.fillStyle = "#d8b13c";
      ctx.beginPath(); ctx.moveTo(bx - 6, 330); ctx.lineTo(bx, 314); ctx.lineTo(bx + 6, 330); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(x + 8, 400); ctx.lineTo(x + 168, 400); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, 500); ctx.lineTo(x + 168, 500); ctx.stroke();
    // the lock
    ctx.fillStyle = "#8a6d1f"; ctx.fillRect(x + 70, 430, 36, 42);
    ctx.fillStyle = "#3a2f08"; ctx.beginPath(); ctx.arc(x + 88, 448, 6, 0, 7); ctx.fill();
    ctx.fillRect(x + 85, 448, 6, 14);
  }
}

function person(ctx, x, y, opts) {
  const { coat, scarf, hat, face, step, bob } = opts;
  const s = 1 + (y - 500) / 900; // nearer = larger
  const legSwing = step ? Math.sin(step) * 8 : 0;
  ctx.save(); ctx.translate(x, y + (bob || 0)); ctx.scale(s * face, s);
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(0, 4, 26, 7, 0, 0, 7); ctx.fill();
  // legs
  ctx.fillStyle = "#2c2c38";
  ctx.fillRect(-11 + legSwing * 0.4, -34, 9, 34); ctx.fillRect(3 - legSwing * 0.4, -34, 9, 34);
  // coat body
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(-17, -34); ctx.lineTo(-13, -88); ctx.lineTo(13, -88); ctx.lineTo(17, -34); ctx.closePath(); ctx.fill();
  // arms
  ctx.strokeStyle = coat; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-12, -80); ctx.lineTo(-20, -48 + legSwing * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -80); ctx.lineTo(20, -48 - legSwing * 0.5); ctx.stroke();
  // head
  ctx.fillStyle = "#f2c9a0"; ctx.beginPath(); ctx.arc(0, -100, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#20202c"; ctx.fillRect(4, -104, 3, 3); // eye
  if (scarf) { ctx.fillStyle = scarf; ctx.fillRect(-13, -90, 26, 8); ctx.fillRect(6, -84, 7, 20); }
  if (hat) {
    ctx.fillStyle = hat; ctx.beginPath(); ctx.ellipse(0, -110, 20, 6, 0, 0, 7); ctx.fill();
    ctx.fillRect(-11, -124, 22, 15);
  } else {
    ctx.fillStyle = "#4a3220"; ctx.beginPath(); ctx.arc(0, -106, 13, Math.PI, 0); ctx.fill();
  }
  ctx.restore();
}

function itemIcon(ctx, item, x, y, size) {
  ctx.save(); ctx.translate(x, y);
  const u = size / 40;
  if (item === "chart") {
    ctx.fillStyle = "#f5ecd2"; ctx.fillRect(-13 * u, -16 * u, 26 * u, 32 * u);
    ctx.strokeStyle = "#8a7a4a"; ctx.lineWidth = 2 * u; ctx.strokeRect(-13 * u, -16 * u, 26 * u, 32 * u);
    ctx.fillStyle = "#2a3a7a";
    for (const [sx, sy] of [[-6, -8], [4, -2], [-2, 6], [7, 10]]) { ctx.beginPath(); ctx.arc(sx * u, sy * u, 2.2 * u, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#2a3a7a"; ctx.lineWidth = 1.4 * u;
    ctx.beginPath(); ctx.moveTo(-6 * u, -8 * u); ctx.lineTo(4 * u, -2 * u); ctx.lineTo(-2 * u, 6 * u); ctx.stroke();
  } else if (item === "compass") {
    ctx.fillStyle = "#d8b13c"; ctx.beginPath(); ctx.arc(0, 0, 15 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "#fdf6da"; ctx.beginPath(); ctx.arc(0, 0, 11 * u, 0, 7); ctx.fill();
    ctx.fillStyle = "#b03030"; ctx.beginPath(); ctx.moveTo(0, -10 * u); ctx.lineTo(3 * u, 0); ctx.lineTo(-3 * u, 0); ctx.fill();
    ctx.fillStyle = "#2a3a7a"; ctx.beginPath(); ctx.moveTo(0, 10 * u); ctx.lineTo(3 * u, 0); ctx.lineTo(-3 * u, 0); ctx.fill();
  } else if (item === "oilcan") {
    ctx.fillStyle = "#d8b13c"; ctx.fillRect(-10 * u, -6 * u, 20 * u, 22 * u);
    ctx.fillStyle = "#a8842a"; ctx.beginPath();
    ctx.moveTo(0, -6 * u); ctx.lineTo(14 * u, -18 * u); ctx.lineTo(18 * u, -14 * u); ctx.lineTo(6 * u, -4 * u); ctx.fill();
    ctx.fillStyle = "#5a4a10"; ctx.font = `bold ${10 * u}px Georgia, serif`; ctx.textAlign = "center";
    ctx.fillText("OIL", 0, 9 * u);
  } else if (item === "net") {
    ctx.strokeStyle = "#8a6a50"; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.moveTo(-4 * u, 16 * u); ctx.lineTo(2 * u, -4 * u); ctx.stroke();
    ctx.strokeStyle = "#e8e2cc"; ctx.lineWidth = 2 * u;
    ctx.beginPath(); ctx.ellipse(6 * u, -10 * u, 12 * u, 9 * u, 0.4, 0, 7); ctx.stroke();
    ctx.lineWidth = 1 * u;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo((6 + i * 6) * u, -18 * u); ctx.lineTo((6 + i * 4) * u, -2 * u); ctx.stroke();
    }
  } else if (item === "spectacles") {
    ctx.strokeStyle = "#3a3a4a"; ctx.lineWidth = 2.4 * u;
    ctx.beginPath(); ctx.arc(-8 * u, 0, 7 * u, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(8 * u, 0, 7 * u, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1 * u, -2 * u); ctx.lineTo(1 * u, -2 * u); ctx.stroke();
    ctx.fillStyle = "rgba(180,220,255,0.5)";
    ctx.beginPath(); ctx.arc(-8 * u, 0, 6 * u, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(8 * u, 0, 6 * u, 0, 7); ctx.fill();
  } else if (item === "gatekey") {
    ctx.strokeStyle = "#d8b13c"; ctx.lineWidth = 4 * u;
    ctx.beginPath(); ctx.arc(-8 * u, 0, 7 * u, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1 * u, 0); ctx.lineTo(16 * u, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12 * u, 0); ctx.lineTo(12 * u, 7 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16 * u, 0); ctx.lineTo(16 * u, 9 * u); ctx.stroke();
  }
  ctx.restore();
}

export function inventoryRects(state) {
  const y = 646, size = 56, gap = 10, x0 = 24;
  return state.inventory.map((item, i) => ({ item, x: x0 + i * (size + gap), y, w: size, h: size }));
}

function inventoryStrip(ctx, state) {
  ctx.fillStyle = "rgba(10,14,34,0.88)"; ctx.fillRect(0, 640, VIEW.w, 80);
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(VIEW.w, 640); ctx.stroke();
  ctx.fillStyle = "#e8ddba"; ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "left";
  // (label drawn right-aligned below to keep slots clear)
  for (const r of inventoryRects(state)) {
    const sel = state.selected === r.item;
    ctx.fillStyle = sel ? "#4a3d12" : "#1c2447";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = sel ? "#ffd98a" : "#5a6a9a"; ctx.lineWidth = sel ? 3 : 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    itemIcon(ctx, r.item, r.x + r.w / 2, r.y + r.h / 2, 40);
    ctx.fillStyle = "#e8ddba"; ctx.font = "10px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(ITEMS[r.item].name, r.x + r.w / 2, r.y + r.h + 13);
  }
  ctx.fillStyle = "#9fb0dd"; ctx.font = "13px Georgia, serif"; ctx.textAlign = "right";
  const hint = state.selected
    ? `Using: ${ITEMS[state.selected].name} — click a hotspot`
    : "Click to walk · click people and things to use them";
  ctx.fillText(hint, VIEW.w - 20, 688);
  ctx.textAlign = "left";
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = []; let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function dialogueBox(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const x = 90, y = 512, w = 1100, h = 118;
  ctx.fillStyle = "rgba(8,12,30,0.92)"; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText(d.who, x + 22, y + 28);
  ctx.fillStyle = "#f2ecd8"; ctx.font = "19px Georgia, serif";
  const lines = wrapText(ctx, d.lines[d.index], w - 44);
  lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, x + 22, y + 56 + i * 24));
  if (d.choices && d.index === d.lines.length - 1) {
    ctx.font = "bold 16px Georgia, serif";
    d.choices.forEach((c, i) => {
      ctx.fillStyle = "#9fd0ff";
      ctx.fillText(`${i + 1}. ${c.label}`, x + 22, y + 92 + i * 20);
    });
  } else {
    ctx.fillStyle = "#9fb0dd"; ctx.font = "13px Georgia, serif"; ctx.textAlign = "right";
    ctx.fillText("click ▸", x + w - 18, y + h - 12);
    ctx.textAlign = "left";
  }
}

function hotspotLabels(ctx, state) {
  if (!state.showLabels) return;
  ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
  for (const h of HOTSPOTS) {
    const r = h.rect;
    const active = state.hover && state.hover.id === h.id;
    const label = active ? `${h.verb} ${h.name}` : h.name;
    const lx = r.x + r.w / 2, ly = r.y + 18;
    const tw = ctx.measureText(label).width + 16;
    ctx.fillStyle = active ? "rgba(255,217,138,0.95)" : "rgba(10,14,34,0.72)";
    ctx.fillRect(lx - tw / 2, ly - 14, tw, 22);
    ctx.fillStyle = active ? "#241a05" : "#e8ddba";
    ctx.fillText(label, lx, ly + 2);
    if (active) {
      ctx.strokeStyle = "rgba(255,217,138,0.9)"; ctx.lineWidth = 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
    }
  }
  ctx.textAlign = "left";
}

export function drawScene(ctx, state, t) {
  sky(ctx, t);
  observatory(ctx);
  ground(ctx);
  shed(ctx, state.flags.shedOpen);
  bench(ctx, state.flags.tookOil);
  fountain(ctx, t, state.flags.specsFished);
  gate(ctx, state.flags.gateOpen);
  // people sorted by depth so nearer figures overlap farther ones
  const folks = [
    { y: state.tilda.y, draw: () => person(ctx, state.tilda.x, state.tilda.y, { coat: "#4a6b4f", hat: "#c8b06a", face: -1, step: 0, bob: Math.sin(t * 0.003) * 2 }) },
    { y: state.wren.y, draw: () => person(ctx, state.wren.x, state.wren.y, { coat: "#7a3b4f", scarf: "#e04a3a", face: state.wren.face, step: state.wren.walking ? state.wren.step : 0, bob: 0 }) },
  ].sort((a, b) => a.y - b.y);
  for (const f of folks) f.draw();
  hotspotLabels(ctx, state);
  dialogueBox(ctx, state);
  inventoryStrip(ctx, state);
  if (state.flags.won) winBanner(ctx, state);
}

function winBanner(ctx, state) {
  ctx.fillStyle = "rgba(8,12,30,0.72)"; ctx.fillRect(0, 0, VIEW.w, 640);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 52px Georgia, serif";
  ctx.fillText("The chart is delivered!", VIEW.w / 2, 250);
  ctx.fillStyle = "#f2ecd8"; ctx.font = "22px Georgia, serif";
  ctx.fillText("Wren slips through the brass gate as the dome light blinks thanks.", VIEW.w / 2, 296);
  const secs = Math.max(1, Math.round((state.wonAt - state.startedAt) / 1000));
  ctx.font = "19px Georgia, serif"; ctx.fillStyle = "#9fb0dd";
  ctx.fillText(`Garden solved in ${secs} seconds · Tilda got her spectacles back`, VIEW.w / 2, 332);
  ctx.font = "bold 20px Georgia, serif"; ctx.fillStyle = "#9fd0ff";
  ctx.fillText("Press R or click Play again", VIEW.w / 2, 384);
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2;
  ctx.strokeRect(VIEW.w / 2 - 110, 404, 220, 48);
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Play again", VIEW.w / 2, 436);
  ctx.textAlign = "left";
}

export function drawTitle(ctx, state, t) {
  drawScene(ctx, state, t);
  ctx.fillStyle = "rgba(8,12,30,0.55)"; ctx.fillRect(0, 0, VIEW.w, 640);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 64px Georgia, serif";
  ctx.fillText("Wren and the Brass Gate", VIEW.w / 2, 240);
  ctx.fillStyle = "#f2ecd8"; ctx.font = "23px Georgia, serif";
  ctx.fillText("A point-and-click garden mystery — deliver the star-chart before moonset.", VIEW.w / 2, 288);
  ctx.font = "19px Georgia, serif"; ctx.fillStyle = "#cdd8f5";
  ctx.fillText("Click to walk · Talk to Tilda · Find her spectacles · Open the gate", VIEW.w / 2, 330);
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2;
  ctx.strokeRect(VIEW.w / 2 - 120, 360, 240, 54);
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("Begin", VIEW.w / 2, 395);
  ctx.textAlign = "left";
}
