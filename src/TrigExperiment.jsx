import { useState } from 'react';
import TrigGraph from './TrigGraph';
import { formatValue, ratio } from './trigMath';
import './TrigExperiment.css';

const definitions = {
  sin: { sides: ['opposite', 'hypotenuse'], circle: 'y' },
  cos: { sides: ['adjacent', 'hypotenuse'], circle: 'x' },
  tan: { sides: ['opposite', 'adjacent'], circle: 'y ÷ x' },
  cot: { sides: ['adjacent', 'opposite'], circle: 'x ÷ y' },
  sec: { sides: ['hypotenuse', 'adjacent'], circle: '1 ÷ x' },
  csc: { sides: ['hypotenuse', 'opposite'], circle: '1 ÷ y' },
};

function RightTriangle({ angle, name }) {
  const adjacent = ratio('cos', angle);
  const opposite = ratio('sin', angle);
  const startX = 28, bottom = 158, span = 137;
  const right = startX + span * adjacent;
  const top = bottom - span * opposite;
  const corner = Math.min(7, span * adjacent / 3, span * opposite / 3);
  const ends = {
    opposite: `M${right} ${bottom}V${top}`,
    adjacent: `M${startX} ${bottom}H${right}`,
    hypotenuse: `M${startX} ${bottom}L${right} ${top}`,
  };
  const lengths = { opposite: 10 * opposite, adjacent: 10 * adjacent, hypotenuse: 10 };
  return (
    <div className="trig-triangle-stage">
      <svg className="trig-right-triangle" viewBox="0 0 198 190" role="img"
        aria-label={`Right triangle with a ${angle} degree angle and a hypotenuse of 10`}>
        <path d={`M${startX} ${bottom}H${right}V${top}Z`} fill="#17323d" />
        {Object.entries(ends).map(([side, d]) => <path key={side} className={'trig-side-' + side} d={d} />)}
        <path className="trig-right-mark" d={`M${right-corner} ${bottom}v${-corner}h${corner}`} />
        <circle cx={startX} cy={bottom} r="3.5" fill="#ffe5a1" />
        <text x={startX-4} y={bottom+18}>θ</text>
      </svg>
      <dl className="trig-lengths">
        {Object.entries(lengths).map(([side, length]) => <div key={side}>
          <dt><i className={'trig-key-' + side} />{side}</dt><dd>{formatValue(length)}</dd>
        </div>)}
      </dl>
      <p className="trig-answer"><span>{name}({angle}°) = {definitions[name].sides.join(' ÷ ')}</span>
        <strong id="trig-value">{formatValue(ratio(name, angle))}</strong>
      </p>
    </div>
  );
}

function radianLabel(angle) {
  if (angle === 0) return '0 rad';
  if (angle % 15 !== 0) return `≈ ${formatValue(angle * Math.PI / 180)} rad`;
  let divisor = 180;
  let remainder = Math.abs(angle);
  while (remainder) [divisor, remainder] = [remainder, divisor % remainder];
  const numerator = Math.abs(angle) / divisor;
  const denominator = 180 / divisor;
  return `${angle < 0 ? '−' : ''}${numerator === 1 ? '' : numerator}π${denominator === 1 ? '' : '/' + denominator} rad`;
}

export function UnitCircle({ angle }) {
  const x = ratio('cos', angle), y = ratio('sin', angle);
  const px = 80 + 57 * x, py = 80 - 57 * y;
  return (
  <figure>
    <svg viewBox="0 0 160 160" className="trig-unit-circle" role="img" aria-label={`Unit circle at ${Math.round(angle)} degrees`}>
      <circle cx="80" cy="80" r="57" className="trig-circle-ring" />
      <path className="trig-circle-axes" d="M7 80H150 M80 8V152" />
      <text x="148" y="74">x</text><text x="86" y="13">y</text>
      <path className="trig-point-project" d={`M${px} 80V${py}H80`} />
      <path className="trig-radius" d={`M80 80L${px} ${py}`} />
      <circle cx={px} cy={py} r="4" fill="#ffe5a1" />
    </svg>
    <figcaption>(x, y) ≈ ({formatValue(x)}, {formatValue(y)})</figcaption>
  </figure>
  );
}

function CircleExperiment({ angle, name }) {
  const result = ratio(name, angle);
  return (
    <div className="trig-circle-stage">
      <div className="trig-circle-pair">
        <UnitCircle angle={angle} />
        <TrigGraph name={name} angle={angle} compact />
      </div>
      <p className="trig-answer"><span>{name}({angle}°) = {definitions[name].circle}</span>
        <strong id="trig-value">{formatValue(result)}</strong>
        <small id="trig-radians">{angle}° {angle % 15 === 0 ? '= ' : ''}{radianLabel(angle)}</small>
      </p>
      {result === null && <p className="trig-zero-note">The denominator is zero at this angle.</p>}
    </div>
  );
}

export default function TrigExperiment({ grade }) {
  const triangle = grade === 10;
  const [angleText, setAngleText] = useState('');
  const [angle, setAngle] = useState(30);
  const [name, setName] = useState('sin');
  const min = triangle ? 0 : -360, max = triangle ? 90 : 360;
  const sliderMin = triangle ? 1 : min, sliderMax = triangle ? 89 : max;
  const sliderAngle = Math.max(sliderMin, Math.min(sliderMax, Math.round(angle)));
  function allowed(degrees) {
    return Number.isFinite(degrees) && (triangle ? degrees > min && degrees < max : degrees >= min && degrees <= max);
  }
  const valid = angleText === '' || allowed(Number(angleText));

  function enterAngle(text) {
    setAngleText(text);
    if (text !== '' && allowed(Number(text))) setAngle(Number(text));
  }
  return (
    <section className="nl-panel trig-experiment" data-grade={grade} aria-labelledby="trig-experiment-title">
      <h2 id="trig-experiment-title">{triangle ? 'Measure a right triangle' : 'Follow an angle around the unit circle'}</h2>
      <p>{triangle ? 'Keep the hypotenuse at 10. Change θ from 30° to 60°. Which side gets longer?' : 'Compare 30° with 150°. Watch the coordinates and see which ratios change sign.'}</p>
      <div className="trig-input-row">
        <label htmlFor="trig-ratio">Ratio
          <select id="trig-ratio" value={name} onChange={event => setName(event.target.value)}>
            {Object.keys(definitions).map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label htmlFor="trig-angle">Enter an angle (°)
          <input id="trig-angle" type="number" step="any" min={min} max={max} value={angleText} placeholder="e.g. 45"
            aria-invalid={!valid} aria-describedby={valid ? undefined : 'trig-angle-hint'}
            onChange={event => enterAngle(event.target.value)} />
        </label>
        <div className="trig-angle-dial">
          <label htmlFor="trig-angle-sweep">Angle slider · {sliderAngle}°</label>
          <input id="trig-angle-sweep" type="range" min={sliderMin} max={sliderMax} step="1"
            value={sliderAngle} aria-valuetext={sliderAngle + ' degrees'} onChange={event => {
              setAngle(event.target.valueAsNumber);
              setAngleText('');
            }} />
          <div aria-hidden="true"><span>{sliderMin}°</span><span>{sliderMax}°</span></div>
        </div>
      </div>
      {valid
        ? triangle ? <RightTriangle angle={angle} name={name} /> : <CircleExperiment angle={angle} name={name} />
        : <p id="trig-angle-hint" role="status">{triangle ? 'Use an acute angle: greater than 0° and less than 90°.' : 'Enter an angle from −360° to 360°.'}</p>}
    </section>
  );
}

