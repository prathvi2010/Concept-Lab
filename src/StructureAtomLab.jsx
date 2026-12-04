import { useRef, useState } from 'react';
import './StructureAtomLab.css';
import QuantumOrbitalLab from './QuantumOrbitalLab';
import GuidedLesson from './GuidedLesson';
import StudyTutorButton from './StudyTutorButton';

const ELEMENTS = [
  ['H', 'Hydrogen'], ['He', 'Helium'], ['Li', 'Lithium'], ['Be', 'Beryllium'], ['B', 'Boron'],
  ['C', 'Carbon'], ['N', 'Nitrogen'], ['O', 'Oxygen'], ['F', 'Fluorine'], ['Ne', 'Neon'],
  ['Na', 'Sodium'], ['Mg', 'Magnesium'], ['Al', 'Aluminium'], ['Si', 'Silicon'], ['P', 'Phosphorus'],
  ['S', 'Sulfur'], ['Cl', 'Chlorine'], ['Ar', 'Argon'], ['K', 'Potassium'], ['Ca', 'Calcium']
];

const MODEL_STEPS = [
  {
    id: 'particles',
    label: 'The particles',
    title: 'Atoms have smaller parts',
    summary: 'A proton and neutron make up the small, dense nucleus. Electrons occupy the space around it.',
    takeaway: 'Protons set the element identity. Neutrons change the isotope. Electrons affect charge and bonding.'
  },
  {
    id: 'thomson',
    label: 'Thomson',
    title: 'Thomson: electrons in positive matter',
    summary: 'After discovering the electron, Thomson proposed a diffuse sphere of positive charge with electrons embedded in it.',
    takeaway: 'This model included electrons, but it had no small central nucleus.'
  },
  {
    id: 'rutherford',
    label: 'Rutherford',
    title: 'Rutherford: a tiny positive nucleus',
    summary: 'In the gold foil experiment, most alpha particles passed through. A few deflected, and a very small number bounced back.',
    takeaway: 'The atom is mostly empty space, with positive charge and most of its mass concentrated in a tiny nucleus.'
  },
  {
    id: 'oil-drop',
    label: 'Millikan',
    title: 'Millikan: measuring the electron charge',
    summary: 'Millikan observed tiny charged oil drops between two plates. By tuning the voltage until a drop hovered, he balanced its electric force against gravity.',
    takeaway: 'Repeated measurements showed that every drop carried a whole-number multiple of the same elementary charge: e ≈ 1.602 × 10⁻¹⁹ C.'
  },  {
    id: 'bohr',
    label: 'Bohr',
    title: 'Bohr: electrons have allowed energies',
    summary: 'For hydrogen, Bohr proposed that electrons can occupy specific energy levels. They absorb or emit a photon when changing levels.',
    takeaway: 'The levels are quantized. The Bohr model is useful for hydrogen, but it does not fully describe multi-electron atoms.'
  },
  {
    id: 'quantum',
    label: 'Quantum model',
    title: 'Quantum model: orbitals are probability regions',
    summary: 'The modern model describes where an electron is likely to be found. An orbital is not a fixed track around the nucleus.',
    takeaway: 'This probability view leads to orbitals, quantum numbers and the electron configurations studied in the chapter.'
  }
];

const PRESETS = [
  { label: 'Hydrogen-1', protons: 1, neutrons: 0, electrons: 1 },
  { label: 'Hydrogen-2', protons: 1, neutrons: 1, electrons: 1 },
  { label: 'Hydrogen-3', protons: 1, neutrons: 2, electrons: 1 },
  { label: 'Carbon-14', protons: 6, neutrons: 8, electrons: 6 },
  { label: 'Nitrogen-14', protons: 7, neutrons: 7, electrons: 7 },
  { label: 'Sodium ion', protons: 11, neutrons: 12, electrons: 10 }
];

function getShells(electronCount) {
  const capacities = [2, 8, 8, 2];
  let remaining = electronCount;
  return capacities.map((capacity) => {
    const inShell = Math.min(remaining, capacity);
    remaining -= inShell;
    return inShell;
  }).filter((count, index) => count > 0 || index === 0 && electronCount === 0);
}

