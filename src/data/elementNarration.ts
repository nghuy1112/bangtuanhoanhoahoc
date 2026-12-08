import { CATEGORY_META, ELEMENTS, SHELL_NAMES, kelvinToCelsius, type ChemicalElement } from './elements.ts';
import { getValenceOrbitalBoxes, parseElectronConfiguration } from './electronConfiguration.ts';

const digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const letters: Record<string, string> = {
  a: 'a', b: 'bê', c: 'xê', d: 'đê', e: 'e', f: 'ép', g: 'giê', h: 'hát', i: 'i', j: 'giây',
  k: 'ca', l: 'e lờ', m: 'em mờ', n: 'en nờ', o: 'ô', p: 'pê', q: 'quy', r: 'e rờ',
  s: 'ét', t: 'tê', u: 'u', v: 'vê', w: 'vê kép', x: 'ích', y: 'i dài', z: 'dét',
};
const phases = { solid: 'rắn', liquid: 'lỏng', gas: 'khí' };
const romanNumbers = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const bySymbol = new Map(ELEMENTS.map((element) => [element.symbol, element]));

function integer(number: number, hasHigherGroup = false): string {
  if (number >= 1000) {
    const rest = number % 1000;
    return `${integer(Math.floor(number / 1000))} nghìn${rest ? ' ' + integer(rest, true) : ''}`;
  }
  const hundreds = Math.floor(number / 100);
  const tens = Math.floor(number / 10) % 10;
  const unit = number % 10;
  const words = [];
  if (hundreds || hasHigherGroup) words.push(digits[hundreds], 'trăm');
  if (tens === 1) words.push('mười');
  if (tens > 1) words.push(digits[tens], 'mươi');
  if (!tens && unit && (hundreds || hasHigherGroup)) words.push('linh');
  if (unit) words.push(unit === 5 && tens ? 'lăm' : unit === 1 && tens > 1 ? 'mốt' : digits[unit]);
  return words.join(' ') || 'không';
}

function sayNumber(value: number | string): string {
  const [whole, decimal] = String(value).replace('−', '-').split(/[.,]/);
  const number = Number(whole);
  const sign = whole.startsWith('-') ? 'âm ' : whole.startsWith('+') ? 'dương ' : '';
  return sign + integer(Math.abs(number)) + (decimal ? ' phẩy ' + [...decimal].map((digit) => digits[Number(digit)]).join(' ') : '');
}

function spell(symbol: string): string {
  return [...symbol.toLowerCase()].map((character) => letters[character] ?? character).join(' ');
}

