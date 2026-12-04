import GuidedLesson from './GuidedLesson';
import './ElectricsMotion.css';

const STEPS = [
  ['Charge the empty plates', 'Empty gap', 'The battery holds the plates at 12 V. Use these readings as the baseline for both comparisons.'],
  ['Insert with the battery connected', 'Hold voltage', 'The dielectric increases capacitance. The battery keeps voltage fixed at 12 V and supplies more charge to the plates.'],
  ['Reset and open the switch', 'Isolate the plates', 'Start over with the same empty gap, then disconnect the battery. The starting charge is now trapped on the plates.'],
  ['Insert with isolated plates', 'Hold charge', 'The same dielectric increases capacitance again. Charge stays fixed, so voltage falls from 12 V to 6 V when the gap is filled.'],
];

function getFrame(index, progress) {
  const inserting = index === 1 || index === 3;
  const fill = inserting ? progress * progress * (3 - 2 * progress) : 0;
  // Two parallel sub-areas: one vacuum and one covered by a K = 2 slab.
  const capacitanceFactor = 1 + fill;
  return { fill, capacitanceFactor, isolated: index >= 2 };
}

function CapacitorFrame({ frame, calculate }) {
  const { index, progress, time } = frame;
  const { fill, capacitanceFactor, isolated } = getFrame(index, progress);
  const base = calculate({ area: 100, gap: 4, dielectric: 1, battery: 12, fixedCharge: null });
  const values = calculate({ area: 100, gap: 4, dielectric: capacitanceFactor, battery: 12, fixedCharge: isolated ? base.charge : null });

  return (
    <>
      <div className="electric-stage capacitor-stage" role="img" aria-label={
        (isolated ? 'Battery disconnected. ' : 'Battery connected. ') +
        (fill ? 'Dielectric fills ' + Math.round(fill * 100) + ' percent of the gap.' : 'Empty plate gap.')
      }>
        <div className="electric-status" aria-hidden="true">{isolated ? 'Open switch · fixed charge' : 'Connected battery · 12 V'}</div>
        <div className="capacitor-bench" aria-hidden="true">
          <div className="capacitor-circuit-track"><i data-open={isolated} /></div>
          <div className="capacitor-motion-plate positive">+</div>
          <div className="capacitor-motion-gap">
            <div className="capacitor-motion-fill" style={{ height: fill * 100 + '%' }} />
            {Array.from({ length: 7 }, (_, i) => {
              const covered = fill > i / 7;
              return <span key={i} className="capacitor-field-arrow" style={{ top: 7 + 14 * i + '%',
                width: (isolated ? 76 / capacitanceFactor : 76) + '%' }} data-dielectric={covered} />;
            })}
          </div>
          <div className="capacitor-motion-plate negative">−</div>
          {[[false, '+', '2%'], [true, '−', '98%']].map(([negative, sign, left]) => (
            Array.from({ length: 10 }, (_, i) => {
              const extra = (values.charge / base.charge - 1) * 5 - (i - 5);
              const opacity = i < 5 ? 1 : Math.max(0, Math.min(1, extra));
              return <span key={sign + i} className={'capacitor-motion-charge' + (negative ? ' negative' : '')}
                style={{ left, top: 5 + 9.6 * i + '%', opacity }}>{sign}</span>;
            })
          ))}
          {index === 1 && progress > 0 && progress < 1 && (
            <span className="capacitor-supply-pulse" style={{ left: 36 + (time * 1.6 % 1) * 27 + '%' }} />
          )}
        </div>
        <p className="electric-stage-caption" aria-hidden="true">{fill ? 'Dielectric K = 2 · ' + Math.round(fill * 100) + '% inserted' : 'Vacuum between the plates'}</p>
      </div>
      <dl className="gauss-guide-values">
        <div><dt>Capacitance</dt><dd>{values.capacitance.toFixed(2)} pF</dd></div>
        <div><dt>Plate charge magnitude</dt><dd>{values.charge.toFixed(2)} pC</dd></div>
        <div><dt>Plate voltage</dt><dd>{values.voltage.toFixed(2)} V</dd></div>
      </dl>
    </>
  );
}

export default function CapacitorMotion({ calculate }) {
  return <GuidedLesson steps={STEPS} renderFrame={frame => <CapacitorFrame frame={frame} calculate={calculate} />}
    note="Side view of the plates. The field arrows and the gap are shown schematically. The model ignores edge effects." />;
}
