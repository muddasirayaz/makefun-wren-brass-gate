// dialogue.js — advances conversation lines and story choices.
// A dialogue is { who, lines, index, choices }. Clicking moves to the
// next line; on the last line, numbered choices (or keys 1/2) answer.

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  if (d.index < d.lines.length - 1) {
    d.index += 1;
    return true;
  }
  if (d.choices) return true; // wait for a choice click / key
  state.dialogue = null;
  return true;
}

export function chooseReply(state, choiceIndex) {
  const d = state.dialogue;
  if (!d || !d.choices) return false;
  const choice = d.choices[choiceIndex];
  if (!choice) return false;
  if (choice.set) state.flags[choice.set] = true;
  state.dialogue = { who: d.who, lines: [choice.reply], index: 0, choices: null };
  return true;
}

// Returns the choice index under a click, or -1. Choice rows are drawn
// by render.js at fixed offsets inside the dialogue box.
export function choiceAt(state, x, y) {
  const d = state.dialogue;
  if (!d || !d.choices || d.index !== d.lines.length - 1) return -1;
  const boxX = 90, boxY = 512;
  for (let i = 0; i < d.choices.length; i++) {
    const cy = boxY + 92 + i * 20;
    if (x >= boxX + 22 && x <= boxX + 900 && y >= cy - 18 && y <= cy + 6) return i;
  }
  return -1;
}
