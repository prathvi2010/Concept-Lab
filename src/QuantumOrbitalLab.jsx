import { useMemo, useRef, useState } from 'react';
import './QuantumOrbitalLab.css';

const ORBITALS = [
  { id: 's', label: 's', l: 0, name: 's orbital' },
  { id: 'px', label: 'p_x', l: 1, name: 'p_x orbital' },
  { id: 'py', label: 'p_y', l: 1, name: 'p_y orbital' },
  { id: 'pz', label: 'p_z', l: 1, name: 'p_z orbital' },
  { id: 'dxy', label: 'd_xy', l: 2, name: 'd_xy orbital' },
  { id: 'dxz', label: 'd_xz', l: 2, name: 'd_xz orbital' },
  { id: 'dyz', label: 'd_yz', l: 2, name: 'd_yz orbital' },
  { id: 'dx2y2', label: 'd_x^2-y^2', l: 2, name: 'd_(x^2-y^2) orbital' },
  { id: 'dz2', label: 'd_z^2', l: 2, name: 'd_z^2 orbital' }
];

const ORBITAL_NODES = {
  s: 'Spherical symmetry; s orbitals have no angular nodes.',
  px: 'One nodal plane: the yz plane (x = 0).',
  py: 'One nodal plane: the xz plane (y = 0).',
  pz: 'One nodal plane: the xy plane (z = 0).',
  dxy: 'Two nodal planes: xz (y = 0) and yz (x = 0).',
  dxz: 'Two nodal planes: xy (z = 0) and yz (x = 0).',
  dyz: 'Two nodal planes: xy (z = 0) and xz (y = 0).',
  dx2y2: 'Two diagonal nodal planes: x = y and x = -y.',
  dz2: 'Two conical nodal surfaces; this orbital has no nodal plane.'
};

function associatedLaguerre(order, alpha, x) {
  if (order === 0) return 1;
  let previous = 1;
  let current = 1 + alpha - x;
  for (let index = 2; index <= order; index += 1) {
    const next = ((2 * index - 1 + alpha - x) * current - (index - 1 + alpha) * previous) / index;
    previous = current;
    current = next;
  }
  return current;
}

function findRadialNodes(n, l) {
  const order = n - l - 1;
  if (order <= 0) return [];
  const roots = [];
  const maxX = 2 * n + 2;
  const steps = 2400;
  let previousX = 0;
  let previousValue = associatedLaguerre(order, 2 * l + 1, previousX);
  for (let index = 1; index <= steps; index += 1) {
    const x = (maxX * index) / steps;
    const value = associatedLaguerre(order, 2 * l + 1, x);
    if (value * previousValue < 0) {
      let low = previousX, high = x;
      for (let iteration = 0; iteration < 32; iteration += 1) {
        const middle = (low + high) / 2;
        const middleValue = associatedLaguerre(order, 2 * l + 1, middle);
        if (middleValue * associatedLaguerre(order, 2 * l + 1, low) <= 0) high = middle;
        else low = middle;
      }
      roots.push(((low + high) / 2) * n / 2);
    }
    previousX = x;
    previousValue = value;
  }
  return roots;
}

function angularWavefunction(id, x, y, z, radius) {
  if (id === 's') return 1;
  if (radius < 1e-6) return 0;
  if (id === 'px') return x / radius;
  if (id === 'py') return y / radius;
  if (id === 'pz') return z / radius;
  const radiusSquared = radius * radius;
  if (id === 'dxy') return Math.sqrt(3) * x * y / radiusSquared;
  if (id === 'dxz') return Math.sqrt(3) * x * z / radiusSquared;
  if (id === 'dyz') return Math.sqrt(3) * y * z / radiusSquared;
  if (id === 'dx2y2') return Math.sqrt(3) * (x * x - y * y) / (2 * radiusSquared);
  return (3 * z * z - radiusSquared) / (2 * radiusSquared);
}

