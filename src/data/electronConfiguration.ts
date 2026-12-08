const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const orbitalCounts = { s: 1, p: 3, d: 5, f: 7 };
type Orbital = keyof typeof orbitalCounts;

export function parseElectronConfiguration(configuration: string) {
  return Array.from(configuration.matchAll(/(\d+)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g), ([, shell, orbital, digits]) => ({
    shell: Number(shell),
    orbital: orbital as Orbital,
    electrons: Number([...digits].map((digit) => superscripts.indexOf(digit)).join('')),
  }));
}

export function getValenceOrbitalBoxes(configuration: string) {
  return parseElectronConfiguration(configuration).map(({ shell, orbital, electrons }) => {
    const capacity = orbitalCounts[orbital];
    const boxes = Array.from({ length: capacity }, (_, index) => {
      if (index + capacity < electrons) return '↑↓';
      return index < electrons ? '↑' : '';
    });
    return { shell, orbital, label: `${shell}${orbital}`, boxes };
  });
}
