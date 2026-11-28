export type SolubilityCode = 'T' | 'I' | 'K' | '-';

export interface IonDef {
  id: string;
  formula: string;
  nameVi: string;
  charge: number; // positive for cation, negative for anion
}

export interface CompoundNote {
  formula: string;
  nameVi: string;
  colorVi: string;
  colorHex: string;
  noteVi: string;
  equation?: string;
}

export const CATIONS: IonDef[] = [
  { id: 'H', formula: 'H⁺', nameVi: 'Hiđro (Axit)', charge: 1 },
  { id: 'K', formula: 'K⁺', nameVi: 'Kali', charge: 1 },
  { id: 'Na', formula: 'Na⁺', nameVi: 'Natri', charge: 1 },
  { id: 'NH4', formula: 'NH₄⁺', nameVi: 'Amoni', charge: 1 },
  { id: 'Ba', formula: 'Ba²⁺', nameVi: 'Bari', charge: 2 },
  { id: 'Ca', formula: 'Ca²⁺', nameVi: 'Canxi', charge: 2 },
  { id: 'Mg', formula: 'Mg²⁺', nameVi: 'Magie', charge: 2 },
  { id: 'Al', formula: 'Al³⁺', nameVi: 'Nhôm', charge: 3 },
  { id: 'Zn', formula: 'Zn²⁺', nameVi: 'Kẽm', charge: 2 },
  { id: 'Fe2', formula: 'Fe²⁺', nameVi: 'Sắt (II)', charge: 2 },
  { id: 'Fe3', formula: 'Fe³⁺', nameVi: 'Sắt (III)', charge: 3 },
  { id: 'Pb', formula: 'Pb²⁺', nameVi: 'Chì (II)', charge: 2 },
  { id: 'Cu', formula: 'Cu²⁺', nameVi: 'Đồng (II)', charge: 2 },
  { id: 'Ag', formula: 'Ag⁺', nameVi: 'Bạc', charge: 1 },
];

export const ANIONS: IonDef[] = [
  { id: 'OH', formula: 'OH⁻', nameVi: 'Hiđroxit', charge: -1 },
  { id: 'Cl', formula: 'Cl⁻', nameVi: 'Clorua', charge: -1 },
  { id: 'Br', formula: 'Br⁻', nameVi: 'Bromua', charge: -1 },
  { id: 'I', formula: 'I⁻', nameVi: 'Iotua', charge: -1 },
  { id: 'NO3', formula: 'NO₃⁻', nameVi: 'Nitrat', charge: -1 },
  { id: 'SO4', formula: 'SO₄²⁻', nameVi: 'Sunfat', charge: -2 },
  { id: 'SO3', formula: 'SO₃²⁻', nameVi: 'Sunfit', charge: -2 },
  { id: 'CO3', formula: 'CO₃²⁻', nameVi: 'Cacbonat', charge: -2 },
  { id: 'PO4', formula: 'PO₄³⁻', nameVi: 'Photphat', charge: -3 },
  { id: 'S', formula: 'S²⁻', nameVi: 'Sunfua', charge: -2 },
  { id: 'CH3COO', formula: 'CH₃COO⁻', nameVi: 'Axetat', charge: -1 },
  { id: 'SiO3', formula: 'SiO₃²⁻', nameVi: 'Silicat', charge: -2 },
];

