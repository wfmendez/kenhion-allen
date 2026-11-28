import { formatList, formatUnits } from './format-list';

describe('formatList', () => {
  it('une con comas y "y" al final', () => {
    expect(formatList(['MRW', 'Zoom', 'Tealca', 'T-envíos'])).toBe('MRW, Zoom, Tealca y T-envíos');
    expect(formatList(['Delivery', 'entrega personal'])).toBe('Delivery y entrega personal');
  });

  it('funciona con uno o ningún elemento', () => {
    expect(formatList(['MRW'])).toBe('MRW');
    expect(formatList([])).toBe('');
  });
});

describe('formatUnits', () => {
  it('usa singular solo para una unidad', () => {
    expect(formatUnits(1)).toBe('1 ud.');
    expect(formatUnits(2)).toBe('2 uds.');
    expect(formatUnits(12)).toBe('12 uds.');
  });
});
