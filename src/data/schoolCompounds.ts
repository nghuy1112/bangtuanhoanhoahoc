import { ELEMENTS_BY_NUMBER } from './elements';
import { atom, buildRockSaltCrystal, type MoleculeModel } from './molecules';
import type { Compound } from './compounds';

type Site = [symbol: string, x: number, y: number, z?: number];
type Bond = [from: number, to: number, order?: 1 | 2 | 3 | 1.5];
type ModelGeometry = Pick<MoleculeModel, 'atoms' | 'bonds' | 'category' | 'geometryVi' | 'bondTypeVi'>;
type SchoolEntry = {
  formula: string;
  nameVi: string;
  nameEn: string;
  equation: string;
  features: string;
  uses: string;
  mass: string;
  geometry: ModelGeometry;
  modelNote?: string;
};

function molecule(geometryVi: string, sites: Site[], bonds: Bond[]): ModelGeometry {
  return {
    category: 'Vô cơ', geometryVi, bondTypeVi: 'Cộng hóa trị',
    atoms: sites.map(([symbol, x, y, z = 0]) => atom(symbol, x, y, z)),
    bonds: bonds.map(([from, to, order = 1]) => ({ from, to, order, type: 'covalent' })),
  };
}

function diatomic(symbol: string, order: 1 | 2 | 3) {
  return molecule('Phân tử hai nguyên tử', [[symbol, -0.8, 0], [symbol, 0.8, 0]], [[0, 1, order]]);
}

function crystal(cation: string, anion: string): ModelGeometry {
  return {
    category: 'Tinh thể', geometryVi: 'Mạng lập phương kiểu NaCl', bondTypeVi: 'Liên kết ion',
    ...buildRockSaltCrystal(cation, anion),
  };
}

const ionicSketch = 'Sơ đồ các ion trong một đơn vị công thức. Vị trí tương đối giữa các ion chỉ để minh họa thành phần.';

function ions(cations: string[], anion: Site[], bonds: Bond[] = []): ModelGeometry {
  const cationSites = cations.map((symbol, index): Site => [symbol, 2.6, (index - (cations.length - 1) / 2) * 1.35, 0.55 * (index % 2)]);
  return { ...molecule('Sơ đồ thành phần ion', [...anion, ...cationSites], bonds), category: 'Tinh thể', bondTypeVi: 'Liên kết ion' };
}

const carbonate: Site[] = [['C', 0, 0], ['O', -1.24, 0], ['O', 0.62, 1.07], ['O', 0.62, -1.07]];
const nitrate: Site[] = [['N', 0, 0], ...carbonate.slice(1)];
const triangularBonds: Bond[] = [[0, 1, 1.5], [0, 2, 1.5], [0, 3, 1.5]];
const sulfate: Site[] = [['S', 0, 0], ['O', 0.88, 0.88, 0.88], ['O', 0.88, -0.88, -0.88], ['O', -0.88, 0.88, -0.88], ['O', -0.88, -0.88, 0.88]];
const sulfateBonds: Bond[] = [[0, 1], [0, 2], [0, 3], [0, 4]];
const hydroxide: Site[] = [['O', 0, 0], ['H', -1.0, 0]];
const twoHydroxides: Site[] = [['O', 0, 0.85], ['H', -1, 0.85], ['O', 0, -0.85], ['H', -1, -0.85]];
const oxideIons = (count: number): Site[] => Array.from({ length: count }, (_, index) => ['O', 0, (index - (count - 1) / 2) * 1.15, 0.55 * (index % 2)]);

