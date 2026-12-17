const turn = Math.PI * 2;
const brass = '#edb053';
const highlight = '#ffe6ac';

function circle(ctx, radius, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, turn);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

// Paint the enamel, engraved rings and hour markers once.
function dialPlate() {
  const plate = document.createElement('canvas');
  plate.width = plate.height = 332;
  const ctx = plate.getContext('2d');
  ctx.translate(166, 166);
  const enamel = ctx.createRadialGradient(-52, -68, 0, 0, 0, 164);
  enamel.addColorStop(0, '#21424b');
  enamel.addColorStop(.63, '#0c232e');
  enamel.addColorStop(1, '#020609');
  circle(ctx, 162, enamel);
  for (let i = 0; i < 120; i++) {
    ctx.rotate(turn / 120);
    ctx.beginPath();
    ctx.ellipse(0, -53, 13, 51, .2, 0, turn);
    ctx.strokeStyle = '#8abfc622';
    ctx.stroke();
  }
  for (const r of [104, 107, 141, 154, 157]) circle(ctx, r, null, '#bf8547');
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 5 ? '#bb965d' : highlight;
    ctx.fillRect(-1, -152, 2, i % 5 ? 6 : 10);
    ctx.rotate(turn / 60);
  }
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'black';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 2;
  for (const number of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']) {
    ctx.fillStyle = highlight;
    ctx.fillText(number, 0, -122);
    ctx.rotate(turn / 12);
  }
  ctx.fillStyle = brass;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('✦', 0, -80);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('C A L A M E', 0, -58);
  ctx.translate(0, 59);
  circle(ctx, 46, '#050806', brass, 3);
  circle(ctx, 42, null, '#986136');
  return plate;
}

const plate = dialPlate();

function gear(ctx, radius, angle) {
  ctx.save();
  ctx.rotate(angle);
  circle(ctx, radius, '#281706', '#b07d37', 4);
  circle(ctx, radius - 2, null, highlight);
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i < 12 ? brass : '#ab6932';
    ctx.fillRect(-1.5, radius, 3, 4);
    if (i % 4 === 0) ctx.fillRect(-1.5, 0, 3, radius - 2);
    ctx.rotate(turn / 24);
  }
  circle(ctx, 6, brass);
  circle(ctx, 3, '#911c09', highlight);
  ctx.restore();
}

function movement(ctx, time) {
  ctx.save();
  ctx.translate(0, 59);
  circle(ctx, 41);
  ctx.clip();
  ctx.translate(30, -16);
  gear(ctx, 19, Math.floor(time * 2.5) * turn / 24);
  ctx.translate(-3, 35);
  gear(ctx, 14, -time * .6);
  ctx.translate(-38, -17);
  const swing = Math.sin(time * turn * 1.25);
  gear(ctx, 27, swing * 34 * Math.PI / 180);
  for (let i = 10; i <= 22; i += 4) circle(ctx, i + swing, null, '#ffdf948f');
  ctx.restore();
}

function hand(ctx, turns, length, width) {
  ctx.save();
  ctx.rotate(turns * turn);
  ctx.beginPath();
  ctx.moveTo(0, -length);
  ctx.lineTo(width, -length * .6);
  ctx.lineTo(2, 13);
  ctx.lineTo(-2, 13);
  ctx.lineTo(-width, -length * .6);
  ctx.closePath();
  ctx.fillStyle = brass;
  ctx.strokeStyle = '#fff1bd';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffefb1';
  ctx.fillRect(-1.5, -length * .82, 3, length * .65);
  ctx.restore();
}

export function drawWatch(ctx, time, reserve, winding) {
  ctx.save();
  ctx.translate(766, 545);
  ctx.drawImage(plate, -166, -166);
  movement(ctx, time);

  // Power reserve runs along the outside of the minute track.
  ctx.shadowColor = '#ffad22';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 157, -turn / 4, (reserve - .25) * turn);
  ctx.strokeStyle = winding ? '#ffffbf' : '#ffd070';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.shadowColor = '#000';
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 4;
  const seconds = 10 * 3600 + 8 * 60 + 37 + time;
  hand(ctx, seconds / 43200, 94, 7);
  hand(ctx, seconds / 3600, 133, 5);
  ctx.rotate(Math.floor(seconds * 5) * turn / 300);
  ctx.fillStyle = '#ff5a28';
  ctx.fillRect(-1, -144, 2, 180);
  circle(ctx, 9, '#a55417', highlight, 2);
  circle(ctx, 4, highlight);
  ctx.restore();
}

// Ridges travel across the bulb, closer together at the silhouette.
export function turnCrown(ctx, rotation) {
  ctx.save();
  ctx.translate(767, 290);
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 27, 0, 0, turn);
  ctx.clip();
  const sheen = ctx.createLinearGradient(-44, 0, 44, 0);
  sheen.addColorStop(0, '#fd870c');
  sheen.addColorStop(.22, '#fff391');
  sheen.addColorStop(.55, '#e3841a');
  sheen.addColorStop(.85, '#481502');
  sheen.addColorStop(1, '#7ac2d0');
  ctx.fillStyle = sheen;
  ctx.fillRect(-44, -27, 88, 54);
  for (let i = 0; i < 24; i++) {
    const theta = rotation + turn * i / 24;
    if (Math.cos(theta) < 0) continue;
    const x = Math.sin(theta) * 44;
    ctx.beginPath();
    ctx.moveTo(x * .68, -28);
    ctx.quadraticCurveTo(x * 1.33, 0, x * .68, 28);
    ctx.strokeStyle = '#220d04';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}
