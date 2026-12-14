import { useEffect, useMemo, useState } from 'react';
import { Atom, CircleDot, Layers, Pause, Play, Share2 } from 'lucide-react';
import { ELEMENTS_BY_NUMBER, type ChemicalElement } from '../data/elements';
import { MOLECULES, type MoleculeModel } from '../data/molecules';
import { MoleculeCanvas3D, type MoleculeRenderStyle } from './three/MoleculeCanvas3D';

interface MoleculesViewProps {
  onOpenElement: (el: ChemicalElement) => void;
  initialMoleculeId?: string | null;
}

export function MoleculesView({ onOpenElement, initialMoleculeId }: MoleculesViewProps) {
  const [selected, setSelected] = useState<MoleculeModel>(
    () => MOLECULES.find((m) => m.id === initialMoleculeId) ?? MOLECULES[0]
  );
  const [styleMode, setStyleMode] = useState<MoleculeRenderStyle>('ball-stick');
  const [explode, setExplode] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [catFilter, setCatFilter] = useState<'Tất cả' | 'Vô cơ' | 'Hữu cơ' | 'Tinh thể'>('Tất cả');

  useEffect(() => {
    if (initialMoleculeId) {
      const found = MOLECULES.find((m) => m.id === initialMoleculeId);
      if (found) {
        setSelected(found);
        setCatFilter('Tất cả');
        setExplode(false);
      }
    }
  }, [initialMoleculeId]);

  const filtered = useMemo(
    () => (catFilter === 'Tất cả' ? MOLECULES : MOLECULES.filter((m) => m.category === catFilter)),
    [catFilter]
  );

  // Unique constituent elements so students can jump directly to each atom's 3D structure
  const constituentElements = useMemo(() => {
    const seen = new Map<number, number>();
    selected.atoms.forEach((a) => {
      seen.set(a.atomicNumber, (seen.get(a.atomicNumber) || 0) + 1);
    });
    return Array.from(seen.entries())
      .map(([z, count]) => ({ el: ELEMENTS_BY_NUMBER[z], count }))
      .filter((x) => Boolean(x.el));
  }, [selected]);

  return (
    <div>
      <div className="workspace-header">
        <div className="workspace-heading">
          <h1>Phòng thí nghiệm phân tử &amp; mạng tinh thể 3D</h1>
          <p>
            Quan sát cấu trúc không gian, góc liên kết cộng hóa trị và mạng tinh thể ion của các hợp chất tiêu biểu
            trong chương trình Hóa học phổ thông.
          </p>
        </div>

        <div className="view-mode-switch" role="group" aria-label="Lọc nhóm phân tử">
          {(['Tất cả', 'Vô cơ', 'Hữu cơ', 'Tinh thể'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`seg-btn ${catFilter === cat ? 'active' : ''}`}
              onClick={() => setCatFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="molecules-layout">
        {/* Left List */}
        <aside className="molecule-list" aria-label="Danh sách phân tử 3D">
          {filtered.map((mol) => (
            <button
              key={mol.id}
              type="button"
              className={`molecule-item-btn ${selected.id === mol.id ? 'active' : ''}`}
              onClick={() => {
                setSelected(mol);
                setExplode(false);
              }}
            >
              <div>
                <div className="mol-formula">{mol.formula}</div>
                <div className="mol-name">{mol.nameVi}</div>
              </div>
              <span className="mol-cat-tag">{mol.category}</span>
            </button>
          ))}
        </aside>

        {/* Right 3D Stage & Analysis */}
        <div className="molecule-stage-panel">
          <div className="molecule-chamber">
            <div className="chamber-top-bar">
              <div className="chamber-telemetry">
                <div className="chamber-telemetry-title">
                  <span className="chamber-telemetry-symbol">{selected.formula}</span>
                  <span className="chamber-telemetry-isotope">
                    {selected.nameVi} ({selected.nameEn})
                  </span>
                </div>
                <div className="chamber-particle-counts">
                  <span className="p-stat">Hình học: {selected.geometryVi}</span>
                  <span className="p-stat">Góc liên kết: {selected.bondAngle}</span>
                </div>
              </div>

              <div className="spatial-hud-group">
                <button
                  type="button"
                  className={`chamber-btn ${styleMode === 'ball-stick' ? 'active' : ''}`}
                  onClick={() => setStyleMode('ball-stick')}
                >
                  <Share2 size={14} strokeWidth={1.7} />
                  Bóng &amp; Thanh
                </button>
                <button
                  type="button"
                  className={`chamber-btn ${styleMode === 'space-fill' ? 'active' : ''}`}
                  onClick={() => {
                    setStyleMode('space-fill');
                    setExplode(false);
                  }}
                >
                  <CircleDot size={14} strokeWidth={1.7} />
                  Van der Waals
                </button>
              </div>
            </div>

            <MoleculeCanvas3D
              molecule={selected}
              styleMode={styleMode}
              explode={explode}
              autoRotate={autoRotate}
            />

            <div className="spatial-hud-bottom">
              <div className="spatial-hud-group">
                <button
                  type="button"
                  className={`chamber-btn ${explode ? 'active' : ''}`}
                  onClick={() => {
                    setStyleMode('ball-stick');
                    setExplode((e) => !e);
                  }}
                >
                  <Layers size={14} strokeWidth={1.7} />
                  {explode ? 'Hợp nhất phân tử' : 'Phân tách nguyên tử'}
                </button>
                <button
                  type="button"
                  className="chamber-btn"
                  onClick={() => setAutoRotate((r) => !r)}
                >
                  {autoRotate ? <Pause size={14} strokeWidth={1.7} /> : <Play size={14} strokeWidth={1.7} />}
                  {autoRotate ? 'Dừng xoay' : 'Tự xoay'}
                </button>
              </div>
              <div className="spatial-hint">
                Kéo chuột xoay 360° · Cuộn để thu phóng liên kết
              </div>
            </div>
          </div>

          <div className="molecule-info-bar">
            <div>
              <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>
                Cấu trúc &amp; Bản chất liên kết
              </h2>
              <p className="prose-text">{selected.descriptionVi}</p>

              <div style={{ marginTop: 14 }}>
                <span className="spec-label" style={{ marginBottom: 6 }}>
                  Nguyên tố cấu thành (nhấn để mở mô hình nguyên tử 3D):
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {constituentElements.map(({ el, count }) => (
                    <button
                      key={el.number}
                      type="button"
                      className="icon-btn"
                      onClick={() => onOpenElement(el)}
                      style={{ height: 32, fontSize: '0.78rem' }}
                    >
                      <Atom size={13} strokeWidth={1.8} />
                      <span className="mono">{el.symbol}</span> · <span lang="en">{el.nameEn}</span> (×{count})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="spec-grid">
              <div className="spec-item">
                <span className="spec-label">Loại liên kết</span>
                <span className="spec-val">{selected.bondTypeVi}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Góc liên kết</span>
                <span className="spec-val mono">{selected.bondAngle}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Khối lượng mol</span>
                <span className="spec-val mono">{selected.molarMass}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Độ phân cực</span>
                <span className="spec-val">{selected.polarityVi}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
