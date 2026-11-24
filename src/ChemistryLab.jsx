import { useEffect, useState } from 'react';
import './ChemistryLab.css';
import './WaterExperiments.css';

const PARTICLE_COUNT = 20;
const PHASES = [
  {
    id: 'solid',
    label: 'Solid',
    short: 'Ice',
    arrangement: 'Ordered and tightly packed',
    motion: 'Vibrates in place',
    description: 'In a solid, molecules stay in fixed positions and vibrate. The sample keeps its own shape and volume.'
  },
  {
    id: 'liquid',
    label: 'Liquid',
    short: 'Water',
    arrangement: 'Close together, less ordered',
    motion: 'Slides past neighbors',
    description: 'In a liquid, molecules stay close but move around one another. The sample keeps its volume and takes the shape of its container.'
  },
  {
    id: 'gas',
    label: 'Gas',
    short: 'Steam',
    arrangement: 'Far apart and spread out',
    motion: 'Moves freely and quickly',
    description: 'In a gas, molecules move freely and spread through the available space. The sample does not keep a fixed shape or volume.'
  }
];

function getPhase(temperature) {
  if (temperature < 0) return 'Solid';
  if (temperature === 0) return 'Melting';
  if (temperature < 100) return 'Liquid';
  if (temperature === 100) return 'Boiling';
  return 'Gas';
}

function getParticlePosition(index, temperature) {
  const column = index % 6;
  const row = Math.floor(index / 6);
  const solid = { x: 16 + column * 13.5, y: 88 - row * 12 };
  const liquid = { x: 12 + ((index * 29) % 77), y: 76 + ((index * 11) % 17) };
  const gas = { x: 9 + ((index * 37) % 82), y: 13 + ((index * 47) % 74) };
  const blend = (from, to, amount) => ({
    x: from.x + (to.x - from.x) * amount,
    y: from.y + (to.y - from.y) * amount
  });

  if (temperature < -1) return solid;
  if (temperature <= 1) return blend(solid, liquid, (temperature + 1) / 2);
  if (temperature < 99) return liquid;
  if (temperature <= 101) return blend(liquid, gas, (temperature - 99) / 2);
  return gas;
}

function mixColor(from, to, amount) {
  const channel = (index) => Math.round(from[index] + (to[index] - from[index]) * amount);
  return `rgba(${channel(0)}, ${channel(1)}, ${channel(2)}, 0.24)`;
}

function getExplanation(phase) {
  const explanations = {
    Solid: 'Molecules are packed closely in an orderly arrangement. They vibrate in place but do not flow past one another.',
    Melting: 'At 0 °C, ice and liquid water can coexist. As ice melts, particles begin to slide past one another.',
    Liquid: 'Molecules stay close together, but they slide past one another. That is why a liquid flows and takes the shape of its container.',
    Boiling: 'At 100 °C, water boils at normal atmospheric pressure. Its particles spread farther apart as liquid becomes gas.',
    Gas: 'Gas molecules are far apart and move freely, spreading out to fill the available space.'
  };
  return explanations[phase];
}

function ParticleView({ temperature, phase, waterlineHeight, waterFill, motionProgress }) {
  return (
    <section className="particle-panel" aria-label="Temperature-controlled particle simulation">
      <div className="particle-panel-top">
        <div><span className="chemistry-small-label">PARTICLE VIEW</span><strong>{phase}</strong></div>
        <span className="temperature-readout">{temperature} °C</span>
      </div>
      <div className={`beaker-scene phase-${phase.toLowerCase()}`}>
        <div className="beaker-glass">
          <div className="beaker-waterline" style={{ height: `${waterlineHeight}%`, backgroundColor: waterFill }} />
          {Array.from({ length: 30 }, (_, index) => {
            const position = getParticlePosition(index, temperature);
            return (
              <span
                className="water-particle"
                key={index}
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  animationDelay: `${(index % 7) * -0.23}s`,
                  animationDuration: `${1.6 - motionProgress * 1.25 + (index % 5) * 0.06}s`,
                  '--particle-motion': `${0.5 + motionProgress * 4}px`
                }}
              />
            );
          })}
          <div className="beaker-bottom" />
        </div>
        <div className="heat-waves" aria-hidden="true"><i /><i /><i /></div>
        <span className="scene-caption">Water molecules</span>
      </div>
      <div className="phase-strip" aria-label={`Current state: ${phase}`}>
        {['Solid', 'Melting', 'Liquid', 'Boiling', 'Gas'].map((label) => (
          <span key={label} className={label === phase ? 'phase-current' : ''}>{label}</span>
        ))}
      </div>
    </section>
  );
}