function ParticleAtom3D() {
  const [rotation, setRotation] = useState({ yaw: -0.42, pitch: 0.22 });
  const drag = useRef(null);
  const center = { x: 400, y: 202 };
  const scale = 1.04;
  const project = (point) => {
    const cy = Math.cos(rotation.yaw), sy = Math.sin(rotation.yaw);
    const cp = Math.cos(rotation.pitch), sp = Math.sin(rotation.pitch);
    const x = point.x * cy - point.z * sy;
    const z = point.x * sy + point.z * cy;
    return { x: center.x + x * scale, y: center.y + (point.y * cp - z * sp) * scale, depth: point.y * sp + z * cp };
  };
  const nucleons = Array.from({ length: 13 }, (_, index) => {
    const t = index * 2.399;
    const r = index === 0 ? 0 : 22 * Math.cbrt(index / 13);
    return { x: Math.cos(t) * r, y: Math.sin(t) * r, z: (index % 4 - 1.5) * 10, kind: index % 2 ? 'neutron' : 'proton', key: index };
  }).map((particle) => ({ ...particle, ...project(particle) })).sort((a, b) => a.depth - b.depth);
  const protonTarget = nucleons.find((particle) => particle.kind === 'proton');
  const neutronTarget = nucleons.find((particle) => particle.kind === 'neutron');
  const electrons = [0, 1, 2].map((index) => {
    const angle = index * Math.PI * 2 / 3 + 0.4;
    return { x: Math.cos(angle) * 137, y: Math.sin(angle) * 53, z: Math.sin(angle) * 105 };
  }).map((point) => ({ ...point, ...project(point) }));
  const onPointerDown = (event) => { event.preventDefault(); drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); };
  const onPointerMove = (event) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y;
    drag.current = { x: event.clientX, y: event.clientY };
    setRotation((value) => ({ yaw: value.yaw + dx * 0.009, pitch: Math.max(-1.05, Math.min(1.05, value.pitch + dy * 0.009)) }));
  };

  return (
    <g className="particle-3d-scene" role="img" aria-label="Rotatable three-dimensional schematic of an atom showing a nucleus made of protons and neutrons, with electrons around it" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <text x="28" y="27" className="particle-hint-svg">DRAG TO ROTATE � ATOM NOT TO SCALE</text>
      <defs>
        <radialGradient id="proton3d" cx="30%" cy="25%"><stop stopColor="#fff0bc"/><stop offset=".3" stopColor="#ffbc69"/><stop offset="1" stopColor="#bb542e"/></radialGradient>
        <radialGradient id="neutron3d" cx="30%" cy="25%"><stop stopColor="#d9e8ff"/><stop offset=".3" stopColor="#839dc7"/><stop offset="1" stopColor="#384d77"/></radialGradient>
        <radialGradient id="electron3d" cx="30%" cy="25%"><stop stopColor="#ffffff"/><stop offset=".35" stopColor="#8dfff0"/><stop offset="1" stopColor="#1b9b9b"/></radialGradient>
        <filter id="atomGlow"><feGaussianBlur stdDeviation="7" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <ellipse cx="400" cy="204" rx="176" ry="95" transform={`rotate(${-19 + rotation.yaw * 9} 400 204)`} className="particle-orbit orbit-back" />
      <ellipse cx="400" cy="204" rx="176" ry="95" transform={`rotate(${48 + rotation.yaw * 9} 400 204)`} className="particle-orbit orbit-back" />
      {nucleons.map((item) => <circle key={item.key} cx={item.x} cy={item.y} r="19" fill={`url(#${item.kind === 'proton' ? 'proton3d' : 'neutron3d'})`} className="nucleon-3d" />)}
      <ellipse cx="400" cy="204" rx="176" ry="95" transform={`rotate(${-19 + rotation.yaw * 9} 400 204)`} className="particle-orbit orbit-front" />
      <ellipse cx="400" cy="204" rx="176" ry="95" transform={`rotate(${48 + rotation.yaw * 9} 400 204)`} className="particle-orbit orbit-front" />
      {electrons.map((item, index) => <circle key={index} cx={item.x} cy={item.y} r="11" fill="url(#electron3d)" className="electron-3d" filter="url(#atomGlow)" />)}
      <path d={`M 176 98 L 250 123 L ${electrons[0].x} ${electrons[0].y}`} className="atom-leader"/><text x="88" y="91" className="atom-callout">ELECTRON</text><text x="88" y="109" className="atom-callout-sub">negative charge (e-)</text>
      <path d="M 563 93 L 529 119 L 505 143" className="atom-leader"/><text x="565" y="83" className="atom-callout">NUCLEUS</text><text x="565" y="101" className="atom-callout-sub">protons + neutrons</text>
      <path d={`M 573 304 L 537 278 L ${protonTarget.x} ${protonTarget.y}`} className="atom-leader"/><text x="578" y="309" className="atom-callout">PROTON</text><text x="578" y="327" className="atom-callout-sub">positive charge (p+)</text>
      <path d={`M 182 302 L 257 277 L ${neutronTarget.x} ${neutronTarget.y}`} className="atom-leader"/><text x="88" y="310" className="atom-callout">NEUTRON</text><text x="88" y="328" className="atom-callout-sub">no charge (n�)</text>
      <circle cx="369" cy="355" r="7" fill="url(#proton3d)"/><text x="382" y="359" className="atom-legend">proton</text><circle cx="453" cy="355" r="7" fill="url(#neutron3d)"/><text x="466" y="359" className="atom-legend">neutron</text>
    </g>
  );
}
function ThomsonAtom3D() {
  const [rotation, setRotation] = useState({ yaw: -0.3, pitch: 0.12 });
  const drag = useRef(null);
  const project = (point) => {
    const cy = Math.cos(rotation.yaw), sy = Math.sin(rotation.yaw);
    const cp = Math.cos(rotation.pitch), sp = Math.sin(rotation.pitch);
    const x = point.x * cy - point.z * sy;
    const z = point.x * sy + point.z * cy;
    return { x: 400 + x, y: 204 + point.y * cp - z * sp, depth: point.y * sp + z * cp };
  };
  const electrons = Array.from({ length: 9 }, (_, index) => {
    const directionY = 1 - 2 * (index + 0.5) / 9;
    const distance = 116 * Math.cbrt((index + 1) / 9);
    const spread = Math.sqrt(1 - directionY * directionY) * distance;
    const angle = index * 2.399;
    return project({ x: Math.cos(angle) * spread, y: directionY * distance, z: Math.sin(angle) * spread });
  }).sort((a, b) => a.depth - b.depth);
  const target = electrons.reduce((closest, point) => point.depth > closest.depth ? point : closest, electrons[0]);
  const onPointerDown = (event) => { event.preventDefault(); drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); };
  const onPointerMove = (event) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y;
    drag.current = { x: event.clientX, y: event.clientY };
    setRotation((value) => ({ yaw: value.yaw + dx * 0.009, pitch: Math.max(-1.05, Math.min(1.05, value.pitch + dy * 0.009)) }));
  };

  return (
    <g className="particle-3d-scene" role="img" aria-label="Rotatable three-dimensional Thomson plum-pudding model, with electrons embedded in diffuse positive charge" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <text x="28" y="27" className="particle-hint-svg">DRAG TO ROTATE � HISTORICAL MODEL</text>
      <defs>
        <radialGradient id="thomsonSphere" cx="34%" cy="27%"><stop stopColor="#fff0c4" stopOpacity=".95"/><stop offset=".45" stopColor="#ffbd78" stopOpacity=".84"/><stop offset="1" stopColor="#c3653d" stopOpacity=".92"/></radialGradient>
        <radialGradient id="thomsonElectron" cx="30%" cy="25%"><stop stopColor="#ffffff"/><stop offset=".4" stopColor="#91fff0"/><stop offset="1" stopColor="#159b9a"/></radialGradient>
        <filter id="thomsonGlow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx="400" cy="204" r="127" fill="url(#thomsonSphere)" stroke="#ffe2b2" strokeOpacity=".8" strokeWidth="2" className="thomson-sphere" />
      <ellipse cx="400" cy="204" rx="126" ry="43" transform={`rotate(${rotation.yaw * 35} 400 204)`} className="thomson-latitude" />
      <ellipse cx="400" cy="204" rx="51" ry="126" transform={`rotate(${rotation.yaw * 57} 400 204)`} className="thomson-meridian" />
      {electrons.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="12" fill="url(#thomsonElectron)" className="thomson-electron" filter="url(#thomsonGlow)" />)}
      <path d={`M 177 100 L 249 124 L ${target.x} ${target.y}`} className="atom-leader"/><text x="88" y="91" className="atom-callout">ELECTRON</text><text x="88" y="109" className="atom-callout-sub">embedded negative charge (e-)</text>
      <path d="M 565 306 L 526 280 L 488 262" className="atom-leader"/><text x="568" y="310" className="atom-callout">POSITIVE MATTER</text><text x="568" y="328" className="atom-callout-sub">diffuse charge throughout sphere</text>
      <text x="400" y="375" textAnchor="middle" className="model-caption">THOMSON'S PLUM-PUDDING MODEL</text>
    </g>
  );
}
function RutherfordModel3D() {
  const paths = [
    { id: 'straight', d: 'M 126 145 L 625 145', duration: '3.5s' },
    { id: 'deflected', d: 'M 126 164 L 352 164 Q 382 164 414 122 L 620 122', duration: '3.8s' },
    { id: 'rebounded', d: 'M 126 190 L 352 190 Q 378 190 352 190 L 126 190', duration: '4.2s' }
  ];

  return (
    <g className="rutherford-scene" role="img" aria-label="Rutherford gold foil experiment simulation. Three representative alpha particles pass straight through, deflect, or rebound.">
      <defs>
        <marker id="rutherfordStraightArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#ffc36b"/></marker>
        <marker id="rutherfordDeflectArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#71e3d3"/></marker>
        <marker id="rutherfordReturnArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#ff8d7b"/></marker>
        <marker id="apparatusCalloutArrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#c8c4e4"/></marker>
      </defs>

      <path d="M 411 42 A 205 148 0 0 1 411 338" className="rutherford-screen"/>
      <rect x="42" y="135" width="68" height="98" rx="8" className="rutherford-source"/>
      <circle cx="68" cy="191" r="9" className="alpha-source-dot"/>
      <rect x="105" y="139" width="20" height="66" rx="3" className="rutherford-collimator"/>
      <rect x="384" y="66" width="32" height="250" rx="4" className="rutherford-foil"/>
      <g className="apparatus-callouts" aria-hidden="true">
        <path d="M 36 116 L 53 141" className="apparatus-leader" markerEnd="url(#apparatusCalloutArrow)"/><circle cx="31" cy="108" r="11" className="apparatus-marker"/><text x="31" y="112" textAnchor="middle" className="apparatus-marker-number">1</text>
        <path d="M 157 112 L 121 142" className="apparatus-leader" markerEnd="url(#apparatusCalloutArrow)"/><circle cx="165" cy="104" r="11" className="apparatus-marker"/><text x="165" y="108" textAnchor="middle" className="apparatus-marker-number">2</text>
        <path d="M 362 57 L 388 72" className="apparatus-leader" markerEnd="url(#apparatusCalloutArrow)"/><circle cx="352" cy="50" r="11" className="apparatus-marker"/><text x="352" y="54" textAnchor="middle" className="apparatus-marker-number">3</text>
        <path d="M 630 80 L 575 98" className="apparatus-leader" markerEnd="url(#apparatusCalloutArrow)"/><circle cx="641" cy="76" r="11" className="apparatus-marker"/><text x="641" y="80" textAnchor="middle" className="apparatus-marker-number">4</text>
      </g>
      <g className="gold-foil-atoms" aria-label="Small gold atom dots in the foil">{Array.from({ length: 24 }, (_, index) => { const column = index % 3; const row = Math.floor(index / 3); return <circle key={index} cx={390 + column * 10 + (row % 2) * 2} cy={82 + row * 31} r="2.5" className="gold-foil-atom"/>; })}</g>
      {paths.map(({ id, d, duration }) => (
        <g key={id}>
          <path d={d} className={`alpha-track ${id}`} markerEnd={`url(#rutherford${id === 'straight' ? 'Straight' : id === 'deflected' ? 'Deflect' : 'Return'}Arrow)`}/>
          <circle r="5" className={`alpha-particle ${id}`}><animateMotion dur={duration} repeatCount="indefinite" path={d}/></circle>
        </g>
      ))}

    </g>
  );
}

