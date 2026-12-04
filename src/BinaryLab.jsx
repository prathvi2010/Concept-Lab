import { useState } from 'react';
import NumberLabSections from './NumberLabSections';
import GuidedLesson from './GuidedLesson';
import './BinaryExperiments.css';

const weights = [128,64,32,16,8,4,2,1];
const targets = [13,42,85,128,195,255];

function binary(value, places) {
  return value.toString(2).padStart(places, '0');
}

function FourSwitches() {
  const [value, setValue] = useState(0);
  const places = [8, 4, 2, 1];
  const on = places.filter(place => value & place);
  return <section className="nl-panel">
    <h2>Count with four switches</h2>
    <p>Turn on 4 and 1 to make 5. What changes when you also turn on 2?</p>
    <div className="byte-switches four-switches">
      {places.map(place => <button key={place} aria-label={'Place value ' + place}
        aria-pressed={Boolean(value & place)} onClick={() => setValue(current => current ^ place)}>
        <strong>{value & place ? '1' : '0'}</strong><span>{place}</span>
      </button>)}
    </div>
    <p className="binary-sum" aria-live="polite">{on.length ? on.join(' + ') + ' = ' + value : 'All switches off = 0'}</p>
  </section>;
}

function Addition() {
  const [first, setFirst] = useState(1);
  const [second, setSecond] = useState(1);
  const sum = first + second;
  const carryToTwos = (first & 1) + (second & 1) >= 2;
  const carryToFours = sum >= 4;
  const carries = (carryToFours ? '1' : '·') + (carryToTwos ? '1' : '·') + '·';
  return <section className="nl-panel">
    <h2>Add two binary numbers</h2>
    <p>Change either number. Each time a column reaches two, it carries 1 to the left.</p>
    <div className="binary-addition" aria-label="Binary addition">
      <div><span>Carry in</span><code>{carries}</code></div>
      <div><span>First number</span><code>{binary(first, 3)}</code></div>
      <div><span>+ Second number</span><code>{binary(second, 3)}</code></div>
      <div className="binary-total"><span>Sum</span><code>{binary(sum, 3)}</code></div>
    </div>
    <div className="binary-sliders">
      <label className="nl-slider">First number <b>{first}</b><input aria-label="First number" type="range" min="0" max="3" value={first} onChange={e => setFirst(Number(e.target.value))} /></label>
      <label className="nl-slider">Second number <b>{second}</b><input aria-label="Second number" type="range" min="0" max="3" value={second} onChange={e => setSecond(Number(e.target.value))} /></label>
    </div>
    <p aria-live="polite">{first} + {second} = {sum} in decimal.</p>
  </section>;
}

function ByteCounter() {
  const [sum, setSum] = useState(254);
  const stored = sum % 256;
  return <section className="nl-panel">
    <h2>Find the limit of a byte</h2>
    <p>Add 1 twice. Watch what an unsigned eight-bit counter stores after 255.</p>
    <div className="nl-reading"><div><small>Stored bits</small><strong>{binary(stored, 8)}</strong></div>
      <div><small>Stored value</small><strong>{stored}</strong></div></div>
    <div className="nl-options">
      <button onClick={() => setSum(current => (current % 256) + 1)}>Add 1</button>
      <button onClick={() => setSum(254)}>Reset to 254</button>
    </div>
    <p role="status">{sum === 256 ? '255 + 1 = 256. The ninth bit carries out, so the stored byte wraps to 0.' : ''}</p>
  </section>;
}

