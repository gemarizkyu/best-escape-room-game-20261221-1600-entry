// Wiring: hotspots, inventory, keypad, hints, timer — the room answering back.
import { ITEMS, boltsOpen, give, has, newGame, nextHint, objectiveFor } from './state.js';
import { renderRoom } from './room.js';
import { keypadDisplay, pressKeypad, turnValve } from './puzzles.js';
import { isMuted, setMuted, sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
let state = newGame();
let keypadEntry = '';
let hintReadyAt = 0;

function say(text) { state.message = text; $('message').textContent = text; }
function progress(text, sound = 'pickup') {
  state.lastProgressAt = Date.now();
  say(text); sfx[sound]();
}

function render() {
  $('room').innerHTML = renderRoom(state);
  $('objective').textContent = objectiveFor(state);
  for (const bolt of ['key', 'code', 'pressure']) {
    $(`bolt-${bolt}`).classList.toggle('open', state.bolts[bolt]);
  }
  const inv = $('inventory');
  inv.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const item = state.inventory[i];
    const slot = document.createElement('div');
    slot.className = 'slot' + (item ? ' filled' : '') + (item && state.selected === item ? ' selected' : '');
    slot.innerHTML = item
      ? `<span class="icon">${ITEMS[item].icon}</span><span class="name">${ITEMS[item].name}</span><span class="num">${i + 1}</span>`
      : `<span class="num">${i + 1}</span>`;
    if (item) slot.addEventListener('click', () => selectItem(item));
    inv.appendChild(slot);
  }
  bindHotspots();
}
function selectItem(item) {
  state.selected = state.selected === item ? null : item;
  sfx.click();
  say(state.selected ? `${ITEMS[item].name} in hand. Now click where it belongs.` : 'Hands empty. Click the room to look around.');
  render();
}

function examine(id) {
  const lines = {
    porthole: 'Through the glass: fish drifting, bubbles rising, starfish on the sill. Countable things, all of them.',
    chart: 'The chart reads: THE SEA KEEPS COUNT — fish, then bubbles, then stars, in that order. The tide times below look like decoys.',
    gauge: `The needle rests at ${Math.round(state.pressure)}. The green band is where the PRESSURE bolt lets go.`,
    parcels: 'Parcels for the surface: one hums faintly, one smells of oranges, one is addressed to “the sea, general delivery”.',
    cat: 'The post cat opens one eye, judges you, and goes back to sleep. No help there — but morale improves.',
  };
  say(lines[id] ?? 'Nothing to do there. Yet.');
  if (id === 'cat') sfx.purr(); else sfx.examine();
}