// Matrix indexed by [cationId][anionId]
export const SOLUBILITY_MATRIX: Record<string, Record<string, SolubilityCode>> = {
  H:   { OH: 'T', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'T', CO3: 'T', PO4: 'T', S: 'I', CH3COO: 'T', SiO3: 'K' },
  K:   { OH: 'T', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'T', CO3: 'T', PO4: 'T', S: 'T', CH3COO: 'T', SiO3: 'T' },
  Na:  { OH: 'T', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'T', CO3: 'T', PO4: 'T', S: 'T', CH3COO: 'T', SiO3: 'T' },
  NH4: { OH: 'T', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'T', CO3: 'T', PO4: 'T', S: 'T', CH3COO: 'T', SiO3: '-' },
  Ba:  { OH: 'T', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'K', SO3: 'K', CO3: 'K', PO4: 'K', S: 'T', CH3COO: 'T', SiO3: 'K' },
  Ca:  { OH: 'I', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'I', SO3: 'K', CO3: 'K', PO4: 'K', S: 'I', CH3COO: 'T', SiO3: 'K' },
  Mg:  { OH: 'K', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'I', CO3: 'K', PO4: 'K', S: '-', CH3COO: 'T', SiO3: 'K' },
  Al:  { OH: 'K', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: '-', CO3: '-', PO4: 'K', S: '-', CH3COO: 'T', SiO3: 'K' },
  Zn:  { OH: 'K', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'I', CO3: 'K', PO4: 'K', S: 'K', CH3COO: 'T', SiO3: 'K' },
  Fe2: { OH: 'K', Cl: 'T', Br: 'T', I: 'T', NO3: 'T', SO4: 'T', SO3: 'K', CO3: 'K', PO4: 'K', S: 'K', CH3COO: 'T', SiO3: 'K' },
  Fe3: { OH: 'K', Cl: 'T', Br: 'T', I: '-', NO3: 'T', SO4: 'T', SO3: '-', CO3: '-', PO4: 'K', S: '-', CH3COO: 'T', SiO3: 'K' },
  Pb:  { OH: 'K', Cl: 'I', Br: 'I', I: 'I', NO3: 'T', SO4: 'K', SO3: 'K', CO3: 'K', PO4: 'K', S: 'K', CH3COO: 'T', SiO3: 'K' },
  Cu:  { OH: 'K', Cl: 'T', Br: 'T', I: '-', NO3: 'T', SO4: 'T', SO3: '-', CO3: 'K', PO4: 'K', S: 'K', CH3COO: 'T', SiO3: 'K' },
  Ag:  { OH: '-', Cl: 'K', Br: 'K', I: 'K', NO3: 'T', SO4: 'I', SO3: 'K', CO3: 'K', PO4: 'K', S: 'K', CH3COO: 'I', SiO3: 'K' },
};

