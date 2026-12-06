// shots.js — deterministic scenes for screenshots (?shot=...).
// Each scene puts the real game state on screen and holds it still,
// redrawn across several frames so headless renders composite fully.

import { freshState } from "./world.js";

export function shotScene(name) {
  const state = freshState();
  state.startedAt = 1000;
  if (name === "garden") {
    // Cover scene: mid-puzzle garden, Wren by the fountain, Tilda nearby,
    // dialogue open, inventory holding chart + compass + oil can.
    state.wren.x = 505; state.wren.y = 605; state.wren.tx = 505; state.wren.ty = 605;
    state.flags.metTilda = true; state.flags.tookOil = true;
    state.inventory = ["chart", "compass", "oilcan"];
    state.dialogue = {
      who: "Tilda", index: 0, choices: null,
      lines: ["My spectacles are in the fountain, child. Fetch them and the brass gate key is yours."],
    };
    return { state, screen: "play" };
  }
  if (name === "dialogue") {
    // First meeting: Wren facing Tilda, story choices on screen.
    state.wren.x = 540; state.wren.y = 600; state.wren.tx = 540; state.wren.ty = 600;
    state.flags.metTilda = true;
    state.dialogue = {
      who: "Tilda", index: 1,
      lines: [
        "Evening, Wren. If that's the star-chart, you'll want the brass gate — and the gate wants its key.",
        "I'd open it myself, but I dropped my spectacles in the fountain and the lock's a blur to me now.",
      ],
      choices: [
        { label: "“I'll fetch your spectacles.”", reply: "There's a net in the shed for scooping.", set: "askedSpecs" },
        { label: "“Is there another way through?”", reply: "Only over the wall, and the wall has opinions.", set: "askedGate" },
      ],
    };
    return { state, screen: "play" };
  }
  if (name === "end") {
    // Gate open, key in hand, Wren at the threshold.
    state.wren.x = 1005; state.wren.y = 600; state.wren.tx = 1005; state.wren.ty = 600;
    state.flags.metTilda = true; state.flags.tookOil = true; state.flags.shedOiled = true;
    state.flags.shedOpen = true; state.flags.tookNet = true; state.flags.specsFished = true;
    state.flags.gaveSpecs = true; state.flags.gateOpen = true; state.flags.won = true;
    state.inventory = ["chart", "compass", "oilcan", "net", "gatekey"];
    state.wonAt = 1000 + 184000;
    return { state, screen: "play" };
  }
  // default: title over the garden
  return { state, screen: "title" };
}
