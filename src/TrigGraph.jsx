import { useId, useMemo } from 'react';
import { ratio } from './trigMath';
import './TrigGraph.css';

// Find the angles where the denominator vanishes before sampling each branch.
function polesInWindow(name, start, end) {
  if (name === 'sin' || name === 'cos') return [];
  const firstPole = name === 'tan' || name === 'sec' ? 90 : 0;
  const firstIndex = Math.ceil((start - firstPole) / 180);
  const lastIndex = Math.floor((end - firstPole) / 180);
  const poles = [];
  for (let i = firstIndex; i <= lastIndex; i++) {
    poles.push(firstPole + 180 * i);
  }
  return poles;
}

export default function TrigGraph({ name, angle = null, compact = false }) {
  const clipId = useId();
  const start = angle > 0 ? (Math.ceil(angle / 360) - 1) * 360 : Math.floor((angle ?? 0) / 360) * 360;
  const end = start + 360;
  const bounded = name === 'sin' || name === 'cos';
  const limit = bounded ? 1.5 : (compact ? 4 : 5);
  const width = compact ? 326 : 620;
  const height = compact ? 158 : 260;
  const left = 28, right = width - (compact ? 22 : 34), top = 15, bottom = height - 30;
  const x = d => left + (d - start) / 360 * (right - left);
  const y = value => bottom - (value + limit) / (2 * limit) * (bottom - top);
  const poles = useMemo(() => polesInWindow(name, start, end), [name, start, end]);
  const path = useMemo(() => {
    const cuts = [start, ...poles.filter(p => p > start && p < end), end];
    const commands = [];
    for (let i = 1; i < cuts.length; i++) {
      const low = cuts[i-1], high = cuts[i];
      const samples = Math.max(2, Math.ceil((high - low) * 1.5));
      for (let step = 0; step <= samples; step++) {
        let d = low + (high - low) * step / samples;
        if (step === 0 && poles.includes(low)) d += 1e-7;
        if (step === samples && poles.includes(high)) d -= 1e-7;
        const v = ratio(name, d);
        if (v === null) continue;
        // The SVG clips outside the frame. Bound extreme coordinates near a pole.
        const plotted = Math.max(-2 * limit, Math.min(2 * limit, v));
        const px = left + (d - start) / 360 * (right - left);
        const py = bottom - (plotted + limit) / (2 * limit) * (bottom - top);
        commands.push(`${step === 0 ? 'M' : 'L'}${px.toFixed(2)},${py.toFixed(2)}`);
      }
    }
    return commands.join(' ');
  }, [start, end, poles, name, limit, left, right, top, bottom]);

  const value = angle === null ? null : ratio(name, angle);
  const ticks = bounded ? [-1, 0, 1] : [-4, -2, 0, 2, 4];
  return (
    <svg className={`trig-graph${compact ? ' trig-graph-compact' : ''}`} viewBox={`0 0 ${width} ${height}`}
      role="img" aria-label={`y = ${name}(θ) from ${start}° to ${end}°`}>
      <defs><clipPath id={clipId}><rect x={left} y={top} width={right-left} height={bottom-top} /></clipPath></defs>
      {ticks.map(t => <g key={t}>
        <path className={t === 0 ? 'trig-graph-axis' : 'trig-graph-grid'} d={`M${left} ${y(t)}H${right}`} />
        <text x={left-5} y={y(t)+4} textAnchor="end">{t}</text>
      </g>)}
      {[0, 90, 180, 270, 360].map(delta => <g key={delta}>
        <path className="trig-graph-grid" d={`M${x(start+delta)} ${top}V${bottom}`} />
        <text x={x(start+delta)} y={bottom+18} textAnchor="middle">{start+delta}°</text>
      </g>)}
      <text x={left-6} y={top-3} textAnchor="end">y</text>
      <text x={right+8} y={y(0)+4}>θ</text>
      {poles.map(pole => <path key={pole} className="trig-graph-pole" d={`M${x(pole)} ${top}V${bottom}`} />)}
      <path className="trig-graph-curve" clipPath={`url(#${clipId})`} d={path} />
      {angle !== null && <path className="trig-graph-guide" d={`M${x(angle)} ${top}V${bottom}`} />}
      {value !== null && (Math.abs(value) <= limit
        ? <circle className="trig-graph-point" cx={x(angle)} cy={y(value)} r="5" />
        : <path className="trig-graph-edge" transform={`translate(${x(angle)} ${value > 0 ? top : bottom}) scale(1 ${Math.sign(value)})`} d="M0 0l-5 8h10z" />)}
    </svg>
  );
}