function RutherfordDetails() {
  return (
    <div className="rutherford-details">
      <section className="rutherford-apparatus" aria-label="Gold foil experiment apparatus">
        <span className="atom-eyebrow">APPARATUS / LEFT TO RIGHT</span>
        <div className="rutherford-apparatus-steps">
          <div><b><i className="apparatus-number">1</i>Alpha source</b><span>Emits positively charged helium nuclei.</span></div>
          <div><b><i className="apparatus-number">2</i>Lead collimator</b><span>Narrows the beam into a stream.</span></div>
          <div><b><i className="apparatus-number">3</i>Thin gold foil</b><span>Target for the alpha particles.</span></div>
          <div><b><i className="apparatus-number">4</i>Zinc sulfide screen (ZnS)</b><span>Flashes where particles arrive.</span></div>
        </div>
      </section>
      <section className="rutherford-model-key" aria-label="Gold foil diagram key"><span><i className="model-key-gold-atom"/>Each small gold dot represents an atom in the foil; the dots are enlarged and not to scale.</span></section>
      <section className="rutherford-outcome-key" aria-label="Alpha particle outcomes">
        <article><span className="outcome-swatch straight"/><div><b>Most passed straight through</b><p>The atom is mostly empty space.</p></div></article>
        <article><span className="outcome-swatch deflected"/><div><b>Some were deflected</b><p>They passed near concentrated positive charge.</p></div></article>
        <article><span className="outcome-swatch rebounded"/><div><b>Very few turned back</b><p>They came close to a tiny, dense, positive nucleus.</p></div></article>
      </section>
      <aside className="rutherford-conclusion"><b>Rutherford's conclusion</b><span>Most of the atom is empty space. Nearly all its positive charge and mass are concentrated in a tiny nucleus, with electrons outside. The particle paths are schematic and not to scale.</span></aside>
    </div>
  );
}
function AtomModelScene({ model, bohrLevel, bohrFromLevel, bohrChange }) {
  return (
    <div className={`atom-model-scene ${model}`}>
      <svg viewBox="0 0 800 410" role="img" aria-label={`${model} atomic model illustration`}>
        <defs>
<marker id="photonArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#73e6d5" /></marker><marker id="bohrEmissionArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#ffbd68" /></marker>
        </defs>

        {model === 'particles' && <ParticleAtom3D />}

        {model === 'thomson' && <ThomsonAtom3D />}

        {model === 'rutherford' && <RutherfordModel3D />}

        {model === 'bohr' && (
          <>
            <text x="205" y="48" textAnchor="middle" className="bohr-section-title">BOHR ATOM</text>
            {[42, 78, 115].map((radius, index) => <g key={radius}><circle cx="205" cy="215" r={radius} className={bohrLevel === index + 1 ? 'bohr-orbit selected' : 'bohr-orbit'}/><text x={205 + radius * .78 + 4} y={215 - radius * .64} className="bohr-orbit-label">n={index + 1}</text></g>)}
            <circle cx="205" cy="215" r="19" className="atom-nucleus"/><text x="205" y="219" textAnchor="middle" className="nucleus-mark">+ nucleus</text>
            {bohrChange && bohrFromLevel !== bohrLevel ? (
              <circle r="9" className="model-electron bohr-electron"><animateMotion key={`${bohrFromLevel}-${bohrLevel}`} dur=".8s" fill="freeze" path={`M ${205 + [42, 78, 115][bohrFromLevel - 1]} 215 Q ${205 + Math.max([42, 78, 115][bohrFromLevel - 1], [42, 78, 115][bohrLevel - 1]) + 20} ${bohrChange === 'absorb' ? 178 : 252} ${205 + [42, 78, 115][bohrLevel - 1]} 215`}/></circle>
            ) : (
              <circle cx={205 + [42, 78, 115][bohrLevel - 1]} cy="215" r="9" className="model-electron bohr-electron"/>
            )}
            <text x="205" y="365" textAnchor="middle" className="model-caption">ALLOWED ORBITS FOR HYDROGEN</text>

            <text x="575" y="48" textAnchor="middle" className="bohr-section-title">ENERGY LEVELS</text>
            <text x="485" y="78" className="bohr-axis-label">ENERGY (eV)</text>
            {[{ n: 1, y: 335, energy: '-13.60' }, { n: 2, y: 220, energy: '-3.40' }, { n: 3, y: 190, energy: '-1.51' }].map(({ n, y, energy }) => (
              <g key={n}>
                <line x1="485" y1={y} x2="690" y2={y} className={bohrLevel === n ? 'bohr-energy-level active' : 'bohr-energy-level'}/>
                <text x="470" y={y + 4} textAnchor="end" className="bohr-n-label">n={n}</text>
                <text x="702" y={y + 4} className="bohr-value-label">{energy}</text>
              </g>
            ))}
            {bohrChange && bohrFromLevel !== bohrLevel && <g><line x1="655" y1={[335, 220, 190][bohrFromLevel - 1]} x2="655" y2={[335, 220, 190][bohrLevel - 1]} className={`bohr-transition-arrow ${bohrChange}`} markerEnd={`url(#${bohrChange === 'emit' ? 'bohrEmissionArrow' : 'photonArrow'})`}/><text x="646" y={([335, 220, 190][bohrFromLevel - 1] + [335, 220, 190][bohrLevel - 1]) / 2} textAnchor="end" className="bohr-transition-label">{bohrChange === 'absorb' ? 'PHOTON IN' : 'PHOTON OUT'}</text></g>}
            <text x="585" y="365" textAnchor="middle" className="model-caption">E_n = -13.6 / n^2 eV</text>
          </>
        )}

      </svg>
      {model === 'rutherford' && <RutherfordDetails />}

    </div>
  );
}