function useHotspot(id) {
  if (state.escaped) return;
  state.clicks++;
  const sel = state.selected;
  switch (id) {
    case 'rug':
      if (!state.rugLifted) {
        state.rugLifted = true; give(state, 'brassKey');
        progress('Under the rug corner: a brass key, warm from the floor pipes. Taken.');
      } else examine('parcels');
      break;
    case 'drawer':
      if (state.drawerOpen) say('The drawer is open and empty, apart from a smell of stamp glue.');
      else if (sel === 'brassKey') {
        state.drawerOpen = true; give(state, 'screwdriver');
        progress('The brass key turns sweetly. Inside: a screwdriver and a note — “Vent screws sing when loosened.”', 'unlock');
      } else { say('Locked. The keyhole is brass, and small, and smug.'); sfx.locked(); }
      break;
    case 'vent':
      if (state.ventOpen) say('The vent is open and empty. The grille leans against the wall, defeated.');
      else if (sel === 'screwdriver') {
        state.ventOpen = true; give(state, 'oilCan'); give(state, 'ironKey'); state.selected = 'ironKey';
        progress('Four screws sing, the grille swings down: an oil can and a heavy iron key, hidden by the last postman.', 'screw');
      } else { say('Four screws hold the vent grille. Fingers will not do it.'); sfx.locked(); }
      break;
    case 'safe':
      if (state.safeOpen && !has(state, 'valveHandle') && !state.handleFitted) {
        give(state, 'valveHandle');
        progress('Taken: the valve handle, heavy and red as a post box.');
      } else if (state.safeOpen) say('The safe is open and empty. The CODE bolt remembers your arithmetic.');
      else openKeypad();
      break;
    case 'valve':
      if (!state.handleFitted) {
        if (sel === 'valveHandle') {
          state.handleFitted = true;
          state.inventory = state.inventory.filter((i) => i !== 'valveHandle');
          state.selected = null;
          progress('The handle seats onto the stem with a clunk. Now — oil first, or brute force?', 'unlock');
        } else { say('A bare valve stem. Its handle is somewhere in this room, locked away.'); sfx.locked(); }
      } else if (!state.valveOiled) {
        if (sel === 'oilCan') {
          state.valveOiled = true;
          progress('Oil creeps into the rust. The valve sighs and remembers how to turn.', 'oil');
        } else { say('The handle will not budge — rust has it. It wants oil.'); sfx.locked(); }
      } else if (state.pressureLocked) {
        say('The needle sits in the green and the PRESSURE bolt is drawn. Leave it be.');
        sfx.examine();
      } else {
        const result = turnValve(state);
        if (result === 'locked') progress('The needle settles in the green — CLUNK. The PRESSURE bolt draws back!', 'bolt');
        else if (result === 'vented') { say('Too far! The relief valve screams and vents the pipe. Pressure crashes back down.'); sfx.hiss(); }
        else if (result === 'tooFar') { say(`Pressure ${Math.round(state.pressure)} — past the green. One more turn vents it all…`); sfx.valveTurn(state.pressure); }
        else { say(`The valve turns. Pressure ${Math.round(state.pressure)} — the green band is close.`); sfx.valveTurn(state.pressure); }
      }
      break;
    case 'hatchKey':
      if (state.bolts.key) say('The iron key already turned here. The KEY bolt is drawn.');
      else if (sel === 'ironKey') {
        state.bolts.key = true;
        progress('The iron key grinds, then gives — CLUNK. The KEY bolt draws back!', 'bolt');
      } else { say('A heavy keyhole. It wants a heavy iron key.'); sfx.locked(); }
      break;
    case 'hatchWheel':
      if (boltsOpen(state)) escape();
      else {
        const shut = ['key', 'code', 'pressure'].filter((b) => !state.bolts[b]).map((b) => b.toUpperCase()).join(', ');
        say(`The wheel strains and stops. Still bolted: ${shut}.`);
        sfx.creak();
      }
      break;
    default:
      examine(id);
  }
  render();
}

function escape() {
  state.escaped = true;
  sfx.creak(); setTimeout(() => sfx.win(), 350);
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  const rank = state.hints === 0 ? 'Postmaster General' : state.hints <= 2 ? 'Senior Postman' : 'Junior Postman';
  $('win-stats').textContent =
    `Escaped in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · ${state.clicks} clicks · ${state.hints} hints · rank: ${rank}`;
  $('win').hidden = false;
  say('Daylight. The hatch swings wide and the sea air rushes in.');
}

function openKeypad() {
  keypadEntry = '';
  $('keypad-display').textContent = keypadDisplay('');
  $('keypad-display').classList.remove('wrong');
  $('keypad').hidden = false;
  sfx.click();
}
function closeKeypad() { $('keypad').hidden = true; }
function keypadPress(key) {
  const { entry, verdict } = pressKeypad(keypadEntry, key);
  keypadEntry = entry;
  const display = $('keypad-display');
  if (verdict === 'open') {
    state.safeOpen = true; state.bolts.code = true;
    display.textContent = keypadDisplay(entry);
    sfx.unlock(); setTimeout(() => sfx.bolt(), 250);
    setTimeout(() => {
      closeKeypad();
      progress('Three digits, three soft clicks — the safe opens and, somewhere in the hatch, the CODE bolt draws back. Inside the safe: a valve handle.', 'pickup');
      render();
    }, 650);
  } else if (verdict === 'wrong') {
    display.textContent = '✕ ✕ ✕';
    display.classList.add('wrong');
    sfx.wrong();
    say('The keypad buzzes. Fish, bubbles, stars — count again, in that order.');
    setTimeout(() => { display.textContent = keypadDisplay(''); display.classList.remove('wrong'); }, 700);
  } else {
    display.textContent = keypadDisplay(entry);
    sfx.keypad();
  }
}

