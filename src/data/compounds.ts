import { ELEMENTS, ELEMENTS_BY_NUMBER, type ChemicalElement } from './elements';
import { atom, buildRockSaltCrystal, MOLECULES, type MoleculeModel } from './molecules';
import { SCHOOL_COMPOUNDS } from './schoolCompounds';

type AtomPair = [number, number, (1 | 2 | 3)?];
type CompoundNotes = { equation: string; features: string; uses: string };

export interface Compound extends CompoundNotes {
  molecule: MoleculeModel;
  composition: { element: ChemicalElement; count: number }[];
  modelNote?: string;
}

function covalentModel(
  details: Omit<MoleculeModel, 'atoms' | 'bonds' | 'bondTypeVi'>,
  atoms: MoleculeModel['atoms'],
  pairs: AtomPair[],
): MoleculeModel {
  return {
    ...details,
    bondTypeVi: 'Cộng hóa trị',
    atoms,
    bonds: pairs.map(([from, to, order = 1]) => ({ from, to, order, type: 'covalent' })),
  };
}

function ionicModel(
  id: string, nameVi: string, nameEn: string, molarMass: string,
  cation: string, anion: string, descriptionVi: string,
): MoleculeModel {
  return {
    id, formula: cation + anion, nameVi, nameEn, molarMass, descriptionVi,
    category: 'Tinh thể',
    geometryVi: 'Mạng lập phương kiểu NaCl',
    bondAngle: '90° giữa các hướng nối ion lân cận',
    bondTypeVi: 'Liên kết ion',
    polarityVi: 'Tinh thể ion',
    ...buildRockSaltCrystal(cation, anion),
  };
}