const HYDROGEN_ENERGY = [-13.6, -3.4, -1.51];
const HYDROGEN_LEVEL_Y = [204, 100, 72];
const BOHR_GUIDE = [
  ['Hydrogen starts at the lowest energy', 'Ground state', 'The mint dot marks n = 1. The three lines show allowed energies, with larger gaps near the bottom.', 1, 1],
  ['Absorbing a photon raises the energy', 'Absorb a photon', 'A photon carrying 10.20 eV arrives. The electron changes from n = 1 to n = 2.', 1, 2],
  ['Emitting a photon lowers the energy', 'Emit a photon', 'The electron returns from n = 2 to n = 1. The emitted photon carries away the same 10.20 eV.', 2, 1],
];

function BohrTransitionGuide() {
  return <GuidedLesson steps={BOHR_GUIDE} renderFrame={({ index, progress }) => {
    const [, , , from, to] = BOHR_GUIDE[index];
    const absorbs = to > from;
    const emits = from > to;
    const changed = (absorbs || emits) && progress >= .5;
    const level = changed ? to : from;
    const y = HYDROGEN_LEVEL_Y[level - 1];
    const gap = Math.abs(HYDROGEN_ENERGY[to - 1] - HYDROGEN_ENERGY[from - 1]);
    const photonX = absorbs ? 44 + 165 * Math.min(1, progress * 2) : 211 + 168 * Math.max(0, progress * 2 - 1);
    const showPhoton = (absorbs && !changed) || (emits && changed);
    return <>
      <svg className="bohr-guide-scene" viewBox="0 0 440 246" role="img"
        aria-label={'Hydrogen energy levels with the electron at level ' + level}>
        <text x="24" y="36" className="bohr-guide-axis">Energy (eV)</text>
        {HYDROGEN_ENERGY.map((energy, slot) => (
          <g key={energy} className={level === slot + 1 ? 'bohr-guide-level selected' : 'bohr-guide-level'}>
            <line x1="101" y1={HYDROGEN_LEVEL_Y[slot]} x2="340" y2={HYDROGEN_LEVEL_Y[slot]} />
            <text x="24" y={HYDROGEN_LEVEL_Y[slot] + 5}>{energy.toFixed(2)}</text>
            <text x="357" y={HYDROGEN_LEVEL_Y[slot] + 5}>n = {slot + 1}</text>
          </g>
        ))}
        <circle className="bohr-guide-electron" cx="210" cy={y} r={7 + (index === 0 ? 3 * Math.sin(Math.PI * progress) : 0)} />
        {showPhoton && <path className="bohr-guide-photon" data-direction={absorbs ? 'in' : 'out'}
          transform={'translate(' + photonX + ' ' + (absorbs ? HYDROGEN_LEVEL_Y[from - 1] : y) + ')'}
          d="M -25 0 q 4 -10 8 0 t 8 0 t 8 0 t 8 0 t 8 0" />}
      </svg>
      <dl className="gauss-guide-values">
        <div><dt>Electron level</dt><dd>n = {level}</dd></div>
        <div><dt>Electron energy</dt><dd>{HYDROGEN_ENERGY[level - 1].toFixed(2)} eV</dd></div>
        <div><dt>Photon energy</dt><dd>{gap ? gap.toFixed(2) + ' eV' : '—'}</dd></div>
      </dl>
    </>;
  }} note={<><span>The lines represent energy levels. The animation represents a change of state.</span>{' '}
    <a href="https://ncert.nic.in/textbook/pdf/kech102.pdf" target="_blank" rel="noreferrer">NCERT Class 11 Chemistry, Chapter 2 ↗</a></>} />;
}

