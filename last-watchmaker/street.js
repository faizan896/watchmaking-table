// Window coordinates follow the 1536 × 1024 background. Keep the rain
// behind the lamp, tools, onion crown and bezel.
const glass = new Path2D(
  'M410 0 H1330 V448 H1297 V563 H971 ' +
  'C976 450 891 355 793 345 V320 Q838 260 767 260 ' +
  'Q696 260 740 320 V345 C640 355 557 450 562 563 H382 V415 H410 Z'
);
const rain = Array.from({length: 420}, () => ({
  x: Math.random() * 970,
  y: Math.random() * 600,
  speed: 340 + Math.random() * 620
}));

export function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function traffic(ctx, rickshaw, time) {
  const x = 1470 - (time % 11) * 216;
  if (x < 185 || x > 1430) return;
  const y = 353 + Math.round(1.4 * Math.sin(time * 18));
  ctx.save();
  ctx.globalAlpha = .9;
  ctx.drawImage(rickshaw, x, y);
  ctx.globalCompositeOperation = 'screen';
  const beam = ctx.createLinearGradient(x - 140, 0, x + 17, 0);
  beam.addColorStop(0, 'transparent');
  beam.addColorStop(1, '#ffcd756b');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x + 17, y + 60);
  ctx.lineTo(x - 140, y + 110);
  ctx.lineTo(x - 140, y + 150);
  ctx.fill();
  glow(ctx, x + 13, y + 60, 49, '#ffe597');
  glow(ctx, x + 145, y + 62, 19, '#ff2d08');
  ctx.globalAlpha = .46;
  for (let i = 0; i < 95; i += 3) {
    const shift = (4 + i * .14) * Math.sin(i * 4 + time * 9);
    ctx.drawImage(rickshaw, 0, 111 - i, 150, 3, x + shift, y + 116 + i, 150, 3);
  }
  ctx.restore();
}

function droplet(ctx, shop, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, -1.65);
  ctx.bezierCurveTo(2.6, 2, -2.6, 2, 0, -1.65);
  ctx.clip();
  // Refract an inverted sample of the lit street into the bead.
  ctx.scale(-1, -1);
  ctx.drawImage(shop, x - 65, 235, 130, 240, -1, -1, 2, 3);
  ctx.fillStyle = '#cbf5ff';
  ctx.fillRect(.18, .04, .3, .55);
  ctx.fillRect(-.5, -.72, .65, .15);
  ctx.restore();
}

export function drawStreet(ctx, shop, rickshaw, time) {
  ctx.save();
  ctx.clip(glass);
  for (let y = 449; y < 563; y += 3) {
    const offset = 7 * Math.sin(y * 2.7 + time * 4) + 3 * Math.cos(y * .46 - time * 6);
    ctx.drawImage(shop, 365, y, 960, 2, 365 + offset, y, 960, 2);
  }
  traffic(ctx, rickshaw, time);
  glow(ctx, 1045, 326, 85, '#ff89113d');
  glow(ctx, 534, 321, 65, '#ffb23836');
  ctx.lineWidth = 1.6;
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    for (let i = layer; i < rain.length; i += 3) {
      const drop = rain[i];
      const y = (drop.y + time * drop.speed) % 600;
      const x = 390 + drop.x - y * .08;
      const length = 6 + layer * 6;
      ctx.moveTo(x, y);
      ctx.lineTo(x - length * .08, y + length);
    }
    ctx.strokeStyle = ['#86b5f52a', '#bbdfff47', '#e3f8ff66'][layer];
    ctx.stroke();
  }
  for (let i = 0; i < 42; i++) {
    const drop = rain[i];
    const y = (drop.y + time * (i % 5) * 5) % 600;
    droplet(ctx, shop, 380 + drop.x, y, 1.5 + i % 4);
  }
  const t = (time + 2.4) % 5;
  const y = t ** 2 * 45 - 110;
  const x = 876 + 3 * Math.sin(y * .05);
  const trace = ctx.createLinearGradient(0, y - 112, 0, y);
  trace.addColorStop(0, 'transparent');
  trace.addColorStop(1, '#bfedff66');
  ctx.fillStyle = trace;
  ctx.fillRect(x - 2, y - 112, 4, 112);
  droplet(ctx, shop, x, y, 8);
  ctx.restore();
}

const tea = new Path2D(
  'M1078 575 Q1080 564 1171 564 Q1260 565 1263 575 L1239 735 ' +
  'Q1327 744 1328 763 Q1329 778 1297 787 Q1280 820 1171 821 ' +
  'Q1065 820 1044 785 Q1020 770 1021 762 Q1025 742 1101 735 Z'
);

export function drawChai(ctx, shop, time, portrait) {
  ctx.save();
  // Bring the cup inside the phone crop. Extend the empty wood behind it.
  if (portrait) {
    ctx.drawImage(shop, 974, 564, 44, 265, 974, 564, 230, 265);
    ctx.translate(1031, 731);
    ctx.scale(.77, .77);
    ctx.translate(-1171, -702);
    ctx.save();
    ctx.clip(tea);
    ctx.drawImage(shop, 0, 0);
    ctx.restore();
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let wisp = 0; wisp < 3; wisp++) {
    for (let i = 0; i < 90; i++) {
      const age = (i / 90 + time * .3) % 1;
      const phase = wisp * 2 + age * 8 - time * 2.5;
      const x = 1140 + wisp * 31 + Math.sin(phase) * (6 + age * 20) - 45 * age ** 2;
      const y = 625 - age * (160 + wisp * 31);
      ctx.globalAlpha = .09 * Math.sin(Math.PI * age) * (1 - age);
      ctx.fillStyle = '#f1d8bc';
      ctx.fillRect(Math.round(x), Math.round(y), 3 + 13 * age, 7);
    }
  }
  ctx.restore();
}
