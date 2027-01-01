import { describe, expect, it } from 'vitest';

import {
  ALL_FILTER_VALUE,
  countActiveFilters,
  getCrystalFilterValues,
  getFilterGroups,
  matchesCategory,
  matchesCrystalFilters,
  normalizeChakraValues,
  normalizeElementValues,
  normalizePlanetValue,
  normalizeRarityValue,
  normalizeSearchText,
  normalizeZodiacValues,
} from '@/lib/crystal-filters';

describe('crystal filter normalization', () => {
  it('strips parenthetical variants from chakra labels', () => {
    expect(
      normalizeChakraValues([
        'Chakra Rădăcinii (zircon roșu-maroniu / hiacint)',
        'Chakra Plexului Solar (zircon galben-auriu)',
        'Chakra Coroanei',
      ]),
    ).toEqual(['Chakra Rădăcinii', 'Chakra Plexului Solar', 'Chakra Coroanei']);
  });

  it('treats universal chakra/element/zodiac values as match-all', () => {
    expect(normalizeChakraValues(['Toate chakrele'])).toEqual([ALL_FILTER_VALUE]);
    expect(normalizeElementValues(['Toate elementele'])).toEqual([ALL_FILTER_VALUE]);
    expect(normalizeZodiacValues(['Toate zodiile'])).toEqual([ALL_FILTER_VALUE]);
  });

  it('splits composite rarity labels into base tiers', () => {
    expect(normalizeRarityValue('Comun (ca minereu) / Foarte rar (nativ)')).toEqual([
      'Comun',
      'Foarte rar',
    ]);
    expect(normalizeRarityValue('Rar (natural) / Moderat (cristale din topitorii)')).toEqual([
      'Rar',
      'Moderat',
    ]);
    expect(normalizeRarityValue('Moderat (natural)')).toEqual(['Moderat']);
  });

  it('normalizes planet by trimming and ignoring empty values', () => {
    expect(normalizePlanetValue(' Jupiter ')).toEqual(['Jupiter']);
    expect(normalizePlanetValue(undefined)).toEqual([]);
    expect(normalizePlanetValue('   ')).toEqual([]);
  });

  it('builds normalized filter values for a crystal', () => {
    expect(
      getCrystalFilterValues({
        chakras: ['Chakra Coroanei'],
        element: ['Aer', 'Apă'],
        zodiac: ['Pești', 'Vărsător'],
        planet: 'Jupiter',
        rarity: 'Comun',
      }),
    ).toEqual({
      chakra: ['Chakra Coroanei'],
      element: ['Aer', 'Apă'],
      zodiac: ['Pești', 'Vărsător'],
      planet: ['Jupiter'],
      rarity: ['Comun'],
    });
  });
});

describe('crystal filter matching', () => {
  const values = getCrystalFilterValues({
    chakras: ['Chakra Coroanei'],
    element: ['Aer', 'Apă'],
    zodiac: ['Pești'],
    planet: 'Jupiter',
    rarity: 'Comun',
  });

  it('uses OR within a category and AND across categories', () => {
    expect(matchesCrystalFilters(values, 'Ametist', { chakra: ['Chakra Inimii', 'Chakra Coroanei'] }, '')).toBe(true);
    expect(matchesCrystalFilters(values, 'Ametist', { chakra: ['Chakra Inimii'] }, '')).toBe(false);
    expect(matchesCrystalFilters(values, 'Ametist', { chakra: ['Chakra Coroanei'], element: ['Foc'] }, '')).toBe(false);
    expect(matchesCrystalFilters(values, 'Ametist', { chakra: ['Chakra Coroanei'], element: ['Apă'] }, '')).toBe(true);
  });

  it('matches universal values against any selected option in that category', () => {
    const universal = getCrystalFilterValues({
      chakras: ['Toate chakrele'],
      element: ['Toate elementele'],
      zodiac: ['Toate zodiile'],
      planet: 'Jupiter',
      rarity: 'Comun',
    });

    expect(matchesCategory(universal.chakra, ['Chakra Gâtului'])).toBe(true);
    expect(matchesCategory(universal.element, ['Foc'])).toBe(true);
    expect(matchesCategory(universal.zodiac, ['Leu'])).toBe(true);
  });

  it('filters by search text ignoring diacritics and case', () => {
    expect(normalizeSearchText('  Săgetător ȘI Țară ')).toBe('sagetator si tara');
    expect(matchesCrystalFilters(values, 'Ametist', {}, 'AMET')).toBe(true);
    expect(matchesCrystalFilters(values, 'Ametist', {}, 'cuarț')).toBe(false);
  });

  it('counts unique active filters across categories', () => {
    expect(countActiveFilters({})).toBe(0);
    expect(countActiveFilters({ chakra: ['Chakra Coroanei', 'Chakra Coroanei'], element: ['Apă'] })).toBe(2);
  });
});

describe('crystal filter groups', () => {
  it('orders options naturally and counts universal matches', () => {
    const crystals = [
      getCrystalFilterValues({
        chakras: ['Chakra Coroanei', 'Chakra Rădăcinii'],
        element: ['Apă', 'Aer'],
        zodiac: ['Pești', 'Berbec'],
        planet: 'Jupiter',
        rarity: 'Comun',
      }),
      getCrystalFilterValues({
        chakras: ['Toate chakrele'],
        element: ['Toate elementele'],
        zodiac: ['Toate zodiile'],
        planet: 'Lună',
        rarity: 'Rar (calitate gemă)',
      }),
    ];

    const groups = Object.fromEntries(getFilterGroups(crystals).map((group) => [group.category, group]));

    expect(groups.chakra.label).toBe('Chakre');
    expect(groups.chakra.options.map((option) => option.value)).toEqual([
      'Chakra Rădăcinii',
      'Chakra Coroanei',
    ]);
    expect(groups.chakra.options.map((option) => option.count)).toEqual([2, 2]);
    expect(groups.element.options.map((option) => option.value)).toEqual(['Aer', 'Apă']);
    expect(groups.zodiac.options.map((option) => option.value)).toEqual(['Berbec', 'Pești']);
    expect(groups.planet.options.map((option) => option.value)).toEqual(['Lună', 'Jupiter']);
    expect(groups.rarity.options.map((option) => option.value)).toEqual(['Comun', 'Rar']);
    expect(groups.rarity.options.map((option) => option.count)).toEqual([1, 1]);
  });
});