function VisualizeAtom() {
  const [step, setStep] = useState(0);
  const [bohrLevel, setBohrLevel] = useState(1);
  const [bohrFromLevel, setBohrFromLevel] = useState(1);
  const [bohrChange, setBohrChange] = useState(null);
  const current = MODEL_STEPS[step];

  return (
    <section className="structure-visualize">
      <header className="structure-visualize-heading">
        <div><span className="atom-eyebrow">VISUALIZE / A STORY OF EVIDENCE</span><h2>How our model of the atom changed</h2><p>Move from the particles themselves to the models built from experiments.</p></div>
        <span className="atom-step-count">{String(step + 1).padStart(2, '0')} / {MODEL_STEPS.length}</span>
      </header>
      <nav className="atom-model-steps" aria-label="Atomic model steps">
        {MODEL_STEPS.map((item, index) => (
          <button type="button" key={item.id} className={index === step ? 'model-step active' : 'model-step'} aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>
            <span>{String(index + 1).padStart(2, '0')}</span>{item.label}
          </button>
        ))}
      </nav>
      {current.id === 'bohr' && <BohrTransitionGuide />}
      {current.id === 'quantum' ? <QuantumOrbitalLab /> : current.id === 'oil-drop' ? <OilDropVisualization /> : <AtomModelScene model={current.id} bohrLevel={bohrLevel} bohrFromLevel={bohrFromLevel} bohrChange={bohrChange} />}
      {current.id === 'bohr' && (
        <div className="bohr-interaction">
          <div className="bohr-status"><span className="atom-eyebrow">HYDROGEN ELECTRON</span><h3>Now at n = {bohrLevel} <small>({bohrLevel === 1 ? 'ground state' : 'excited state'})</small></h3>
            <p>{bohrChange === 'absorb' ? `Absorbed ${Math.abs([-13.6, -3.4, -1.51][bohrLevel - 1] - [-13.6, -3.4, -1.51][bohrFromLevel - 1]).toFixed(2)} eV; the electron moved up to a higher energy level.` : bohrChange === 'emit' ? `Emitted ${Math.abs([-13.6, -3.4, -1.51][bohrLevel - 1] - [-13.6, -3.4, -1.51][bohrFromLevel - 1]).toFixed(2)} eV as a photon; the electron moved down.` : 'Choose a different level. Moving up requires the electron to absorb a photon.'}</p>
          </div>
          <div className="level-buttons" aria-label="Choose hydrogen energy level">{[1, 2, 3].map((level) => <button type="button" key={level} aria-pressed={bohrLevel === level} className={bohrLevel === level ? 'level-button active' : 'level-button'} onClick={() => { setBohrFromLevel(bohrLevel); setBohrChange(level > bohrLevel ? 'absorb' : level < bohrLevel ? 'emit' : null); setBohrLevel(level); }}>n = {level}<small>{['-13.60', '-3.40', '-1.51'][level - 1]} eV</small></button>)}</div>
          <p className="bohr-formula">Hydrogen energy: E<sub>n</sub> = -13.6 / n<sup>2</sup> eV</p>
        </div>
      )}
      <div className="model-explanation" aria-live="polite">
        <span className="atom-eyebrow">{current.label.toUpperCase()}</span>
        <h3>{current.title}</h3>
        <p>{current.summary}</p>
        <strong>{current.takeaway}</strong>
      </div>
      <div className="model-navigation">
        <button type="button" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>Previous</button>
        <button type="button" className="model-next" onClick={() => setStep((value) => Math.min(MODEL_STEPS.length - 1, value + 1))} disabled={step === MODEL_STEPS.length - 1}>Next idea</button>
      </div>
    </section>
  );
}

