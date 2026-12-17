import { drawWatch, turnCrown } from './watch.js';
import { drawChai, drawStreet, glow } from './street.js';
import { rainVolume, tick, unlockSound } from './sound.js';

const ctx = document.querySelector('canvas').getContext('2d', { alpha: false });
const crown = document.querySelector('#crown');
const hint = document.querySelector('#hint');
const status = document.querySelector('#status');
const portrait = matchMedia('(max-aspect-ratio: 7/10)');
const shop = new Image();
const rickshaw = new Image();
shop.src = 'shop.webp';
rickshaw.src = 'rickshaw.png';
await Promise.all([shop.decode(), rickshaw.decode()]);

const capacity = 24;
let reserve = 0;
let time = 0;
let startedAt = 0;
let rotation = 0;
let held = false;
let lastFrame;
let lastRatchet;

function render() {
  ctx.drawImage(shop, 0, 0);
  drawStreet(ctx, shop, rickshaw, time);
  drawChai(ctx, shop, time, portrait.matches);
  drawWatch(ctx, time, reserve / capacity, held);
  if (held && reserve < capacity) turnCrown(ctx, rotation);
  if (held) glow(ctx, 766, 290, 100, '#ffb5385e');
  const wake = time - startedAt;
  if (reserve && wake < 1.2) {
    ctx.globalAlpha = Math.sin(Math.PI * wake / 1.2);
    glow(ctx, 766, 545, 190 + wake * 460, '#ffae382f');
  }
  const flicker = .75 + .15 * Math.sin(time * 3) + .1 * Math.cos(time * 7);
  ctx.globalAlpha = flicker;
  glow(ctx, 201, 295, 280, '#ff94153e');
  ctx.globalAlpha = 1;
}

function advance(now) {
  const dt = Math.max(0, Math.min(.1, (now - lastFrame) / 1000));
  lastFrame = now;
  if (held && reserve < capacity) {
    rotation += dt * 2.7;
    reserve = Math.min(capacity, reserve + dt * 10);
    if (now - lastRatchet >= 105) {
      tick(4200, .33);
      lastRatchet = now;
    }
  }
  const speed = Math.min(1, Math.sqrt(reserve / 1.8));
  const beat = Math.floor(time * 5);
  time += dt * speed;
  if (!held) reserve = Math.max(0, reserve - dt);
  if (beat !== Math.floor(time * 5)) tick(beat % 2 ? 5600 : 4700, .19);
  rainVolume(reserve > 0 && !document.hidden ? speed : 0);
  render();
  if (reserve > 0) {
    requestAnimationFrame(advance);
  } else {
    document.body.classList.remove('running');
    status.textContent = 'Time has stopped. Wind the crown again.';
  }
}

function wind() {
  if (held) return;
  unlockSound();
  if (!reserve) {
    lastFrame = performance.now();
    startedAt = time;
    document.body.classList.add('running');
    status.textContent = 'Time is moving.';
    requestAnimationFrame(advance);
  }
  held = true;
  reserve = Math.min(capacity, reserve + 8);
  lastRatchet = performance.now();
  tick(4200, .33);
}

function release() {
  held = false;
}

for (const button of [crown, hint]) {
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    wind();
  });
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('click', event => {
    // Assistive technology may activate a button without a pointer.
    if (event.detail === 0 && !held) {
      wind();
      release();
    }
  });
}

function isWindKey(event) {
  return event.code === 'Space' || event.key === 'Enter';
}

window.addEventListener('keydown', event => {
  if (!isWindKey(event) || event.target.id === 'sound') return;
  event.preventDefault();
  if (!event.repeat) wind();
});
window.addEventListener('keyup', event => {
  if (!isWindKey(event) || event.target.id === 'sound') return;
  event.preventDefault();
  release();
});
window.addEventListener('blur', release);
portrait.addEventListener('change', render);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    release();
    rainVolume(0);
  }
});
render();