const additionalModels: MoleculeModel[] = [
  covalentModel({
    id: 'hcl', formula: 'HCl', nameVi: 'Hiđro clorua', nameEn: 'Hydrogen chloride',
    category: 'Vô cơ', geometryVi: 'Hai nguyên tử', bondAngle: '—',
    molarMass: '36,46 g/mol', polarityVi: 'Phân cực',
    descriptionVi: 'Hydrogen và Chlorine liên kết đơn. Chlorine hút cặp electron dùng chung mạnh hơn.',
  }, [atom('H', -0.75, 0, 0), atom('Cl', 0.75, 0, 0)], [[0, 1]]),
  covalentModel({
    id: 'so2', formula: 'SO₂', nameVi: 'Lưu huỳnh đioxit', nameEn: 'Sulfur dioxide',
    category: 'Vô cơ', geometryVi: 'Gấp khúc', bondAngle: 'Khoảng 119°',
    molarMass: '64,06 g/mol', polarityVi: 'Phân cực',
    descriptionVi: 'Một nguyên tử Sulfur liên kết với hai nguyên tử Oxygen. Hai liên kết S–O tương đương do cộng hưởng.',
  }, [atom('S', 0, 0.4, 0), atom('O', -1.18, -0.3, 0), atom('O', 1.18, -0.3, 0)], [[0, 1, 2], [0, 2, 2]]),
  covalentModel({
    id: 'co', formula: 'CO', nameVi: 'Cacbon monoxit', nameEn: 'Carbon monoxide',
    category: 'Vô cơ', geometryVi: 'Hai nguyên tử', bondAngle: '—',
    molarMass: '28,01 g/mol', polarityVi: 'Phân cực yếu',
    descriptionVi: 'Một nguyên tử Carbon và một nguyên tử Oxygen tạo thành phân tử hai nguyên tử với liên kết bậc ba.',
  }, [atom('C', -0.68, 0, 0), atom('O', 0.68, 0, 0)], [[0, 1, 3]]),
  covalentModel({
    id: 'c2h4', formula: 'C₂H₄', nameVi: 'Etilen', nameEn: 'Ethene',
    category: 'Hữu cơ', geometryVi: 'Phẳng', bondAngle: 'Khoảng 120° quanh mỗi C',
    molarMass: '28,05 g/mol', polarityVi: 'Không phân cực',
    descriptionVi: 'Hai nguyên tử Carbon nối với nhau bằng liên kết đôi. Hai nguyên tử Hydrogen gắn vào mỗi Carbon.',
  }, [
    atom('C', -0.70, 0, 0), atom('C', 0.70, 0, 0),
    atom('H', -1.27, 0.95, 0), atom('H', -1.27, -0.95, 0),
    atom('H', 1.27, 0.95, 0), atom('H', 1.27, -0.95, 0),
  ], [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]]),
  covalentModel({
    id: 'c2h2', formula: 'C₂H₂', nameVi: 'Axetilen', nameEn: 'Ethyne',
    category: 'Hữu cơ', geometryVi: 'Đường thẳng', bondAngle: '180°',
    molarMass: '26,04 g/mol', polarityVi: 'Không phân cực',
    descriptionVi: 'Hai nguyên tử Carbon có liên kết ba. Hai nguyên tử Hydrogen nằm ở hai đầu của phân tử.',
  }, [atom('C', -0.66, 0, 0), atom('C', 0.66, 0, 0), atom('H', -1.78, 0, 0), atom('H', 1.78, 0, 0)],
  [[0, 1, 3], [0, 2], [1, 3]]),
  covalentModel({
    id: 'ch3oh', formula: 'CH₃OH', nameVi: 'Metanol', nameEn: 'Methanol',
    category: 'Hữu cơ', geometryVi: 'Tứ diện quanh C, gấp khúc quanh O', bondAngle: 'Xấp xỉ 109°',
    molarMass: '32,04 g/mol', polarityVi: 'Phân cực',
    descriptionVi: 'Đây là ancol đơn giản nhất. Nhóm metyl CH₃ nối với nhóm hiđroxyl OH.',
  }, [
    atom('C', -0.65, 0, 0), atom('O', 0.77, 0, 0),
    atom('H', -1.02, 1.01, 0), atom('H', -1.02, -0.50, 0.87),
    atom('H', -1.02, -0.50, -0.87), atom('H', 1.05, 0.92, 0),
  ], [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5]]),
  covalentModel({
    id: 'dimethyl-ether', formula: 'C₂H₆O', nameVi: 'Đimetyl ete', nameEn: 'Dimethyl ether',
    category: 'Hữu cơ', geometryVi: 'Gấp khúc quanh O', bondAngle: 'Khoảng 112° (C–O–C)',
    molarMass: '46,07 g/mol', polarityVi: 'Phân cực',
    descriptionVi: 'Một nguyên tử Oxygen nằm giữa hai nhóm CH₃. Chất này có cùng công thức phân tử với etanol nhưng thứ tự liên kết khác nhau.',
  }, [
    atom('O', 0, 0.45, 0), atom('C', -1.18, -0.34, 0), atom('C', 1.18, -0.34, 0),
    atom('H', -2.02, 0.34, 0), atom('H', -1.22, -0.94, 0.90), atom('H', -1.22, -0.94, -0.90),
    atom('H', 2.02, 0.34, 0), atom('H', 1.22, -0.94, 0.90), atom('H', 1.22, -0.94, -0.90),
  ], [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5], [2, 6], [2, 7], [2, 8]]),
  ionicModel('kcl', 'Kali clorua', 'Potassium chloride', '74,55 g/mol', 'K', 'Cl',
    'Các ion K⁺ và Cl⁻ xen kẽ theo tỉ lệ 1:1 trong mạng lập phương kiểu muối ăn.'),
  ionicModel('mgo', 'Magie oxit', 'Magnesium oxide', '40,30 g/mol', 'Mg', 'O',
    'Các ion Mg²⁺ và O²⁻ xen kẽ. Điện tích đối dấu cân bằng theo tỉ lệ 1:1.'),
  ionicModel('cao', 'Canxi oxit (vôi sống)', 'Calcium oxide', '56,08 g/mol', 'Ca', 'O',
    'Các ion Ca²⁺ và O²⁻ tạo mạng lập phương. Mỗi ion có sáu ion trái dấu gần nhất trong tinh thể.'),
];

