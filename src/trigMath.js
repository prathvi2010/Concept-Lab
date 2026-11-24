export function ratio(name, degrees) {
  const turn = degrees % 360;
  const radians = turn * Math.PI / 180;
  const sin = turn % 180 === 0 ? 0 : Math.sin(radians);
  const cos = Math.abs(turn % 180) === 90 ? 0 : Math.cos(radians);
  switch (name) {
    case 'sin': return sin;
    case 'cos': return cos;
    case 'tan': return cos === 0 ? null : sin / cos;
    case 'cot': return sin === 0 ? null : cos / sin;
    case 'sec': return cos === 0 ? null : 1 / cos;
    case 'csc': return sin === 0 ? null : 1 / sin;
    default: return null;
  }
}

export function formatValue(value) {
  if (value === null) return 'undefined';
  if (value !== 0 && (Math.abs(value) < 0.0001 || Math.abs(value) >= 1e7)) {
    return value.toExponential(3);
  }
  return String(Number(value.toFixed(4)));
}
