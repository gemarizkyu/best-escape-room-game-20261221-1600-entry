// The two machine puzzles: the safe keypad and the pressure dial.
import { PRESSURE_ZONE, SAFE_CODE } from './state.js';

// Keypad: three digits, judged the moment the third lands — no submit button to hunt for.
export function pressKeypad(entry, key) {
  if (key === 'C') return { entry: '', verdict: 'cleared' };
  if (!/^[0-9]$/.test(key) || entry.length >= 3) return { entry, verdict: 'ignored' };
  const next = entry + key;
  if (next.length < 3) return { entry: next, verdict: 'typing' };
  return next === SAFE_CODE
    ? { entry: next, verdict: 'open' }
    : { entry: '', verdict: 'wrong' };
}
export function keypadDisplay(entry) {
  return [0, 1, 2].map((i) => entry[i] ?? '_').join(' ');
}

// Dial: each turn of the valve adds a chunk of pressure. Land in the green and the
// PRESSURE bolt draws; overshoot and the relief valve vents the pipe back to a sigh.
export const TURN_STEP = 9; // big enough to feel, small enough to aim
export const VENT_AT = 92;
export function turnValve(state) {
  state.pressure = Math.min(100, state.pressure + TURN_STEP);
  if (state.pressure >= VENT_AT) {
    state.pressure = 14;
    return 'vented';
  }
  if (state.pressure >= PRESSURE_ZONE[0] && state.pressure <= PRESSURE_ZONE[1]) {
    state.bolts.pressure = true;
    state.pressureLocked = true;
    return 'locked';
  }
  return state.pressure > PRESSURE_ZONE[1] ? 'tooFar' : 'rising';
}
// From the resting 8, turns land on 17, 26, 35, 44, 53, 62 — the sixth turn locks it,
// and two careless turns past the green vent the pipe. Fair, and learnable in one try.
