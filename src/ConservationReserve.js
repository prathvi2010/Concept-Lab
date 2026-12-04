const HABITATS = [
  { name: 'Woodland', center: [154, 105], color: '#8dc798', plants: [[115, 127], [156, 142], [197, 128]] },
  { name: 'Stream edge', center: [326, 162], color: '#a4e2d2', plants: [[304, 190], [351, 207]] },
  { name: 'Meadow', center: [556, 190], color: '#eed089', plants: [[501, 214], [544, 233], [583, 207], [618, 235]] },
];
const BANK = [602, 85];

function noise(index) {
  const value = Math.sin(index * 91.63 + 4.7) * 43758.5453;
  return value - Math.floor(value);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function river(ctx, color, width, distance = 0) {
  ctx.beginPath();
  ctx.moveTo(444 + distance, -30);
  ctx.bezierCurveTo(445 + distance, 52, 245 + distance, 89, 283 + distance, 159);
  ctx.bezierCurveTo(309 + distance, 217, 443 + distance, 185, 384 + distance, 287);
  ctx.bezierCurveTo(361 + distance, 326, 308 + distance, 340, 317 + distance, 381);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawTree(ctx, x, y, size, hue, sway = 0) {
  ellipse(ctx, x + size * .38, y + size * .25, size, size * .45, '#0b191f55');
  ctx.fillStyle = '#443b2d';
  ctx.fillRect(x - 1.5, y - size, 3, size);
  ellipse(ctx, x + sway, y - size * .9, size * .82, size * .87, 'hsl(' + hue + ' 35% 24%)');
  ellipse(ctx, x - size * .2 + sway, y - size * 1.12, size * .59, size * .65, 'hsl(' + hue + ' 36% 37%)');
  ellipse(ctx, x - size * .31 + sway, y - size * 1.28, size * .38, size * .38, 'hsl(' + hue + ' 40% 45%)');
}

function pin(ctx, text, x, y, color) {
  ctx.font = '700 17px system-ui';
  ctx.textAlign = 'center';
  const width = ctx.measureText(text).width + 28;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 15, width, 29, 8);
  ctx.fillStyle = '#102229f5';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#f8f9e9';
  ctx.fillText(text, x, y + 5);
}

export default function drawReserve(ctx, width, height, setup, outcome, options = {}) {
  const { disturbance = 0, storage = 0, event, time = 0 } = options;
  ctx.save();
  ctx.scale(width / 720, height / 350);
  const base = ctx.createLinearGradient(0, 0, 690, 350);
  base.addColorStop(0, '#244c40');
  base.addColorStop(.45, '#52735a');
  base.addColorStop(1, '#8a8650');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 720, 350);

  // Continuous ground cover, with denser canopies on the western slope.
  for (let i = 0; i < 300; i++) {
    const x = 720 * noise(i), y = 350 * noise(i + 310);
    ellipse(ctx, x, y, 4 + noise(i + 675) * 17, 2 + noise(i + 919) * 6,
      i % 2 ? '#d3d09518' : '#182f2a26');
  }
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(-20, i * 32 - 34);
    ctx.bezierCurveTo(61, 6 + i * 34, 160, -53 + i * 27, 268, 23 + i * 29);
    ctx.strokeStyle = '#d6e9ab27';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  river(ctx, '#b6ac75', 43);
  if (event === 'flood') river(ctx, '#72acc57d', 45 + disturbance * 52);
  river(ctx, '#226777', 28 + (event === 'flood' ? disturbance * 22 : 0));
  river(ctx, '#74c9c0', 3, -6);
  ctx.save();
  ctx.setLineDash([7, 21]);
  ctx.lineDashOffset = -time * 28;
  river(ctx, '#c5f1db9c', 2, 6);
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(720, 97);
  ctx.quadraticCurveTo(595, 111, 519, 130);
  ctx.quadraticCurveTo(407, 154, 414, 207);
  ctx.strokeStyle = '#c5ae75';
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 66; i++) {
    const x = 12 + noise(i + 115) * 238, y = 26 + noise(i + 231) * 250;
    drawTree(ctx, x, y, 5 + noise(i + 497) * 8, 120 + noise(i + 515) * 36, Math.sin(time * 2 + i) * .6);
  }
  if (event === 'drought') {
    ctx.globalAlpha = disturbance * .48;
    ellipse(ctx, 557, 226, 160, 97, '#dcad5f');
    ctx.globalAlpha = 1;
  }
  for (const [index, habitat] of HABITATS.entries()) {
    const [x, y] = habitat.center;
    if (setup.groups[index]) {
      ctx.beginPath();
      ctx.ellipse(x, y + 28, index === 1 ? 60 : 92, 49, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffe095';
      ctx.setLineDash([8, 5]);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const [plant, [px, py]] of habitat.plants.entries()) {
      const stress = plant >= outcome.counts[index] ? disturbance : 0;
      const green = 'hsl(' + (99 - stress * 67) + ' 66% ' + (68 - stress * 25) + '%)';
      ellipse(ctx, px, py + 1, 10, 4, '#172e2a92');
      ctx.strokeStyle = green;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px - 2, py - 8, px + 2 + stress * 7, py - 15 + stress * 9);
      ctx.stroke();
      ellipse(ctx, px - 3 + stress * 4, py - 9 + stress * 5, 5, 2.6, green);
      ellipse(ctx, px + 5 + stress * 3, py - 13 + stress * 7, 4.5, 2.6, green);
      if (stress < .8) ellipse(ctx, px + 2, py - 17, 3, 3, habitat.color);
    }
    pin(ctx, habitat.name, x, y - 18, habitat.color);
  }

  const [bx, by] = BANK;
  ctx.fillStyle = '#d8b889';
  ctx.fillRect(bx - 26, by - 23, 52, 23);
  ctx.fillStyle = '#374b60';
  ctx.beginPath();
  ctx.moveTo(bx - 31, by - 22);
  ctx.lineTo(bx, by - 44);
  ctx.lineTo(bx + 31, by - 22);
  ctx.fill();
  ctx.fillStyle = setup.bank && storage === 1 ? '#ffe095' : '#638088';
  ctx.fillRect(bx - 5, by - 15, 10, 14);
  pin(ctx, 'Seed bank', bx, by + 19, '#f2ca7f');

  if (setup.bank && storage > 0 && storage < 1) {
    for (let i = 0; i < 3; i++) {
      const x = 560 + (bx - 560) * storage + 9 * (i - 1);
      const y = 222 + (by - 230) * storage - 43 * Math.sin(Math.PI * storage);
      ellipse(ctx, x, y, 4, 3, '#ffe18b');
    }
  }

  const vignette = ctx.createRadialGradient(360, 180, 150, 360, 180, 401);
  vignette.addColorStop(0, '#061b2200');
  vignette.addColorStop(1, '#07151f83');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 720, 350);
  ctx.restore();
}