function ParticleCloud({ phase }) {
  return (
    <div className={`phase-particle-field ${phase.id}`} role="img" aria-label={`${phase.label} particle arrangement, ${phase.motion.toLowerCase()}`}>
      {Array.from({ length: PARTICLE_COUNT }, (_, index) => {
        const column = index % 5;
        const row = Math.floor(index / 5);
        const position = phase.id === 'solid'
          ? { x: 29 + column * 10.5, y: 26 + row * 13 }
          : phase.id === 'liquid'
            ? { x: 12 + ((index * 23) % 77), y: 49 + ((index * 17) % 39) }
            : { x: 8 + ((index * 37) % 84), y: 9 + ((index * 43) % 82) };
        const motion = phase.id === 'solid' ? 1 : phase.id === 'liquid' ? 4 : 12;
        const duration = phase.id === 'solid' ? 0.75 : phase.id === 'liquid' ? 1.8 : 0.9;
        return (
          <span
            className={`phase-particle ${phase.id}`}
            key={index}
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              '--phase-motion': `${motion}px`,
              animationDuration: `${duration + (index % 4) * 0.12}s`,
              animationDelay: `${(index % 6) * -0.2}s`
            }}
          />
        );
      })}
    </div>
  );
}

function VisualizeMatter() {
  const [activePhase, setActivePhase] = useState('solid');
  const [playing, setPlaying] = useState(false);
  const activeIndex = PHASES.findIndex((phase) => phase.id === activePhase);
  const selectedPhase = PHASES[activeIndex];

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => {
      if (activeIndex >= PHASES.length - 1) {
        setPlaying(false);
        return;
      }
      setActivePhase(PHASES[activeIndex + 1].id);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [playing, activeIndex]);

  function toggleGuide() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (activePhase === 'gas') setActivePhase('solid');
    setPlaying(true);
  }

  function resetGuide() {
    setPlaying(false);
    setActivePhase('solid');
  }

  return (
    <section className="matter-visualization" aria-labelledby="matter-visualization-title">
      <div className="matter-visualization-heading">
        <div>
          <span className="chemistry-small-label">VISUALIZE / COMPARE PARTICLE MOTION</span>
          <h2 id="matter-visualization-title">One substance. Three states.</h2>
          <p>Compare how water molecules are arranged and move in ice, liquid water, and steam.</p>
        </div>
        <div className="visualization-controls">
          <button type="button" className="guide-play" onClick={toggleGuide}>{playing ? 'Pause guide' : 'Play guide'}</button>
          <button type="button" className="guide-reset" onClick={resetGuide}>Start over</button>
        </div>
      </div>

      <div className="phase-comparison-grid">
        {PHASES.map((phase, index) => (
          <button
            type="button"
            key={phase.id}
            className={`phase-model-card ${phase.id} ${activePhase === phase.id ? 'selected' : ''}`}
            aria-pressed={activePhase === phase.id}
            onClick={() => { setPlaying(false); setActivePhase(phase.id); }}
          >
            <div className="phase-card-heading"><span>0{index + 1} / {phase.short.toUpperCase()}</span><strong>{phase.label}</strong></div>
            <ParticleCloud phase={phase} />
            <div className="phase-card-facts"><span>{phase.arrangement}</span><b>{phase.motion}</b></div>
          </button>
        ))}
      </div>

      <div className="energy-direction" aria-label="Adding energy changes the state from solid to liquid to gas">
        <span>LESS PARTICLE ENERGY</span><i /><i /><i /><span>MORE PARTICLE ENERGY</span>
      </div>

      <section className="selected-phase-explanation" aria-live="polite">
        <span className="chemistry-small-label">FOCUS: {selectedPhase.label.toUpperCase()}</span>
        <h3>{selectedPhase.short}: {selectedPhase.motion}</h3>
        <p>{selectedPhase.description}</p>
        <span className="same-molecules-note">The particles represent the same H2O molecules in all three panels.</span>
      </section>
    </section>
  );
}

