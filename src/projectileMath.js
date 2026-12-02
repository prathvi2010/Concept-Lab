export function projectileFlight(angle, speed, gravity, height = 0) {
  const radians = angle * Math.PI / 180;
  const vx = speed * Math.cos(radians);
  const vy = speed * Math.sin(radians);
  const flightTime = (vy + Math.sqrt(vy ** 2 + 2 * gravity * height)) / gravity;

  return {
    angle, gravity, height, vx, vy, flightTime,
    range: vx * flightTime,
    maxHeight: height + vy ** 2 / (2 * gravity),
  };
}

export function projectilePosition({ vx, vy, height, gravity }, time) {
  return { x: vx * time, y: Math.max(0, height + vy * time - gravity * time ** 2 / 2) };
}
