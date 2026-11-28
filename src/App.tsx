import { useEffect, useState } from 'react';
import {
  Atom,
  FlaskConical,
  GitCompareArrows,
  Grid2x2,
  Moon,
  Shapes,
  Sun,
} from 'lucide-react';
import { ELEMENTS_BY_NUMBER, type ChemicalElement } from './data/elements';
import { AtomInspectorModal } from './components/AtomInspectorModal';
import { CompareView } from './components/CompareView';
import { MoleculesView } from './components/MoleculesView';
import { PeriodicTableView } from './components/PeriodicTableView';
import { SolubilityView } from './components/SolubilityView';

type AppTab = 'table' | 'molecules' | 'solubility' | 'compare';
type ThemeMode = 'lab' | 'observatory';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('table');
  const [theme, setTheme] = useState<ThemeMode>('lab');
  const [inspectedElement, setInspectedElement] = useState<ChemicalElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleSelectByNumber = (num: number) => {
    const found = ELEMENTS_BY_NUMBER[num];
    if (found) setInspectedElement(found);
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
            <button
              type="button"
              className="icon-btn"
              onClick={() => setInspectedElement(ELEMENTS_BY_NUMBER[79])}
              title="Mở nhanh nguyên tử Vàng (Au-197) trong buồng 3D"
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
            onOpenInspector={(el) => setInspectedElement(el)}
            theme={theme}
          />
        )}
        {activeTab === 'molecules' && (
          <MoleculesView onOpenElement={(el) => setInspectedElement(el)} />
        )}
        {activeTab === 'solubility' && (
          <SolubilityView onOpenElement={(el) => setInspectedElement(el)} />
        )}
        {activeTab === 'compare' && (
          <CompareView onOpenElement={(el) => setInspectedElement(el)} />
        )}
      </main>

      {inspectedElement && (
        <AtomInspectorModal
          element={inspectedElement}
          onClose={() => setInspectedElement(null)}
          onSelectNumber={handleSelectByNumber}
        />
      )}
    </div>
  );
}
