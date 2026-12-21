// Puzzle state for The Submarine Post Office: three hatch bolts, one chain of clues.
// Chain: rug -> brass key -> drawer -> screwdriver -> vent -> oil + iron key;
// chart + porthole counts -> safe keypad -> valve handle; oil + handle -> pressure dial;
// iron key + code + pressure -> hatch wheel.
export const SAFE_CODE = '375'; // 3 fish, 7 bubbles, 5 stars — count them in the porthole.
// The chart on the wall gives the order; the porthole gives the numbers. Neither alone opens the safe.
export const PRESSURE_ZONE = [62, 78];

export const ITEMS = {
  brassKey: { icon: '🗝️', name: 'Brass key' },
  screwdriver: { icon: '🪛', name: 'Screwdriver' },
  oilCan: { icon: '🛢️', name: 'Oil can' },
  ironKey: { icon: '🔑', name: 'Iron key' },
  valveHandle: { icon: '☸️', name: 'Valve handle' },
};

export function newGame() {
  return {
    startedAt: Date.now(), clicks: 0, hints: 0, lastProgressAt: Date.now(),
    inventory: [], selected: null,
    rugLifted: false, drawerOpen: false, ventOpen: false, safeOpen: false,
    handleFitted: false, valveOiled: false, pressure: 8, pressureLocked: false,
    bolts: { key: false, code: false, pressure: false },
    escaped: false, message: '',
  };
}

export function give(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
  state.lastProgressAt = Date.now();
}
export function has(state, item) { return state.inventory.includes(item); }
export function boltsOpen(state) {
  return state.bolts.key && state.bolts.code && state.bolts.pressure;
}

export function objectiveFor(state) {
  if (state.escaped) return 'Out. Dawn, salt air, and the mail boat waiting.';
  if (boltsOpen(state)) return 'All three bolts are drawn. Turn the hatch wheel!';
  const open = ['key', 'code', 'pressure'].filter((b) => state.bolts[b]).length;
  if (open > 0) return `${open} of 3 hatch bolts drawn. Keep going — the room answers in order.`;
  if (state.safeOpen) return 'The safe gave up its valve handle. The pipe by the hatch is missing one.';
  if (state.ventOpen) return 'Oil and an iron key from the vent. Something in here is rusted shut.';
  if (state.drawerOpen) return 'A screwdriver. Four screws on the vent are asking for it.';
  if (has(state, 'brassKey')) return 'A brass key. The desk drawer wears a brass lock.';
  return 'The hatch is bolted three ways: KEY, CODE, PRESSURE. Start by looking low.';
}

// Hints only once the room has stalled: the next true step, never the whole chain.
export function nextHint(state) {
  if (!state.rugLifted) return 'Hint: the rug by the desk is not lying flat. Something is under its corner.';
  if (!state.drawerOpen) return 'Hint: select the brass key, then click the desk drawer.';
  if (!state.ventOpen) return 'Hint: select the screwdriver, then click the vent grille above the pipes.';
  if (!state.safeOpen) return 'Hint: the chart says FISH, then BUBBLES, then STARS. Count each in the porthole and try the safe keypad.';
  if (!state.handleFitted) return 'Hint: select the valve handle, then click the bare valve stem on the pipe.';
  if (!state.valveOiled) return 'Hint: the valve is rusted. Select the oil can and click the valve.';
  if (!state.bolts.pressure) return `Hint: click the valve handle to build pressure, and stop with the needle in the green (${PRESSURE_ZONE[0]}–${PRESSURE_ZONE[1]}). Overshoot vents it all.`;
  if (!state.bolts.key) return 'Hint: select the iron key and click the hatch keyhole.';
  if (!state.bolts.code) return 'Hint: the CODE bolt answers to the safe keypad — fish, bubbles, stars.';
  return 'Hint: turn the hatch wheel.';
}