function joinSpoken(items: string[]): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} và ${items.at(-1)}`;
}

function groupName(group: string): string {
  const match = group.match(/^([IVX]+)([AB])$/);
  if (!match) return group;
  const number = romanNumbers.indexOf(match[1]) + 1;
  return number > 0 ? `${sayNumber(number)} ${spell(match[2])}` : group;
}

function configuration(configuration: string): string {
  return joinSpoken(parseElectronConfiguration(configuration).map(({ shell, orbital, electrons }) =>
    `${sayNumber(shell)} ${spell(orbital)} ${sayNumber(electrons)}`,
  ));
}

function property(label: string, value: number | string | null, units = ''): string {
  return value === null ? `${label} chưa có số liệu` : `${label} là ${sayNumber(value)}${units ? ' ' + units : ''}`;
}

function temperature(label: string, kelvin: number | null): string {
  return kelvin === null ? `${label} chưa có số liệu` :
    `${label} là ${sayNumber(kelvinToCelsius(kelvin).split(' ')[0])} độ xê, tương đương ${sayNumber(kelvin)} ken vin`;
}

const knownFormulas: Record<string, string> = {
  'H₂O': 'nước', NaCl: 'natri clorua', NaOH: 'natri hiđroxit', 'CO₂': 'cacbon đioxit', 'NH₃': 'amoniac',
  'H₂SO₄': 'axit sunfuric', 'O₂': 'oxy phân tử', 'N₂': 'nitơ phân tử', 'H₂': 'hiđro phân tử',
};

function notes(text: string): string {
  const spoken = text
    .replace(/\b(?:[A-Z][a-z]?[₀-₉]*)+\b[₀-₉]*/g, (formula) => {
      if (knownFormulas[formula]) return knownFormulas[formula];
      if (!/[₀-₉]/.test(formula)) return formula;
      return formula.replace(/([A-Z][a-z]?)([₀-₉]*)/g, (_, symbol: string, numbers: string) =>
        spell(symbol) + (numbers ? ' ' + sayNumber([...numbers].map((digit) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)).join('')) : '') + ' ',
      ).trim();
    })
    .trim();
  if (!spoken) return 'Thông tin này chưa có trong hồ sơ.';
  return /[.!?]$/.test(spoken) ? spoken : spoken + '.';
}

export function getElementNarration(element: ChemicalElement): string[] {
  const {
    symbol, number, massNumber, atomicMass, protons, neutrons, electrons, period, group, groupRoman,
    category, phase, block, shells, valenceElectrons, oxidationStates, electronConfig, electronConfigShort, spectralLines,
  } = element;
  const shortCore = electronConfigShort.match(/\[([A-Za-z]+)\]/)?.[1];
  const shortConfiguration = configuration(electronConfigShort);
  const fullConfiguration = parseElectronConfiguration(electronConfig);
  const oxidation = (oxidationStates.match(/[+−-]?\d+/g) ?? []).map(sayNumber);
  const discoveredBy = element.discoveredBy.trim();
  const history = !discoveredBy || /^(?:unknown|không rõ|chưa rõ|n\/a)$/i.test(discoveredBy)
    ? 'Hồ sơ chưa xác định người phát hiện.'
    : `Về lịch sử phát hiện, hồ sơ ghi nhận ${notes(discoveredBy)}`;
  const rows: string[] = [
    `Ký hiệu hóa học là ${spell(symbol)}. Số hiệu nguyên tử là ${sayNumber(number)}. Nguyên tố này thuộc phân loại ${CATEGORY_META[category].labelVi.toLowerCase()}.`,
    `Trong bảng tuần hoàn, nó nằm ở chu kỳ ${sayNumber(period)}, nhóm ${sayNumber(group)}, cách gọi cũ là nhóm ${groupName(groupRoman)}, và ở khối ${spell(block)}.`,
    `Đồng vị minh họa có số khối ${sayNumber(massNumber)}. Nguyên tử khối tham khảo trong bảng là ${sayNumber(atomicMass)} đơn vị khối lượng nguyên tử.`,
    `Hạt nhân có ${sayNumber(protons)} proton và ${sayNumber(neutrons)} neutron. Nguyên tử trung hòa có ${sayNumber(electrons)} electron. Tỉ lệ neutron trên proton là ${sayNumber((neutrons / protons).toFixed(2))}.`,
    `Số electron trong từng lớp, từ trong ra ngoài, là ${joinSpoken(shells.map((count, index) => `lớp ${spell(SHELL_NAMES[index])} có ${sayNumber(count)}`))}. Lớp ngoài cùng có ${sayNumber(valenceElectrons)} electron.`,
    `Ở hai mươi lăm độ xê, trạng thái được ghi trong hồ sơ là thể ${phases[phase]}. ${oxidation.length ? `Các số oxi hóa được liệt kê là ${joinSpoken(oxidation)}.` : 'Hồ sơ chưa có số oxi hóa.'}`,
    `Cấu hình rút gọn là ${joinSpoken([shortCore ? `lõi khí hiếm ${bySymbol.get(shortCore)?.nameVi ?? spell(shortCore)}` : '', shortConfiguration].filter(Boolean))}.`,
  ];
  if (electronConfigShort.startsWith('*')) rows.push('Cấu hình electron trong hồ sơ là giá trị dự đoán.');

  for (let start = 0; start < fullConfiguration.length; start += 6) {
    const items = fullConfiguration.slice(start, start + 6).map(({ shell, orbital, electrons }) =>
      `${sayNumber(shell)} ${spell(orbital)} ${sayNumber(electrons)}`,
    );
    rows.push(`${start ? 'Tiếp theo là' : 'Cấu hình electron đầy đủ gồm'} ${joinSpoken(items)}.`);
  }
  for (const { shell, orbital, boxes } of getValenceOrbitalBoxes(electronConfigShort)) {
    const paired = boxes.filter((box) => box === '↑↓').length;
    const unpaired = boxes.filter((box) => box === '↑').length;
    rows.push(
      `Theo quy tắc Hund, phân lớp ${sayNumber(shell)} ${spell(orbital)} có ${joinSpoken([
        paired ? `${sayNumber(paired)} ô có cặp electron` : '',
        unpaired ? `${sayNumber(unpaired)} ô có một electron` : '',
        boxes.length > paired + unpaired ? `${sayNumber(boxes.length - paired - unpaired)} ô trống` : '',
      ].filter(Boolean))}.`,
    );
  }
  rows.push(
    `${property('Độ âm điện trên thang Pô linh', element.electronegativity?.toFixed(2) ?? null)}. ${property('Bán kính nguyên tử', element.atomicRadiusPm, 'pi cô mét')}.`,
    `${property('Năng lượng ion hóa thứ nhất', element.ionizationEnergy, 'ki lô jun trên mol')}. ${property('Ái lực electron', element.electronAffinity, 'ki lô jun trên mol')}.`,
    `${property('Khối lượng riêng', element.density, phase === 'gas' ? 'gam trên lít' : 'gam trên xen ti mét khối')}. ${temperature('Nhiệt độ nóng chảy', element.meltK)}.`,
    `${temperature('Nhiệt độ sôi', element.boilK)}.`,
    spectralLines.length ? 'Sau đây là các vạch quang phổ phát xạ được đánh dấu từ ba trăm tám mươi đến bảy trăm năm mươi na nô mét.' : 'Hồ sơ chưa có vạch quang phổ phát xạ.',
  );
  for (let start = 0; start < spectralLines.length; start += 5) {
    rows.push(`${start ? 'Tiếp theo là' : 'Các bước sóng là'} ${joinSpoken(spectralLines.slice(start, start + 5).map(sayNumber))} na nô mét.`);
  }
  rows.push(history, 'Về đặc điểm hóa học. ' + notes(element.summaryVi), 'Một số ứng dụng nổi bật. ' + notes(element.applicationsVi));
  return rows;
}