function AtomBuilder() {
  const [protons, setProtons] = useState(1);
  const [neutrons, setNeutrons] = useState(0);
  const [electrons, setElectrons] = useState(1);
  const element = ELEMENTS[protons - 1];
  const atomicNumber = protons;
  const massNumber = protons + neutrons;
  const charge = protons - electrons;
  const chargeLabel = charge === 0 ? 'Neutral' : `${Math.abs(charge)}${charge > 0 ? '+' : '-'}`;
  const shells = getShells(electrons);
  const radii = [42, 67, 92, 117];
  const electronDots = shells.flatMap((count, shellIndex) => Array.from({ length: count }, (_, index) => {
    const angle = (index * 2 * Math.PI) / Math.max(count, 1) - Math.PI / 2 + shellIndex * 0.25;
    const dot = { x: 170 + Math.cos(angle) * radii[shellIndex], y: 158 + Math.sin(angle) * radii[shellIndex], key: shellIndex + '-' + index };
    return dot;
  }));

  function setPreset(preset) {
    setProtons(preset.protons);
    setNeutrons(preset.neutrons);
    setElectrons(preset.electrons);
  }

  return (
    <section className="atom-experiment">
      <header className="atom-experiment-heading"><div><span className="atom-eyebrow">EXPERIMENT / BUILD AN ATOM</span><h2>Change the particle counts</h2><p>See which changes the element, isotope, or electric charge.</p></div><div className="atom-notation"><sup>{massNumber}</sup><sub>{atomicNumber}</sub><strong>{element[0]}</strong><span>{element[1]}</span></div></header>
      <div className="atom-builder-layout">
        <div className="atom-builder-visual">
          <svg viewBox="0 0 340 320" role="img" aria-label={`Schematic atom with ${protons} protons, ${neutrons} neutrons, and ${electrons} electrons`}>
            {radii.map((radius, index) => <g key={radius}><circle cx="170" cy="158" r={radius} className="builder-shell" /><text x="170" y={158 - radius - 5} textAnchor="middle" className="builder-shell-label">n={index + 1}</text></g>)}
            <circle cx="170" cy="158" r="30" className="builder-nucleus" />
            <text x="170" y="153" textAnchor="middle" className="builder-nucleus-label">p+ {protons}</text>
            <text x="170" y="169" textAnchor="middle" className="builder-nucleus-label">n0 {neutrons}</text>
            {electronDots.map((dot) => <circle key={dot.key} cx={dot.x} cy={dot.y} r="6" className="builder-electron" />)}
          </svg>
          <div className="shell-summary"><span>Electron shells</span><strong>{shells.length ? shells.join(', ') : '0'}</strong></div>
          <p className="builder-model-note">Schematic shell model for the first 20 elements; shells are energy levels, not literal electron tracks.</p>
        </div>
        <div className="atom-builder-controls">
          <div className="particle-control"><label htmlFor="atom-protons">Protons <b>{protons}</b></label><input id="atom-protons" type="range" min="1" max="20" value={protons} onChange={(event) => setProtons(Number(event.target.value))} /><small>Sets the element and atomic number Z.</small></div>
          <div className="particle-control"><label htmlFor="atom-neutrons">Neutrons <b>{neutrons}</b></label><input id="atom-neutrons" type="range" min="0" max="30" value={neutrons} onChange={(event) => setNeutrons(Number(event.target.value))} /><small>Changes the isotope and mass number A.</small></div>
          <div className="particle-control"><label htmlFor="atom-electrons">Electrons <b>{electrons}</b></label><input id="atom-electrons" type="range" min="0" max="20" value={electrons} onChange={(event) => setElectrons(Number(event.target.value))} /><small>Changes the atom's net electric charge.</small></div>
          <div className="atom-results">
            <div><span>Atomic number, Z</span><strong>{atomicNumber}</strong></div>
            <div><span>Mass number, A = p + n</span><strong>{massNumber}</strong></div>
            <div><span>Net charge, p - e</span><strong>{chargeLabel}</strong></div>
          </div>
        </div>
      </div>
      <div className="isotope-presets"><span>TRY A PRESET</span>{PRESETS.map((preset) => <button type="button" key={preset.label} onClick={() => setPreset(preset)}>{preset.label}</button>)}</div>
      <div className="atom-rule-note"><strong>Compare:</strong> isotopes have the same proton count but different neutron counts. Isobars have the same mass number but different proton counts. Ions have different proton and electron counts.</div>
    </section>
  );
}


