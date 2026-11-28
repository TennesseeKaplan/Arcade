import { createController } from '../../shared/player/controller.js';

const canvas = document.getElementById('canvas');
const cover = document.getElementById('cover');
const dock = document.getElementById('touch-controls');
const keys = new Map([
  ['KeyW', 'w'], ['KeyA', 'a'], ['KeyS', 's'], ['KeyD', 'd'],
  ['KeyQ', 'q'], ['KeyE', 'e'], ['KeyF', 'f'], ['KeyR', 'r'], ['Space', ' '],
]);
const taps = { recenter: 'KeyF', talk: 'KeyR', swing: 'Space' };
const held = new Set();

function send(code, pressed) {
  canvas.dispatchEvent(new KeyboardEvent(pressed ? 'keydown' : 'keyup', {
    code, key: keys.get(code), cancelable: true,
  }));
}

const controller = createController(dock, {
  joystick: true,
  buttons: [
    { action: 'orbit-left', label: 'Look left' },
    { action: 'orbit-right', label: 'Look right' },
    { action: 'recenter', label: 'Recenter' },
    { action: 'talk', label: 'Talk' },
    { action: 'swing', label: 'Swing' },
  ],
  onAction(action) {
    const code = taps[action];
    if (code && cover.hidden && !document.hidden) {
      send(code, true);
      send(code, false);
    }
  },
});

function release() {
  for (const code of held) send(code, false);
  held.clear();
}
window.addEventListener('blur', release);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) release();
});

function update() {
  if (cover.hidden && !document.hidden && dock.getClientRects().length) {
    const [x, y] = controller.movement();
    const desired = [
      ['KeyW', y < -.25], ['KeyS', y > .25], ['KeyA', x < -.25], ['KeyD', x > .25],
      ['KeyQ', controller.down('orbit-left')], ['KeyE', controller.down('orbit-right')],
    ];
    for (const [code, pressed] of desired) {
      if (pressed === held.has(code)) continue;
      send(code, pressed);
      if (pressed) held.add(code);
      else held.delete(code);
    }
  } else {
    release();
  }
  requestAnimationFrame(update);
}
if (matchMedia('(any-pointer: coarse)').matches) requestAnimationFrame(update);