function sampleOrbital(id, n, l) {
  const maxRadius = 4 * n * n;
  const samples = [];
  const random = (seed) => {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };
  for (let index = 0; index < 3200; index += 1) {
    const zDirection = 2 * random(index * 3 + 1) - 1;
    const angle = Math.PI * 2 * random(index * 3 + 2);
    const radius = maxRadius * random(index * 3 + 3);
    const planar = Math.sqrt(1 - zDirection * zDirection);
    const x = radius * planar * Math.cos(angle);
    const y = radius * planar * Math.sin(angle);
    const z = radius * zDirection;
    const rho = 2 * radius / n;
    const radial = (radius ** l) * Math.exp(-radius / n) * associatedLaguerre(n - l - 1, 2 * l + 1, rho);
    const amplitude = radial * angularWavefunction(id, x, y, z, radius);
    samples.push({ x, y, z, amplitude });
  }
  const maxAmplitude = Math.max(...samples.map((point) => Math.abs(point.amplitude)), 1e-9);
  return samples.filter((point) => Math.abs(point.amplitude) / maxAmplitude > 0.09).map((point, index) => ({
    ...point,
    key: index,
    opacity: 0.08 + 0.5 * (Math.abs(point.amplitude) / maxAmplitude) ** 2,
    phase: point.amplitude < 0 ? 'negative' : 'positive'
  }));
}

function projectPoint(point, rotation, scale, center) {
  const cosYaw = Math.cos(rotation.yaw), sinYaw = Math.sin(rotation.yaw);
  const cosPitch = Math.cos(rotation.pitch), sinPitch = Math.sin(rotation.pitch);
  const x = point.x * cosYaw - point.z * sinYaw;
  const z = point.x * sinYaw + point.z * cosYaw;
  return {
    x: center.x + x * scale,
    y: center.y + (point.y * cosPitch - z * sinPitch) * scale,
    depth: point.y * sinPitch + z * cosPitch
  };
}

