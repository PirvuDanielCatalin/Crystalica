export const FILTER_CATEGORIES = ['chakra', 'element', 'zodiac', 'planet', 'rarity'] as const;

export type FilterCategory = (typeof FILTER_CATEGORIES)[number];

export type FilterSelections = Record<FilterCategory, string[]>;

export interface CrystalFilterSource {
  chakras: string[];
  element: string[];
  zodiac: string[];
  planet?: string;
  rarity: string;
}

export type CrystalFilterValues = Record<FilterCategory, string[]>;

export interface FilterOption {
  value: string;
  count: number;
}

export interface FilterGroup {
  category: FilterCategory;
  label: string;
  options: FilterOption[];
}

export const ALL_FILTER_VALUE = '__all__';

export const FILTER_LABELS: Record<FilterCategory, string> = {
  chakra: 'Chakre',
  element: 'Element',
  zodiac: 'Zodii',
  planet: 'Planetă',
  rarity: 'Raritate',
};

export const FILTER_OPTION_ORDER: Record<FilterCategory, readonly string[]> = {
  chakra: [
    'Chakra Rădăcinii',
    'Chakra Sacrală',
    'Chakra Plexului Solar',
    'Chakra Inimii',
    'Chakra Gâtului',
    'Chakra Celului de-al Treilea Ochi',
    'Chakra Coroanei',
  ],
  element: ['Pământ', 'Aer', 'Foc', 'Apă', 'Metal'],
  zodiac: [
    'Berbec',
    'Taur',
    'Gemeni',
    'Rac',
    'Leu',
    'Fecioară',
    'Balanță',
    'Scorpion',
    'Săgetător',
    'Capricorn',
    'Vărsător',
    'Pești',
  ],
  planet: [
    'Soare',
    'Lună',
    'Mercur',
    'Venus',
    'Pământ',
    'Marte',
    'Jupiter',
    'Saturn',
    'Uranus',
    'Neptun',
    'Pluto',
  ],
  rarity: ['Comun', 'Moderat', 'Rar', 'Foarte rar'],
};

const stripParenthetical = (value: string): string =>
  value
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const unique = (values: string[]): string[] => [...new Set(values.filter(Boolean))];

const normalizeMultiValues = (rawValues: string[], allMarker: string): string[] => {
  const normalized: string[] = [];

  for (const rawValue of rawValues) {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      continue;
    }

    if (trimmed === allMarker) {
      return [ALL_FILTER_VALUE];
    }

    normalized.push(stripParenthetical(trimmed));
  }

  return unique(normalized);
};

export const normalizeChakraValues = (values: string[]): string[] =>
  normalizeMultiValues(values, 'Toate chakrele');

export const normalizeElementValues = (values: string[]): string[] =>
  normalizeMultiValues(values, 'Toate elementele');

export const normalizeZodiacValues = (values: string[]): string[] =>
  normalizeMultiValues(values, 'Toate zodiile');

export const normalizeRarityValue = (rarity: string): string[] =>
  unique(
    rarity
      .split('/')
      .map((part) => stripParenthetical(part))
      .filter(Boolean),
  );

export const normalizePlanetValue = (planet: string | undefined): string[] => {
  if (!planet) {
    return [];
  }

  const trimmed = planet.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed === 'Toate planetele') {
    return [ALL_FILTER_VALUE];
  }

  return [stripParenthetical(trimmed)];
};

export const getCrystalFilterValues = (source: CrystalFilterSource): CrystalFilterValues => ({
  chakra: normalizeChakraValues(source.chakras),
  element: normalizeElementValues(source.element),
  zodiac: normalizeZodiacValues(source.zodiac),
  planet: normalizePlanetValue(source.planet),
  rarity: normalizeRarityValue(source.rarity),
});

export const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[ăâ]/g, 'a')
    .replace(/î/g, 'i')
    .replace(/[șş]/g, 's')
    .replace(/[țţ]/g, 't')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export const matchesCategory = (values: string[], selected: string[]): boolean => {
  if (selected.length === 0) {
    return true;
  }

  if (values.includes(ALL_FILTER_VALUE)) {
    return true;
  }

  return selected.some((selection) => values.includes(selection));
};

export const matchesCrystalFilters = (
  values: CrystalFilterValues,
  name: string,
  selections: Partial<FilterSelections>,
  query = '',
): boolean => {
  const normalizedQuery = normalizeSearchText(query);
  if (normalizedQuery && !normalizeSearchText(name).includes(normalizedQuery)) {
    return false;
  }

  return FILTER_CATEGORIES.every((category) =>
    matchesCategory(values[category], selections[category] ?? []),
  );
};

export const countActiveFilters = (selections: Partial<FilterSelections>): number =>
  FILTER_CATEGORIES.reduce(
    (total, category) => total + new Set(selections[category] ?? []).size,
    0,
  );

export const getFilterGroups = (crystals: CrystalFilterValues[]): FilterGroup[] =>
  FILTER_CATEGORIES.map((category) => {
    const concreteValues = new Set<string>();

    for (const values of crystals) {
      for (const value of values[category]) {
        if (value !== ALL_FILTER_VALUE) {
          concreteValues.add(value);
        }
      }
    }

    const order = FILTER_OPTION_ORDER[category];
    const sortedValues = [...concreteValues].sort((a, b) => {
      const indexA = order.indexOf(a);
      const indexB = order.indexOf(b);

      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }
      if (indexA !== -1) {
        return -1;
      }
      if (indexB !== -1) {
        return 1;
      }

      return a.localeCompare(b, 'ro');
    });

    return {
      category,
      label: FILTER_LABELS[category],
      options: sortedValues.map((value) => ({
        value,
        count: crystals.filter((values) => matchesCategory(values[category], [value])).length,
      })),
    };
  });
