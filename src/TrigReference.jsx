import TrigGraph from './TrigGraph';
import './TrigReference.css';

const triangleAngle = Math.atan2(3, 4) * 180 / Math.PI;

const sides = {
  opposite: { length: 3, line: 'M122 88 V16', x: 135, y: 58 },
  adjacent: { length: 4, line: 'M26 88 H122', x: 74, y: 106 },
  hypotenuse: { length: 5, line: 'M26 88 L122 16', x: 68, y: 49 },
};

const ratios = [
  { name: 'sin', title: 'Sine', numerator: 'opposite', denominator: 'hypotenuse',
    note: 'The curve starts at 0, peaks at 1 at 90°, and reaches −1 at 270°.' },
  { name: 'cos', title: 'Cosine', numerator: 'adjacent', denominator: 'hypotenuse',
    note: 'The curve starts at 1, crosses zero at 90°, and reaches −1 at 180°.' },
  { name: 'tan', title: 'Tangent', numerator: 'opposite', denominator: 'adjacent',
    note: 'Each rising branch repeats after 180°. Tangent is undefined at 90° and 270°.' },
  { name: 'cot', title: 'Cotangent', numerator: 'adjacent', denominator: 'opposite',
    note: 'Each falling branch repeats after 180°. Cotangent is undefined at multiples of 180°.' },
  { name: 'sec', title: 'Secant', numerator: 'hypotenuse', denominator: 'adjacent',
    note: 'Secant is 1/cos θ. Its branches stay at or beyond ±1, with gaps at 90° and 270°.' },
  { name: 'csc', title: 'Cosecant', numerator: 'hypotenuse', denominator: 'opposite',
    note: 'Cosecant is 1/sin θ. It touches 1 at 90° and −1 at 270° and is undefined at multiples of 180°.' },
];

function SideDiagram({ numerator, denominator }) {
  return (
    <svg className="trig-side-diagram" viewBox="0 0 154 114" role="img"
      aria-label="Right triangle with angle theta, opposite side 3, adjacent side 4 and hypotenuse 5">
      <path d="M26 88 L122 16 V88 Z" fill="#172735" />
      <path className="trig-angle-mark" d="M50 88 A24 24 0 0 0 45.2 73.6 M114 88 V80 H122" />
      <text className="trig-theta-mark" x="57" y="82">θ</text>
      {Object.entries(sides).map(([name, side]) => (
        <g key={name} className={name === numerator ? 'trig-top-side' : name === denominator ? 'trig-bottom-side' : undefined}>
          <path className="trig-side" d={side.line} />
          <text x={side.x} y={side.y} textAnchor="middle">{side.length}</text>
        </g>
      ))}
    </svg>
  );
}

export default function TrigReference() {
  return (
    <section className="trig-reference" aria-labelledby="trig-reference-title">
      <header>
        <h2 id="trig-reference-title">Six trigonometric ratios</h2>
        <p>Each triangle has θ ≈ 36.87°. The gold point shows where its side ratio falls on the graph.</p>
      </header>
      <div className="trig-reference-grid">
        {ratios.map(({ name, title, numerator, denominator, note }) => (
          <article className="trig-reference-card" key={name}>
            <h3>{title}</h3>
            <div className="trig-ratio-example">
              <SideDiagram numerator={numerator} denominator={denominator} />
              <div className="trig-ratio-equation" role="img" aria-label={`${title} of theta equals ${numerator} over ${denominator}, or ${sides[numerator].length} over ${sides[denominator].length} in this triangle`}>
                <span>{name} θ =</span>
                <span className="trig-fraction"><span>{numerator}</span><span>{denominator}</span></span>
                <span>=</span>
                <span className="trig-fraction"><span>{sides[numerator].length}</span><span>{sides[denominator].length}</span></span>
              </div>
            </div>
            <TrigGraph name={name} angle={triangleAngle} compact />
            <p>{note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
