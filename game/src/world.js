// world.js — the garden, its people and its puzzle chain.
// One painted scene: a moonlit observatory garden. Wren must deliver a
// star-chart through the brass gate before the moon sets. Tilda the gardener
// holds the gate key, but she dropped her spectacles in the fountain.

export const VIEW = { w: 1280, h: 720, horizon: 430, floorTop: 430, floorBottom: 640 };

export const ITEMS = {
  chart:    { name: "Star-chart",  blurb: "Tonight's chart, rolled tight. The astronomer waits beyond the gate." },
  compass:  { name: "Brass compass", blurb: "It always points at the observatory dome. Comforting, if not useful." },
  oilcan:   { name: "Oil can",     blurb: "Half full of machine oil. Smells of workshops and winter." },
  net:      { name: "Fishing net", blurb: "A short-handled net for scooping leaves — and lost spectacles." },
  spectacles: { name: "Spectacles", blurb: "Tilda's spectacles, dripping fountain water. The lenses survived." },
  gatekey:  { name: "Brass key",   blurb: "Heavy, warm from Tilda's pocket. It fits the garden gate." },
};

// Walkable band on the stone path. Wren walks toward click targets inside it.
export const PATH = { x0: 60, x1: 1220, y0: 470, y1: 630 };

// Hotspots: rectangle in scene space, walk-to point, and the verb the
// cursor shows. Order matters only for overlap; the gate wins ties.
export const HOTSPOTS = [
  { id: "gate",    name: "Brass gate",   verb: "Open",  rect: { x: 1040, y: 300, w: 190, h: 300 }, walk: { x: 1010, y: 585 } },
  { id: "tilda",   name: "Tilda",        verb: "Talk to", rect: { x: 560, y: 380, w: 110, h: 190 }, walk: { x: 540, y: 585 } },
  { id: "fountain", name: "Fountain",    verb: "Look in", rect: { x: 300, y: 430, w: 240, h: 150 }, walk: { x: 420, y: 600 } },
  { id: "shed",    name: "Garden shed",  verb: "Open",  rect: { x: 90, y: 330, w: 190, h: 220 }, walk: { x: 220, y: 595 } },
  { id: "bench",   name: "Potting bench", verb: "Search", rect: { x: 720, y: 450, w: 220, h: 110 }, walk: { x: 820, y: 600 } },
  { id: "dome",    name: "Observatory",  verb: "Look at", rect: { x: 880, y: 90, w: 320, h: 240 }, walk: { x: 960, y: 560 } },
];

export function freshState() {
  return {
    wren: { x: 640, y: 600, tx: 640, ty: 600, face: 1, walking: false, step: 0 },
    tilda: { x: 615, y: 570, bob: 0 },
    inventory: ["chart", "compass"],
    selected: null,
    flags: {
      metTilda: false, askedGate: false, askedSpecs: false,
      shedOiled: false, shedOpen: false, tookNet: false,
      specsFished: false, gaveSpecs: false, gateOpen: false,
      tookOil: false, won: false,
    },
    dialogue: null,
    message: null,
    messageUntil: 0,
    startedAt: 0,
    wonAt: 0,
    hover: null,
    mouse: { x: 640, y: 360 },
    showLabels: true,
  };
}

