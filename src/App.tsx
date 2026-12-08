import { useEffect, useState } from 'react';
import {
  Atom,
  FlaskConical,
  GitCompareArrows,
  Grid2x2,
  Moon,
  Shapes,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ELEMENTS_BY_NUMBER, type ChemicalElement } from './data/elements';
import { AtomInspectorModal } from './components/AtomInspectorModal';
import { CombineView } from './components/CombineView';
import { CompareView } from './components/CompareView';
import { MoleculesView } from './components/MoleculesView';
import { PeriodicTableView } from './components/PeriodicTableView';
import { SolubilityView } from './components/SolubilityView';
import { useElementNarration } from './components/useElementNarration';

type AppTab = 'table' | 'combine' | 'molecules' | 'solubility' | 'compare';
type ThemeMode = 'lab' | 'observatory';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('table');
  const [theme, setTheme] = useState<ThemeMode>('lab');
  const [inspectedElement, setInspectedElement] = useState<ChemicalElement | null>(null);
  const narration = useElementNarration();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const openInspector = (element: ChemicalElement) => {
    setInspectedElement(element);
    narration.play(element);
  };

  const handleSelectByNumber = (num: number) => {
    const found = ELEMENTS_BY_NUMBER[num];
    if (found) openInspector(found);
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <button
            type="button"
            className="brand-mark"
            onClick={() => setActiveTab('table')}
            aria-label="Về Bảng tuần hoàn NGUYÊN TỬ 3D"
          >
            <span className="brand-emblem" aria-hidden="true">
              <Atom size={19} strokeWidth={1.8} color="#f8fafc" />
            </span>
            <span>
              <span className="brand-title">NGUYÊN TỬ 3D</span>
              <span className="brand-sub">Atlas Hóa học &amp; Cấu trúc Ba chiều</span>
            </span>
          </button>

          <nav className="main-nav" aria-label="Điều hướng chính">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'table' ? 'active' : ''}`}
              onClick={() => setActiveTab('table')}
            >
              <Grid2x2 size={15} strokeWidth={1.7} />
              Bảng tuần hoàn
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'combine' ? 'active' : ''}`}
              onClick={() => setActiveTab('combine')}
              aria-current={activeTab === 'combine' ? 'page' : undefined}
            >
              <FlaskConical size={15} strokeWidth={1.7} />
              Ghép nguyên tố
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'molecules' ? 'active' : ''}`}
              onClick={() => setActiveTab('molecules')}
            >
              <Shapes size={15} strokeWidth={1.7} />
              Phân tử 3D
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'solubility' ? 'active' : ''}`}
              onClick={() => setActiveTab('solubility')}
            >
              <FlaskConical size={15} strokeWidth={1.7} />
              Tính tan &amp; Kim loại
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'compare' ? 'active' : ''}`}
              onClick={() => setActiveTab('compare')}
            >
              <GitCompareArrows size={15} strokeWidth={1.7} />
              So sánh nguyên tử
            </button>
          </nav>

          <div className="top-actions">
            <button type="button" className="icon-btn" aria-label="Âm thanh" aria-pressed={narration.enabled}
              title={narration.enabled ? 'Tắt âm thanh' : 'Bật âm thanh'} onClick={() => narration.toggle()}>
              {narration.enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span className="top-sound-label">{narration.enabled ? 'Tắt âm' : 'Bật âm'}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => openInspector(ELEMENTS_BY_NUMBER[79])}
              title="Mở nhanh nguyên tử Gold (Au-197) trong buồng 3D"
            >
              <Atom size={15} strokeWidth={1.75} />
              Thử Au-79 3D
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'lab' ? 'observatory' : 'lab'))}
              aria-label={theme === 'lab' ? 'Chuyển sang giao diện phòng tối' : 'Chuyển sang giao diện phòng thí nghiệm sáng'}
              title={theme === 'lab' ? 'Giao diện tối (Observatory)' : 'Giao diện sáng (Lab Porcelain)'}
            >
              {theme === 'lab' ? (
                <>
                  <Moon size={15} strokeWidth={1.7} />
                  Tối
                </>
              ) : (
                <>
                  <Sun size={15} strokeWidth={1.7} />
                  Sáng
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="main-workspace">
        {activeTab === 'table' && (
          <PeriodicTableView
            onOpenInspector={openInspector}
            theme={theme}
          />
        )}
        {activeTab === 'combine' && <CombineView onOpenElement={openInspector} />}
        {activeTab === 'molecules' && (
          <MoleculesView onOpenElement={openInspector} />
        )}
        {activeTab === 'solubility' && (
          <SolubilityView onOpenElement={openInspector} />
        )}
        {activeTab === 'compare' && (
          <CompareView onOpenElement={openInspector} />
        )}
      </main>

      {inspectedElement && (
        <AtomInspectorModal
          element={inspectedElement}
          onClose={() => {
            narration.stop();
            setInspectedElement(null);
          }}
          onSelectNumber={handleSelectByNumber}
          soundEnabled={narration.enabled}
          soundFailed={narration.failed}
          soundPreparing={narration.preparing}
          onToggleSound={() => narration.toggle(inspectedElement)}
        />
      )}
    </div>
  );
}