function DeferredChemistryTab({ mode }) {
  const isPractice = mode === 'practice';
  return (
    <section className="chemistry-deferred-panel">
      <span className="chemistry-small-label">PLANNED FOR A LATER STEP</span>
      <h2>{isPractice ? 'Practice' : 'Ask a doubt'}</h2>
      <p>{isPractice
        ? 'We will add chemistry questions and AI-supported feedback here after we choose the assistant or API.'
        : 'We will connect an AI doubt-solving assistant here after we choose the assistant or API.'}</p>
    </section>
  );
}

const WATER_STATES = ['Ice', 'Liquid water', 'Water vapour'];

function WaterStateExperiment() {
  const [sample, setSample] = useState({ state: 0, message: 'Start with ice. Add heat to see what happens.' });
  function change(direction) {
    setSample(previous => {
      const state = Math.max(0, Math.min(2, previous.state + direction));
      const heating = ['Ice melts into liquid water.', 'Liquid water boils and becomes water vapour.'];
      const cooling = ['Liquid water freezes into ice.', 'Water vapour condenses into liquid water.'];
      return { state, message: direction > 0 ? heating[previous.state] : cooling[state] };
    });
  }
  return (
    <section className="water-study" aria-labelledby="water-state-title">
      <h2 id="water-state-title">Heat and cool water</h2>
      <div className="water-study-scene">
        <svg viewBox="0 0 220 128" role="img" aria-label={WATER_STATES[sample.state]}>
          <path d="M45 23v79q0 9 9 9h112q9 0 9-9V23" className="water-study-glass" />
          {sample.state === 0 && <g fill="#92dff1" stroke="#d1f7ff" strokeWidth="2">
            <rect x="57" y="78" rx="4" width="30" height="30" />
            <rect x="90" y="74" rx="4" width="34" height="34" />
            <rect x="127" y="80" rx="4" width="31" height="28" />
          </g>}
          {sample.state === 1 && <path d="M48 81 Q78 76 110 81T172 81V101Q172 108 164 108H56Q48 108 48 101Z" fill="#45bfc5" />}
          {sample.state === 2 && <g fill="none" stroke="#91d8db" strokeWidth="2" strokeDasharray="4 3">
            {[72, 110, 148].map(x => <path key={x} d={`M${x} 93q-12-14 0-27t0-29v-20m-6 8 6-8 6 8`} />)}
          </g>}
        </svg>
        <strong>{WATER_STATES[sample.state]}</strong>
      </div>
      <div className="water-study-buttons">
        <button type="button" disabled={sample.state === 2} onClick={() => change(1)}>Add heat</button>
        <button type="button" disabled={sample.state === 0} onClick={() => change(-1)}>Cool down</button>
      </div>
      <p role="status">{sample.message}</p>
    </section>
  );
}

function CondensationExperiment() {
  const [cold, setCold] = useState(false);
  return (
    <section className="water-study" aria-labelledby="water-lid-title">
      <h2 id="water-lid-title">Where do the drops come from?</h2>
      <p>Place each lid above warm water for the same time. Compare the drops underneath.</p>
      <div className="water-study-scene">
        <svg viewBox="0 0 220 128" role="img" aria-label={cold ? 'Many drops under the chilled lid' : 'Few drops under the warm lid'}>
          <path d="M56 39v62q0 8 8 8h92q8 0 8-8V39" className="water-study-glass" />
          <path d="M59 82 Q82 79 111 82T161 82V100Q161 106 156 106H64Q59 106 59 100Z" fill="#45bfc5" />
          <rect x="46" y="30" width="128" height="9" rx="4.5" fill={cold ? '#a9dfff' : '#e6b48c'} />
          {(cold ? [65, 78, 91, 103, 117, 130, 141, 155] : [103]).map((x, i) =>
            <path key={x} transform={`translate(${x} 39) scale(${i % 2 ? 0.9 : 0.65})`}
              d="M0 0q-7 9 0 10Q7 9 0 0Z" fill="#9ae4fb" />)}
        </svg>
      </div>
      <div className="water-study-buttons" role="group" aria-label="Lid temperature">
        <button type="button" aria-pressed={!cold} onClick={() => setCold(false)}>Warm lid</button>
        <button type="button" aria-pressed={cold} onClick={() => setCold(true)}>Chilled lid</button>
      </div>
      <p role="status">{cold ? 'More water vapour cools and condenses into liquid drops on the chilled lid.' : 'Only a few drops form under the warm lid. Try the chilled lid.'}</p>
    </section>
  );
}

