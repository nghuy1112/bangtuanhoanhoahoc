import { useEffect, useRef, useState } from 'react';
import { Atom, FlaskConical, Pause, Play, Search, X } from 'lucide-react';
import { searchReferences, toSubscripts, type ReferenceMatch } from '../data/compoundReference';
import { COMPOUNDS, countFormulaUnits, findCompounds, selectionFormula, type AtomSelection, type CombinationMode, type Compound } from '../data/compounds';
import { ELEMENTS, type ChemicalElement } from '../data/elements';
import { ReferenceCompoundPanel } from './ReferenceCompoundPanel';
import { MoleculeCanvas3D } from './three/MoleculeCanvas3D';

type Lookup = { status: 'idle' | 'searching' | 'done' | 'error'; matches: ReferenceMatch[] };
const initialLookup: Lookup = { status: 'idle', matches: [] };
const referencePageSize = 12;

const examples = [
  { id: 'h2o', label: 'H + O' },
  { id: 'nacl', label: 'Na + Cl' },
  { id: 'co2', label: 'C + O' },
  { id: 'calcium-carbonate', label: 'Ca + C + O' },
];

interface CombineViewProps {
  onOpenElement: (element: ChemicalElement) => void;
}

export function CombineView({ onOpenElement }: CombineViewProps) {
  const [mode, setMode] = useState<CombinationMode>('elements');
  const [selection, setSelection] = useState<AtomSelection>({});
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<Compound[] | null>(null);
  const [activeResult, setActiveResult] = useState(0);
  const [autoRotate, setAutoRotate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const resultsRef = useRef<HTMLElement>(null);
  const requestId = useRef(0);
  const [lookup, setLookup] = useState<Lookup>(initialLookup);
  const [referencePage, setReferencePage] = useState(0);
  const [activeReference, setActiveReference] = useState<ReferenceMatch | null>(null);

  useEffect(() => () => { requestId.current += 1; }, []);

  const search = query.trim().toLowerCase();
  const visibleElements = ELEMENTS.filter(({ symbol, nameEn, nameVi, number }) =>
    [symbol, nameEn, nameVi, String(number)].some((value) => value.toLowerCase().includes(search)),
  );
  const selectedElements = ELEMENTS.filter(({ number }) => selection[number] !== undefined);
  const invalidCounts = mode === 'counts' && Object.values(selection).some((count) => !/^0*[1-9]\d*$/.test(count));
  const canCombine = selectedElements.length > 0 && !invalidCounts &&
    (mode === 'elements' || selectedElements.length > 1 || Object.values(selection)[0].replace(/^0+/, '') !== '1');
  const compound = matches?.[activeResult];
  const localUnits = mode === 'counts' && compound ? countFormulaUnits(selection, compound.composition) : 0n;
  const referencePages = Math.ceil(lookup.matches.length / referencePageSize);

  function resetResults() {
    requestId.current += 1;
    setMatches(null);
    setActiveResult(0);
    setLookup(initialLookup);
    setReferencePage(0);
    setActiveReference(null);
  }

  function updateSelection(next: AtomSelection) {
    setSelection(next);
    resetResults();
  }

  function removeElement(number: number) {
    const next = { ...selection };
    delete next[number];
    updateSelection(next);
  }

  function chooseElement(number: number) {
    if (selection[number] === undefined) {
      updateSelection({ ...selection, [number]: '1' });
    } else if (mode === 'elements') {
      removeElement(number);
    } else {
      const count = selection[number];
      updateSelection({ ...selection, [number]: /^\d+$/.test(count) ? String(BigInt(count) + 1n) : '1' });
    }
  }

  async function lookUpMore(current: AtomSelection, selectedMode: CombinationMode, showSingle = true) {
    const id = ++requestId.current;
    setLookup({ status: 'searching', matches: [] });
    setReferencePage(0);
    setActiveReference(null);
    try {
      const references = await searchReferences(current, selectedMode);
      if (id !== requestId.current) return;
      setLookup({ status: 'done', matches: references });
      if (showSingle && references.length === 1) setActiveReference(references[0]);
    } catch {
      if (id !== requestId.current) return;
      setLookup({ status: 'error', matches: [] });
    }
  }

  function showResults(results: Compound[], index = 0) {
    setMatches(results);
    setActiveResult(index);
    if (window.matchMedia('(max-width: 860px)').matches) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }));
    }
  }

  function tryExample(id: string) {
    const preset = COMPOUNDS.find(({ molecule }) => molecule.id === id)!;
    const next = Object.fromEntries(preset.composition.map(({ element, count }) => [element.number, String(count)]));
    updateSelection(next);
    setQuery('');
    const results = findCompounds(next, mode);
    showResults(results, results.indexOf(preset));
  }

  function combine() {
    const results = findCompounds(selection, mode);
    resetResults();
    showResults(results);
    const noExact = mode === 'counts' && (!results.length || countFormulaUnits(selection, results[0].composition) > 1n);
    if (!results.length || noExact) void lookUpMore(selection, mode, results.length === 0);
  }

  return (
    <section>
      <div className="workspace-header">
        <div className="workspace-heading">
          <h1>Ghép nguyên tố</h1>
          <p>Chọn nguyên tố để tìm hợp chất, xem phương trình cân bằng và khám phá cấu trúc 3D.</p>
        </div>
      </div>

      <div className="combine-layout">
        <form
          className="combine-card combine-builder"
          onSubmit={(event) => {
            event.preventDefault();
            if (canCombine) combine();
          }}
        >
          <div className="combine-controls">
            <h2>Chọn nguyên tố</h2>
            <div className="view-mode-switch combine-modes" role="group" aria-label="Cách ghép">
              <button type="button" className={`seg-btn ${mode === 'elements' ? 'active' : ''}`}
                aria-pressed={mode === 'elements'} onClick={() => { setMode('elements'); resetResults(); }}>
                Theo nguyên tố
              </button>
              <button type="button" className={`seg-btn ${mode === 'counts' ? 'active' : ''}`}
                aria-pressed={mode === 'counts'} onClick={() => { setMode('counts'); resetResults(); }}>
                Theo số nguyên tử
              </button>
            </div>
            <p className="combine-muted">
              {mode === 'elements' ? 'Tìm theo thành phần, tự gợi ý tỉ lệ phù hợp.'
                : 'Nhấn thêm lần nữa để tăng số nguyên tử, hoặc nhập số trực tiếp ở phần Đã chọn.'}
            </p>
          </div>

          <label className="combine-search">
            <Search size={16} aria-hidden="true" />
            <input aria-label="Tìm nguyên tố để ghép" placeholder="Tìm theo tên, ký hiệu hoặc số hiệu…"
              value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <div className="combine-picker" aria-label="Danh sách nguyên tố">
            {visibleElements.map(({ number, symbol, nameEn }) => (
              <button key={number} type="button" className="combine-element"
                aria-pressed={selection[number] !== undefined} title={mode === 'counts' ? `Thêm một nguyên tử ${nameEn}` : nameEn}
                onClick={() => chooseElement(number)}>
                <strong>{symbol}</strong><span>{nameEn}</span>
              </button>
            ))}
            {visibleElements.length === 0 && <p className="combine-muted">Không tìm thấy nguyên tố.</p>}
          </div>

          <div className="combine-controls">
            <h3>Đã chọn <span className="mono">({selectedElements.length})</span></h3>
            {selectedElements.length === 0 && <p className="combine-muted">Nhấn vào các nguyên tố bên trên để bắt đầu.</p>}
            <div className="combine-selection">
              {selectedElements.map(({ number, symbol, nameEn }) => (
                <div className="combine-chip" key={number}>
                  <span className="mono" title={nameEn}>{symbol}</span>
                  {mode === 'counts' && (
                    <input value={selection[number]} inputMode="numeric" pattern="0*[1-9][0-9]*" required
                      aria-label={`Số nguyên tử ${nameEn}`}
                      onChange={(event) => updateSelection({ ...selection, [number]: event.target.value })} />
                  )}
                  <button type="button" aria-label={`Bỏ ${nameEn}`} onClick={() => removeElement(number)}>
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            {invalidCounts && <p className="combine-muted" role="status">Số nguyên tử phải là số nguyên lớn hơn 0.</p>}
          </div>

          <div className="combine-actions">
            <button className="combine-submit" disabled={!canCombine} type="submit">
              <FlaskConical size={17} aria-hidden="true" /> Kết hợp
            </button>
            <button className="icon-btn" type="button" disabled={selectedElements.length === 0}
              onClick={() => updateSelection({})}>Xóa lựa chọn</button>
          </div>

          <div className="combine-actions combine-examples">
            <span className="combine-muted">Thử nhanh</span>
            {examples.map(({ id, label }) => (
              <button key={id} className="icon-btn mono" type="button" onClick={() => tryExample(id)}>{label}</button>
            ))}
          </div>
        </form>

        <section className="combine-card combine-results" aria-label="Kết quả ghép" ref={resultsRef}>
          {matches === null && (
            <div className="combine-empty">
              <Atom size={45} strokeWidth={1.25} aria-hidden="true" />
              <p>Chọn thành phần rồi nhấn <strong>Kết hợp</strong>.</p>
            </div>
          )}
          {matches?.length === 0 && lookup.status === 'done' && lookup.matches.length === 0 && (
            <div className="combine-empty" role="status">
              <img src={`${import.meta.env.BASE_URL}khong-the-ket-hop.png`} width="212" height="212"
                alt="Minh họa một bạn nhỏ buồn đang ngồi chống cằm" />
              <h2>Không thể kết hợp được rồi :( , hãy thử lại nhé</h2>
              <p>Chưa tìm thấy chất phù hợp trong dữ liệu hiện có. Bạn có thể thử số nguyên tử khác.</p>
            </div>
          )}
          {compound && (
            <>
              {matches && matches.length > 1 && (
                <div className="combine-alternatives">
                  <p role="status" className="combine-muted">Có {matches.length} hợp chất phù hợp. Chọn chất để xem chi tiết.</p>
                  <div className="combine-actions">
                    {matches.map(({ molecule }, index) => (
                      <button type="button" className="icon-btn" key={molecule.id}
                        aria-pressed={activeResult === index} onClick={() => setActiveResult(index)}>
                        <strong className="mono">{molecule.formula}</strong> {molecule.nameVi}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="combine-title" aria-live="polite">
                <h2><span className="mono">{compound.molecule.formula}</span> {compound.molecule.nameVi}</h2>
                <span lang="en">{compound.molecule.nameEn}</span>
              </div>
              {localUnits > 1n && (
                <p className="combine-muted">Số nguyên tử đã chọn đủ cho <strong>{String(localUnits)} {compound.molecule.category === 'Tinh thể' ? 'đơn vị công thức' : 'phân tử'} {compound.molecule.formula}</strong>.</p>
              )}
              <div className="combine-equation">
                <h3>Phương trình hóa học minh họa</h3>
                <p className="mono">{compound.equation}</p>
              </div>
              <div className="molecule-chamber combine-stage">
                <MoleculeCanvas3D molecule={compound.molecule} styleMode="ball-stick" explode={false} autoRotate={autoRotate} />
                <div className="spatial-hud-bottom">
                  <div className="spatial-hud-group">
                    <button type="button" className="chamber-btn" onClick={() => setAutoRotate(!autoRotate)}>
                      {autoRotate ? <Pause size={14} /> : <Play size={14} />}
                      {autoRotate ? 'Dừng xoay' : 'Tự xoay'}
                    </button>
                  </div>
                  <div className="spatial-hint">Kéo để xoay · Cuộn để thu phóng</div>
                </div>
              </div>
              <p className="combine-muted">{compound.molecule.geometryVi} · {compound.molecule.molarMass}</p>
              {compound.modelNote && <p className="combine-muted">{compound.modelNote}</p>}
              <dl className="combine-facts">
                {compound.molecule.descriptionVi !== compound.features && <div><dt>Cấu tạo</dt><dd>{compound.molecule.descriptionVi}</dd></div>}
                <div><dt>Đặc điểm</dt><dd>{compound.features}</dd></div>
                <div><dt>Ứng dụng</dt><dd>{compound.uses}</dd></div>
              </dl>
              <div className="combine-constituents">
                <h3>Nguyên tố cấu thành</h3>
                {compound.composition.map(({ element, count }) => (
                  <div key={element.number}>
                    <button type="button" className="icon-btn" onClick={() => onOpenElement(element)}>
                      <strong className="mono">{element.symbol} × {count}</strong> <span lang="en">{element.nameEn}</span>
                    </button>
                    <p>{element.summaryVi}</p>
                  </div>
                ))}
              </div>
            </>
          )}
          {matches && lookup.status === 'idle' && (
            <div className="reference-section">
              <button type="button" className="icon-btn" onClick={() => void lookUpMore(selection, mode, false)}>
                <Search size={15} aria-hidden="true" /> Tra thêm trong ChEBI
              </button>
            </div>
          )}
          {lookup.status === 'searching' && <p role="status" className="combine-muted">Đang tra các chất đã được ghi nhận trong ChEBI…</p>}
          {lookup.status === 'error' && (
            <div role="status" className="reference-section">
              <p>Chưa mở được dữ liệu tra cứu ChEBI. Hãy thử lại.</p>
              <button type="button" className="icon-btn" onClick={() => void lookUpMore(selection, mode, !compound)}>Tra lại</button>
            </div>
          )}
          {lookup.status === 'done' && lookup.matches.length > 0 && (
            <div className="reference-section">
              <h2>Tra cứu ChEBI {mode === 'counts' && <span className="mono">{toSubscripts(selectionFormula(selection))}</span>}</h2>
              <p className="combine-muted">Tìm thấy {lookup.matches.length.toLocaleString('vi-VN')} hồ sơ theo thành phần đã chọn.</p>
              <div className="reference-items">
                {lookup.matches.slice(referencePage * referencePageSize, (referencePage + 1) * referencePageSize).map((match) => (
                  <button type="button" key={match.id + match.formula} className="reference-choice"
                    aria-pressed={activeReference === match} onClick={() => setActiveReference(match)}>
                    <strong className="mono">{toSubscripts(match.formula)}</strong>
                    <span lang="en">{match.name}</span>
                  </button>
                ))}
              </div>
              {referencePages > 1 && (
                <div className="combine-actions">
                  <button type="button" className="icon-btn" disabled={!referencePage} onClick={() => setReferencePage(referencePage - 1)}>Trang trước</button>
                  <span className="combine-muted">Trang {referencePage + 1} / {referencePages}</span>
                  <button type="button" className="icon-btn" disabled={referencePage + 1 >= referencePages} onClick={() => setReferencePage(referencePage + 1)}>Trang sau</button>
                </div>
              )}
              {activeReference && <ReferenceCompoundPanel key={activeReference.id + activeReference.formula} match={activeReference} />}
              <p className="combine-muted">
                Dữ liệu <a className="reference-link" href="https://www.ebi.ac.uk/chebi/" target="_blank" rel="noreferrer">ChEBI, EMBL-EBI</a>
                {' · '}<a href={`${import.meta.env.BASE_URL}chemistry/LICENSE.txt`} target="_blank" rel="noreferrer">CC BY 4.0</a>
              </p>
            </div>
          )}
          {compound && lookup.status === 'done' && lookup.matches.length === 0 && (
            <p role="status" className="combine-muted">Chưa thấy hồ sơ bổ sung trong ChEBI cho lựa chọn này.</p>
          )}
        </section>
      </div>
    </section>
  );
}