function Board({ challenge = false }) {
  const [value, setValue] = useState(challenge ? 0 : 42);
  const [round, setRound] = useState(0);
  const bits = value.toString(2).padStart(8, '0');
  const terms = weights.filter(w => value & w);
  return <section className="nl-panel"><h2>{challenge ? 'Encode ' + targets[round] : 'Inside one byte'}</h2>
    <p>{challenge ? 'Set the switches to encode the target in unsigned binary.' : 'Flip a switch and follow its contribution to the decimal sum.'}</p>
    <div className="byte-switches">{weights.map((w, i) =>
      <button key={w} aria-label={'Place value ' + w} aria-pressed={Boolean(value & w)} onClick={() => setValue(v => v ^ w)}>
        <small>2<sup>{7-i}</sup></small><strong>{bits[i]}</strong><span>{w}</span></button>)}</div>
    <div className="nl-reading"><div><small>Binary</small><strong>{bits}</strong></div><div><small>Decimal</small><strong>{value}</strong></div></div>
    <p>{terms.length ? terms.join(' + ') : 'All switches off'} = {value}</p>
    {challenge ? <><p role="status">{value === targets[round] ? 'Target matched!' : 'Difference from target: ' + (targets[round] - value)}</p>
      <button onClick={() => { setRound((round+1) % targets.length); setValue(0); }}>Next target →</button></> :
      <label className="nl-slider">Sweep through decimal values<b>{value}</b><input type="range" min="0" max="255" value={value} onChange={e => setValue(Number(e.target.value))} /></label>}
  </section>;
}
const byteLimitQuestion = {
  q: 'Why does a byte stop at 255?',
  terms: ['byte','limit','255','256','maximum','overflow','eight'],
  a: 'Eight switches give 256 patterns. Zero uses one pattern, so the largest unsigned value is 255, with all eight bits set.',
};
const classActivities = {
  7: {
    experiment: <FourSwitches />,
    questions: [
      { prompt: 'The 4 and 2 switches are on. What number do they make?', options: ['2', '6', '8'], correct: 1, reason: 'An on switch contributes its place value, so 4 + 2 = 6.' },
      { prompt: 'Which switch turns 4 into 5?', options: ['1', '2', '8'], correct: 0, reason: 'Switching on 1 adds one to the total.' },
    ],
    guide: [
      { q: 'What does an on switch mean?', terms: ['on', 'off', 'bit', 'one', 'switch'], a: 'On means 1 and adds the number written below the switch. Off means 0 and adds nothing.' },
      { q: 'How do I make 5?', terms: ['five', '5', 'make', 'value'], a: 'Turn on 4 and 1. Together they contribute 4 + 1 = 5.' },
    ],
  },
  8: {
    experiment: <Board challenge />,
    questions: [
      { prompt: 'What decimal value does 00101000 encode?', options: ['40','48','20'], correct: 0, reason: 'The lit bits contribute 32 and 8, giving 40.' },
      { prompt: 'Which place values make 13?', options: ['8 + 4 + 1', '8 + 2 + 1', '4 + 2 + 1'], correct: 0, reason: '8 + 4 + 1 = 13, so the byte is 00001101.' },
    ],
    guide: [
      { q: 'How do I convert binary to decimal?', terms: ['convert','conversion','decimal','sum','weights','value'], a: 'Add the place values of the switches showing 1. For 00101010, add 32 + 8 + 2 to get 42.' },
      byteLimitQuestion,
    ],
  },
  9: {
    experiment: <Addition />,
    questions: [
      { prompt: 'In binary, what is 1 + 1?', options: ['1', '10', '11'], correct: 1, reason: 'Write 0 in the ones column and carry 1 to the twos column.' },
      { prompt: 'What is the binary sum of 011 and 001?', options: ['010', '011', '100'], correct: 2, reason: 'The carry travels through the ones and twos columns. The result is 4, written 100.' },
    ],
    guide: [
      { q: 'When do I carry?', terms: ['carry', 'one', 'adding', 'sum'], a: 'When the digits in a column add to two, write 0 and carry 1 to the next column. If the digits and an incoming carry total three, write 1 and carry 1.' },
      { q: 'How do I read the carry row?', terms: ['row', 'read', 'column', 'dot'], a: 'A 1 above a column came from the column on its right. Add it along with the two digits below. A dot means there is no incoming carry.' },
    ],
  },
  11: {
    experiment: <ByteCounter />,
    questions: [
      { prompt: 'What is the largest unsigned eight-bit value?', options: ['128', '255', '256'], correct: 1, reason: '11111111 equals 255. The 256 possible patterns include zero.' },
      { prompt: 'Which eight bits are stored when the counter increments 255?', options: ['00000001', '11111111', '00000000'], correct: 2, reason: 'The sum is 100000000 in binary. Only the low eight bits fit in this counter.' },
    ],
    guide: [byteLimitQuestion, { q: 'Why does this counter wrap to zero?', terms: ['overflow', 'wrap', 'counter', 'zero', 'carry'], a: 'Adding 1 to 11111111 gives 100000000. The counter keeps its lowest eight bits, which are all zero.' }],
  },
};
const BYTE_GUIDE = [
  ['All eight bits are needed to store 255', 'Reach 255', 'Add one to 254. The ones bit turns on, giving 11111111, the largest unsigned byte.'],
  ['A carry crosses every column', 'Follow the carry', 'Add one again. Each 1 plus the incoming carry makes a zero and sends a carry to the next column.'],
  ['The ninth bit lies outside the byte', 'Read the stored byte', 'The full sum is 100000000 in binary. The eight stored bits are all zero, so the counter wraps to zero.'],
];

function ByteGuide() {
  return <GuidedLesson steps={BYTE_GUIDE} renderFrame={({ index, progress }) => {
    const cleared = Math.floor(progress * 8);
    const bits = index === 0 ? binary(progress === 1 ? 255 : 254, 8)
      : index === 1 ? '1'.repeat(8 - cleared) + '0'.repeat(cleared) : binary(0, 8);
    const position = index === 0 ? 8 : index === 1 ? 8 * (1 - progress) : 0;
    return <>
      <div className="byte-guide-board" aria-label="Eight stored bits and one carry-out column">
        <div className="byte-guide-carry" style={{ left: 100 * (position + .5) / 9 + '%', opacity: index === 2 ? 1 - .5 * progress : 1 }}>+1</div>
        {[index === 2 || (index === 1 && cleared === 8) ? '1' : '·', ...bits].map((digit, slot) =>
          <div className="byte-guide-bit" key={slot} data-active={digit === '1'} data-outside={slot === 0}>
            <strong>{digit}</strong><small>{slot === 0 ? 'Out' : weights[slot - 1]}</small>
          </div>
        )}
      </div>
      <dl className="gauss-guide-values">
        <div><dt>Stored bits</dt><dd>{bits}</dd></div>
        <div><dt>Unsigned value</dt><dd>{index === 1 && progress < 1 ? 'Carry in progress' : Number.parseInt(bits, 2)}</dd></div>
      </dl>
    </>;
  }} />;
}

export default function BinaryLab({ grade }) {
  const { experiment, questions: practice, guide: explanations } = classActivities[grade];
  return <NumberLabSections key={grade} theme="binary-studio" visual={<>{grade === 11 && <ByteGuide />}<Board /></>} experiment={experiment} questions={practice} guide={explanations} />;
}
