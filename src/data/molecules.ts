import { ELEMENTS } from './elements';

export interface MoleculeAtom {
  element: string;
  atomicNumber: number;
  position: [number, number, number];
  color: string;
  radius: number;
}

export interface MoleculeBond {
  from: number;
  to: number;
  order: 1 | 2 | 3 | 1.5; // 1.5 for aromatic benzene
  type: 'covalent' | 'ionic';
}

export interface MoleculeModel {
  id: string;
  formula: string;
  nameVi: string;
  nameEn: string;
  category: 'Vô cơ' | 'Hữu cơ' | 'Tinh thể';
  geometryVi: string;
  bondAngle: string;
  bondTypeVi: string;
  molarMass: string;
  polarityVi: string;
  descriptionVi: string;
  atoms: MoleculeAtom[];
  bonds: MoleculeBond[];
}

const COLORS: Record<string, { color: string; r: number; z: number }> = {
  H:  { color: '#f1f5f9', r: 0.34, z: 1 },
  C:  { color: '#334155', r: 0.54, z: 6 },
  N:  { color: '#2563eb', r: 0.50, z: 7 },
  O:  { color: '#dc2626', r: 0.48, z: 8 },
  S:  { color: '#eab308', r: 0.62, z: 16 },
  Cl: { color: '#16a34a', r: 0.60, z: 17 },
  Na: { color: '#7c3aed', r: 0.66, z: 11 },
  K:  { color: '#a855f7', r: 0.70, z: 19 },
  Mg: { color: '#84cc16', r: 0.56, z: 12 },
  Ca: { color: '#22c55e', r: 0.66, z: 20 },
};

export function atom(el: keyof typeof COLORS, x: number, y: number, z: number): MoleculeAtom {
  const element = ELEMENTS.find(({ symbol }) => symbol === el);
  const c = COLORS[el] ?? { color: element?.cpkHex ?? '#94a3b8', r: 0.55, z: element?.number ?? 0 };
  return { element: el, atomicNumber: c.z, position: [x, y, z], color: c.color, radius: c.r };
}

// A small fragment of the rock-salt structure, with alternating ions.
export function buildRockSaltCrystal(cation: string, anion: string): { atoms: MoleculeAtom[]; bonds: MoleculeBond[] } {
  const atoms: MoleculeAtom[] = [];
  const bonds: MoleculeBond[] = [];
  const step = 1.65;
  const idxMap = new Map<string, number>();
  for (let ix = 0; ix < 2; ix++) {
    for (let iy = 0; iy < 2; iy++) {
      for (let iz = 0; iz < 2; iz++) {
        const isCation = (ix + iy + iz) % 2 === 0;
        const idx = atoms.length;
        idxMap.set(`${ix},${iy},${iz}`, idx);
        atoms.push(
          atom(
            isCation ? cation : anion,
            (ix - 0.5) * step,
            (iy - 0.5) * step,
            (iz - 0.5) * step
          )
        );
      }
    }
  }
  for (let ix = 0; ix < 2; ix++) {
    for (let iy = 0; iy < 2; iy++) {
      for (let iz = 0; iz < 2; iz++) {
        const a = idxMap.get(`${ix},${iy},${iz}`)!;
        if (ix + 1 < 2) bonds.push({ from: a, to: idxMap.get(`${ix + 1},${iy},${iz}`)!, order: 1, type: 'ionic' });
        if (iy + 1 < 2) bonds.push({ from: a, to: idxMap.get(`${ix},${iy + 1},${iz}`)!, order: 1, type: 'ionic' });
        if (iz + 1 < 2) bonds.push({ from: a, to: idxMap.get(`${ix},${iy},${iz + 1}`)!, order: 1, type: 'ionic' });
      }
    }
  }
  return { atoms, bonds };
}

// Build Benzene ring C6H6
function buildBenzene(): { atoms: MoleculeAtom[]; bonds: MoleculeBond[] } {
  const atoms: MoleculeAtom[] = [];
  const bonds: MoleculeBond[] = [];
  const rC = 1.4;
  const rH = 2.48;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    atoms.push(atom('C', Math.cos(a) * rC, Math.sin(a) * rC, 0));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    atoms.push(atom('H', Math.cos(a) * rH, Math.sin(a) * rH, 0));
    bonds.push({ from: i, to: (i + 1) % 6, order: i % 2 === 0 ? 2 : 1, type: 'covalent' });
    bonds.push({ from: i, to: 6 + i, order: 1, type: 'covalent' });
  }
  return { atoms, bonds };
}

