import { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  ChevronLeft,
  ChevronRight,
  Expand,
  Layers,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ScanSearch,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CATEGORY_META,
  ELEMENTS_BY_NUMBER,
  SHELL_NAMES,
  kelvinToCelsius,
  type ChemicalElement,
} from '../data/elements';
import { AtomCanvas3D, type AtomModelMode } from './three/AtomCanvas3D';

interface AtomInspectorModalProps {
  element: ChemicalElement;
  onClose: () => void;
  onSelectNumber: (num: number) => void;
}

/** Converts visible emission wavelength (380..750 nm) into RGB CSS color */
function wavelengthToCss(wl: number): string {
  let r = 0;
  let g = 0;
  let b = 0;
  if (wl >= 380 && wl < 440) {
    r = -(wl - 440) / (440 - 380);
    b = 1;
  } else if (wl >= 440 && wl < 490) {
    g = (wl - 440) / (490 - 440);
    b = 1;
  } else if (wl >= 490 && wl < 510) {
    g = 1;
    b = -(wl - 510) / (510 - 490);
  } else if (wl >= 510 && wl < 580) {
    r = (wl - 510) / (580 - 510);
    g = 1;
  } else if (wl >= 580 && wl < 645) {
    r = 1;
    g = -(wl - 645) / (645 - 580);
  } else if (wl >= 645 && wl <= 750) {
    r = 1;
  }
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}

const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
};

