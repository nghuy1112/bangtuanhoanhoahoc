import { useState } from 'react';
import { Atom, Layers, Sparkles } from 'lucide-react';
import {
  CATEGORY_META,
  ELEMENTS,
  ELEMENTS_BY_NUMBER,
  kelvinToCelsius,
  type ChemicalElement,
} from '../data/elements';
import { AtomCanvas3D, type AtomModelMode } from './three/AtomCanvas3D';

interface CompareViewProps {
  onOpenElement: (el: ChemicalElement) => void;
}

const PRESET_PAIRS: { label: string; a: number; b: number }[] = [
  { label: 'Na vs Cl (Tạo muối ăn)', a: 11, b: 17 },
  { label: 'Fe vs Cu (Kim loại phổ biến)', a: 26, b: 29 },
  { label: 'C vs Si (Nhóm IVA)', a: 6, b: 14 },
  { label: 'O vs S (Nhóm VIA)', a: 8, b: 16 },
  { label: 'Ag vs Au (Kim loại quý)', a: 47, b: 79 },
];

export function CompareView({ onOpenElement }: CompareViewProps) {
  const [numA, setNumA] = useState<number>(11); // Sodium
  const [numB, setNumB] = useState<number>(17); // Chlorine
  const [modelMode, setModelMode] = useState<AtomModelMode>('bohr');
  const [explode, setExplode] = useState<number>(0);

  const elA = ELEMENTS_BY_NUMBER[numA];
  const elB = ELEMENTS_BY_NUMBER[numB];
  const metaA = CATEGORY_META[elA.category];
  const metaB = CATEGORY_META[elB.category];

  const rows = [
    {
      label: 'Số Proton (Z)',
      valA: elA.protons,
      valB: elB.protons,
      fmtA: String(elA.protons),
      fmtB: String(elB.protons),
      max: Math.max(elA.protons, elB.protons, 1),
    },
    {
      label: 'Số Neutron (N)',
      valA: elA.neutrons,
      valB: elB.neutrons,
      fmtA: String(elA.neutrons),
      fmtB: String(elB.neutrons),
      max: Math.max(elA.neutrons, elB.neutrons, 1),
    },
    {
      label: 'Nguyên tử khối (amu)',
      valA: elA.atomicMass,
      valB: elB.atomicMass,
      fmtA: String(elA.atomicMass),
      fmtB: String(elB.atomicMass),
      max: Math.max(elA.atomicMass, elB.atomicMass, 1),
    },
    {
      label: 'Bán kính nguyên tử',
      valA: elA.atomicRadiusPm,
      valB: elB.atomicRadiusPm,
      fmtA: `${elA.atomicRadiusPm} pm`,
      fmtB: `${elB.atomicRadiusPm} pm`,
      max: Math.max(elA.atomicRadiusPm, elB.atomicRadiusPm, 1),
    },
    {
      label: 'Độ âm điện Pauling',
      valA: elA.electronegativity ?? 0,
      valB: elB.electronegativity ?? 0,
      fmtA: elA.electronegativity !== null ? elA.electronegativity.toFixed(2) : '—',
      fmtB: elB.electronegativity !== null ? elB.electronegativity.toFixed(2) : '—',
      max: 4.0,
    },
    {
      label: 'Năng lượng ion hóa I₁',
      valA: elA.ionizationEnergy ?? 0,
      valB: elB.ionizationEnergy ?? 0,
      fmtA: elA.ionizationEnergy !== null ? `${Math.round(elA.ionizationEnergy)} kJ` : '—',
      fmtB: elB.ionizationEnergy !== null ? `${Math.round(elB.ionizationEnergy)} kJ` : '—',
      max: Math.max(elA.ionizationEnergy ?? 0, elB.ionizationEnergy ?? 0, 1000),
    },
    {
      label: 'Nhiệt độ nóng chảy',
      valA: elA.meltK ?? 0,
      valB: elB.meltK ?? 0,
      fmtA: kelvinToCelsius(elA.meltK),
      fmtB: kelvinToCelsius(elB.meltK),
      max: Math.max(elA.meltK ?? 0, elB.meltK ?? 0, 500),
    },
  ];

  return (
    <div>
      <div className="workspace-header">
        <div className="workspace-heading">
          <h1>So sánh trực quan 2 nguyên tử 3D</h1>
          <p>
            Đặt hai nguyên tố bất kỳ cạnh nhau để đối chiếu đồng thời mô hình 3D hạt nhân, lớp vỏ electron, bán kính
            nguyên tử và độ âm điện.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <div className="view-mode-switch">
            <button
              type="button"
              className={`seg-btn ${modelMode === 'bohr' ? 'active' : ''}`}
              onClick={() => setModelMode('bohr')}
            >
              <Atom size={14} strokeWidth={1.7} />
              Bohr 3D
            </button>
            <button
              type="button"
              className={`seg-btn ${modelMode === 'quantum' ? 'active' : ''}`}
              onClick={() => setModelMode('quantum')}
            >
              <Sparkles size={14} strokeWidth={1.7} />
              Orbital lượng tử
            </button>
          </div>
          <button
            type="button"
            className={`icon-btn ${explode > 0 ? 'primary' : ''}`}
            onClick={() => setExplode((e) => (e > 0 ? 0 : 1))}
          >
            <Layers size={14} strokeWidth={1.7} />
            {explode > 0 ? 'Hợp nhất cả hai' : 'Phân tách đồng thời'}
          </button>
        </div>
      </div>

      {/* Quick Educational Pairs */}
      <div className="category-legend" role="group" aria-label="Cặp nguyên tố so sánh gợi ý">
        {PRESET_PAIRS.map((pair) => (
          <button
            key={pair.label}
            type="button"
            className={`cat-chip ${numA === pair.a && numB === pair.b ? 'active' : ''}`}
            onClick={() => {
              setNumA(pair.a);
              setNumB(pair.b);
            }}
          >
            {pair.label}
          </button>
        ))}
      </div>

      {/* Dual 3D Stages */}
      <div className="compare-grid">
        {[
          { el: elA, meta: metaA, num: numA, setNum: setNumA, tag: 'Nguyên tố A' },
          { el: elB, meta: metaB, num: numB, setNum: setNumB, tag: 'Nguyên tố B' },
        ].map(({ el, meta, num, setNum, tag }) => (
          <div key={tag} className="compare-column">
            <div className="compare-head">
              <select
                value={num}
                onChange={(e) => setNum(Number(e.target.value))}
                className="select-input"
                aria-label={`Chọn ${tag}`}
                style={{ minWidth: 210 }}
              >
                {ELEMENTS.map((item) => (
                  <option key={item.number} value={item.number}>
                    {item.number}. {item.symbol} — {item.nameVi} ({item.nameEn})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="icon-btn"
                onClick={() => onOpenElement(el)}
              >
                Chi tiết 3D
              </button>
            </div>

            <div className="compare-stage">
              <AtomCanvas3D element={el} mode={modelMode} explode={explode} compact />
            </div>

            <div style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span className="deck-badge" style={{ borderColor: meta.color, color: meta.color }}>
                <span className="cat-dot" style={{ backgroundColor: meta.color }} />
                {meta.labelVi}
              </span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                CK {el.period} · Nhóm {el.groupRoman} · {el.electronConfigShort}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Quantitative Comparison Bars */}
      <div className="compare-metrics-table">
        <div
          className="compare-bar-row"
          style={{ fontWeight: 700, borderBottomWidth: 2, paddingTop: 2 }}
        >
          <span style={{ color: 'var(--accent-primary)' }}>
            {elA.symbol} ({elA.nameVi})
          </span>
          <span />
          <span style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>Chỉ số đối chiếu</span>
          <span />
          <span style={{ textAlign: 'right', color: '#25548c' }}>
            {elB.symbol} ({elB.nameVi})
          </span>
        </div>

        {rows.map((r) => {
          const pctA = Math.min(100, Math.round((r.valA / r.max) * 100));
          const pctB = Math.min(100, Math.round((r.valB / r.max) * 100));
          return (
            <div key={r.label} className="compare-bar-row">
              <span className="mono" style={{ fontWeight: 600 }}>
                {r.fmtA}
              </span>
              <div className="bar-track right-align">
                <div className="bar-fill-a" style={{ width: `${pctA}%` }} />
              </div>
              <span style={{ textAlign: 'center', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                {r.label}
              </span>
              <div className="bar-track">
                <div className="bar-fill-b" style={{ width: `${pctB}%` }} />
              </div>
              <span className="mono" style={{ fontWeight: 600, textAlign: 'right' }}>
                {r.fmtB}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
