import { ConformerGenerator, Molecule, Resources } from 'openchemlib';
import resourcesUrl from '../../node_modules/openchemlib/dist/resources.json?url';
import { ELEMENTS_BY_NUMBER } from './elements';
import { atom, type MoleculeBond, type MoleculeModel } from './molecules';

interface ConformerRequest {
  id: number;
  name: string;
  formula: string;
  mass: string;
  smiles: string;
}

self.onmessage = async ({ data }: MessageEvent<ConformerRequest>) => {
  try {
    if (data.smiles.includes('.')) throw new Error('Disconnected components do not define a crystal structure');
    const structure = Molecule.fromSmiles(data.smiles);
    if (structure.getAllAtoms() < 2 || structure.getAllAtoms() > 120) throw new Error('Unsupported model size');
    await Resources.registerFromUrl(resourcesUrl);
    const conformer = new ConformerGenerator(42).getOneConformerAsMolecule(structure);
    if (!conformer) throw new Error('No conformer found');

    const atoms = Array.from({ length: conformer.getAllAtoms() }, (_, index) => {
      const number = conformer.getAtomicNo(index);
      const element = ELEMENTS_BY_NUMBER[number];
      if (!element) throw new Error('Unknown atom');
      const position = [conformer.getAtomX(index), conformer.getAtomY(index), conformer.getAtomZ(index)] as const;
      if (!position.every(Number.isFinite)) throw new Error('Invalid conformer coordinates');
      return atom(element.symbol, ...position);
    });
    const centers = [0, 1, 2].map((axis) => {
      const positions = atoms.map(({ position }) => position[axis]);
      return (Math.min(...positions) + Math.max(...positions)) / 2;
    });
    const width = Math.max(...atoms.flatMap(({ position }) => position.map((value, axis) => Math.abs(value - centers[axis]))));
    if (width < 0.01) throw new Error('Collapsed conformer');
    const scale = Math.min(1, 3.7 / width);
    atoms.forEach(({ position }) => position.forEach((value, axis) => { position[axis] = (value - centers[axis]) * scale; }));

    const bonds: MoleculeBond[] = Array.from({ length: conformer.getAllBonds() }, (_, bond) => {
      const order = conformer.getBondOrder(bond);
      return {
        from: conformer.getBondAtom(0, bond), to: conformer.getBondAtom(1, bond),
        order: order === 2 || order === 3 ? order : 1,
        type: 'covalent',
      };
    });

    const model: MoleculeModel = {
      id: `chebi-${data.id}`, nameVi: data.name, nameEn: data.name, formula: data.formula,
      category: 'Vô cơ', geometryVi: 'Cấu dạng 3D tính toán', bondAngle: '—', bondTypeVi: '—',
      polarityVi: '—', descriptionVi: '', molarMass: data.mass, atoms, bonds,
    };
    self.postMessage(model);
  } catch {
    self.postMessage(null);
  }
};
