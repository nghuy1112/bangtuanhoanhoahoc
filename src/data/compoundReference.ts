import { countFormulaUnits, selectionFormula, type AtomSelection, type CombinationMode } from './compounds';
import { ELEMENTS, ELEMENTS_BY_NUMBER } from './elements';

type ReferenceRow = [id: number, name: string, formula: string, mass: number | null];
type ReferenceIndex = Record<string, Record<string, ReferenceRow[]>>;
export type ReferenceMatch = { id: number; name: string; formula: string; mass: number | null; units?: bigint };

const elementBySymbol = Object.fromEntries(ELEMENTS.map((element) => [element.symbol, element]));
const subscript = '₀₁₂₃₄₅₆₇₈₉';
export const toSubscripts = (formula: string) => formula.replace(/(?<=[A-Za-z)])\d+/g, (digits) =>
  [...digits].map((digit) => subscript[Number(digit)]).join(''),
);
export const CHEBI_API = 'https://www.ebi.ac.uk/chebi/backend/api/public/compound';

let indexPromise: Promise<ReferenceIndex> | undefined;

function loadIndex() {
  indexPromise ??= (async () => {
    const response = await fetch(import.meta.env.BASE_URL + 'chemistry/chebi-index.json.gz');
    if (!response.ok) throw new Error('Cannot load ChEBI index');
    const contents = await response.arrayBuffer();
    const header = new Uint8Array(contents, 0, Math.min(contents.byteLength, 2));
    // Servers may mark the precompressed file with Content-Encoding, so fetch can already have unzipped it.
    const decoded = header[0] === 0x1f && header[1] === 0x8b
      ? new Blob([contents]).stream().pipeThrough(new DecompressionStream('gzip'))
      : contents;
    return await new Response(decoded).json() as ReferenceIndex;
  })().catch((error: unknown) => {
    indexPromise = undefined;
    throw error;
  });
  return indexPromise;
}

export async function searchReferences(selection: AtomSelection, mode: CombinationMode): Promise<ReferenceMatch[]> {
  const familyKey = Object.keys(selection).map((number) => ELEMENTS_BY_NUMBER[Number(number)].symbol).sort().join('+');
  const family = (await loadIndex())[familyKey];
  if (!family) return [];

  const toMatches = (rows: ReferenceRow[], units?: bigint): ReferenceMatch[] =>
    rows.map(([id, name, formula, mass]) => ({ id, name, formula, mass, units }));

  if (mode === 'elements') return Object.values(family).flatMap((rows) => toMatches(rows));

  const exact = selectionFormula(selection);
  const matches = toMatches(family[exact] ?? [], 1n);
  for (const [key, rows] of Object.entries(family)) {
    if (key === exact) continue;
    const composition = Array.from(key.matchAll(/([A-Z][a-z]?)(\d*)/g), ([, symbol, count]) => ({
      element: elementBySymbol[symbol],
      count: count ? Number(count) : 1,
    }));
    const units = countFormulaUnits(selection, composition);
    if (units > 1n) matches.push(...toMatches(rows, units));
  }
  return matches;
}
