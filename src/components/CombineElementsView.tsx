import { useMemo, useState } from 'react';
import {
  Atom,
  CheckCircle2,
  FlaskConical,
  RotateCcw,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  ELEMENTS,
  ELEMENTS_BY_NUMBER,
  type ChemicalElement,
  type ElementCategory,
} from '../data/elements';
import {
  SUGGESTED_COMBOS,
  combineElements,
  type CombineResult,
} from '../data/reactions';

interface CombineElementsViewProps {
  onOpenElement: (el: ChemicalElement) => void;
  onOpenMolecule3D: (moleculeId: string) => void;
}

const FILTER_GROUPS: { id: ElementCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả (118)' },
  { id: 'reactive-nonmetal', label: 'Phi kim' },
  { id: 'halogen', label: 'Halogen' },
  { id: 'alkali-metal', label: 'KL kiềm' },
  { id: 'alkaline-earth', label: 'KL kiềm thổ' },
  { id: 'transition-metal', label: 'Chuyển tiếp' },
  { id: 'post-transition', label: 'Sau chuyển tiếp' },
  { id: 'noble-gas', label: 'Khí hiếm' },
];

export function CombineElementsView({
  onOpenElement,
  onOpenMolecule3D,
}: CombineElementsViewProps) {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([1, 8]); // Default H + O
  const [result, setResult] = useState<CombineResult | null>(() => combineElements([1, 8]));
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [catFilter, setCatFilter] = useState<ElementCategory | 'all'>('all');

  const selectedElements = useMemo(
    () => selectedNumbers.map((n) => ELEMENTS_BY_NUMBER[n]).filter(Boolean),
    [selectedNumbers]
  );

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ELEMENTS.filter((el) => {
      const catOk = catFilter === 'all' || el.category === catFilter;
      const qOk =
        !q ||
        el.symbol.toLowerCase().includes(q) ||
        el.nameVi.toLowerCase().includes(q) ||
        el.nameEn.toLowerCase().includes(q) ||
        String(el.number) === q;
      return catOk && qOk;
    });
  }, [searchQuery, catFilter]);

  const toggleElement = (num: number) => {
    setSelectedNumbers((prev) => {
      const exists = prev.includes(num);
      const next = exists ? prev.filter((n) => n !== num) : [...prev, num];
      setResult(null); // Wait for user to press "Kết hợp nguyên tố" (or show pending state)
      return next;
    });
  };

  const handleCombine = () => {
    setResult(combineElements(selectedNumbers));
  };

  const applyPreset = (nums: number[]) => {
    setSelectedNumbers(nums);
    setResult(combineElements(nums));
  };

  const clearAll = () => {
    setSelectedNumbers([]);
    setResult(null);
  };

  return (
    <div>
      <div className="workspace-header">
        <div className="workspace-heading">
          <h1>Phòng kết hợp nguyên tố hóa học (2 – n nguyên tố)</h1>
          <p>
            Chọn từ 2 đến nhiều nguyên tố bất kỳ rồi nhấn <strong>Kết hợp nguyên tố</strong> để kiểm tra phản ứng
            hóa học, phương trình đã cân bằng, điều kiện và hiện tượng thực tế.
          </p>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={clearAll}
          disabled={selectedNumbers.length === 0}
        >
          <Trash2 size={15} strokeWidth={1.7} />
          Xóa lựa chọn
        </button>
      </div>

      {/* Quick Presets */}
      <div className="category-legend" role="group" aria-label="Tổ hợp phản ứng mẫu">
        {SUGGESTED_COMBOS.map((combo) => (
          <button
            key={combo.label}
            type="button"
            className="cat-chip"
            onClick={() => applyPreset(combo.numbers)}
          >
            <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
              {combo.label}
            </span>
            <span>· {combo.desc}</span>
          </button>
        ))}
      </div>

      <div className="combine-layout">
        {/* LEFT: Interactive Element Picker (all 118 elements) */}
        <section className="combine-picker-panel" aria-label="Chọn các nguyên tố để kết hợp">
          <div className="combine-picker-toolbar">
            <div className="search-box" style={{ flex: 1 }}>
              <Search size={15} strokeWidth={1.8} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nguyên tố: H, O, Na, Cl, Sắt, Vàng..."
                className="search-input"
                aria-label="Tìm nguyên tố để thêm vào phản ứng"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <X size={14} strokeWidth={1.8} />
                </button>
              )}
            </div>
          </div>

          <div className="combine-filter-row" role="group" aria-label="Lọc nhóm nguyên tố">
            {FILTER_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`cat-chip ${catFilter === g.id ? 'active' : ''}`}
                onClick={() => setCatFilter(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="combine-elements-grid" role="listbox" aria-multiselectable="true">
            {filteredElements.map((el) => {
              const isSelected = selectedNumbers.includes(el.number);
              const meta = CATEGORY_META[el.category];
              return (
                <button
                  key={el.number}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`combine-el-tile ${isSelected ? 'is-picked' : ''}`}
                  style={{ ['--tile-accent' as string]: meta.color }}
                  onClick={() => toggleElement(el.number)}
                >
                  <span className="combine-el-num">{el.number}</span>
                  <span className="combine-el-sym">{el.symbol}</span>
                  <span className="combine-el-name">{el.nameVi}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* RIGHT: Reaction Chamber & Output Panel */}
        <aside className="combine-chamber-panel" aria-live="polite">
          <div className="combine-tray-card">
            <div className="combine-tray-header">
              <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <FlaskConical size={17} strokeWidth={1.75} />
                Buồng phản ứng ({selectedElements.length} nguyên tố)
              </h2>
              {selectedElements.length > 0 && (
                <button
                  type="button"
                  className="temp-reset-btn"
                  onClick={clearAll}
                >
                  Đặt lại
                </button>
              )}
            </div>

            {selectedElements.length === 0 ? (
              <div className="combine-empty-tray">
                Hãy chọn từ <strong>2 đến n nguyên tố</strong> ở bảng bên trái (ví dụ: <strong>H + O</strong> hoặc{' '}
                <strong>H + S + O</strong>) để bắt đầu kết hợp.
              </div>
            ) : (
              <div className="combine-formula-strip">
                {selectedElements.map((el, idx) => {
                  const meta = CATEGORY_META[el.category];
                  return (
                    <div key={el.number} className="combine-chip-group">
                      {idx > 0 && <span className="combine-plus">+</span>}
                      <span
                        className="combine-selected-chip"
                        style={{ borderColor: meta.color }}
                      >
                        <strong className="mono" style={{ color: meta.color }}>
                          {el.symbol}
                        </strong>
                        <span>{el.nameVi}</span>
                        <button
                          type="button"
                          className="combine-chip-remove"
                          onClick={() => toggleElement(el.number)}
                          aria-label={`Bỏ chọn ${el.nameVi}`}
                        >
                          <X size={12} strokeWidth={2} />
                        </button>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className="combine-submit-btn"
              disabled={selectedElements.length < 2}
              onClick={handleCombine}
            >
              <Sparkles size={16} strokeWidth={1.8} />
              {selectedElements.length < 2
                ? 'Chọn thêm ít nhất 2 nguyên tố'
                : `Kết hợp ${selectedElements.map((e) => e.symbol).join(' + ')}`}
            </button>
          </div>

          {/* RESULT DISPLAY */}
          {result && result.success && (
            <div className="combine-success-stack">
              {result.products.map((prod) => (
                <article key={prod.formula} className="combine-result-card">
                  <div className="combine-result-top">
                    <div>
                      <div className="combine-success-badge">
                        <CheckCircle2 size={14} strokeWidth={2} />
                        Kết hợp thành công
                      </div>
                      <h3 className="combine-product-formula mono">{prod.formula}</h3>
                      <p className="combine-product-name">
                        {prod.nameVi}{' '}
                        <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>
                          ({prod.nameEn})
                        </span>
                      </p>
                    </div>
                    {prod.moleculeId && (
                      <button
                        type="button"
                        className="icon-btn primary"
                        onClick={() => onOpenMolecule3D(prod.moleculeId!)}
                      >
                        <Shapes size={14} strokeWidth={1.8} />
                        Xem phân tử 3D
                      </button>
                    )}
                  </div>

                  {/* Balanced Chemical Equation Box */}
                  <div className="combine-equation-box">
                    <span className="spec-label">Phương trình hóa học chuẩn</span>
                    <div className="combine-equation-text mono">{prod.equation}</div>
                  </div>

                  <div className="spec-grid">
                    <div className="spec-item">
                      <span className="spec-label">Điều kiện phản ứng</span>
                      <span className="spec-val" style={{ fontSize: '0.83rem' }}>
                        {prod.condition}
                      </span>
                    </div>
                    <div className="spec-item">
                      <span className="spec-label">Loại liên kết</span>
                      <span className="spec-val" style={{ fontSize: '0.83rem' }}>
                        {prod.bondType}
                      </span>
                    </div>
                  </div>

                  <div className="spec-item">
                    <span className="spec-label">Loại phản ứng</span>
                    <span className="spec-val" style={{ fontSize: '0.84rem' }}>
                      {prod.reactionType}
                    </span>
                  </div>

                  <p className="prose-text">
                    <strong style={{ color: 'var(--ink-primary)' }}>Hiện tượng:</strong> {prod.phenomenonVi}
                  </p>
                  <p className="prose-text">
                    <strong style={{ color: 'var(--ink-primary)' }}>Ứng dụng:</strong> {prod.applicationVi}
                  </p>

                  {/* Jump to constituent 3D atoms */}
                  <div className="combine-constituents">
                    {selectedElements.map((el) => (
                      <button
                        key={el.number}
                        type="button"
                        className="icon-btn"
                        style={{ height: 30, fontSize: '0.76rem' }}
                        onClick={() => onOpenElement(el)}
                      >
                        <Atom size={13} strokeWidth={1.8} />
                        Xem 3D {el.symbol}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* FAILURE STATE — EXACT USER IMAGE + MESSAGE */}
          {result && !result.success && (
            <div className="combine-fail-card" role="alert">
              <div className="combine-fail-art">
                <img
                  src="/images/cannot-combine.png"
                  alt="Không thể kết hợp các nguyên tố đã chọn"
                  width={184}
                  height={184}
                />
              </div>
              <h3 className="combine-fail-title">Không thể kết hợp ! Hãy thử lại .</h3>
              <p className="combine-fail-reason">{result.reasonVi}</p>

              {result.suggestions && result.suggestions.length > 0 && (
                <div className="combine-fail-suggestions">
                  <span className="spec-label" style={{ marginBottom: 6 }}>
                    Thử ngay các tổ hợp hợp lệ:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                    {result.suggestions.map((sug) => (
                      <button
                        key={sug.label}
                        type="button"
                        className="icon-btn"
                        onClick={() => applyPreset(sug.numbers)}
                      >
                        <RotateCcw size={13} strokeWidth={1.8} />
                        <span className="mono">{sug.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