export default function ChemistryLab({ grade }) {
  const [mode, setMode] = useState('visualize');
  const [temperature, setTemperature] = useState(-20);
  const phase = getPhase(temperature);
  const phaseMeltProgress = temperature < -1 ? 0 : temperature <= 1 ? (temperature + 1) / 2 : 1;
  const phaseBoilProgress = temperature < 99 ? 0 : temperature <= 101 ? (temperature - 99) / 2 : 1;
  const waterlineHeight = temperature < -1
    ? 72
    : temperature <= 1
      ? 72 - phaseMeltProgress * 45
      : temperature < 99
        ? 27
        : temperature <= 101
          ? 27 * (1 - phaseBoilProgress)
          : 0;
  const waterFill = temperature <= 1
    ? mixColor([168, 227, 243], [38, 143, 157], phaseMeltProgress)
    : mixColor([38, 143, 157], [77, 165, 186], phaseBoilProgress);
  const motionProgress = (temperature + 20) / 140;
  const modes = [
    ['visualize', 'Visualize'],
    ['experiment', 'Experiment'],
    ['practice', 'Practice'],
    ['doubts', 'Ask a doubt']
  ];

  return (
    <section className="chemistry-lab" aria-labelledby="chemistry-lab-title">
      <header className="chemistry-heading">
        <div>
          <span className="chemistry-eyebrow">CLASS {grade} / CHEMISTRY</span>
          <h1 id="chemistry-lab-title">States of Matter</h1>
        </div>
        {grade === 9 && <span className="chemistry-badge">WATER AT NORMAL PRESSURE</span>}
      </header>

      <div className="chemistry-tabs" role="group" aria-label="Chemistry lab mode">
        {modes.map(([id, label]) => (
          <button type="button" key={id} aria-pressed={mode === id} className={mode === id ? 'chemistry-tab active' : 'chemistry-tab'} onClick={() => setMode(id)}>{label}</button>
        ))}
      </div>

      {mode === 'visualize' && <VisualizeMatter />}

      {grade === 6 && <div hidden={mode !== 'experiment'}><WaterStateExperiment /></div>}
      {grade === 7 && <div hidden={mode !== 'experiment'}><CondensationExperiment /></div>}
      {mode === 'experiment' && grade === 9 && (
        <>
          <div className="chemistry-layout">
            <ParticleView
              temperature={temperature}
              phase={phase}
              waterlineHeight={waterlineHeight}
              waterFill={waterFill}
              motionProgress={motionProgress}
            />
            <aside className="chemistry-controls">
              <h2>Explore particle motion</h2>
              <label htmlFor="water-temperature">Water temperature</label>
              <strong className="control-temperature">{temperature} °C</strong>
              <input
                id="water-temperature"
                type="range"
                min="-20"
                max="120"
                step="1"
                value={temperature}
                onChange={(event) => setTemperature(Number(event.target.value))}
                aria-describedby="temperature-hint"
              />
              <div className="temperature-limits"><span>-20 °C</span><span>0 °C</span><span>100 °C</span><span>120 °C</span></div>
              <p id="temperature-hint">Compare the particles below 0 °C, at room temperature and above 100 °C.</p>
            </aside>
          </div>
          <section className="particle-explanation">
            <span className="chemistry-small-label">WHAT THE PARTICLES ARE DOING</span>
            <h2>{phase}</h2>
            <p>{getExplanation(phase)}</p>
          </section>
        </>
      )}

      {(mode === 'practice' || mode === 'doubts') && <DeferredChemistryTab mode={mode} />}
    </section>
  );
}
