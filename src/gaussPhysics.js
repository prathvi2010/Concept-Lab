export const GAUSS_EPSILON = 8.8541878128e-12;

export function gaussCharges({ first, firstX, second, secondX }) {
  return [[first, firstX], [second, secondX]].filter(([value]) => value !== 0);
}

export function gaussFlux(setup) {
  const { radius } = setup;
  const charges = gaussCharges(setup);
  if (charges.some(([, x]) => Math.abs(Math.abs(x) - radius) < 1e-8)) return null;
  const enclosed = charges.reduce((total, [value, x]) => total + (Math.abs(x) < radius ? value : 0), 0);
  return { enclosed, net: enclosed * 1e-9 / GAUSS_EPSILON };
}

export function gaussNormalField(normal, setup) {
  const [nx, ny, nz] = normal;
  let total = 0;
  for (const [value, position] of gaussCharges(setup)) {
    const x = nx * setup.radius - position;
    const y = ny * setup.radius;
    const z = nz * setup.radius;
    const distance = Math.hypot(x, y, z);
    if (distance < 1e-8) return null;
    total += value * 1e-9 * (x * nx + y * ny + z * nz) / (4 * Math.PI * GAUSS_EPSILON * distance ** 3);
  }
  return total;
}