// Highlighted precipitates and classic lab compounds with exact visual colors & equations
const SPECIAL_NOTES: Record<string, Partial<CompoundNote>> = {
  'Ba+SO4': { colorVi: 'Kết tủa trắng mịn (không tan trong axit mạnh)', colorHex: '#f1f5f9', noteVi: 'Phản ứng đặc trưng dùng để nhận biết ion SO₄²⁻ và Ba²⁺ trong phòng thí nghiệm.', equation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓ (trắng)' },
  'Ag+Cl': { colorVi: 'Kết tủa trắng (hóa đen ngoài ánh sáng)', colorHex: '#f8fafc', noteVi: 'Phản ứng chuẩn nhận biết ion Cl⁻. Không tan trong HNO₃ loãng nhưng tan trong dung dịch NH₃.', equation: 'Ag⁺ + Cl⁻ → AgCl↓ (trắng)' },
  'Ag+Br': { colorVi: 'Kết tủa vàng nhạt', colorHex: '#fef08a', noteVi: 'Dùng phân biệt Br⁻ với Cl⁻ (trắng) và I⁻ (vàng đậm). Nhạy sáng, dùng trong phim ảnh.', equation: 'Ag⁺ + Br⁻ → AgBr↓ (vàng nhạt)' },
  'Ag+I': { colorVi: 'Kết tủa vàng đậm', colorHex: '#eab308', noteVi: 'Độ tan cực nhỏ, không tan cả trong NH₃ loãng. Dùng nhận biết ion iotua I⁻.', equation: 'Ag⁺ + I⁻ → AgI↓ (vàng đậm)' },
  'Ag+PO4': { colorVi: 'Kết tủa vàng tươi', colorHex: '#facc15', noteVi: 'Tan được trong axit HNO₃ loãng. Dùng để nhận biết ion photphat PO₄³⁻.', equation: '3Ag⁺ + PO₄³⁻ → Ag₃PO₄↓ (vàng)' },
  'Ag+OH': { colorVi: 'Phân hủy thành kết tủa đen nâu Ag₂O', colorHex: '#451a03', noteVi: 'AgOH không bền ở nhiệt độ thường, tự phân hủy ngay thành bạc oxit và nước.', equation: '2Ag⁺ + 2OH⁻ → Ag₂O↓ (nâu đen) + H₂O' },
  'Cu+OH': { colorVi: 'Kết tủa xanh lam đặc trưng', colorHex: '#0284c7', noteVi: 'Phản ứng kinh điển nhận biết Cu²⁺; hòa tan tạo phức màu xanh thẫm với ancol đa chức như glixerol.', equation: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓ (xanh lam)' },
  'Cu+S': { colorVi: 'Kết tủa đen (không tan trong axit HCl/H₂SO₄ loãng)', colorHex: '#18181b', noteVi: 'Cực kỳ khó tan, chỉ tan trong axit có tính oxy hóa mạnh như HNO₃ đặc nóng.', equation: 'Cu²⁺ + S²⁻ → CuS↓ (đen)' },
  'Fe2+OH': { colorVi: 'Kết tủa trắng xanh (hóa nâu đỏ ngoài không khí)', colorHex: '#a7f3d0', noteVi: 'Rất dễ bị oxy trong không khí oxy hóa chuyển dần sang Fe(OH)₃ màu nâu đỏ.', equation: '4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃↓' },
  'Fe3+OH': { colorVi: 'Kết tủa nâu đỏ', colorHex: '#9a3412', noteVi: 'Kết tủa đặc trưng nhận biết muối sắt (III). Nhiệt phân thu được oxit sắt (III) Fe₂O₃.', equation: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓ (nâu đỏ)' },
  'Al+OH': { colorVi: 'Kết tủa keo trắng (lưỡng tính)', colorHex: '#e2e8f0', noteVi: 'Tan được trong cả dung dịch axit lẫn dung dịch kiềm dư (NaOH, KOH) tạo muối aluminat.', equation: 'Al(OH)₃ + OH⁻ → AlO₂⁻ + 2H₂O' },
  'Zn+OH': { colorVi: 'Kết tủa keo trắng (lưỡng tính)', colorHex: '#e2e8f0', noteVi: 'Tương tự nhôm hiđroxit, Zn(OH)₂ tan trong kiềm dư và cả trong dung dịch NH₃ tạo phức.', equation: 'Zn(OH)₂ + 2OH⁻ → ZnO₂²⁻ + 2H₂O' },
  'Ca+CO3': { colorVi: 'Kết tủa trắng (thành phần chính đá vôi)', colorHex: '#f1f5f9', noteVi: 'Phản ứng làm đục nước vôi trong dùng nhận biết khí CO₂; tan khi sục CO₂ dư tạo Ca(HCO₃)₂.', equation: 'Ca²⁺ + CO₃²⁻ → CaCO₃↓ (trắng)' },
  'Pb+I': { colorVi: 'Kết tủa vàng óng ánh ("cơn mưa vàng")', colorHex: '#eab308', noteVi: 'Ít tan trong nước lạnh nhưng tan trong nước nóng; khi làm nguội kết tinh thành vảy vàng lấp lánh.', equation: 'Pb²⁺ + 2I⁻ → PbI₂↓ (vàng ánh kim)' },
  'Pb+S': { colorVi: 'Kết tủa đen nhánh', colorHex: '#18181b', noteVi: 'Không tan trong axit loãng, phản ứng cực nhạy dùng nhận biết khí H₂S.', equation: 'Pb²⁺ + S²⁻ → PbS↓ (đen)' },
  'Fe2+S': { colorVi: 'Kết tủa đen (tan trong HCl sinh khí H₂S)', colorHex: '#27272a', noteVi: 'Khác với CuS và PbS, FeS tan dễ dàng trong axit HCl tạo khí H₂S mùi trứng thối.', equation: 'FeS + 2HCl → FeCl₂ + H₂S↑' },
  'H+SiO3': { colorVi: 'Kết tủa dạng keo trắng (axit silixic)', colorHex: '#e2e8f0', noteVi: 'Axit rất yếu, yếu hơn cả axit cacbonic H₂CO₃, tách ra dưới dạng gel trắng.', equation: 'SiO₃²⁻ + 2H⁺ → H₂SiO₃↓ (keo trắng)' },
  'Al+CO3': { colorVi: 'Thủy phân hoàn toàn tạo kết tủa Al(OH)₃ và khí CO₂', colorHex: '#cbd5e1', noteVi: 'Muối không tồn tại trong dung dịch nước do xảy ra phản ứng thủy phân kép.', equation: '2Al³⁺ + 3CO₃²⁻ + 3H₂O → 2Al(OH)₃↓ + 3CO₂↑' },
  'Fe3+CO3': { colorVi: 'Thủy phân hoàn toàn tạo kết tủa Fe(OH)₃ và khí CO₂', colorHex: '#9a3412', noteVi: 'Muối không bền trong nước, giải phóng khí CO₂ và tạo kết tủa nâu đỏ.', equation: '2Fe³⁺ + 3CO₃²⁻ + 3H₂O → 2Fe(OH)₃↓ + 3CO₂↑' },
  'Fe3+I': { colorVi: 'Phản ứng oxy hóa khử tạo I₂ và Fe²⁺', colorHex: '#713f12', noteVi: 'Ion Fe³⁺ oxy hóa I⁻ thành đơn chất I₂ nên muối FeI₃ không tồn tại trong dung dịch.', equation: '2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂' },
  'Cu+I': { colorVi: 'Tự khử tạo kết tủa trắng CuI và I₂', colorHex: '#a16207', noteVi: 'CuI₂ không bền, phân hủy ngay thành đồng (I) iotua và iot tự do.', equation: '2Cu²⁺ + 4I⁻ → 2CuI↓ + I₂' },
};

const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
const toSub = (n: number) => (n <= 1 ? '' : String(n).split('').map(d => SUB[Number(d)]).join(''));
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

function stripCharge(f: string) {
  return f.replace(/[⁺⁻²³]+$/g, '');
}

function needsParens(base: string, count: number) {
  if (count <= 1) return false;
  // Polyatomic ions contain multiple capitals or subscripts
  return /[₀-₉]/.test(base) || base === 'OH' || base.replace(/[^A-Z]/g, '').length > 1;
}

export function buildCompoundInfo(cation: IonDef, anion: IonDef): CompoundNote {
  const code = SOLUBILITY_MATRIX[cation.id]?.[anion.id] ?? '-';
  const key = `${cation.id}+${anion.id}`;

  // Special case H + OH = H2O
  if (cation.id === 'H' && anion.id === 'OH') {
    return {
      formula: 'H₂O',
      nameVi: 'Nước tinh khiết',
      colorVi: 'Chất lỏng không màu, dung môi phân cực phổ biến nhất',
      colorHex: '#e0f2fe',
      noteVi: 'Sản phẩm của phản ứng trung hòa giữa axit và bazơ, điện ly cực yếu.',
      equation: 'H⁺ + OH⁻ ⇌ H₂O',
    };
  }

  const cAbs = Math.abs(cation.charge);
  const aAbs = Math.abs(anion.charge);
  const g = gcd(cAbs, aAbs);
  const cCount = aAbs / g;
  const aCount = cAbs / g;

  const cBase = stripCharge(cation.formula);
  const aBase = stripCharge(anion.formula);

  let formula: string;
  if (anion.id === 'CH3COO' && cation.id !== 'H') {
    const aPart = aCount > 1 ? `(${aBase})${toSub(aCount)}` : aBase;
    const cPart = needsParens(cBase, cCount) ? `(${cBase})${toSub(cCount)}` : `${cBase}${toSub(cCount)}`;
    formula = `${aPart}${cPart}`;
  } else if (anion.id === 'CH3COO' && cation.id === 'H') {
    formula = 'CH₃COOH';
  } else {
    const cPart = needsParens(cBase, cCount) ? `(${cBase})${toSub(cCount)}` : `${cBase}${toSub(cCount)}`;
    const aPart = needsParens(aBase, aCount) ? `(${aBase})${toSub(aCount)}` : `${aBase}${toSub(aCount)}`;
    formula = `${cPart}${aPart}`;
  }

  const defaultName =
    cation.id === 'H'
      ? `Axit (${formula})`
      : `${cation.nameVi} ${anion.nameVi.toLowerCase()}`;

  const special = SPECIAL_NOTES[key];

  const defaultColor =
    code === 'T'
      ? cation.id === 'Cu'
        ? { vi: 'Dung dịch xanh lam trong suốt', hex: '#38bdf8' }
        : cation.id === 'Fe2'
        ? { vi: 'Dung dịch lục nhạt trong suốt', hex: '#bbf7d0' }
        : cation.id === 'Fe3'
        ? { vi: 'Dung dịch vàng nâu trong suốt', hex: '#f59e0b' }
        : { vi: 'Dung dịch không màu, trong suốt', hex: '#f1f5f9' }
      : code === 'I'
      ? { vi: 'Ít tan, dễ vẩn đục trắng ở nồng độ cao', hex: '#e2e8f0' }
      : code === 'K'
      ? { vi: 'Kết tủa rắn không tan trong nước', hex: '#cbd5e1' }
      : { vi: 'Không tồn tại hoặc bị thủy phân trong nước', hex: '#94a3b8' };

  const defaultNote =
    code === 'T'
      ? `${formula} tan tốt trong nước ở 25°C, phân ly hoàn toàn hoặc một phần thành các ion tự do dẫn điện.`
      : code === 'I'
      ? `${formula} có độ tan hạn chế (khoảng 0,01 – 1 g / 100 g nước), tạo kết tủa khi nồng độ ion đủ lớn.`
      : code === 'K'
      ? `${formula} gần như không tan trong nước, tách thành kết tủa rắn khi trộn hai dung dịch chứa ion tương ứng.`
      : `Hợp chất ${formula} không bền trong môi trường nước, xảy ra phản ứng thủy phân hoặc oxy hóa khử.`;

  return {
    formula,
    nameVi: special?.nameVi || defaultName,
    colorVi: special?.colorVi || defaultColor.vi,
    colorHex: special?.colorHex || defaultColor.hex,
    noteVi: special?.noteVi || defaultNote,
    equation:
      special?.equation ||
      (code === 'K'
        ? `${cCount > 1 ? cCount : ''}${cation.formula} + ${aCount > 1 ? aCount : ''}${anion.formula} → ${formula}↓`
        : code === 'T'
        ? `${formula} → ${cCount > 1 ? cCount : ''}${cation.formula} + ${aCount > 1 ? aCount : ''}${anion.formula}`
        : undefined),
  };
}

export interface ReactivityMetal {
  symbol: string;
  atomicNumber: number;
  nameVi: string;
  mnemonicWord: string;
  tier: 'very-active' | 'active' | 'moderate' | 'hydrogen' | 'weak';
  waterReaction: string;
  acidReaction: string;
  oxideReduction: string;
}

export const REACTIVITY_SERIES: ReactivityMetal[] = [
  { symbol: 'K', atomicNumber: 19, nameVi: 'Kali', mnemonicWord: 'Khi', tier: 'very-active', waterReaction: 'Tác dụng mãnh liệt với nước lạnh tạo KOH + H₂↑ (bốc cháy)', acidReaction: 'Phản ứng nổ với axit loãng', oxideReduction: 'Oxit K₂O không bị H₂, CO khử; điều chế bằng điện phân nóng chảy' },
  { symbol: 'Na', atomicNumber: 11, nameVi: 'Natri', mnemonicWord: 'Nào', tier: 'very-active', waterReaction: 'Tác dụng mạnh với nước lạnh tạo NaOH + H₂↑', acidReaction: 'Phản ứng mãnh liệt với HCl, H₂SO₄ loãng', oxideReduction: 'Oxit Na₂O không bị H₂, CO khử; điện phân nóng chảy NaCl' },
  { symbol: 'Ba', atomicNumber: 56, nameVi: 'Bari', mnemonicWord: 'Bạn', tier: 'very-active', waterReaction: 'Tan nhanh trong nước tạo Ba(OH)₂ + H₂↑', acidReaction: 'Đẩy H₂ mạnh (chú ý BaSO₄ kết tủa với H₂SO₄)', oxideReduction: 'Không bị H₂, CO khử ở nhiệt độ cao' },
  { symbol: 'Ca', atomicNumber: 20, nameVi: 'Canxi', mnemonicWord: 'Cần', tier: 'very-active', waterReaction: 'Tác dụng với nước tạo Ca(OH)₂ ít tan + H₂↑', acidReaction: 'Tác dụng mạnh với HCl tạo CaCl₂ + H₂↑', oxideReduction: 'Oxit CaO bền nhiệt, không bị H₂, CO khử' },
  { symbol: 'Mg', atomicNumber: 12, nameVi: 'Magie', mnemonicWord: 'May', tier: 'active', waterReaction: 'Phản ứng chậm với nước nóng tạo Mg(OH)₂ + H₂↑', acidReaction: 'Phản ứng sôi nổi với HCl, H₂SO₄ loãng sinh H₂↑', oxideReduction: 'Oxit MgO không bị H₂, CO khử; điện phân nóng chảy MgCl₂' },
  { symbol: 'Al', atomicNumber: 13, nameVi: 'Nhôm', mnemonicWord: 'Áo', tier: 'active', waterReaction: 'Có màng Al₂O₃ bảo vệ; phá màng sẽ tác dụng với nước', acidReaction: 'Tan mạnh trong HCl, H₂SO₄ loãng và cả dung dịch kiềm NaOH', oxideReduction: 'Al₂O₃ cực bền, chỉ điều chế bằng điện phân nóng chảy có criolit' },
  { symbol: 'Zn', atomicNumber: 30, nameVi: 'Kẽm', mnemonicWord: 'Giáp', tier: 'moderate', waterReaction: 'Phản ứng với hơi nước ở nhiệt độ cao tạo ZnO + H₂', acidReaction: 'Phản ứng đều với HCl, H₂SO₄ loãng (thường dùng điều chế H₂)', oxideReduction: 'ZnO bị CO, H₂, C khử thành kẽm ở nhiệt độ cao' },
  { symbol: 'Fe', atomicNumber: 26, nameVi: 'Sắt', mnemonicWord: 'Sắt', tier: 'moderate', waterReaction: 'Tác dụng với hơi nước nóng đỏ tạo Fe₃O₄ / FeO + H₂', acidReaction: 'Tác dụng với HCl, H₂SO₄ loãng tạo muối Fe(II) + H₂↑', oxideReduction: 'Oxit sắt (Fe₂O₃, Fe₃O₄) dễ bị CO, H₂ khử trong lò cao luyện gang' },
  { symbol: 'Ni', atomicNumber: 28, nameVi: 'Niken', mnemonicWord: 'Nhớ', tier: 'moderate', waterReaction: 'Không phản ứng ở điều kiện thường', acidReaction: 'Phản ứng chậm với axit HCl, H₂SO₄ loãng tạo Ni²⁺ + H₂↑', oxideReduction: 'NiO bị H₂, CO khử dễ dàng thành Niken' },
  { symbol: 'Sn', atomicNumber: 50, nameVi: 'Thiếc', mnemonicWord: 'Sang', tier: 'moderate', waterReaction: 'Bền với nước ở nhiệt độ thường', acidReaction: 'Phản ứng chậm với HCl loãng, nhanh hơn khi đun nóng', oxideReduction: 'SnO₂ dễ bị C, CO khử thành thiếc kim loại' },
  { symbol: 'Pb', atomicNumber: 82, nameVi: 'Chì', mnemonicWord: 'Phố', tier: 'moderate', waterReaction: 'Không phản ứng với nước tinh khiết', acidReaction: 'Phản ứng rất chậm (dừng nhanh vì PbCl₂, PbSO₄ ít tan bọc ngoài)', oxideReduction: 'PbO dễ bị H₂, CO, C khử thành chì' },
  { symbol: 'H', atomicNumber: 1, nameVi: 'Hiđro (Mốc so sánh)', mnemonicWord: 'Hỏi', tier: 'hydrogen', waterReaction: 'Mốc phân chia kim loại hoạt động (trước H) và kém hoạt động (sau H)', acidReaction: 'Kim loại đứng trước H đẩy được H₂ khỏi HCl, H₂SO₄ loãng; đứng sau H thì không', oxideReduction: 'H₂ khử được oxit các kim loại đứng sau Al ở nhiệt độ cao' },
  { symbol: 'Cu', atomicNumber: 29, nameVi: 'Đồng', mnemonicWord: 'Cửa', tier: 'weak', waterReaction: 'Không tác dụng với nước ở mọi nhiệt độ', acidReaction: 'Không đẩy H₂ khỏi HCl/H₂SO₄ loãng; tan trong HNO₃, H₂SO₄ đặc nóng', oxideReduction: 'CuO (đen) bị H₂, CO khử dễ dàng thành Cu (đỏ) ở 400°C' },
  { symbol: 'Hg', atomicNumber: 80, nameVi: 'Thủy ngân', mnemonicWord: 'Hàng', tier: 'weak', waterReaction: 'Không tác dụng với nước', acidReaction: 'Không tác dụng với HCl/H₂SO₄ loãng; tan trong HNO₃', oxideReduction: 'HgO tự nhiệt phân thành Hg + O₂↑ khi đun nóng' },
  { symbol: 'Ag', atomicNumber: 47, nameVi: 'Bạc', mnemonicWord: 'Á', tier: 'weak', waterReaction: 'Hoàn toàn không tác dụng với nước và oxy', acidReaction: 'Không tác dụng với HCl/H₂SO₄ loãng; tan trong HNO₃', oxideReduction: 'Ag₂O phân hủy dễ dàng khi đun nhẹ tạo Ag + O₂↑' },
  { symbol: 'Pt', atomicNumber: 78, nameVi: 'Bạch kim', mnemonicWord: 'Phi', tier: 'weak', waterReaction: 'Hoàn toàn trơ với nước và không khí', acidReaction: 'Chỉ tan trong nước cường toan (3HCl : 1HNO₃)', oxideReduction: 'Tồn tại dạng đơn chất tự do trong tự nhiên' },
  { symbol: 'Au', atomicNumber: 79, nameVi: 'Vàng', mnemonicWord: 'Âu', tier: 'weak', waterReaction: 'Hoàn toàn trơ, không bị oxy hóa theo thời gian', acidReaction: 'Chỉ tan trong nước cường toan hoặc dung dịch xianua có oxy', oxideReduction: 'Tồn tại dạng đơn chất nguyên chất trong tự nhiên' },
];
