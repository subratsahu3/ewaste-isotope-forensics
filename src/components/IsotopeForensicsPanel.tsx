import { useMemo, useState } from 'react';
import { Download, Fingerprint, MapPin, RotateCcw } from 'lucide-react';
import {
  ISOTOPE_HUBS,
  analyzeIsotopeProvenance,
  createSamplePreset,
  forensicsToCsv,
  type ForensicSampleInput,
} from '../models/isotopeForensics';
import { ScientificPlot } from './ScientificPlot';
import { downloadTextFile } from '../utils/ioUtils';

export function IsotopeForensicsPanel() {
  const [selectedPreset, setSelectedPreset] = useState<string>('shenzhen');
  const [sample, setSample] = useState<ForensicSampleInput>(() => createSamplePreset('shenzhen', 0.06));

  const result = useMemo(() => analyzeIsotopeProvenance(sample), [sample]);

  const applyPreset = (hubId: string, blend = sample.recycledBlendFraction) => {
    setSelectedPreset(hubId);
    setSample(createSamplePreset(hubId, blend));
  };

  return (
    <div className="module-grid">
      <aside className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Fingerprint size={17} />
              MC-ICP-MS Seized Sample Input
            </h2>
            <p className="panel-subtitle">Trace metal Pb/Sn/Cu/Li ratios</p>
          </div>
        </div>

        <div className="control-group">
          <label className="control-label">Load Forensic Evidence Preset</label>
          <select
            value={selectedPreset}
            onChange={(e) => applyPreset(e.target.value)}
          >
            {ISOTOPE_HUBS.map((h) => (
              <option key={h.id} value={h.id}>
                {h.country} — {h.region}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>Secondary Smelter Blend</span>
            <span className="control-value">{Math.round(sample.recycledBlendFraction * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.45}
            step={0.05}
            value={sample.recycledBlendFraction}
            onChange={(e) => applyPreset(selectedPreset, Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>²⁰⁷Pb / ²⁰⁶Pb Ratio</span>
            <span className="control-value">{sample.pb207_206.toFixed(4)}</span>
          </div>
          <input
            type="range"
            min={0.81}
            max={0.89}
            step={0.001}
            value={sample.pb207_206}
            onChange={(e) => setSample((s) => ({ ...s, pb207_206: Number(e.target.value) }))}
          />
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>²⁰⁸Pb / ²⁰⁶Pb Ratio</span>
            <span className="control-value">{sample.pb208_206.toFixed(4)}</span>
          </div>
          <input
            type="range"
            min={2.04}
            max={2.16}
            step={0.002}
            value={sample.pb208_206}
            onChange={(e) => setSample((s) => ({ ...s, pb208_206: Number(e.target.value) }))}
          />
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>δ¹²⁴Sn (‰)</span>
            <span className="control-value">{sample.d124SnPermil.toFixed(2)} ‰</span>
          </div>
          <input
            type="range"
            min={-0.6}
            max={0.6}
            step={0.02}
            value={sample.d124SnPermil}
            onChange={(e) => setSample((s) => ({ ...s, d124SnPermil: Number(e.target.value) }))}
          />
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>δ⁶⁵Cu (‰)</span>
            <span className="control-value">{sample.d65CuPermil.toFixed(2)} ‰</span>
          </div>
          <input
            type="range"
            min={-0.6}
            max={0.8}
            step={0.02}
            value={sample.d65CuPermil}
            onChange={(e) => setSample((s) => ({ ...s, d65CuPermil: Number(e.target.value) }))}
          />
        </div>

        <div className="control-group">
          <div className="control-label">
            <span>δ⁷Li Battery Alloy (‰)</span>
            <span className="control-value">{sample.d7LiPermil.toFixed(1)} ‰</span>
          </div>
          <input
            type="range"
            min={2}
            max={18}
            step={0.2}
            value={sample.d7LiPermil}
            onChange={(e) => setSample((s) => ({ ...s, d7LiPermil: Number(e.target.value) }))}
          />
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => downloadTextFile('ewaste_isotope_forensics.csv', forensicsToCsv(sample, result))}
          >
            <Download size={14} />
            Export Chain-of-Custody CSV
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => applyPreset('shenzhen', 0.06)}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </aside>

      <section className="canvas-stack">
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Predicted Manufacture Origin</div>
            <div className="kpi-value">{result.topMatch.hub.country}</div>
            <div className="kpi-sub">{result.topMatch.hub.region}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Bayesian Posterior</div>
            <div className="kpi-value">{result.confidencePct.toFixed(1)}%</div>
            <div className="kpi-sub">Dist σ = {result.topMatch.distance.toFixed(2)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Smelting Signature</div>
            <div className="kpi-value">{result.isBlendedSecondaryAlloy ? 'BLENDED' : 'PRIMARY'}</div>
            <div className="kpi-sub">Informal re-smelt check</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Component Class</div>
            <div className="kpi-value" style={{ fontSize: '0.84rem' }}>
              {result.topMatch.hub.primaryComponent.split('&')[0]}
            </div>
            <div className="kpi-sub">Sample {sample.sampleId}</div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header" style={{ marginBottom: '0.4rem' }}>
            <h3 className="panel-title">
              <MapPin size={16} />
              Suspected Illegal E-Waste Trafficking Corridor
            </h3>
            <span className={`badge ${result.isBlendedSecondaryAlloy ? 'badge-warn' : 'badge-ok'}`}>
              {result.isBlendedSecondaryAlloy ? 'MIXED ALLOY FLAG' : 'HIGH-CONFIDENCE MATCH'}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', color: 'var(--accent-cyan)' }}>
            {result.routeSummary}
          </div>
        </div>

        <div className="two-col">
          <ScientificPlot
            title="Lead Isotope Provenance Biplot"
            subtitle="²⁰⁸Pb/²⁰⁶Pb vs ²⁰⁷Pb/²⁰⁶Pb across global manufacturing hubs"
            xLabel="²⁰⁷Pb / ²⁰⁶Pb"
            yLabel="²⁰⁸Pb / ²⁰⁶Pb"
            height={270}
            exportFilename="pb_isotope_biplot.png"
            series={[
              {
                label: 'Reference Hubs',
                x: ISOTOPE_HUBS.map((h) => h.pb207_206),
                y: ISOTOPE_HUBS.map((h) => h.pb208_206),
                color: '#38bdf8',
                mode: 'scatter',
                pointRadius: 6,
              },
              {
                label: 'Seized Sample',
                x: [sample.pb207_206],
                y: [sample.pb208_206],
                color: '#fbbf24',
                mode: 'scatter',
                pointRadius: 8,
              },
            ]}
            markers={ISOTOPE_HUBS.map((h) => ({
              x: h.pb207_206,
              y: h.pb208_206,
              label: h.country,
              color: '#34d399',
            }))}
          />

          <ScientificPlot
            title="Solder & Interconnect δ⁶⁵Cu vs δ¹²⁴Sn"
            subtitle="Stable isotope fractionation fingerprint"
            xLabel="δ¹²⁴Sn (‰)"
            yLabel="δ⁶⁵Cu (‰)"
            height={270}
            exportFilename="sn_cu_isotope_biplot.png"
            series={[
              {
                label: 'Reference Hubs',
                x: ISOTOPE_HUBS.map((h) => h.d124SnPermil),
                y: ISOTOPE_HUBS.map((h) => h.d65CuPermil),
                color: '#a78bfa',
                mode: 'scatter',
                pointRadius: 6,
              },
              {
                label: 'Seized Sample',
                x: [sample.d124SnPermil],
                y: [sample.d65CuPermil],
                color: '#fbbf24',
                mode: 'scatter',
                pointRadius: 8,
              },
            ]}
            markers={ISOTOPE_HUBS.map((h) => ({
              x: h.d124SnPermil,
              y: h.d65CuPermil,
              label: h.id,
              color: '#38bdf8',
            }))}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Bayesian Forensic Provenance Ranking</h3>
          </div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Country</th>
                  <th>Manufacturing Hub</th>
                  <th>Distance (σ)</th>
                  <th>Posterior (%)</th>
                </tr>
              </thead>
              <tbody>
                {result.matches.map((m, idx) => (
                  <tr key={m.hub.id} className={idx === 0 ? 'selected-row' : ''}>
                    <td>#{idx + 1}</td>
                    <td>{m.hub.country}</td>
                    <td>{m.hub.region}</td>
                    <td>{m.distance.toFixed(3)}</td>
                    <td>{m.posteriorProbPct.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
