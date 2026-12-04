import GuidedLesson from './GuidedLesson';
import './ElectricsMotion.css';

const STEPS = [
  ['Follow the series circuit', 'One path', 'The 2 Ω and 4 Ω resistors share one loop. Both carry 1 A. The voltage drops are 2 V and 4 V.'],
  ['See the current split', 'Two paths', 'Both branches connect across 6 V. The 2 Ω branch carries 3 A, while the 4 Ω branch carries 1.5 A. The source supplies 4.5 A.'],
  ['Open the switch', 'Break the loop', 'Opening the shared return path stops current in both branches. The ideal battery still has 6 V across its terminals.'],
];

const SERIES = [[72, 214], [72, 100], [548, 100], [548, 214]];
const TOP = [[72, 150], [72, 76], [548, 76], [548, 150]];
const BOTTOM = [[72, 150], [548, 150]];
const FEED = [[72, 214], [72, 150]];
const COLLECT = [[548, 150], [548, 214]];
const RETURN_LEFT = [[72, 214], [177, 214]];
const RETURN_RIGHT = [[548, 214], [365, 214]];
const RETURN_CENTRE = [[315, 214], [199, 214]];

function currentPoint(path, segments, distance) {
  for (let i = 0; i < segments.length; i++) {
    if (distance <= segments[i]) {
      const t = distance / segments[i];
      return path[i].map((start, axis) => start + t * (path[i + 1][axis] - start));
    }
    distance -= segments[i];
  }
  return path.at(-1);
}

function Wire({ path, current = 0, time, color }) {
  const segments = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  const length = segments.reduce((total, segment) => total + segment, 0);
  const count = Math.min(24, Math.max(1, Math.ceil(length * current / 110)));
  return (
    <g>
      <polyline className="circuit-wire" points={path.map(point => point.join(',')).join(' ')} />
      {current > 0 && Array.from({ length: count }, (_, index) => {
        const distance = (index / count * length + time * 120) % length;
        const [x, y] = currentPoint(path, segments, distance);
        return <circle key={index} cx={x} cy={y} r="4.1" fill={color ?? '#90ffd5'} />;
      })}
    </g>
  );
}

function Resistor({ x, y, label, current, voltage }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'} >
      <rect x="-37" y="-11" width="74" height="22" rx="6" fill="#221b38" />
      <polyline className="circuit-resistor" points="-36,0 -25,0 -18,-9 -10,9 -2,-9 6,9 14,-9 22,9 29,0 36,0" />
      <text y="-17">{label}</text>
      <text y="34">{current.toFixed(1)} A · {voltage.toFixed(1)} V</text>
    </g>
  );
}

export function CircuitDiagram({ setup, values, time }) {
  return (
    <div className="electric-stage circuit-motion-stage" role="img"
      aria-label={(setup.parallel ? 'Parallel' : 'Series') + ' circuit. Switch ' + (setup.closed ? 'closed.' : 'open.')}>
      <div className="electric-status" aria-hidden="true">{setup.parallel ? 'Parallel wiring' : 'Series wiring'} · {setup.closed ? 'Closed switch' : 'Open switch'}</div>
      <svg viewBox="0 0 620 265" aria-hidden="true">
        {setup.parallel ? <>
          <Wire path={FEED} current={values.total} time={time} />
          <Wire path={COLLECT} current={values.total} time={time} />
          <Wire path={TOP} current={values.i1} time={time} />
          <Wire path={BOTTOM} current={values.i2} time={time} color="#c2a1ff" />
          <Resistor x={310} y={76} label={'R₁ · ' + setup.first + ' Ω'} current={values.i1} voltage={values.v1} />
          <Resistor x={310} y={150} label={'R₂ · ' + setup.second + ' Ω'} current={values.i2} voltage={values.v2} />
        </> : <>
          <Wire path={SERIES} current={values.total} time={time} />
          <Resistor x={210} y={100} label={'R₁ · ' + setup.first + ' Ω'} current={values.i1} voltage={values.v1} />
          <Resistor x={410} y={100} label={'R₂ · ' + setup.second + ' Ω'} current={values.i2} voltage={values.v2} />
        </>}
        <Wire path={RETURN_RIGHT} current={values.total} time={time} />
        <Wire path={RETURN_CENTRE} current={values.total} time={time} />
        <Wire path={[...RETURN_LEFT].reverse()} current={values.total} time={time} />
        <line className="circuit-wire" x1="365" y1="214" x2="315" y2={setup.closed ? 214 : 192} />
        <circle cx="365" cy="214" r="4" fill="#ffd699" />
        <circle cx="315" cy="214" r="4" fill="#ffd699" />
        <path d="M177 200v28 M199 206v16" stroke="#ffd699" strokeWidth="4" />
        <text className="circuit-polarity" x="160" y="199">+</text>
        <text className="circuit-polarity" x="216" y="199">−</text>
        <text x="188" y="252">{setup.voltage.toFixed(1)} V</text>
      </svg>
      <p className="electric-stage-caption" aria-hidden="true">{setup.closed ? 'Follow conventional current around the circuit' : 'The break stops the current'}</p>
    </div>
  );
}

export default function CircuitMotion({ calculate, initial }) {
  return <GuidedLesson steps={STEPS} renderFrame={({ index, time }) => {
    const setup = { ...initial, parallel: index !== 0, closed: index !== 2 };
    const values = calculate(setup);
    return <>
      <CircuitDiagram setup={setup} values={values} time={time} />
      <dl className="gauss-guide-values">
        <div><dt>Source current</dt><dd>{values.total.toFixed(2)} A</dd></div>
        <div><dt>Current through R₁</dt><dd>{values.i1.toFixed(2)} A</dd></div>
        <div><dt>Current through R₂</dt><dd>{values.i2.toFixed(2)} A</dd></div>
      </dl>
    </>;
  }} note="Each marker represents conventional current direction. Denser groups indicate larger current. Marker speed is schematic." />;
}
