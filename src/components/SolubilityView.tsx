import { useMemo, useState } from 'react';
import { Atom, FlaskConical } from 'lucide-react';
import { ELEMENTS_BY_NUMBER, type ChemicalElement } from '../data/elements';
import {
  ANIONS,
  CATIONS,
  REACTIVITY_SERIES,
  SOLUBILITY_MATRIX,
  buildCompoundInfo,
  type ReactivityMetal,
  type SolubilityCode,
} from '../data/solubility';

interface SolubilityViewProps {
  onOpenElement: (el: ChemicalElement) => void;
}

const CODE_LABEL: Record<SolubilityCode, { title: string; badgeClass: string }> = {
  T: { title: 'Tan tốt trong nước', badgeClass: 'code-T' },
  I: { title: 'Ít tan trong nước', badgeClass: 'code-I' },
  K: { title: 'Không tan (Tạo kết tủa)', badgeClass: 'code-K' },
  '-': { title: 'Không tồn tại / Thủy phân', badgeClass: 'code-X' },
};

export function SolubilityView({ onOpenElement }: SolubilityViewProps) {
  const [selectedPair, setSelectedPair] = useState<{ cationId: string; anionId: string }>({
    cationId: 'Cu',
    anionId: 'OH',
  });
  const [codeFilter, setCodeFilter] = useState<SolubilityCode | 'all'>('all');
  const [selectedMetal, setSelectedMetal] = useState<ReactivityMetal>(REACTIVITY_SERIES[7]); // Fe

  const selectedCation = useMemo(
    () => CATIONS.find((c) => c.id === selectedPair.cationId) ?? CATIONS[0],
    [selectedPair.cationId]
  );
  const selectedAnion = useMemo(
    () => ANIONS.find((a) => a.id === selectedPair.anionId) ?? ANIONS[0],
    [selectedPair.anionId]
  );

  const selectedCode = SOLUBILITY_MATRIX[selectedCation.id]?.[selectedAnion.id] ?? '-';
  const compound = useMemo(
    () => buildCompoundInfo(selectedCation, selectedAnion),
    [selectedCation, selectedAnion]
  );

  const metalElement = ELEMENTS_BY_NUMBER[selectedMetal.atomicNumber];

  return (
    <div>
      <div className="workspace-header">
        <div className="workspace-heading">
          <h1>Bảng tính tan của axit, bazơ, muối &amp; Dãy hoạt động hóa học</h1>
          <p>
            Nhấn vào bất kỳ ô giao nhau nào giữa Cation và Anion để tra cứu ngay công thức hóa học, màu sắc kết tủa
            đặc trưng và phương trình ion rút gọn.
          </p>
        </div>

        <div className="view-mode-switch" role="group" aria-label="Lọc trạng thái tính tan">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'T', label: 'T · Tan' },
              { id: 'I', label: 'I · Ít tan' },
              { id: 'K', label: 'K · Kết tủa' },
              { id: '-', label: '— · Phân hủy' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              className={`seg-btn ${codeFilter === f.id ? 'active' : ''}`}
              onClick={() => setCodeFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Solubility Matrix + Compound Inspector */}
      <div className="solubility-layout">
        <div className="sol-table-card">
          <table className="sol-table" aria-label="Bảng tính tan trong nước ở 25 độ C">
            <thead>
              <tr>
                <th scope="col" className="row-head">
                  Cation \ Anion
                </th>
                {ANIONS.map((a) => (
                  <th key={a.id} scope="col" title={a.nameVi}>
                    {a.formula}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CATIONS.map((c) => (
                <tr key={c.id}>
                  <th scope="row" className="row-head" title={c.nameVi}>
                    {c.formula}{' '}
                    <span style={{ fontWeight: 400, color: 'var(--ink-muted)', fontSize: '0.7rem' }}>
                      {c.nameVi.split(' ')[0]}
                    </span>
                  </th>
                  {ANIONS.map((a) => {
                    const code = SOLUBILITY_MATRIX[c.id]?.[a.id] ?? '-';
                    const isSelected =
                      selectedPair.cationId === c.id && selectedPair.anionId === a.id;
                    const dimmed = codeFilter !== 'all' && code !== codeFilter;
                    const cssClass = code === '-' ? 'code-X' : `code-${code}`;

                    return (
                      <td key={a.id}>
                        <button
                          type="button"
                          className={`sol-cell-btn ${cssClass} ${isSelected ? 'selected' : ''}`}
                          style={{ opacity: dimmed ? 0.18 : 1 }}
                          onClick={() => setSelectedPair({ cationId: c.id, anionId: a.id })}
                          aria-label={`${c.formula} kết hợp ${a.formula}: ${CODE_LABEL[code].title}`}
                        >
                          {code}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="sol-detail-card" aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <h2 className="mono" style={{ fontSize: '1.65rem', lineHeight: 1.1 }}>
                {compound.formula}
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                {compound.nameVi}
              </p>
            </div>
            <span
              className={`sol-cell-btn ${CODE_LABEL[selectedCode].badgeClass}`}
              style={{ width: 42, height: 42, fontSize: '1rem', flexShrink: 0 }}
            >
              {selectedCode}
            </span>
          </div>

          <div className="spec-item">
            <span className="spec-label">Tính tan trong nước (25 °C)</span>
            <span className="spec-val">{CODE_LABEL[selectedCode].title}</span>
          </div>

          <div className="precipitate-swatch">
            <span
              className="swatch-beaker"
              style={{ backgroundColor: compound.colorHex }}
              aria-hidden="true"
            />
            <div>
              <span className="spec-label">Hiện tượng &amp; Màu sắc quan sát</span>
              <span className="spec-val" style={{ fontSize: '0.84rem' }}>
                {compound.colorVi}
              </span>
            </div>
          </div>

          {compound.equation && (
            <div className="spec-item">
              <span className="spec-label">Phương trình ion / Phản ứng đặc trưng</span>
              <span className="spec-val mono" style={{ fontSize: '0.82rem' }}>
                {compound.equation}
              </span>
            </div>
          )}

          <p className="prose-text">{compound.noteVi}</p>

          <div style={{ paddingTop: 8, borderTop: '1px solid var(--border-hairline)', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            <strong style={{ color: 'var(--ink-primary)' }}>Mẹo nhớ nhanh:</strong> Mọi muối của{' '}
            <span className="mono">K⁺, Na⁺, NH₄⁺, NO₃⁻, CH₃COO⁻</span> đều tan tốt. Muối{' '}
            <span className="mono">SO₄²⁻</span> đa số tan trừ <span className="mono">BaSO₄, PbSO₄</span>. Muối{' '}
            <span className="mono">Cl⁻</span> đa số tan trừ <span className="mono">AgCl, PbCl₂</span>.
          </div>
        </aside>
      </div>

      {/* Reactivity Series of Metals */}
      <section className="reactivity-panel" aria-label="Dãy hoạt động hóa học của kim loại">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FlaskConical size={18} strokeWidth={1.7} />
              Dãy hoạt động hóa học của kim loại
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
              Chiều giảm dần mức độ hoạt động hóa học từ trái sang phải. Chọn một nguyên tố để xem phản ứng đặc trưng.
            </p>
          </div>
          {metalElement && (
            <button
              type="button"
              className="icon-btn primary"
              onClick={() => onOpenElement(metalElement)}
            >
              <Atom size={14} strokeWidth={1.8} />
              Xem mô hình 3D của <span lang="en">{metalElement.nameEn}</span> ({metalElement.symbol})
            </button>
          )}
        </div>

        <div className="reactivity-strip" role="radiogroup" aria-label="Chọn kim loại trong dãy hoạt động">
          {REACTIVITY_SERIES.map((metal) => (
            <button
              key={metal.symbol}
              type="button"
              role="radio"
              aria-checked={selectedMetal.symbol === metal.symbol}
              className={`metal-pill ${selectedMetal.symbol === metal.symbol ? 'active' : ''} ${
                metal.tier === 'hydrogen' ? 'is-hydrogen' : ''
              }`}
              onClick={() => setSelectedMetal(metal)}
            >
              <span className="metal-sym">
                {metal.tier === 'hydrogen' ? '(H)' : metal.symbol}
              </span>
              <span className="metal-mnemonic">{metal.mnemonicWord}</span>
            </button>
          ))}
        </div>

        <div className="reactivity-detail-grid">
          <div className="spec-item">
            <span className="spec-label">Phản ứng với Nước (H₂O)</span>
            <span className="spec-val" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              {selectedMetal.waterReaction}
            </span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Phản ứng với Axit (HCl, H₂SO₄ loãng)</span>
            <span className="spec-val" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              {selectedMetal.acidReaction}
            </span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Khử Oxit &amp; Điều chế kim loại</span>
            <span className="spec-val" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              {selectedMetal.oxideReduction}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