// What happens when Wren arrives at a hotspot (after walking there).
// Returns { say } lines for the dialogue box, or applies item logic directly.
export function useHotspot(state, id) {
  const f = state.flags;
  const has = (item) => state.inventory.includes(item);
  const give = (item) => { if (!has(item)) state.inventory.push(item); };
  const take = (item) => { state.inventory = state.inventory.filter((i) => i !== item); };

  if (id === "dome") {
    return say("Wren", "The dome slit is open. Someone up there is waiting for this chart — and watching the moon.");
  }
  if (id === "bench") {
    if (!f.tookOil) {
      f.tookOil = true; give("oilcan");
      return say("Wren", "An oil can, left out after oiling the shears. I'll borrow it — Tilda won't mind. Probably.");
    }
    return say("Wren", "Pots, twine, and a row of seedlings asleep under glass. Nothing else to take.");
  }
  if (id === "shed") {
    if (f.shedOpen) {
      if (!f.tookNet) {
        f.tookNet = true; give("net");
        return say("Wren", "Inside: rakes, buckets — and a fishing net. Perfect for fountain treasure.");
      }
      return say("Wren", "Just tools now. The net was the prize in here.");
    }
    if (state.selected === "oilcan" && has("oilcan")) {
      f.shedOiled = true; f.shedOpen = true; state.selected = null;
      return say("Wren", "A few drops on the rusty latch... there. It swings open with a sigh.");
    }
    if (f.shedOiled) { f.shedOpen = true; return say("Wren", "The oiled latch gives at once. Inside smells of rain and twine."); }
    return say("Wren", "The shed latch is rusted solid. It needs oil before it will move.");
  }
  if (id === "fountain") {
    if (f.specsFished) return say("Wren", "Only moonlight and coins in the water now. The spectacles are safe with me.");
    if (state.selected === "net" && has("net")) {
      f.specsFished = true; give("spectacles"); state.selected = null;
      return say("Wren", "One careful scoop... got them! Tilda's spectacles, wet but whole.");
    }
    return say("Wren", "Something glints at the bottom — round, glassy. Spectacles! Too deep to reach by hand.");
  }
  if (id === "gate") {
    if (f.gateOpen) return say("Wren", "The gate stands open. The path beyond climbs to the observatory steps.");
    if (state.selected === "gatekey" && has("gatekey")) {
      f.gateOpen = true; f.won = true; state.selected = null;
      return say("Wren", "The brass key turns like it was oiled yesterday. The gate swings wide — chart delivered, moon still up!");
    }
    if (has("gatekey")) return say("Wren", "I have the brass key. I should use it on the gate lock — select it below, then click the gate.");
    return say("Wren", "Locked. A heavy brass lock, and no keyhole tricks will help. Tilda keeps the key.");
  }
  if (id === "tilda") {
    return tildaTalk(state);
  }
  return null;
}

function say(who, text) {
  return { dialogue: { who, lines: [text], index: 0, choices: null } };
}

// Tilda remembers: first meeting, the spectacles errand, and gratitude.
function tildaTalk(state) {
  const f = state.flags;
  const has = (item) => state.inventory.includes(item);

  if (state.selected === "spectacles" && has("spectacles")) {
    f.gaveSpecs = true;
    state.inventory = state.inventory.filter((i) => i !== "spectacles");
    state.inventory.push("gatekey");
    state.selected = null;
    return { dialogue: { who: "Tilda", index: 0, choices: null, lines: [
      "My spectacles! Oh, bless you, child. The whole garden just came back into focus.",
      "Here — the brass gate key. Mind the step beyond; the astronomer pretends not to wait, but she waits.",
    ] } };
  }
  if (!f.metTilda) {
    f.metTilda = true;
    return { dialogue: { who: "Tilda", index: 0, lines: [
      "Evening, Wren. If that's the star-chart, you'll want the brass gate — and the gate wants its key.",
      "I'd open it myself, but I dropped my spectacles in the fountain and the lock's a blur to me now.",
    ], choices: [
      { label: "“I'll fetch your spectacles.”", reply: "There's a net in the shed for scooping. Mind the latch — it rusts if you look at it wrong.", set: "askedSpecs" },
      { label: "“Is there another way through?”", reply: "Only over the wall, and the wall has opinions. Spectacles first, key second. That's the garden's way.", set: "askedGate" },
    ] } };
  }
  if (f.gaveSpecs) {
    return say("Tilda", "Gate's yours now, child. Tell the astronomer the moon waited politely.");
  }
  if (has("spectacles")) {
    return say("Tilda", "Is that a glint in your hand? My spectacles! Give them here — select them below and click me.");
  }
  if (has("net")) {
    return say("Tilda", "You've the net already. The fountain's shallow end, by the lily pads. Gently, now.");
  }
  return say("Tilda", "Shed net, fountain spectacles, gate key. In that order, like all good garden work.");
}

// Clicking an inventory item selects it; clicking again puts it back.
export function toggleSelect(state, item) {
  state.selected = state.selected === item ? null : item;
}

export function hotspotAt(state, x, y) {
  for (const h of HOTSPOTS) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

export function clampToPath(p) {
  return {
    x: Math.max(PATH.x0, Math.min(PATH.x1, p.x)),
    y: Math.max(PATH.y0, Math.min(PATH.y1, p.y)),
  };
}