function OilDropVisualization() {
  const [voltage, setVoltage] = useState(150);
  const [dropCount, setDropCount] = useState(1);
  const gap = 0.005;
  const charge = 1.602176634e-19;
  const mass = 0.49e-15;
  const weight = mass * 9.81;
  const field = voltage / gap;
  const electricForce = dropCount * charge * field;
  const ratio = electricForce / weight;
  const suspended = Math.abs(ratio - 1) < 0.035;
  const motion = suspended ? 'balanced' : ratio > 1 ? 'up' : 'down';
  const balanceVoltage = (weight * gap / (dropCount * charge)).toFixed(0);

  return (
    <section className="oil-visualization" aria-label="Millikan oil drop experiment visualization">
      <header className="oil-visualization-heading"><div><span className="atom-eyebrow">EXPERIMENTAL EVIDENCE / 1909</span><h3>How Millikan measured the electron</h3><p>Charge the oil drops, then tune the voltage until one hangs in place.</p></div><span className="oil-history-tag">MILLIKAN OIL DROP</span></header>
      <div className="oil-visualization-grid">
        <div className="oil-apparatus-card">
          <svg viewBox="0 0 760 430" role="img" aria-label={`Millikan apparatus. A ${dropCount}e negatively charged oil drop is ${suspended ? 'suspended' : motion === 'up' ? 'rising' : 'falling'} between horizontal plates.`}>
            <defs>
              <linearGradient id="oilChamber" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#1a2034"/><stop offset="1" stopColor="#0c1220"/></linearGradient>
              <radialGradient id="millikanDrop" cx="30%" cy="25%"><stop stopColor="#fff6d5"/><stop offset=".42" stopColor="#ffcf7b"/><stop offset="1" stopColor="#bd633d"/></radialGradient>
              <marker id="millikanArrowMint" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9z" fill="#74dfd0"/></marker>
              <marker id="millikanArrowGold" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9z" fill="#ffbd68"/></marker>
              <filter id="millikanGlow"><feGaussianBlur stdDeviation="8" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <rect x="24" y="24" width="712" height="382" rx="18" fill="url(#oilChamber)" stroke="#ffffff18"/>
            <text x="52" y="58" className="oil-svg-kicker">OBSERVATION CHAMBER</text>
            <path d="M383 67v42" stroke="#9ca6bc" strokeWidth="8" strokeLinecap="round"/><path d="M365 112h36l-7 20h-22z" fill="#59627a" stroke="#b0bad0"/>
            <text x="424" y="88" className="oil-svg-label">fine spray of oil</text><path d="M415 92l-22 23" className="oil-svg-leader"/>
            {[0,1,2,3,4,5,6].map((i) => <circle key={i} cx={374 + (i % 3) * 9} cy={144 + Math.floor(i / 3) * 14} r={i === 3 ? 3 : 2} className="oil-mist"/>)}
            <rect x="255" y="164" width="250" height="18" rx="5" className="oil-plate positive"/><rect x="255" y="304" width="250" height="18" rx="5" className="oil-plate negative"/>
            <text x="245" y="178" textAnchor="end" className="oil-plate-label">+ plate</text><text x="245" y="318" textAnchor="end" className="oil-plate-label">− plate</text>
            <path d="M291 194v105" className="oil-field-vector" markerEnd="url(#millikanArrowMint)"/><text x="269" y="250" textAnchor="end" className="oil-vector-label">E</text>
            <path d="M469 282v-74" className="oil-force-vector electric" markerEnd="url(#millikanArrowMint)"/><text x="486" y="242" className="oil-vector-label">electric force qE</text>
            <path d="M469 200v76" className="oil-force-vector gravity" markerEnd="url(#millikanArrowGold)"/><text x="486" y="278" className="oil-vector-label">weight mg</text>
            <g className={`millikan-droplet ${motion}`}><circle cx="380" cy="244" r="15" fill="url(#millikanDrop)" stroke="#fff0c4" strokeWidth="1.5" filter="url(#millikanGlow)"/><text x="380" y="248" textAnchor="middle" className="oil-charge-mark">−</text></g>
            <path d="M380 283v36" stroke="#a78bfa" strokeDasharray="3 4"/><text x="380" y="344" textAnchor="middle" className="oil-svg-label">charged drop: −{dropCount}e</text>
            <g transform="translate(67 220)"><rect width="118" height="86" rx="9" fill="#131a2c" stroke="#ffffff20"/><circle cx="27" cy="43" r="13" fill="none" stroke="#8de2d3" strokeWidth="3"/><path d="M39 43h50" stroke="#8de2d3" strokeWidth="3"/><text x="59" y="67" textAnchor="middle" className="oil-instrument-label">VIEWING SCOPE</text></g>
            <text x="380" y="385" textAnchor="middle" className="oil-scale-note">Diagram is schematic; drop and apparatus are not to scale.</text>
          </svg>
          <div className={`oil-motion-status ${motion}`} aria-live="polite"><span className="oil-status-dot"/><div><strong>{suspended ? 'Drop suspended' : motion === 'up' ? 'Drop rises' : 'Drop falls'}</strong><small>{suspended ? 'qE = mg · forces balance' : motion === 'up' ? 'qE > mg · electric force wins' : 'qE < mg · gravity wins'}</small></div><b>{suspended ? 'BALANCED' : motion === 'up' ? 'UPWARD' : 'DOWNWARD'}</b></div>
        </div>
        <aside className="oil-measurement-card">
          <span className="atom-eyebrow">TRY THE MEASUREMENT</span>
          <div className="particle-control"><label htmlFor="oil-voltage">Voltage across plates <b>{voltage} V</b></label><input id="oil-voltage" type="range" min="0" max="300" step="1" value={voltage} onChange={(event) => setVoltage(Number(event.target.value))}/><small>Plate separation is 5 mm. Raising voltage strengthens the electric field.</small></div>
          <div className="particle-control"><label htmlFor="oil-charge">Drop charge <b>−{dropCount}e</b></label><input id="oil-charge" type="range" min="1" max="5" step="1" value={dropCount} onChange={(event) => setDropCount(Number(event.target.value))}/><small>Each drop has a whole-number multiple of the elementary charge.</small></div>
          <div className="oil-live-values"><div><span>Electric field</span><b>{field.toLocaleString()} V/m</b></div><div><span>Electric force qE</span><b>{(electricForce * 1e15).toFixed(2)} × 10⁻¹⁵ N</b></div><div><span>Weight mg</span><b>{(weight * 1e15).toFixed(2)} × 10⁻¹⁵ N</b></div></div>
          <div className="oil-balance-hint"><span>For this drop, try about</span><strong>{balanceVoltage} V</strong><small>to make it hover</small></div>
          <p className="oil-conclusion"><strong>The key discovery</strong> Drops had different charges, but each measured charge was an integer multiple of e. Millikan used this pattern to estimate the electron’s charge.</p>
        </aside>
      </div>
    </section>
  );
}
function AtomStudyPanel({ mode }) {
  const isPractice = mode === 'practice';
  return (
    <section className="atom-deferred-panel">
      <h2>{isPractice ? 'Practice' : 'Ask a doubt'}</h2>
      <StudyTutorButton mode={isPractice ? 'quiz' : 'ask'}>
        {isPractice ? 'Open AI practice' : 'Ask the tutor'}
      </StudyTutorButton>
    </section>
  );
}