function bindHotspots() {
  const tooltip = $('tooltip');
  document.querySelectorAll('.hotspot').forEach((el) => {
    el.addEventListener('click', () => useHotspot(el.dataset.hotspot));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); useHotspot(el.dataset.hotspot); }
    });
    el.addEventListener('mousemove', (e) => {
      const wrap = $('room-wrap').getBoundingClientRect();
      tooltip.hidden = false;
      tooltip.textContent = el.dataset.label;
      tooltip.style.left = `${e.clientX - wrap.left}px`;
      tooltip.style.top = `${e.clientY - wrap.top}px`;
    });
    el.addEventListener('mouseleave', () => { tooltip.hidden = true; });
  });
}

function askHint() {
  const now = Date.now();
  if (now < hintReadyAt) { say('The room is still thinking. Give the last hint a moment to work.'); return; }
  hintReadyAt = now + 8000;
  state.hints++;
  say(nextHint(state));
  sfx.examine();
}

function restart() {
  state = newGame();
  $('win').hidden = true; closeKeypad();
  say('Locked in with the morning mail. Click around the room — everything here answers.');
  render();
}

$('hint-btn').addEventListener('click', askHint);
$('restart-btn').addEventListener('click', restart);
$('win-again').addEventListener('click', restart);
$('sound-btn').addEventListener('click', () => {
  setMuted(!isMuted());
  $('sound-btn').textContent = isMuted() ? 'Sound off' : 'Sound on';
});
$('keypad-close').addEventListener('click', closeKeypad);
for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.textContent = key;
  btn.addEventListener('click', () => keypadPress(key === '⌫' ? 'C' : key));
  $('keypad-grid').appendChild(btn);
}
document.addEventListener('keydown', (e) => {
  if (!$('keypad').hidden) {
    if (/^[0-9]$/.test(e.key)) keypadPress(e.key);
    else if (e.key === 'Escape') closeKeypad();
    else if (e.key === 'Backspace') keypadPress('C');
    return;
  }
  if (e.key >= '1' && e.key <= '5') {
    const item = state.inventory[Number(e.key) - 1];
    if (item) selectItem(item);
  } else if (e.key.toLowerCase() === 'h') askHint();
  else if (e.key.toLowerCase() === 'm') $('sound-btn').click();
});
setInterval(() => {
  if (state.escaped) return;
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  $('timer').textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
}, 500);

// Screenshot staging (?shot=cover|keypad|dial|win): real states reached through the
// same progress flags a player sets, so the dossier shows the game as it truly renders.
function applyShot(name) {
  if (name === 'cover' || name === 'keypad' || name === 'dial' || name === 'win') {
    state.rugLifted = true; state.drawerOpen = true; state.ventOpen = true;
    state.inventory = ['brassKey', 'screwdriver', 'oilCan', 'ironKey'];
    state.selected = 'ironKey';
    say('Oil and an iron key from the vent. The safe keypad is still shut — fish, bubbles, stars.');
  }
  if (name === 'keypad') { openKeypad(); keypadEntry = '37'; $('keypad-display').textContent = keypadDisplay('37'); }
  if (name === 'dial' || name === 'win') {
    state.safeOpen = true; state.bolts.code = true; state.handleFitted = true;
    state.valveOiled = true; state.pressure = 62; state.bolts.pressure = true;
    state.pressureLocked = true; state.inventory.push('valveHandle');
    state.inventory = state.inventory.filter((i) => i !== 'valveHandle');
    say('The needle settles in the green — CLUNK. The PRESSURE bolt draws back!');
  }
  if (name === 'win') {
    state.bolts.key = true; state.clicks = 23; state.hints = 1;
    state.startedAt = Date.now() - 214000;
    escape();
  }
  render();
  window.__shotReady = true;
}

say(state.message || 'Locked in with the morning mail. Click around the room — everything here answers.');
render();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
