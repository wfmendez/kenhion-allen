const conjunction = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' });

/** Lista en español con "y" al final: ['MRW', 'Zoom', 'Tealca'] → "MRW, Zoom y Tealca". */
export function formatList(items: readonly string[]): string {
  return conjunction.format(items);
}

/** Unidades con su abreviatura en singular o plural: 1 → "1 ud.", 3 → "3 uds.". */
export function formatUnits(qty: number): string {
  return `${qty} ${qty === 1 ? 'ud.' : 'uds.'}`;
}
