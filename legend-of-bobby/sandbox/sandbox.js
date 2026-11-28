import { createController } from '../../shared/player/controller.js';

const canvas = document.getElementById('yard');
const cover = document.getElementById('cover');
const actions = document.getElementById('actions');
const start = document.getElementById('start');
const status = document.getElementById('status');
const controller = createController(document.getElementById('stick'), { joystick: true });
const held = new Set();

window.bobbySandbox = {
  state(x, z, blocks, height, yaw) {
    this.current = { x, z, blocks, height, yaw };
  },
};

function send(code, down) {
  canvas.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {
    code, key: code === 'Space' ? ' ' : code.slice(-1).toLowerCase(), cancelable: true,
  }));
}

actions.addEventListener('click', event => {
  const code = event.target.closest('button[data-key]')?.dataset.key;
  if (!code) return;
  send(code, true);
  send(code, false);
  canvas.focus({ preventScroll: true });
});

function release() {
  for (const code of held) send(code, false);
  held.clear();
}
window.addEventListener('blur', release);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) release();
});

function updateTouch() {
  const [x, y] = controller.movement();
  for (const [code, pressed] of [
    ['KeyW', y < -.25], ['KeyS', y > .25], ['KeyA', x < -.25], ['KeyD', x > .25],
  ]) {
    if (pressed === held.has(code)) continue;
    send(code, pressed);
    if (pressed) held.add(code);
    else held.delete(code);
  }
  requestAnimationFrame(updateTouch);
}

start.onclick = async () => {
  start.disabled = true;
  status.textContent = 'Loading the yard…';
  try {
    const engine = new Engine({ executable: '../preview/index', canvas, canvasResizePolicy: 0 });
    await engine.startGame({ mainPack: 'yard.pck' });
    cover.hidden = true;
    actions.hidden = false;
    canvas.focus({ preventScroll: true });
    if (matchMedia('(any-pointer: coarse)').matches) requestAnimationFrame(updateTouch);
  } catch (error) {
    status.textContent = 'The yard couldn’t start. Try again in a WebGL 2 browser.';
    start.disabled = false;
    console.error(error);
  }
};