// Build Diamond tetrahedral network (center C + 4 C + 6 outer C)
function buildDiamond(): { atoms: MoleculeAtom[]; bonds: MoleculeBond[] } {
  const atoms: MoleculeAtom[] = [];
  const bonds: MoleculeBond[] = [];
  const d = 1.0;
  atoms.push(atom('C', 0, 0, 0));
  const dirs: [number, number, number][] = [
    [d, d, d],
    [d, -d, -d],
    [-d, d, -d],
    [-d, -d, d],
  ];
  dirs.forEach(([x, y, z], i) => {
    atoms.push(atom('C', x, y, z));
    bonds.push({ from: 0, to: i + 1, order: 1, type: 'covalent' });
  });
  // Add second shell vertices
  const outer: { p: [number, number, number]; parent: number }[] = [
    { p: [2 * d, 0, 0], parent: 1 },
    { p: [0, 2 * d, 0], parent: 1 },
    { p: [0, 0, 2 * d], parent: 1 },
    { p: [2 * d, -2 * d, 0], parent: 2 },
    { p: [0, -2 * d, -2 * d], parent: 2 },
    { p: [-2 * d, 2 * d, 0], parent: 3 },
    { p: [-2 * d, 0, -2 * d], parent: 3 },
    { p: [-2 * d, -2 * d, 0], parent: 4 },
    { p: [0, -2 * d, 2 * d], parent: 4 },
  ];
  outer.forEach((o) => {
    const idx = atoms.length;
    atoms.push(atom('C', o.p[0] * 0.85, o.p[1] * 0.85, o.p[2] * 0.85));
    bonds.push({ from: o.parent, to: idx, order: 1, type: 'covalent' });
  });
  return { atoms, bonds };
}

const nacl = buildRockSaltCrystal('Na', 'Cl');
const benzene = buildBenzene();
const diamond = buildDiamond();