export default function StructureAtomLab() {
  const [mode, setMode] = useState('visualize');

  const modes = [['visualize', 'Visualize'], ['experiment', 'Experiment'], ['practice', 'Practice'], ['doubts', 'Ask a doubt']];

  return (
    <section className="structure-atom-lab" aria-labelledby="structure-atom-title">
      <header className="structure-atom-heading"><div><span className="atom-eyebrow">CHEMISTRY / FOUNDATIONS / CLASS 11</span><h1 id="structure-atom-title">Structure of the Atom</h1><p>Start with the particles, then see how experiments changed our model of the atom.</p></div><span className="atom-chapter-badge">CHAPTER 2</span></header>
      <div className="atom-mode-tabs" role="group" aria-label="Structure of the Atom lab mode">{modes.map(([id, label]) => <button type="button" key={id} aria-pressed={mode === id} className={mode === id ? 'atom-mode-tab active' : 'atom-mode-tab'} onClick={() => setMode(id)}>{label}</button>)}</div>
      {mode === 'visualize' && <VisualizeAtom />}
      {mode === 'experiment' && <AtomBuilder />}
      {(mode === 'practice' || mode === 'doubts') && <AtomStudyPanel mode={mode} />}
      <p className="atom-reference-note">Learning path follows the Class 11 Structure of Atom chapter: subatomic particles, atomic models, atomic and mass numbers, isotopes, energy levels and orbitals.</p>
    </section>
  );
}