function planePolygon(normal, extent, rotation, scale, center, key) {
  const helper = Math.abs(normal[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const normalize = (v) => { const length = Math.hypot(...v); return v.map((part) => part / length); };
  const u = normalize(cross(normal, helper));
  const v = normalize(cross(normal, u));
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({
    x: extent * (a * u[0] + b * v[0]),
    y: extent * (a * u[1] + b * v[1]),
    z: extent * (a * u[2] + b * v[2])
  }));
  const points = corners.map((point) => projectPoint(point, rotation, scale, center));
  return { key, points: points.map((point) => `${point.x},${point.y}`).join(' ') };
}

function getMlNote(id, l) {
  if (l === 0) return 'For an s orbital, m_l = 0.';
  if (id === 'pz' || id === 'dz2') return 'This real orbital corresponds to m_l = 0.';
  if (id === 'px' || id === 'py') return 'Real p_x and p_y shapes combine the m_l = +1 and -1 states.';
  if (id === 'dxz' || id === 'dyz') return 'These real d shapes combine the m_l = +1 and -1 states.';
  return 'These real d shapes combine the m_l = +2 and -2 states.';
}

export default function QuantumOrbitalLab() {
  const [orbitalId, setOrbitalId] = useState('s');
  const [n, setN] = useState(1);
  const [spin, setSpin] = useState('+1/2');
  const [showNodes, setShowNodes] = useState(true);
  const [rotation, setRotation] = useState({ yaw: -0.34, pitch: 0.2 });
  const drag = useRef(null);
  const orbital = ORBITALS.find((item) => item.id === orbitalId) ?? ORBITALS[0];
  const radialNodes = useMemo(() => findRadialNodes(n, orbital.l), [n, orbital.l]);
  const cloud = useMemo(() => sampleOrbital(orbital.id, n, orbital.l), [orbital.id, n, orbital.l]);
  const center = { x: 400, y: 218 };
  const scale = 100 / (n * n);
  const projectedCloud = cloud.map((point) => ({ ...point, ...projectPoint(point, rotation, scale, center) })).sort((a, b) => a.depth - b.depth);
  const planeNormals = {
    s: [], px: [[1, 0, 0]], py: [[0, 1, 0]], pz: [[0, 0, 1]],
    dxy: [[1, 0, 0], [0, 1, 0]], dxz: [[1, 0, 0], [0, 0, 1]], dyz: [[0, 1, 0], [0, 0, 1]],
    dx2y2: [[1, -1, 0], [1, 1, 0]], dz2: []
  };
  const nodePlanes = (planeNormals[orbitalId] ?? []).map((normal, index) => planePolygon(normal, n * n * 1.6, rotation, scale, center, index));
  const conePaths = orbitalId === 'dz2' ? [1, -1].map((sign) => {
    const theta = Math.acos(sign / Math.sqrt(3));
    const vertices = Array.from({ length: 49 }, (_, index) => {
      const angle = Math.PI * 2 * index / 48;
      return projectPoint({ x: Math.sin(theta) * Math.cos(angle) * n * n * 1.6, y: Math.sin(theta) * Math.sin(angle) * n * n * 1.6, z: Math.cos(theta) * n * n * 1.6 }, rotation, scale, center);
    });
    return `${center.x},${center.y} ` + vertices.map((point) => `${point.x},${point.y}`).join(' ') + ` ${center.x},${center.y}`;
  }) : [];
  const orbitalRange = Array.from({ length: 5 - orbital.l }, (_, index) => orbital.l + index + 1);
  const mlValues = Array.from({ length: orbital.l * 2 + 1 }, (_, index) => index - orbital.l).map((value) => value > 0 ? `+${value}` : `${value}`).join(', ');
  const onPointerDown = (event) => { event.preventDefault(); drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); };
  const onPointerMove = (event) => {
    if (!drag.current) return;
    event.preventDefault();
    const dx = event.clientX - drag.current.x, dy = event.clientY - drag.current.y;
    drag.current = { x: event.clientX, y: event.clientY };
    setRotation((value) => ({ yaw: value.yaw + dx * 0.008, pitch: Math.max(-1.15, Math.min(1.15, value.pitch + dy * 0.008)) }));
  };

  function changeOrbital(nextId) {
    const next = ORBITALS.find((item) => item.id === nextId);
    setOrbitalId(nextId);
    if (next && n < next.l + 1) setN(next.l + 1);
  }

  return (
    <section className="quantum-orbital-lab" aria-label="Interactive quantum orbital explorer">
      <header className="quantum-orbital-heading"><div><span className="atom-eyebrow">QUANTUM MODEL / ORBITAL EXPLORER</span><h2>Electron probability clouds</h2><p>Choose an orbital, rotate its 3D probability cloud, and reveal its nodal surfaces.</p></div><span className="quantum-orbital-name">{n}{orbital.label}</span></header>
      <div className="quantum-explorer-layout">
        <div className="quantum-model-card">
          <svg viewBox="0 0 800 440" role="img" aria-label={`${n}${orbital.label} orbital probability cloud with ${showNodes ? 'nodal surfaces shown' : 'nodal surfaces hidden'}`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
            <defs>
              <radialGradient id="orbitalNucleus" cx="30%" cy="25%"><stop stopColor="#fff"/><stop offset=".35" stopColor="#ffbf70"/><stop offset="1" stopColor="#ad5735"/></radialGradient>
              
            </defs>
            <circle cx={center.x} cy={center.y} r="11" fill="url(#orbitalNucleus)" className="quantum-nucleus"/>
            {showNodes && radialNodes.map((radius, index) => {
              const screenRadius = radius * scale;
              return <g key={`radial-${index}`} className="radial-node"><circle cx={center.x} cy={center.y} r={screenRadius} /><ellipse cx={center.x} cy={center.y} rx={screenRadius} ry={screenRadius * .64} transform={`rotate(${rotation.yaw * 30} ${center.x} ${center.y})`}/><ellipse cx={center.x} cy={center.y} rx={screenRadius} ry={screenRadius * .64} transform={`rotate(${90 + rotation.yaw * 30} ${center.x} ${center.y})`}/></g>;
            })}
            {showNodes && nodePlanes.map((plane) => <polygon key={plane.key} points={plane.points} className="nodal-plane"/>)}
            {showNodes && conePaths.map((path, index) => <polygon key={`cone-${index}`} points={path} className="nodal-cone"/>)}
            {projectedCloud.map((point) => <circle key={point.key} cx={point.x} cy={point.y} r="2.1" opacity={point.opacity} className={`orbital-cloud-point phase-${point.phase}`}/>)}
            <circle cx={center.x} cy={center.y} r="11" fill="url(#orbitalNucleus)" className="quantum-nucleus"/>
          </svg>
          <div className="quantum-drag-hint">DRAG TO ROTATE <span>•</span> NUCLEUS AT CENTER</div>
        </div>
        <aside className="quantum-control-panel">
          <span className="atom-eyebrow">MODEL CONTROLS</span>
          <label htmlFor="orbital-type">Orbital</label>
          <select id="orbital-type" value={orbitalId} onChange={(event) => changeOrbital(event.target.value)}>{ORBITALS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <label htmlFor="principal-number">Principal quantum number, n</label>
          <select id="principal-number" value={n} onChange={(event) => setN(Number(event.target.value))}>{orbitalRange.map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <span className="spin-label">Electron spin, m_s</span>
          <div className="spin-buttons"><button type="button" aria-pressed={spin === '+1/2'} className={spin === '+1/2' ? 'active' : ''} onClick={() => setSpin('+1/2')}>+1/2</button><button type="button" aria-pressed={spin === '-1/2'} className={spin === '-1/2' ? 'active' : ''} onClick={() => setSpin('-1/2')}>-1/2</button></div>
          <label className="node-toggle"><input type="checkbox" checked={showNodes} onChange={(event) => setShowNodes(event.target.checked)}/> Show nodal surfaces</label>
          <p className="quantum-control-note">Drag the cloud to view its shape from different directions.</p>
        </aside>
      </div>
      <div className="orbital-phase-key"><span><i className="phase-key-positive"/>Phase +</span><span><i className="phase-key-negative"/>Phase -</span><p>Color shows wavefunction phase, not charge. Brightness indicates relative probability density.</p></div>
      <div className="quantum-info-grid">
        <section className="quantum-info-card">
          <span className="atom-eyebrow">THE FOUR QUANTUM NUMBERS</span>
          <div className="quantum-number-grid">
            <div><b>n</b><strong>{n}</strong><span>principal level</span></div>
            <div><b>l</b><strong>{orbital.l} <small>({['s', 'p', 'd'][orbital.l]})</small></strong><span>subshell / shape</span></div>
            <div><b>m_l</b><strong>{mlValues}</strong><span>allowed m_l values</span></div>
            <div><b>m_s</b><strong>{spin}</strong><span>electron spin</span></div>
          </div>
          <p className="quantum-ml-note">{getMlNote(orbitalId, orbital.l)} Real p and d orbitals are formed from combinations of magnetic quantum states.</p>
        </section>
        <section className="quantum-info-card node-info-card">
          <span className="atom-eyebrow">NODES / ZERO-PROBABILITY REGIONS</span>
          <div className="node-counts"><div><strong>{radialNodes.length}</strong><span>radial</span></div><div><strong>{orbital.l}</strong><span>angular</span></div><div><strong>{n - 1}</strong><span>total nodes</span></div></div>
          <p>{ORBITAL_NODES[orbitalId]}</p>
          <p>{radialNodes.length ? `${radialNodes.length} spherical radial node${radialNodes.length === 1 ? '' : 's'} for this n and l.` : 'No radial nodes for this n and l.'}</p>
        </section>
      </div>
      <p className="quantum-model-note">An orbital is a wavefunction, not an electron path. This hydrogen-like model shows real orbital shapes; the nodal surfaces mark regions where the wavefunction is zero.</p>
    </section>
  );
}