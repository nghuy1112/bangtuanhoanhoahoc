import { useEffect, useState } from 'react';
import { CHEBI_API, toSubscripts, type ReferenceMatch } from '../data/compoundReference';
import type { MoleculeModel } from '../data/molecules';
import { MoleculeCanvas3D } from './three/MoleculeCanvas3D';

interface CompoundDetails {
  definition?: string;
  default_structure?: { smiles?: string };
}

export function ReferenceCompoundPanel({ match }: { match: ReferenceMatch }) {
  const [details, setDetails] = useState<CompoundDetails | null>(null);
  const [status, setStatus] = useState<'loading' | '3d' | 'diagram'>('loading');
  const [model, setModel] = useState<MoleculeModel | null>(null);
  const [diagramFailed, setDiagramFailed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const formula = toSubscripts(match.formula);
  const mass = match.mass === null ? '—' : `${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 4 }).format(match.mass)} g/mol`;

  useEffect(() => {
    const controller = new AbortController();
    let worker: Worker | undefined;
    const cancelModel = () => {
      worker?.terminate();
      if (!controller.signal.aborted) setStatus('diagram');
    };
    const timeout = window.setTimeout(() => {
      worker?.terminate();
      setStatus('diagram');
      controller.abort();
    }, 12000);

    fetch(`${CHEBI_API}/${match.id}/`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('ChEBI record unavailable');
        return await response.json() as CompoundDetails;
      })
      .then((record) => {
        if (controller.signal.aborted) return;
        setDetails(record);
        const smiles = record.default_structure?.smiles;
        if (!smiles) {
          clearTimeout(timeout);
          setStatus('diagram');
          return;
        }
        worker = new Worker(new URL('../data/conformer.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }: MessageEvent<MoleculeModel | null>) => {
          clearTimeout(timeout);
          worker?.terminate();
          if (controller.signal.aborted) return;
          setModel(data);
          setStatus(data ? '3d' : 'diagram');
        };
        worker.onerror = () => {
          clearTimeout(timeout);
          cancelModel();
        };
        worker.postMessage({ id: match.id, name: match.name, formula, mass, smiles });
      })
      .catch(() => {
        clearTimeout(timeout);
        if (!controller.signal.aborted) setStatus('diagram');
      });

    return () => {
      clearTimeout(timeout);
      controller.abort();
      worker?.terminate();
    };
  }, [match.id, match.name, formula, mass]);

  return (
    <div className="reference-compound">
      <div className="combine-title">
        <h3><span className="mono">{formula}</span> <span lang="en">{match.name}</span></h3>
        <span>{mass}{match.units && match.units > 1n ? ` · ${match.units} đơn vị công thức` : ''}</span>
      </div>
      {details?.definition && <p className="prose-text" lang="en">{details.definition}</p>}
      {status === 'loading' && <p role="status" className="combine-muted">Đang tải cấu trúc…</p>}
      {status === '3d' && model && (
        <>
          <div className="molecule-chamber combine-stage">
            <MoleculeCanvas3D molecule={model} autoRotate={autoRotate} styleMode="ball-stick" explode={false} />
            <div className="spatial-hud-bottom"><div className="spatial-hud-group">
              <button type="button" className="chamber-btn" onClick={() => setAutoRotate(!autoRotate)}>
                {autoRotate ? 'Dừng xoay' : 'Tự xoay'}
              </button>
            </div></div>
          </div>
          <p className="combine-muted">Cấu dạng 3D tính toán từ cấu trúc ChEBI, bằng OpenChemLib.</p>
        </>
      )}
      {status === 'diagram' && !diagramFailed && (
        <figure className="reference-diagram">
          <img src={`${CHEBI_API}/${match.id}/structure/`} width="260" height="260"
            alt={`Sơ đồ 2D của ${match.name}`} onError={() => setDiagramFailed(true)} />
          <figcaption className="combine-muted">Sơ đồ cấu trúc 2D từ ChEBI.</figcaption>
        </figure>
      )}
      {diagramFailed && <p role="status" className="combine-muted">Hiện chưa tải được mô hình của chất này.</p>}
      <p className="combine-muted">Kết quả tra theo thành phần. Cần thêm chất tham gia và điều kiện để xác định phương trình phản ứng.</p>
      <a className="reference-link" href={`https://www.ebi.ac.uk/chebi/searchId.do?chebiId=CHEBI:${match.id}`}
        target="_blank" rel="noreferrer">Xem hồ sơ trên ChEBI</a>
    </div>
  );
}