export const MOLECULES: MoleculeModel[] = [
  {
    id: 'h2o',
    formula: 'H₂O',
    nameVi: 'Nước',
    nameEn: 'Water',
    category: 'Vô cơ',
    geometryVi: 'Gấp khúc (Bent)',
    bondAngle: '104,5°',
    bondTypeVi: 'Cộng hóa trị có cực',
    molarMass: '18,015 g/mol',
    polarityVi: 'Phân cực mạnh',
    descriptionVi: 'Hai cặp electron không liên kết trên nguyên tử Oxy đẩy mạnh hai liên kết O–H khép góc từ 109,5° xuống 104,5°, tạo liên kết hiđro và tính phân cực đặc biệt của nước.',
    atoms: [
      atom('O', 0, 0.35, 0),
      atom('H', -1.18, -0.58, 0),
      atom('H', 1.18, -0.58, 0),
    ],
    bonds: [
      { from: 0, to: 1, order: 1, type: 'covalent' },
      { from: 0, to: 2, order: 1, type: 'covalent' },
    ],
  },
  {
    id: 'ch4',
    formula: 'CH₄',
    nameVi: 'Metan',
    nameEn: 'Methane',
    category: 'Hữu cơ',
    geometryVi: 'Tứ diện đều (Tetrahedral)',
    bondAngle: '109,5°',
    bondTypeVi: 'Cộng hóa trị không cực',
    molarMass: '16,043 g/mol',
    polarityVi: 'Không phân cực',
    descriptionVi: 'Nguyên tử Cacbon lai hóa sp³ nằm ở tâm tứ diện đều, liên kết đơn với 4 nguyên tử Hiđro tại 4 đỉnh. Thành phần chính của khí thiên nhiên.',
    atoms: [
      atom('C', 0, 0, 0),
      atom('H', 1.05, 1.05, 1.05),
      atom('H', 1.05, -1.05, -1.05),
      atom('H', -1.05, 1.05, -1.05),
      atom('H', -1.05, -1.05, 1.05),
    ],
    bonds: [
      { from: 0, to: 1, order: 1, type: 'covalent' },
      { from: 0, to: 2, order: 1, type: 'covalent' },
      { from: 0, to: 3, order: 1, type: 'covalent' },
      { from: 0, to: 4, order: 1, type: 'covalent' },
    ],
  },
  {
    id: 'co2',
    formula: 'CO₂',
    nameVi: 'Cacbon đioxit',
    nameEn: 'Carbon Dioxide',
    category: 'Vô cơ',
    geometryVi: 'Đường thẳng (Linear)',
    bondAngle: '180°',
    bondTypeVi: 'Cộng hóa trị đôi đối xứng',
    molarMass: '44,01 g/mol',
    polarityVi: 'Không phân cực (triệt tiêu lưỡng cực)',
    descriptionVi: 'Nguyên tử Cacbon lai hóa sp tạo hai liên kết đôi C=O đối xứng hoàn toàn 180°, nên dù từng liên kết phân cực nhưng cả phân tử lại không phân cực.',
    atoms: [
      atom('C', 0, 0, 0),
      atom('O', -1.65, 0, 0),
      atom('O', 1.65, 0, 0),
    ],
    bonds: [
      { from: 0, to: 1, order: 2, type: 'covalent' },
      { from: 0, to: 2, order: 2, type: 'covalent' },
    ],
  },
  {
    id: 'nh3',
    formula: 'NH₃',
    nameVi: 'Amoniac',
    nameEn: 'Ammonia',
    category: 'Vô cơ',
    geometryVi: 'Chóp tam giác (Trigonal Pyramidal)',
    bondAngle: '107°',
    bondTypeVi: 'Cộng hóa trị có cực',
    molarMass: '17,031 g/mol',
    polarityVi: 'Phân cực mạnh',
    descriptionVi: 'Một cặp electron tự do trên đỉnh Nitơ đẩy ba nguyên tử Hiđro xuống mặt đáy tạo hình chóp tam giác. Là cơ sở tính bazơ yếu và khả năng tan rất tốt trong nước.',
    atoms: [
      atom('N', 0, 0.55, 0),
      atom('H', 1.25, -0.35, 0),
      atom('H', -0.625, -0.35, 1.08),
      atom('H', -0.625, -0.35, -1.08),
    ],
    bonds: [
      { from: 0, to: 1, order: 1, type: 'covalent' },
      { from: 0, to: 2, order: 1, type: 'covalent' },
      { from: 0, to: 3, order: 1, type: 'covalent' },
    ],
  },
  {
    id: 'h2so4',
    formula: 'H₂SO₄',
    nameVi: 'Axit sunfuric',
    nameEn: 'Sulfuric Acid',
    category: 'Vô cơ',
    geometryVi: 'Tứ diện quanh tâm S',
    bondAngle: '109,5° / 124°',
    bondTypeVi: 'Cộng hóa trị có cực',
    molarMass: '98,079 g/mol',
    polarityVi: 'Phân cực mạnh',
    descriptionVi: 'Nguyên tử Lưu huỳnh ở trung tâm nối với 2 nhóm =O và 2 nhóm –OH tạo phân tử axit mạnh hàng đầu, háo nước cực mạnh và là hóa chất cốt lõi của công nghiệp.',
    atoms: [
      atom('S', 0, 0, 0),
      atom('O', 1.15, 1.05, 0.75),
      atom('O', -1.15, 1.05, -0.75),
      atom('O', 1.1, -1.05, -0.8),
      atom('O', -1.1, -1.05, 0.8),
      atom('H', 1.98, -1.45, -0.42),
      atom('H', -1.98, -1.45, 0.42),
    ],
    bonds: [
      { from: 0, to: 1, order: 2, type: 'covalent' },
      { from: 0, to: 2, order: 2, type: 'covalent' },
      { from: 0, to: 3, order: 1, type: 'covalent' },
      { from: 0, to: 4, order: 1, type: 'covalent' },
      { from: 3, to: 5, order: 1, type: 'covalent' },
      { from: 4, to: 6, order: 1, type: 'covalent' },
    ],
  },
  {
    id: 'c6h6',
    formula: 'C₆H₆',
    nameVi: 'Benzen',
    nameEn: 'Benzene',
    category: 'Hữu cơ',
    geometryVi: 'Lục giác đều phẳng (Planar Hexagonal)',
    bondAngle: '120°',
    bondTypeVi: 'Hệ liên hợp thơm (π giải tỏa)',
    molarMass: '78,11 g/mol',
    polarityVi: 'Không phân cực',
    descriptionVi: 'Sáu nguyên tử Cacbon lai hóa sp² tạo vòng lục giác đều hoàn hảo với 6 electron π liên hợp đều khắp vòng, tạo độ bền đặc biệt cho hợp chất thơm.',
    atoms: benzene.atoms,
    bonds: benzene.bonds,
  },
  {
    id: 'c2h5oh',
    formula: 'C₂H₅OH',
    nameVi: 'Etanol (Ancol etylic)',
    nameEn: 'Ethanol',
    category: 'Hữu cơ',
    geometryVi: 'Chuỗi tứ diện gấp khúc',
    bondAngle: '109,5° / 104,5°',
    bondTypeVi: 'Cộng hóa trị có cực (nhóm -OH)',
    molarMass: '46,07 g/mol',
    polarityVi: 'Phân cực (tan vô hạn trong nước)',
    descriptionVi: 'Nhóm chức hiđroxyl –OH gắn vào gốc etyl tạo khả năng hình thành liên kết hiđro với nước, đồng thời phần hiđrocacbon hòa tan được nhiều chất hữu cơ.',
    atoms: [
      atom('C', -1.15, -0.15, 0),
      atom('C', 0.35, 0.35, 0),
      atom('O', 1.28, -0.78, 0),
      atom('H', 2.15, -0.32, 0),
      atom('H', -1.78, 0.72, 0),
      atom('H', -1.35, -0.78, 0.88),
      atom('H', -1.35, -0.78, -0.88),
      atom('H', 0.55, 0.98, 0.88),
      atom('H', 0.55, 0.98, -0.88),
    ],
    bonds: [
      { from: 0, to: 1, order: 1, type: 'covalent' },
      { from: 1, to: 2, order: 1, type: 'covalent' },
      { from: 2, to: 3, order: 1, type: 'covalent' },
      { from: 0, to: 4, order: 1, type: 'covalent' },
      { from: 0, to: 5, order: 1, type: 'covalent' },
      { from: 0, to: 6, order: 1, type: 'covalent' },
      { from: 1, to: 7, order: 1, type: 'covalent' },
      { from: 1, to: 8, order: 1, type: 'covalent' },
    ],
  },
  {
    id: 'nacl',
    formula: 'NaCl',
    nameVi: 'Tinh thể Muối ăn (Natri clorua)',
    nameEn: 'Sodium Chloride Lattice',
    category: 'Tinh thể',
    geometryVi: 'Mạng lập phương tâm diện (FCC)',
    bondAngle: '90°',
    bondTypeVi: 'Liên kết ion (tĩnh điện Na⁺ – Cl⁻)',
    molarMass: '58,44 g/mol',
    polarityVi: 'Tinh thể ion bền vững',
    descriptionVi: 'Các ion Na⁺ (tím) và Cl⁻ (xanh lục) xếp xen kẽ đều đặn trong không gian 3 chiều theo mạng lập phương, giải thích nhiệt độ nóng chảy cao (801°C) và dạng tinh thể khối vuông của muối ăn.',
    atoms: nacl.atoms,
    bonds: nacl.bonds,
  },
  {
    id: 'diamond',
    formula: 'C (Kim cương)',
    nameVi: 'Mạng tinh thể Kim cương',
    nameEn: 'Diamond Cubic Lattice',
    category: 'Tinh thể',
    geometryVi: 'Mạng tứ diện cộng hóa trị 3D',
    bondAngle: '109,5°',
    bondTypeVi: 'Cộng hóa trị nguyên tử cực bền',
    molarMass: '12,011 g/mol (C)',
    polarityVi: 'Không phân cực, cách điện',
    descriptionVi: 'Mỗi nguyên tử Cacbon liên kết cộng hóa trị bền chặt với đúng 4 nguyên tử Cacbon lân cận ở bốn đỉnh tứ diện đều, tạo nên vật liệu tự nhiên cứng nhất (10/10 thang Mohs).',
    atoms: diamond.atoms,
    bonds: diamond.bonds,
  },
];