const notes: Record<string, CompoundNotes> = {
  h2o: {
    equation: '2H₂ + O₂ → 2H₂O',
    features: 'Chất lỏng trong suốt ở nhiệt độ phòng. Phân tử phân cực và có thể tạo liên kết hiđro với các phân tử nước khác.',
    uses: 'Nước là dung môi quan trọng trong cơ thể, sinh hoạt, nông nghiệp và công nghiệp.',
  },
  nacl: {
    equation: '2Na + Cl₂ → 2NaCl',
    features: 'Chất rắn kết tinh, tan trong nước. NaCl là tỉ lệ 1:1 của các ion trong mạng tinh thể, còn mô hình 3D cho thấy một phần của mạng.',
    uses: 'Thành phần chính của muối ăn, dùng để bảo quản thực phẩm và làm nguyên liệu trong ngành hóa chất.',
  },
  co2: {
    equation: 'C + O₂ → CO₂',
    features: 'Khí không màu. Dạng rắn được gọi là đá khô và có thể thăng hoa.',
    uses: 'Dùng để tạo ga trong đồ uống, làm lạnh bằng đá khô và trong một số bình chữa cháy.',
  },
  ch4: {
    equation: 'CO + 3H₂ → CH₄ + H₂O',
    features: 'Khí không màu và dễ cháy, là thành phần chính của khí thiên nhiên.',
    uses: 'Dùng làm nhiên liệu và làm nguyên liệu sản xuất hydrogen.',
  },
  nh3: {
    equation: 'N₂ + 3H₂ ⇌ 2NH₃',
    features: 'Khí có mùi khai, tan nhiều trong nước và tạo dung dịch bazơ yếu.',
    uses: 'Nguyên liệu để sản xuất phân đạm và được dùng làm môi chất lạnh trong công nghiệp.',
  },
  h2so4: {
    equation: 'SO₃ + H₂O → H₂SO₄',
    features: 'Axit mạnh, ăn mòn và có khả năng hút nước. Mô hình cho thấy một nguyên tử Sulfur ở giữa bốn nguyên tử Oxygen.',
    uses: 'Dùng trong sản xuất phân bón và làm chất điện phân trong ắc quy chì.',
  },
  c6h6: {
    equation: '3C₂H₂ → C₆H₆',
    features: 'Chất lỏng hữu cơ độc, có vòng sáu cạnh. Electron π phân bố trên cả vòng.',
    uses: 'Nguyên liệu hóa dầu để sản xuất các chất trung gian như styren và cyclohexan.',
  },
  c2h5oh: {
    equation: 'C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂',
    features: 'Chất lỏng dễ bay hơi, dễ cháy và trộn lẫn được với nước. Phương trình minh họa quá trình lên men glucose.',
    uses: 'Dùng làm dung môi, thành phần trong dung dịch sát khuẩn và nhiên liệu sinh học.',
  },
  hcl: {
    equation: 'H₂ + Cl₂ → 2HCl',
    features: 'Khí không màu, tan mạnh trong nước; dung dịch thu được gọi là axit clohiđric.',
    uses: 'Dung dịch HCl được dùng để điều chỉnh pH và làm sạch bề mặt kim loại trong công nghiệp.',
  },
  so2: {
    equation: 'S + O₂ → SO₂',
    features: 'Khí có mùi hắc, có thể góp phần tạo mưa axit.',
    uses: 'Là chất trung gian trong sản xuất axit sunfuric.',
  },
  co: {
    equation: '2C + O₂ → 2CO',
    features: 'Khí không màu, không mùi và rất độc. Có thể sinh ra khi vật liệu chứa Carbon cháy không hoàn toàn.',
    uses: 'Được dùng làm chất khử trong luyện kim và làm nguyên liệu trong công nghiệp hóa chất.',
  },
  c2h4: {
    equation: 'C₂H₅OH → C₂H₄ + H₂O',
    features: 'Khí không màu thuộc nhóm anken và có thể tham gia phản ứng trùng hợp.',
    uses: 'Dùng để sản xuất nhựa polyethylene và điều chỉnh quá trình chín của trái cây.',
  },
  c2h2: {
    equation: 'CaC₂ + 2H₂O → C₂H₂ + Ca(OH)₂',
    features: 'Là hiđrocacbon không no, thuộc nhóm ankin.',
    uses: 'Dùng trong hàn cắt kim loại và làm nguyên liệu tổng hợp hữu cơ.',
  },
  ch3oh: {
    equation: 'CO + 2H₂ → CH₃OH',
    features: 'Chất lỏng dễ bay hơi, dễ cháy, hòa lẫn với nước và có độc tính cao.',
    uses: 'Dùng làm dung môi và làm nguyên liệu sản xuất formaldehyde.',
  },
  'dimethyl-ether': {
    equation: '2CH₃OH → C₂H₆O + H₂O',
    features: 'Khí dễ hóa lỏng dưới áp suất, có nhóm chức ete C–O–C.',
    uses: 'Dùng làm chất đẩy trong bình xịt và được nghiên cứu làm nhiên liệu.',
  },
  kcl: {
    equation: 'KOH + HCl → KCl + H₂O',
    features: 'Muối ion màu trắng, tan trong nước.',
    uses: 'Là một trong các nguồn cung cấp potassium phổ biến trong phân bón.',
  },
  mgo: {
    equation: '2Mg + O₂ → 2MgO',
    features: 'Chất rắn màu trắng có nhiệt độ nóng chảy cao.',
    uses: 'Dùng làm vật liệu chịu lửa để lót lò công nghiệp.',
  },
  cao: {
    equation: 'CaCO₃ → CaO + CO₂',
    features: 'Chất rắn có tính bazơ. Khi gặp nước, nó tạo thành canxi hiđroxit và tỏa nhiệt.',
    uses: 'Dùng trong sản xuất vật liệu xây dựng, luyện kim và xử lý nước.',
  },
};