const entries: SchoolEntry[] = [
  {
    formula: 'H₂', nameVi: 'Khí hiđro', nameEn: 'Hydrogen', mass: '2,016',
    equation: '2H₂ + O₂ → 2H₂O', features: 'Hai nguyên tử Hydrogen liên kết đơn với nhau. Đây là một đơn chất.',
    uses: 'Dùng trong pin nhiên liệu và làm nguyên liệu sản xuất amoniac.', geometry: diatomic('H', 1),
  },
  {
    formula: 'O₂', nameVi: 'Khí oxy', nameEn: 'Oxygen', mass: '32,00',
    equation: '2H₂O₂ → 2H₂O + O₂', features: 'O₂ gồm hai nguyên tử Oxygen. Nó chiếm khoảng 21% thể tích không khí khô.',
    uses: 'Dùng trong y tế và các quá trình công nghiệp như luyện thép.', geometry: diatomic('O', 2),
  },
  {
    formula: 'N₂', nameVi: 'Khí nitơ', nameEn: 'Nitrogen', mass: '28,01',
    equation: 'N₂ + 3H₂ ⇌ 2NH₃', features: 'Hai nguyên tử Nitrogen có liên kết ba. N₂ là thành phần chính của không khí.',
    uses: 'Tạo môi trường bảo vệ trong đóng gói thực phẩm và sản xuất linh kiện.', geometry: diatomic('N', 3),
  },
  {
    formula: 'Cl₂', nameVi: 'Khí clo', nameEn: 'Chlorine', mass: '70,90',
    equation: '2Na + Cl₂ → 2NaCl', features: 'Đơn chất gồm hai nguyên tử Chlorine. Khí có màu vàng lục và độc khi hít phải.',
    uses: 'Là nguyên liệu công nghiệp để sản xuất chất khử trùng và polyme.', geometry: diatomic('Cl', 1),
  },
  {
    formula: 'O₃', nameVi: 'Ozon', nameEn: 'Ozone', mass: '48,00',
    equation: '2O₃ → 3O₂', features: 'Phân tử gấp khúc, là một dạng đơn chất của Oxygen khác với O₂.',
    uses: 'Tầng ozon hấp thụ tia cực tím. Ozon cũng được dùng trong hệ thống xử lý nước chuyên dụng.',
    geometry: molecule('Gấp khúc', [['O', 0, 0.45], ['O', -1.15, -0.3], ['O', 1.15, -0.3]], [[0, 1, 1.5], [0, 2, 1.5]]),
  },
  {
    formula: 'H₂O₂', nameVi: 'Hiđro peoxit', nameEn: 'Hydrogen peroxide', mass: '34,01',
    equation: '2H₂O₂ → 2H₂O + O₂', features: 'Có liên kết đơn O–O và phân tử không phẳng.',
    uses: 'Được dùng trong tẩy trắng giấy và một số hệ thống xử lý nước.',
    geometry: molecule('Không phẳng', [['O', -0.72, 0], ['O', 0.72, 0], ['H', -1.02, 0.91], ['H', 1.02, -0.35, 0.84]], [[0, 1], [0, 2], [1, 3]]),
  },
  {
    formula: 'SO₃', nameVi: 'Lưu huỳnh trioxit', nameEn: 'Sulfur trioxide', mass: '80,06',
    equation: '2SO₂ + O₂ ⇌ 2SO₃', features: 'Phân tử SO₃ riêng lẻ có ba nguyên tử Oxygen quanh Sulfur theo hình tam giác phẳng.',
    uses: 'Là chất trung gian trong công nghiệp axit sunfuric.',
    geometry: molecule('Tam giác phẳng (đơn phân tử)', [['S', 0, 0], ['O', -1.4, 0], ['O', 0.7, 1.21], ['O', 0.7, -1.21]], [[0, 1, 2], [0, 2, 2], [0, 3, 2]]),
  },
  {
    formula: 'Na₂O', nameVi: 'Natri oxit', nameEn: 'Sodium oxide', mass: '61,98',
    equation: 'Na₂O + H₂O → 2NaOH', features: 'Hai ion Na⁺ cân bằng điện tích của một ion O²⁻.',
    uses: 'Hàm lượng natri trong thành phần thủy tinh thường được biểu thị dưới dạng Na₂O.',
    geometry: ions(['Na', 'Na'], oxideIons(1)), modelNote: ionicSketch,
  },
  {
    formula: 'Al₂O₃', nameVi: 'Nhôm oxit', nameEn: 'Aluminium oxide', mass: '101,96',
    equation: '4Al + 3O₂ → 2Al₂O₃', features: 'Dạng tinh thể corundum có độ cứng cao. Lớp oxit mỏng giúp bảo vệ bề mặt nhôm.',
    uses: 'Chế tạo gốm kỹ thuật, vật liệu mài và làm nguyên liệu sản xuất nhôm.',
    geometry: ions(['Al', 'Al'], oxideIons(3)), modelNote: ionicSketch,
  },
  {
    formula: 'FeO', nameVi: 'Sắt(II) oxit', nameEn: 'Iron(II) oxide', mass: '71,84',
    equation: 'Fe₂O₃ + CO → 2FeO + CO₂', features: 'Oxit của sắt ở số oxi hóa +2. FeO là công thức lý tưởng của wüstit.',
    uses: 'Xuất hiện trong các quá trình luyện sắt.', geometry: crystal('Fe', 'O'),
  },
  {
    formula: 'Fe₂O₃', nameVi: 'Sắt(III) oxit', nameEn: 'Iron(III) oxide', mass: '159,69',
    equation: '4Fe + 3O₂ → 2Fe₂O₃', features: 'Hematit là một dạng Fe₂O₃, thường có màu nâu đỏ.',
    uses: 'Làm quặng sắt và bột màu vô cơ.', geometry: ions(['Fe', 'Fe'], oxideIons(3)), modelNote: ionicSketch,
  },
  {
    formula: 'Fe₃O₄', nameVi: 'Oxit sắt từ', nameEn: 'Magnetite', mass: '231,53',
    equation: '3Fe + 2O₂ → Fe₃O₄', features: 'Có cả sắt(II) và sắt(III), với tính từ đặc trưng.',
    uses: 'Là quặng sắt và được nghiên cứu trong vật liệu từ.',
    geometry: ions(['Fe', 'Fe', 'Fe'], oxideIons(4)), modelNote: ionicSketch,
  },
  {
    formula: 'CuO', nameVi: 'Đồng(II) oxit', nameEn: 'Copper(II) oxide', mass: '79,55',
    equation: '2Cu + O₂ → 2CuO', features: 'Oxit đồng màu đen, Copper có số oxi hóa +2.',
    uses: 'Dùng làm chất tạo màu trong gốm và vật liệu bán dẫn.', geometry: ions(['Cu'], oxideIons(1)), modelNote: ionicSketch,
  },
  {
    formula: 'ZnO', nameVi: 'Kẽm oxit', nameEn: 'Zinc oxide', mass: '81,38',
    equation: '2Zn + O₂ → 2ZnO', features: 'Chất rắn trắng. Dạng tinh thể phổ biến có cấu trúc wurtzit.',
    uses: 'Dùng trong cao su, gốm và một số sản phẩm chống nắng.', geometry: ions(['Zn'], oxideIons(1)), modelNote: ionicSketch,
  },
  {
    formula: 'MgCl₂', nameVi: 'Magie clorua', nameEn: 'Magnesium chloride', mass: '95,21',
    equation: 'MgO + 2HCl → MgCl₂ + H₂O', features: 'Muối ion có hai ion Cl⁻ trên mỗi ion Mg²⁺.',
    uses: 'Dùng làm nguồn magie trong công nghiệp.', geometry: ions(['Mg'], [['Cl', 0, 0.95], ['Cl', 0, -0.95]]), modelNote: ionicSketch,
  },
  {
    formula: 'CaCl₂', nameVi: 'Canxi clorua', nameEn: 'Calcium chloride', mass: '110,98',
    equation: 'CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O', features: 'Rất dễ hút ẩm, thường gặp ở dạng ngậm nước.',
    uses: 'Dùng trong chất hút ẩm và làm tan băng trên đường.',
    geometry: ions(['Ca'], [['Cl', 0, 0.95], ['Cl', 0, -0.95]]), modelNote: ionicSketch,
  },
  {
    formula: 'NaOH', nameVi: 'Natri hiđroxit', nameEn: 'Sodium hydroxide', mass: '40,00',
    equation: 'NaOH + HCl → NaCl + H₂O', features: 'Bazơ mạnh và ăn mòn, cấu tạo từ Na⁺ và OH⁻.',
    uses: 'Dùng trong sản xuất xà phòng, giấy và xử lý công nghiệp.',
    geometry: ions(['Na'], hydroxide, [[0, 1]]), modelNote: ionicSketch,
  },
  {
    formula: 'KOH', nameVi: 'Kali hiđroxit', nameEn: 'Potassium hydroxide', mass: '56,11',
    equation: 'KOH + HCl → KCl + H₂O', features: 'Bazơ mạnh và hút ẩm, cấu tạo từ K⁺ và OH⁻.',
    uses: 'Dùng trong sản xuất xà phòng mềm và pin kiềm.',
    geometry: ions(['K'], hydroxide, [[0, 1]]), modelNote: ionicSketch,
  },
  {
    formula: 'Ca(OH)₂', nameVi: 'Canxi hiđroxit', nameEn: 'Calcium hydroxide', mass: '74,09',
    equation: 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', features: 'Vôi tôi, ít tan trong nước. Dung dịch trong được gọi là nước vôi trong.',
    uses: 'Dùng trong xây dựng và xử lý nước.',
    geometry: ions(['Ca'], twoHydroxides, [[0, 1], [2, 3]]), modelNote: ionicSketch,
  },
  {
    formula: 'Mg(OH)₂', nameVi: 'Magie hiđroxit', nameEn: 'Magnesium hydroxide', mass: '58,32',
    equation: 'Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O', features: 'Chất rắn trắng, ít tan trong nước.',
    uses: 'Dùng làm phụ gia chống cháy cho một số vật liệu.',
    geometry: ions(['Mg'], twoHydroxides, [[0, 1], [2, 3]]), modelNote: ionicSketch,
  },
  {
    formula: 'CaCO₃', nameVi: 'Canxi cacbonat', nameEn: 'Calcium carbonate', mass: '100,09',
    equation: 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', features: 'Ít tan trong nước và là thành phần chính của nhiều loại đá vôi.',
    uses: 'Dùng trong sản xuất xi măng, giấy và vật liệu xây dựng.',
    geometry: ions(['Ca'], carbonate, triangularBonds), modelNote: ionicSketch,
  },
  {
    formula: 'Na₂CO₃', nameVi: 'Natri cacbonat', nameEn: 'Sodium carbonate', mass: '105,99',
    equation: '2NaHCO₃ → Na₂CO₃ + CO₂ + H₂O', features: 'Muối tan tạo dung dịch có tính kiềm.',
    uses: 'Dùng trong sản xuất thủy tinh và chất tẩy rửa.',
    geometry: ions(['Na', 'Na'], carbonate, triangularBonds), modelNote: ionicSketch,
  },
  {
    formula: 'NaHCO₃', nameVi: 'Natri hiđrocacbonat', nameEn: 'Sodium bicarbonate', mass: '84,01',
    equation: 'NaHCO₃ + HCl → NaCl + CO₂ + H₂O', features: 'Còn gọi là baking soda. Ion HCO₃⁻ giải phóng CO₂ khi gặp axit.',
    uses: 'Dùng làm chất tạo nở trong thực phẩm và trong một số chất làm sạch.',
    geometry: ions(['Na'], [...carbonate, ['H', -1.85, 0.75]], [[0, 1], [0, 2, 1.5], [0, 3, 1.5], [1, 4]]), modelNote: ionicSketch,
  },
  {
    formula: 'CuSO₄', nameVi: 'Đồng(II) sunfat', nameEn: 'Copper(II) sulfate', mass: '159,61',
    equation: 'CuO + H₂SO₄ → CuSO₄ + H₂O', features: 'Muối khan và muối ngậm nước có màu khác nhau. Dạng ngậm 5 nước có màu xanh lam.',
    uses: 'Dùng trong mạ điện và phân tích hóa học.',
    geometry: ions(['Cu'], sulfate, sulfateBonds), modelNote: ionicSketch,
  },
  {
    formula: 'Na₂SO₄', nameVi: 'Natri sunfat', nameEn: 'Sodium sulfate', mass: '142,04',
    equation: '2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O', features: 'Hai ion Na⁺ cân bằng điện tích của một ion SO₄²⁻.',
    uses: 'Dùng trong sản xuất bột giặt, giấy và thủy tinh.',
    geometry: ions(['Na', 'Na'], sulfate, sulfateBonds), modelNote: ionicSketch,
  },
  {
    formula: 'CaSO₄', nameVi: 'Canxi sunfat', nameEn: 'Calcium sulfate', mass: '136,14',
    equation: 'CaSO₄·2H₂O → CaSO₄ + 2H₂O', features: 'Thạch cao tự nhiên là dạng ngậm hai phân tử nước trên một đơn vị công thức.',
    uses: 'Các dạng canxi sunfat được dùng làm vật liệu xây dựng và khuôn đúc.',
    geometry: ions(['Ca'], sulfate, sulfateBonds), modelNote: ionicSketch,
  },
  {
    formula: 'KNO₃', nameVi: 'Kali nitrat', nameEn: 'Potassium nitrate', mass: '101,10',
    equation: 'KOH + HNO₃ → KNO₃ + H₂O', features: 'Muối có ion nitrat phẳng và ion K⁺.',
    uses: 'Cung cấp potassium và nitrogen trong phân bón.',
    geometry: ions(['K'], nitrate, triangularBonds), modelNote: ionicSketch,
  },
  {
    formula: 'NaNO₃', nameVi: 'Natri nitrat', nameEn: 'Sodium nitrate', mass: '84,99',
    equation: 'NaOH + HNO₃ → NaNO₃ + H₂O', features: 'Muối ion màu trắng, tan được trong nước.',
    uses: 'Dùng trong phân bón và sản xuất thủy tinh.',
    geometry: ions(['Na'], nitrate, triangularBonds), modelNote: ionicSketch,
  },
];

export const SCHOOL_COMPOUNDS: Compound[] = entries.map(({ formula, nameVi, nameEn, equation, features, uses, mass, geometry, modelNote }) => {
  const counts = new Map<number, number>();
  geometry.atoms.forEach(({ atomicNumber }) => counts.set(atomicNumber, (counts.get(atomicNumber) ?? 0) + 1));
  const formulaUnits = geometry.geometryVi === 'Mạng lập phương kiểu NaCl' ? 4 : 1;
  return {
    molecule: {
      ...geometry, id: nameEn.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'), formula, nameVi, nameEn,
      bondAngle: '—', molarMass: `${mass} g/mol`, polarityVi: '—', descriptionVi: features,
    },
    composition: Array.from(counts, ([number, count]) => ({ element: ELEMENTS_BY_NUMBER[number], count: count / formulaUnits })),
    equation, features, uses, modelNote,
  };
});