function parseValenceOrbitalBoxes(shortConfig: string) {
  // Parse tokens like "3d⁶" or "4s²" from semantic short configuration
  const parts = shortConfig.replace(/^\[[A-Za-z]+\]\s*/, '').split(/\s+/).filter(Boolean);
  const subshellCapacity: Record<string, number> = { s: 1, p: 3, d: 5, f: 7 };

  return parts.map((token) => {
    const match = token.match(/^(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
    if (!match) return null;
    const [, n, l, sup] = match;
    const count = Number(
      sup
        .split('')
        .map((c) => SUPERSCRIPT_MAP[c] ?? '0')
        .join('')
    );
    const boxCount = subshellCapacity[l] || 1;
    // Hund's rule: fill spin-up first across all boxes, then pair spin-down
    const boxes: string[] = Array.from({ length: boxCount }, () => '');
    for (let i = 0; i < Math.min(count, boxCount); i++) {
      boxes[i] = '↑';
    }
    for (let i = boxCount; i < Math.min(count, boxCount * 2); i++) {
      boxes[i - boxCount] = '↑↓';
    }
    return { label: `${n}${l}`, boxes };
  }).filter((item): item is { label: string; boxes: string[] } => item !== null);
}

const PHASE_VI: Record<string, string> = {
  solid: 'Rắn',
  liquid: 'Lỏng',
  gas: 'Khí',
};

export function AtomInspectorModal({
  element,
  onClose,
  onSelectNumber,
}: AtomInspectorModalProps) {
  const [modelMode, setModelMode] = useState<AtomModelMode>('bohr');
  const [explode, setExplode] = useState<number>(0);
  const [nucleusZoom, setNucleusZoom] = useState<boolean>(false);
  const [showQuarks, setShowQuarks] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [highlightedShell, setHighlightedShell] = useState<number | null>(null);
  const [assemblyTrigger, setAssemblyTrigger] = useState<number>(0);
  const [stageExpanded, setStageExpanded] = useState<boolean>(false);

  // Reset highlighted shell & quark inspection cleanly when changing element
  useEffect(() => {
    setHighlightedShell(null);
  }, [element.number]);

  // Keyboard navigation: Esc closes, Left/Right steps Z-1 / Z+1
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && element.number > 1) {
        onSelectNumber(element.number - 1);
      } else if (e.key === 'ArrowRight' && element.number < 118) {
        onSelectNumber(element.number + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [element.number, onClose, onSelectNumber]);

  const meta = CATEGORY_META[element.category];
  const orbitalBoxes = useMemo(
    () => parseValenceOrbitalBoxes(element.electronConfigShort),
    [element.electronConfigShort]
  );

  const toggleExplode = () => {
    setExplode((prev) => (prev > 0.15 ? 0 : 1));
    if (showQuarks) setShowQuarks(false);
  };

  const toggleNucleusZoom = () => {
    setNucleusZoom((prev) => {
      const next = !prev;
      if (!next) setShowQuarks(false);
      return next;
    });
  };

  const toggleQuarkInspect = () => {
    setShowQuarks((prev) => {
      const next = !prev;
      if (next) {
        setNucleusZoom(true);
        setExplode(0);
      }
      return next;
    });
  };

  const prevEl = element.number > 1 ? ELEMENTS_BY_NUMBER[element.number - 1] : null;
  const nextEl = element.number < 118 ? ELEMENTS_BY_NUMBER[element.number + 1] : null;

  return (
    <div
      className="inspector-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-element-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`inspector-shell ${stageExpanded ? 'stage-expanded' : ''}`}>
        {/* ===============================================================
            LEFT: CALIBRATED DARK-FIELD 3D ATOMIC SPECIMEN CHAMBER
           =============================================================== */}
        <section className="atom-chamber" aria-label="Buồng quan sát nguyên tử 3D">
          <div className="chamber-top-bar">
            <div className="chamber-telemetry">
              <div className="chamber-telemetry-title">
                <span className="chamber-telemetry-symbol">{element.symbol}</span>
                <span className="chamber-telemetry-isotope">
                  Đồng vị chuẩn {element.symbol}-{element.massNumber} (Z={element.number}, A={element.massNumber})
                </span>
              </div>
              <div className="chamber-particle-counts">
                <span className="p-stat">
                  <span className="p-dot proton" />
                  {element.protons} Proton (p⁺)
                </span>
                <span className="p-stat">
                  <span className="p-dot neutron" />
                  {element.neutrons} Neutron (n⁰)
                </span>
                <span className="p-stat">
                  <span className="p-dot electron" />
                  {element.electrons} Electron (e⁻)
                </span>
              </div>
            </div>

            <div className="chamber-mode-bar">
              <div className="spatial-hud-group">
                <button
                  type="button"
                  className={`chamber-btn ${modelMode === 'bohr' ? 'active' : ''}`}
                  onClick={() => setModelMode('bohr')}
                >
                  <Atom size={14} strokeWidth={1.7} />
                  Mô hình Bohr 3D
                </button>
                <button
                  type="button"
                  className={`chamber-btn ${modelMode === 'quantum' ? 'active' : ''}`}
                  onClick={() => setModelMode('quantum')}
                >
                  <Sparkles size={14} strokeWidth={1.7} />
                  Orbital lượng tử ({element.block})
                </button>
              </div>
              <button
                type="button"
                className="chamber-btn outline"
                onClick={() => setStageExpanded((s) => !s)}
                title={stageExpanded ? 'Hiện bảng thông số' : 'Mở rộng buồng 3D toàn màn hình'}
                aria-label={stageExpanded ? 'Thu gọn buồng 3D' : 'Mở rộng buồng 3D'}
              >
                {stageExpanded ? <Minimize2 size={15} strokeWidth={1.7} /> : <Expand size={15} strokeWidth={1.7} />}
              </button>
            </div>
          </div>

          <div className="chamber-canvas-host">
            <AtomCanvas3D
              element={element}
              mode={modelMode}
              explode={explode}
              nucleusZoom={nucleusZoom}
              showQuarks={showQuarks}
              paused={paused}
              highlightedShell={highlightedShell}
              assemblyTrigger={assemblyTrigger}
            />
          </div>

          {/* Bottom Dock: Explode, Zoom Nucleus, Quark Inspector, Shell Isolation */}
          <div className="chamber-dock">
            {showQuarks && (
              <div className="quark-callout">
                <strong>Cấu trúc hạt nhân hạ nguyên tử (Quark &amp; Gluon):</strong> Mỗi Proton mang điện tích +1 gồm{' '}
                <span className="mono">2 Quark lên (u, +2/3)</span> và <span className="mono">1 Quark xuống (d, -1/3)</span>.{' '}
                {element.neutrons > 0
                  ? 'Mỗi Neutron trung hòa gồm 1 Quark lên (u) và 2 Quark xuống (d), liên kết bởi dây lực hạt nhân mạnh Gluon.'
                  : 'Đồng vị Hiđro-1 có hạt nhân chỉ gồm duy nhất 1 hạt Proton (0 Neutron).'}
              </div>
            )}

            {modelMode === 'bohr' && !showQuarks && (
              <div className="shell-pills-row" aria-label="Chọn lớp vỏ electron">
                <button
                  type="button"
                  className={`shell-pill ${highlightedShell === null ? 'active' : ''}`}
                  onClick={() => setHighlightedShell(null)}
                >
                  Tất cả ({element.shells.length} lớp)
                </button>
                {element.shells.map((count, idx) => {
                  const isValence = idx === element.shells.length - 1;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`shell-pill ${highlightedShell === idx ? 'active' : ''} ${
                        isValence ? 'valence' : ''
                      }`}
                      onClick={() => setHighlightedShell((cur) => (cur === idx ? null : idx))}
                    >
                      Lớp {SHELL_NAMES[idx]}: {count}e⁻{isValence ? ' · Hóa trị' : ''}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="chamber-controls-row">
              <div className="dock-actions">
                <button
                  type="button"
                  className={`chamber-btn outline ${explode > 0.15 ? 'active' : ''}`}
                  onClick={toggleExplode}
                >
                  <Layers size={14} strokeWidth={1.7} />
                  {explode > 0.15 ? 'Hợp nhất cấu trúc' : 'Phân tách cấu trúc'}
                </button>

                <button
                  type="button"
                  className={`chamber-btn outline ${nucleusZoom && !showQuarks ? 'active' : ''}`}
                  onClick={toggleNucleusZoom}
                >
                  {nucleusZoom ? <ZoomOut size={14} strokeWidth={1.7} /> : <ZoomIn size={14} strokeWidth={1.7} />}
                  {nucleusZoom ? 'Thu nhỏ toàn nguyên tử' : 'Phóng to hạt nhân'}
                </button>

                <button
                  type="button"
                  className={`chamber-btn outline ${showQuarks ? 'active' : ''}`}
                  onClick={toggleQuarkInspect}
                >
                  <ScanSearch size={14} strokeWidth={1.7} />
                  Soi Quark (u/d)
                </button>

                <button
                  type="button"
                  className="chamber-btn outline"
                  onClick={() => {
                    setExplode(0);
                    setShowQuarks(false);
                    setAssemblyTrigger((n) => n + 1);
                  }}
                  title="Phát lại hoạt ảnh lắp ráp hạt nhân và lớp vỏ"
                >
                  <RotateCcw size={14} strokeWidth={1.7} />
                  Lắp ráp lại
                </button>

                <button
                  type="button"
                  className="chamber-btn outline"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Tiếp tục chuyển động' : 'Tạm dừng chuyển động'}
                >
                  {paused ? <Play size={14} strokeWidth={1.7} /> : <Pause size={14} strokeWidth={1.7} />}
                </button>
              </div>

              <label className="explode-slider-group">
                <span>Độ phân tách</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(explode * 100)}
                  onChange={(e) => {
                    const val = Number(e.target.value) / 100;
                    setExplode(val);
                    if (val > 0 && showQuarks) setShowQuarks(false);
                  }}
                  className="range-slider"
                  style={{ width: 92 }}
                  aria-label="Thanh trượt mức độ phân tách nguyên tử"
                />
                <span className="mono" style={{ minWidth: 34, textAlign: 'right' }}>
                  {Math.round(explode * 100)}%
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* ===============================================================
            RIGHT: SCIENTIFIC DOSSIER PANEL
           =============================================================== */}
        {!stageExpanded && (
          <aside className="dossier-panel" aria-label="Hồ sơ khoa học nguyên tố">
            <header className="dossier-header">
              <div className="dossier-title-block">
                <h2 id="inspector-element-title">
                  {element.number}. {element.nameVi}{' '}
                  <span style={{ fontWeight: 500, color: 'var(--ink-muted)', fontSize: '1.05rem' }}>
                    ({element.nameEn})
                  </span>
                </h2>
                <div className="dossier-subline">
                  <span
                    className="deck-badge"
                    style={{ borderColor: meta.color, color: meta.color }}
                  >
                    <span className="cat-dot" style={{ backgroundColor: meta.color }} />
                    {meta.labelVi}
                  </span>
                  <span className="mono">
                    Chu kỳ {element.period} · Nhóm {element.group} ({element.groupRoman}) · Khối {element.block}
                  </span>
                </div>
              </div>

              <div className="dossier-nav-actions">
                <button
                  type="button"
                  className="icon-btn"
                  disabled={!prevEl}
                  onClick={() => prevEl && onSelectNumber(prevEl.number)}
                  title={prevEl ? `Nguyên tố trước: ${prevEl.symbol} (${prevEl.nameVi})` : 'Đầu bảng'}
                  aria-label="Nguyên tố trước"
                  style={{ padding: '0 8px' }}
                >
                  <ChevronLeft size={16} strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  disabled={!nextEl}
                  onClick={() => nextEl && onSelectNumber(nextEl.number)}
                  title={nextEl ? `Nguyên tố sau: ${nextEl.symbol} (${nextEl.nameVi})` : 'Cuối bảng'}
                  aria-label="Nguyên tố sau"
                  style={{ padding: '0 8px' }}
                >
                  <ChevronRight size={16} strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={onClose}
                  aria-label="Đóng cửa sổ chi tiết nguyên tố"
                  style={{ padding: '0 9px' }}
                >
                  <X size={16} strokeWidth={1.8} />
                </button>
              </div>
            </header>

            <div className="dossier-body">
              {/* 1. Fundamental Atomic Structure */}
              <div>
                <h3 className="dossier-section-title">
                  <span>Vị trí tuần hoàn &amp; Hạt cơ bản</span>
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    Tỷ lệ N/Z = {element.protons > 0 ? (element.neutrons / element.protons).toFixed(2) : '0'}
                  </span>
                </h3>
                <div className="spec-grid">
                  <div className="spec-item">
                    <span className="spec-label">Nguyên tử khối chuẩn</span>
                    <span className="spec-val mono">{element.atomicMass} amu</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Trạng thái (25 °C)</span>
                    <span className="spec-val">{PHASE_VI[element.phase]}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Số oxi hóa phổ biến</span>
                    <span className="spec-val mono">{element.oxidationStates}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Electron lớp ngoài cùng</span>
                    <span className="spec-val mono">
                      {element.valenceElectrons} e⁻ (Lớp {SHELL_NAMES[element.shells.length - 1]})
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Electron Configuration & Valence Orbital Boxes */}
              <div>
                <h3 className="dossier-section-title">
                  <span>Cấu hình electron &amp; Ô lượng tử</span>
                </h3>
                <div className="config-block">
                  <div className="config-row">
                    <span className="spec-label">Rút gọn khí hiếm</span>
                    <span className="mono">{element.electronConfigShort}</span>
                  </div>
                  <div className="config-row stacked">
                    <span className="spec-label">Cấu hình đầy đủ</span>
                    <span className="mono" style={{ fontSize: '0.75rem', textAlign: 'left', lineHeight: 1.5 }}>
                      {element.electronConfig}
                    </span>
                  </div>
                  <div className="config-row">
                    <span className="spec-label">Phân bố theo lớp</span>
                    <span className="mono">
                      {element.shells.map((c, i) => `${SHELL_NAMES[i]}(${c})`).join(' · ')}
                    </span>
                  </div>

                  {orbitalBoxes.length > 0 && (
                    <div style={{ paddingTop: 6, borderTop: '1px solid var(--border-hairline)' }}>
                      <span className="spec-label">Phân bố spin phân lớp hóa trị (quy tắc Hund)</span>
                      <div className="orbital-boxes-wrap">
                        {orbitalBoxes.map((sub) => (
                          <div key={sub.label} className="orbital-subshell">
                            <div className="orbital-box-row">
                              {sub.boxes.map((spin, i) => (
                                <span key={i} className="orbital-box">
                                  {spin}
                                </span>
                              ))}
                            </div>
                            <span className="orbital-sub-label">{sub.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Physical Properties & Emission Spectrum */}
              <div>
                <h3 className="dossier-section-title">
                  <span>Tính chất vật lý &amp; Quang phổ phát xạ</span>
                </h3>
                <div className="spec-grid">
                  <div className="spec-item">
                    <span className="spec-label">Độ âm điện (Pauling)</span>
                    <span className="spec-val mono">
                      {element.electronegativity !== null ? element.electronegativity.toFixed(2) : 'Không xác định'}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Bán kính nguyên tử</span>
                    <span className="spec-val mono">{element.atomicRadiusPm} pm</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Năng lượng ion hóa I₁</span>
                    <span className="spec-val mono">
                      {element.ionizationEnergy !== null ? `${element.ionizationEnergy} kJ/mol` : '—'}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Khối lượng riêng</span>
                    <span className="spec-val mono">
                      {element.density !== null ? `${element.density} g/cm³` : '—'}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Nhiệt độ nóng chảy</span>
                    <span className="spec-val mono">
                      {element.meltK !== null ? `${kelvinToCelsius(element.meltK)} (${element.meltK} K)` : '—'}
                    </span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Nhiệt độ sôi</span>
                    <span className="spec-val mono">
                      {element.boilK !== null ? `${kelvinToCelsius(element.boilK)} (${element.boilK} K)` : '—'}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <span className="spec-label" style={{ marginBottom: 6 }}>
                    Vạch quang phổ phát xạ đặc trưng (380 – 750 nm)
                  </span>
                  <div className="spectrum-bar" role="img" aria-label={`Quang phổ phát xạ nguyên tố ${element.nameVi}`}>
                    {element.spectralLines.map((wl) => {
                      const pct = ((wl - 380) / (750 - 380)) * 100;
                      const col = wavelengthToCss(wl);
                      return (
                        <span
                          key={wl}
                          className="spectrum-line"
                          title={`${wl} nm`}
                          style={{
                            left: `${Math.min(99, Math.max(1, pct))}%`,
                            backgroundColor: col,
                            boxShadow: `0 0 6px ${col}`,
                          }}
                        />
                      );
                    })}
                  </div>
                  <div className="spectrum-scale">
                    <span>380 nm (Tím)</span>
                    <span>550 nm (Lục)</span>
                    <span>750 nm (Đỏ)</span>
                  </div>
                </div>
              </div>

              {/* 4. Scientific Narrative & Applications */}
              <div>
                <h3 className="dossier-section-title">
                  <span>Đặc điểm hóa học &amp; Ứng dụng thực tế</span>
                </h3>
                <p className="prose-text">{element.summaryVi}</p>
                <p className="prose-text" style={{ marginTop: 10 }}>
                  <strong style={{ color: 'var(--ink-primary)' }}>Ứng dụng nổi bật:</strong> {element.applicationsVi}
                </p>
                <p className="prose-text" style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Phát hiện bởi: {element.discoveredBy}
                </p>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