const originalCompounds: Compound[] = [
  ...MOLECULES.filter((model) => model.id !== 'diamond'),
  ...additionalModels,
].map((molecule) => ({
  molecule,
  ...notes[molecule.id],
  composition: [...molecule.formula.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)].reduce<Compound['composition']>((items, [, symbol, subscript]) => {
    const count = subscript ? Number([...subscript].map((digit) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)).join('')) : 1;
    const existing = items.find(({ element }) => element.symbol === symbol);
    if (existing) existing.count += count;
    else items.push({ element: ELEMENTS.find((element) => element.symbol === symbol)!, count });
    return items;
  }, []),
}));

export const COMPOUNDS = [...originalCompounds, ...SCHOOL_COMPOUNDS];

export type CombinationMode = 'elements' | 'counts';
export type AtomSelection = Record<number, string>;

export function countFormulaUnits(selection: AtomSelection, composition: Compound['composition']): bigint {
  if (composition.length === 0 || composition.length !== Object.keys(selection).length) return 0n;
  let units = 0n;
  for (const { element, count } of composition) {
    const selected = selection[element.number];
    if (!selected || !/^\d+$/.test(selected)) return 0n;
    const quantity = BigInt(selected);
    const atomsPerUnit = BigInt(count);
    const multiple = quantity / atomsPerUnit;
    if (quantity % atomsPerUnit !== 0n || multiple === 0n || (units !== 0n && multiple !== units)) return 0n;
    units = multiple;
  }
  return units;
}

export function findCompounds(selection: AtomSelection, mode: CombinationMode): Compound[] {
  if (mode === 'counts') {
    const candidates = COMPOUNDS.map((compound) => ({ compound, units: countFormulaUnits(selection, compound.composition) }));
    return candidates.filter(({ units }) => units === 1n).concat(candidates.filter(({ units }) => units > 1n))
      .map(({ compound }) => compound);
  }
  const numbers = Object.keys(selection);
  return COMPOUNDS.filter(({ composition }) =>
    composition.length === numbers.length && composition.every(({ element }) => selection[element.number] !== undefined),
  );
}

export function selectionFormula(selection: AtomSelection): string {
  return Object.entries(selection)
    .map(([number, count]) => [ELEMENTS_BY_NUMBER[Number(number)].symbol, count.replace(/^0+/, '')] as const)
    .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([symbol, count]) => symbol + (count === '1' ? '' : count))
    .join('');
}
