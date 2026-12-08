import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  Box,
  Compass,
  Globe,
  Grid3x3,
  Layers,
  Search,
  Thermometer,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  ELEMENTS,
  ELEMENTS_BY_NUMBER,
  getPhaseAtTemp,
  type ChemicalElement,
  type ElementCategory,
} from '../data/elements';
import { AtomCanvas3D } from './three/AtomCanvas3D';
import { PeriodicTable3DStage, type SpatialFormation } from './three/PeriodicTable3DStage';

type TableRenderMode = '2d' | '3d';
type HeatmapMode = 'category' | 'electronegativity' | 'radius' | 'ionization' | 'melt';

interface PeriodicTableViewProps {
  onOpenInspector: (el: ChemicalElement) => void;
  theme: 'lab' | 'observatory';
}

const GROUP_HEADERS = [
  { num: 1, roman: 'IA' },
  { num: 2, roman: 'IIA' },
  { num: 3, roman: 'IIIB' },
  { num: 4, roman: 'IVB' },
  { num: 5, roman: 'VB' },
  { num: 6, roman: 'VIB' },
  { num: 7, roman: 'VIIB' },
  { num: 8, roman: 'VIIIB' },
  { num: 9, roman: 'VIIIB' },
  { num: 10, roman: 'VIIIB' },
  { num: 11, roman: 'IB' },
  { num: 12, roman: 'IIB' },
  { num: 13, roman: 'IIIA' },
  { num: 14, roman: 'IVA' },
  { num: 15, roman: 'VA' },
  { num: 16, roman: 'VIA' },
  { num: 17, roman: 'VIIA' },
  { num: 18, roman: 'VIIIA' },
];

const CATEGORIES_ORDER: ElementCategory[] = [
  'alkali-metal',
  'alkaline-earth',
  'transition-metal',
  'post-transition',
  'metalloid',
  'reactive-nonmetal',
  'halogen',
  'noble-gas',
  'lanthanide',
  'actinide',
];

function getHeatmapStyle(
  el: ChemicalElement,
  mode: HeatmapMode,
  theme: 'lab' | 'observatory'
): { bg: string; accent: string; valueLabel: string | null } | null {
  if (mode === 'category') return null;

  let t: number | null = null;
  let valueLabel = '—';

  if (mode === 'electronegativity' && el.electronegativity !== null) {
    t = Math.min(1, Math.max(0, (el.electronegativity - 0.7) / 3.3));
    valueLabel = el.electronegativity.toFixed(2);
  } else if (mode === 'radius') {
    t = Math.min(1, Math.max(0, (el.atomicRadiusPm - 30) / 270));
    valueLabel = `${el.atomicRadiusPm} pm`;
  } else if (mode === 'ionization' && el.ionizationEnergy !== null) {
    t = Math.min(1, Math.max(0, (el.ionizationEnergy - 370) / 2000));
    valueLabel = `${Math.round(el.ionizationEnergy)}`;
  } else if (mode === 'melt' && el.meltK !== null) {
    t = Math.min(1, Math.max(0, el.meltK / 3700));
    valueLabel = `${Math.round(el.meltK)} K`;
  }

  if (t === null) {
    return {
      bg: theme === 'lab' ? '#eceee9' : '#1b222c',
      accent: theme === 'lab' ? '#64748b' : '#94a3b8',
      valueLabel: '—',
    };
  }

  // Scientific perceptually ordered warm-vermilion to slate-cerulean ramp
  const hue = Math.round(212 - t * 196); // 212 (cool slate-blue) -> 16 (deep vermilion)
  const sat = theme === 'lab' ? 68 : 62;
  const lightBg = theme === 'lab' ? Math.round(95 - t * 24) : Math.round(16 + t * 20);
  const lightAccent = theme === 'lab' ? Math.round(38 - t * 6) : Math.round(74 + t * 10);

  return {
    bg: `hsl(${hue} ${sat}% ${lightBg}%)`,
    accent: `hsl(${hue} 78% ${lightAccent}%)`,
    valueLabel,
  };
}

export function PeriodicTableView({ onOpenInspector, theme }: PeriodicTableViewProps) {
  const [renderMode, setRenderMode] = useState<TableRenderMode>('2d');
  const [spatialFormation, setSpatialFormation] = useState<SpatialFormation>('table');
  const [activeCategory, setActiveCategory] = useState<ElementCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [tempK, setTempK] = useState<number>(298); // 25°C room temperature
  const [heatmapMode, setHeatmapMode] = useState<HeatmapMode>('category');
  const [previewElement, setPreviewElement] = useState<ChemicalElement>(ELEMENTS_BY_NUMBER[26]); // Default Iron (Fe-56) showcase
  const [hovered3D, setHovered3D] = useState<ChemicalElement | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Quick "/" keyboard focus for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const matchedNumbers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const set = new Set<number>();
    ELEMENTS.forEach((el) => {
      const catOk = activeCategory === 'all' || el.category === activeCategory;
      const searchOk =
        !q ||
        el.symbol.toLowerCase().includes(q) ||
        el.nameVi.toLowerCase().includes(q) ||
        el.nameEn.toLowerCase().includes(q) ||
        String(el.number) === q ||
        el.electronConfigShort.toLowerCase().includes(q);
      if (catOk && searchOk) set.add(el.number);
    });
    return set;
  }, [activeCategory, searchQuery]);

  const tempC = (tempK - 273.15).toFixed(0);
  const previewMeta = CATEGORY_META[previewElement.category];
  const previewPhase = getPhaseAtTemp(previewElement, tempK);
  const phaseCounts = useMemo(() => {
    let solid = 0;
    let liquid = 0;
    let gas = 0;
    ELEMENTS.forEach((el) => {
      const p = getPhaseAtTemp(el, tempK);
      if (p === 'solid') solid++;
      else if (p === 'liquid') liquid++;
      else gas++;
    });
    return { solid, liquid, gas };
  }, [tempK]);

  return (
    <div>
      {/* Workspace Header */}
      <div className="workspace-header">
        <div className="workspace-heading">
          <h1>Bảng tuần hoàn các nguyên tố hóa học</h1>
          <p>
            Đầy đủ 118 nguyên tố chuẩn IUPAC tích hợp mô hình nguyên tử Three.js 3D. Di chuột để xem nhanh cấu trúc
            và nhấn vào bất kỳ nguyên tố nào để phân tách lớp vỏ, phóng to hạt nhân và soi hạt Quark.
          </p>
        </div>

        <div className="view-mode-switch" role="tablist" aria-label="Chế độ hiển thị bảng tuần hoàn">
          <button
            type="button"
            role="tab"
            aria-selected={renderMode === '2d'}
            className={`seg-btn ${renderMode === '2d' ? 'active' : ''}`}
            onClick={() => setRenderMode('2d')}
          >
            <Grid3x3 size={15} strokeWidth={1.7} />
            Bảng chuẩn 2D
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={renderMode === '3d'}
            className={`seg-btn ${renderMode === '3d' ? 'active' : ''}`}
            onClick={() => setRenderMode('3d')}
          >
            <Box size={15} strokeWidth={1.7} />
            Không gian 3D (Three.js)
          </button>
        </div>
      </div>

      {/* Main Functional Toolbar */}
      <div className="toolbar-strip">
        {/* Search */}
        <div className="search-box">
          <Search size={15} strokeWidth={1.8} />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm Fe, Sắt, Iron, số hiệu 26..."
            className="search-input"
            aria-label="Tìm nguyên tố hóa học"
          />
          {searchQuery ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <X size={14} strokeWidth={1.8} />
            </button>
          ) : (
            <span className="search-kbd">/</span>
          )}
        </div>

        {/* Interactive Temperature Simulator */}
        <div className="temp-control">
          <div className="temp-meta">
            <Thermometer size={15} strokeWidth={1.7} />
            <span>Nhiệt độ</span>
            <span className="temp-readout">
              {tempC} °C ({tempK} K)
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={6000}
            step={1}
            value={tempK}
            onChange={(e) => setTempK(Number(e.target.value))}
            className="range-slider"
            aria-label="Mô phỏng nhiệt độ từ 0K đến 6000K"
          />
          {tempK !== 298 && (
            <button
              type="button"
              className="temp-reset-btn"
              onClick={() => setTempK(298)}
            >
              25 °C
            </button>
          )}
        </div>

        {/* Periodic Trend Heatmap */}
        <div className="heatmap-control">
          <label htmlFor="heatmap-select" className="heatmap-label">
            Tô màu theo
          </label>
          <select
            id="heatmap-select"
            value={heatmapMode}
            onChange={(e) => setHeatmapMode(e.target.value as HeatmapMode)}
            className="select-input"
          >
            <option value="category">Phân loại hóa học</option>
            <option value="electronegativity">Độ âm điện (Pauling)</option>
            <option value="radius">Bán kính nguyên tử (pm)</option>
            <option value="ionization">Năng lượng ion hóa I₁</option>
            <option value="melt">Nhiệt độ nóng chảy (K)</option>
          </select>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="category-legend" role="group" aria-label="Lọc theo phân loại nguyên tố">
        <button
          type="button"
          className={`cat-chip ${activeCategory === 'all' ? 'active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          Tất cả (118)
        </button>
        {CATEGORIES_ORDER.map((catId) => {
          const meta = CATEGORY_META[catId];
          return (
            <button
              key={catId}
              type="button"
              className={`cat-chip ${activeCategory === catId ? 'active' : ''}`}
              style={{ ['--cat-color' as string]: meta.color }}
              onClick={() => setActiveCategory((cur) => (cur === catId ? 'all' : catId))}
            >
              <span className="cat-dot" style={{ backgroundColor: meta.color }} />
              {meta.shortVi}
            </button>
          );
        })}
      </div>

      {/* =================================================================
          VIEW A: CLASSIC 2D ARCHITECTURAL TABLE + INTEGRATED LIVE 3D DECK
         ================================================================= */}
      {renderMode === '2d' ? (
        <>
          <div className="ptable-scroll-wrap">
            <div className="ptable-grid" role="grid" aria-label="Bảng tuần hoàn 118 nguyên tố">
              {/* Top-left corner */}
              <div className="period-header" title="Chu kỳ / Nhóm">
                CK
              </div>

              {/* Group Headers 1..18 (both modern & classical Roman) */}
              {GROUP_HEADERS.map((g) => (
                <div
                  key={g.num}
                  className="group-header"
                  style={{ gridColumn: g.num + 1, gridRow: 1 }}
                >
                  <strong>{g.num}</strong>
                  <span>{g.roman}</span>
                </div>
              ))}

              {/* Period Numbers 1..7 */}
              {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                <div
                  key={p}
                  className="period-header"
                  style={{ gridColumn: 1, gridRow: p + 1 }}
                >
                  {p}
                </div>
              ))}

              {/* INTEGRATED LIVE 3D SPECIMEN DECK nestled inside cols 3..12, rows 1..3 */}
              <div className="ptable-deck" aria-live="polite">
                <div
                  className="deck-stage-thumb"
                  onClick={() => onOpenInspector(previewElement)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenInspector(previewElement);
                    }
                  }}
                  aria-label={`Mở mô hình 3D chi tiết của ${previewElement.nameEn}`}
                >
                  <AtomCanvas3D element={previewElement} compact interactive={false} />
                  <div className="deck-stage-overlay">
                    <div className="deck-stage-tag">
                      <span>Z={previewElement.number}</span>
                      <span>
                        {previewElement.protons}p · {previewElement.neutrons}n
                      </span>
                    </div>
                    <span className="deck-stage-cta">
                      <Atom size={12} strokeWidth={1.8} />
                      Mô hình 3D
                    </span>
                  </div>
                </div>

                <div className="deck-info">
                  <div className="deck-top-row">
                    <div className="deck-title-group">
                      <span
                        className="deck-symbol"
                        style={{ color: previewMeta.color }}
                      >
                        {previewElement.symbol}
                      </span>
                      <div className="deck-names">
                        <div className="deck-name-vi" lang="en">{previewElement.nameEn}</div>
                        <div className="deck-name-en">
                          Đồng vị {previewElement.symbol}-{previewElement.massNumber}
                        </div>
                      </div>
                    </div>
                    <span
                      className="deck-badge"
                      style={{ borderColor: previewMeta.color, color: previewMeta.color }}
                    >
                      <span className="cat-dot" style={{ backgroundColor: previewMeta.color }} />
                      {previewMeta.labelVi}
                    </span>
                  </div>

                  <div className="deck-metrics">
                    <div>
                      <span className="deck-metric-label">Chu kỳ / Nhóm</span>
                      <span className="deck-metric-val">
                        CK {previewElement.period} · {previewElement.groupRoman}
                      </span>
                    </div>
                    <div>
                      <span className="deck-metric-label">Nguyên tử khối</span>
                      <span className="deck-metric-val">{previewElement.atomicMass}</span>
                    </div>
                    <div>
                      <span className="deck-metric-label">Độ âm điện</span>
                      <span className="deck-metric-val">
                        {previewElement.electronegativity ?? '—'}
                      </span>
                    </div>
                    <div>
                      <span className="deck-metric-label">Thể ({tempC}°C)</span>
                      <span className="deck-metric-val">
                        {previewPhase === 'solid' ? 'Rắn' : previewPhase === 'liquid' ? 'Lỏng' : 'Khí'}
                      </span>
                    </div>
                  </div>

                  <div className="deck-bottom-row">
                    <span className="deck-config" title={previewElement.electronConfig}>
                      e⁻: {previewElement.electronConfigShort} ({previewElement.shells.join('·')})
                    </span>
                    <button
                      type="button"
                      className="deck-open-btn"
                      onClick={() => onOpenInspector(previewElement)}
                    >
                      <Layers size={14} strokeWidth={1.8} />
                      Khám phá 3D &amp; Hạt nhân
                    </button>
                  </div>
                </div>
              </div>

              {/* Lanthanide & Actinide placeholder markers in Group 3 */}
              <div className="series-marker" style={{ gridColumn: 4, gridRow: 7 }}>
                <span>57–71</span>
                <span style={{ fontSize: '0.62rem', fontWeight: 500 }}>La–Lu</span>
              </div>
              <div className="series-marker" style={{ gridColumn: 4, gridRow: 8 }}>
                <span>89–103</span>
                <span style={{ fontSize: '0.62rem', fontWeight: 500 }}>Ac–Lr</span>
              </div>

              {/* Row Labels for bottom f-block series */}
              <div className="series-row-label" style={{ gridRow: 10 }}>
                Họ Lantan (CK 6)
              </div>
              <div className="series-row-label" style={{ gridRow: 11 }}>
                Họ Actini (CK 7)
              </div>

              {/* Render all 118 Element Specimen Cells */}
              {ELEMENTS.map((el) => {
                const gridCol = el.xpos + 1;
                const gridRow = el.ypos >= 9 ? el.ypos + 1 : el.ypos + 1;
                const meta = CATEGORY_META[el.category];
                const isMatched = matchedNumbers.has(el.number);
                const isSelected = previewElement.number === el.number;
                const phaseNow = getPhaseAtTemp(el, tempK);
                const heat = getHeatmapStyle(el, heatmapMode, theme);

                const cellBg = heat
                  ? heat.bg
                  : theme === 'lab'
                  ? meta.tintLight
                  : meta.tintDark;
                const cellAccent = heat ? heat.accent : meta.color;

                return (
                  <div
                    key={el.number}
                    className="el-cell-wrap"
                    style={{ gridColumn: gridCol, gridRow: gridRow }}
                  >
                    <button
                      type="button"
                      className={`el-cell ${isSelected ? 'is-selected' : ''} ${
                        !isMatched ? 'is-dimmed' : ''
                      }`}
                      style={{
                        ['--cell-bg' as string]: cellBg,
                        ['--cell-accent' as string]: cellAccent,
                        ['--cell-border' as string]:
                          theme === 'lab' ? `${meta.color}42` : `${meta.color}66`,
                      }}
                      onMouseEnter={() => setPreviewElement(el)}
                      onFocus={() => setPreviewElement(el)}
                      onClick={() => {
                        setPreviewElement(el);
                        onOpenInspector(el);
                      }}
                      aria-label={`${el.number} ${el.nameEn} (${el.symbol}), nguyên tử khối ${el.atomicMass}`}
                    >
                      <div className="el-cell-top">
                        <span className="el-num">{el.number}</span>
                        <span
                          className={`el-phase-dot ${phaseNow}`}
                          title={phaseNow === 'solid' ? 'Rắn' : phaseNow === 'liquid' ? 'Lỏng' : 'Khí'}
                        />
                      </div>
                      <span className="el-symbol">{el.symbol}</span>
                      <span className="el-name" lang="en" title={el.nameEn}>{el.nameEn}</span>
                      <span className="el-mass">
                        {heat?.valueLabel ?? el.atomicMass}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="phase-legend-bar">
            <div className="phase-legend-items">
              <span>Trạng thái ở {tempC} °C:</span>
              <span className="phase-item">
                <span className="el-phase-dot solid" /> Rắn ({phaseCounts.solid})
              </span>
              <span className="phase-item">
                <span className="el-phase-dot liquid" /> Lỏng ({phaseCounts.liquid})
              </span>
              <span className="phase-item">
                <span className="el-phase-dot gas" /> Khí ({phaseCounts.gas})
              </span>
            </div>
            <span>
              Hiển thị <strong className="mono">{matchedNumbers.size}/118</strong> nguyên tố · Nhấn bất kỳ ô nào để mở
              phòng 3D chi tiết
            </span>
          </div>
        </>
      ) : (
        /* ===============================================================
           VIEW B: FULL 3D SPATIAL PERIODIC TABLE (THREE.JS MORPHABLE)
           =============================================================== */
        <div className="spatial-table-wrap">
          <div className="spatial-hud-top">
            <div className="spatial-hud-group" role="group" aria-label="Đội hình bảng 3D">
              <button
                type="button"
                className={`chamber-btn ${spatialFormation === 'table' ? 'active' : ''}`}
                onClick={() => setSpatialFormation('table')}
              >
                <Grid3x3 size={14} strokeWidth={1.7} />
                Bảng phẳng 3D
              </button>
              <button
                type="button"
                className={`chamber-btn ${spatialFormation === 'helix' ? 'active' : ''}`}
                onClick={() => setSpatialFormation('helix')}
              >
                <Compass size={14} strokeWidth={1.7} />
                Xoắn ốc chu kỳ
              </button>
              <button
                type="button"
                className={`chamber-btn ${spatialFormation === 'sphere' ? 'active' : ''}`}
                onClick={() => setSpatialFormation('sphere')}
              >
                <Globe size={14} strokeWidth={1.7} />
                Quả cầu nguyên tố
              </button>
              <button
                type="button"
                className={`chamber-btn ${spatialFormation === 'lattice' ? 'active' : ''}`}
                onClick={() => setSpatialFormation('lattice')}
              >
                <Box size={14} strokeWidth={1.7} />
                Mạng tinh thể 3D
              </button>
            </div>

            {hovered3D && (
              <div className="spatial-hint mono">
                {hovered3D.number} · {hovered3D.symbol} — <span lang="en">{hovered3D.nameEn}</span> · A={hovered3D.atomicMass}
              </div>
            )}
          </div>

          <PeriodicTable3DStage
            formation={spatialFormation}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            onSelectElement={(el) => {
              setPreviewElement(el);
              onOpenInspector(el);
            }}
            onHoverElement={setHovered3D}
          />

          <div className="spatial-hud-bottom">
            <div className="spatial-hint">
              Kéo chuột để xoay không gian 3D · Cuộn để thu phóng · Nhấn trực tiếp lên thẻ nguyên tố để mở mô hình nguyên tử 3D
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
