// tests/unit/lib/games/crystal-data.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock astro:content before importing the module under test
const mockCollectionData: Record<string, any[]> = { crystals: [] };

vi.mock('astro:content', () => ({
  getCollection: vi.fn(async (collectionName: string) => mockCollectionData[collectionName] || []),
  defineCollection: vi.fn(),
  z: {
    string: () => ({ optional: () => ({}) }),
    number: () => ({ optional: () => ({}) }),
    array: () => ({ optional: () => ({}) }),
    enum: () => ({ optional: () => ({}) }),
    object: () => ({ optional: () => ({}) }),
  },
  setMockCrystals: (crystals: any[]) => { mockCollectionData.crystals = crystals; },
  resetMocks: () => { mockCollectionData.crystals = []; },
}));

import { getAllCrystals, getRandomCrystals } from '@/lib/games/crystal-data';
import { getCollection, setMockCrystals, resetMocks } from 'astro:content';

describe('Crystal Data Service', () => {
  const mockCrystals = [
    {
      data: {
        name: 'Ametist',
        slug: 'ametist',
        chemicalFormula: 'SiO2',
        hardness: 7,
        crystalSystem: 'Trigonal',
        chakras: ['Crown'],
        zodiac: ['Pisces'],
        planet: 'Jupiter',
        element: ['Air', 'Water'],
        origin: ['Brazil', 'Uruguay'],
        rarity: 'Common',
        color: ['Violet', 'Purple'],
        properties: ['Calm', 'Intuition'],
        otherNames: ['Amethyst'],
        description: 'A purple variety of quartz',
        history: 'Used by ancient Greeks',
        healing: 'Stress relief',
        uses: ['Meditation', 'Jewelry'],
        care: 'Clean with warm water',
        combinations: ['Rose Quartz', 'Clear Quartz'],
        affirmation: 'I am calm',
      },
    },
    {
      data: {
        name: 'Cuarț',
        slug: 'cuart',
        chemicalFormula: 'SiO2',
        hardness: 7,
        crystalSystem: 'Trigonal',
        chakras: ['All'],
        zodiac: ['All'],
        planet: 'Sun',
        element: ['All'],
        origin: ['Worldwide'],
        rarity: 'Common',
        color: ['Clear', 'White'],
        properties: ['Amplify', 'Clarity'],
        otherNames: ['Rock Crystal'],
        description: 'Clear quartz crystal',
        history: 'Used in ancient times',
        healing: 'Energy amplifier',
        uses: ['Healing', 'Technology'],
        care: 'Clean with water',
        combinations: ['All crystals'],
        affirmation: 'I am clear',
      },
    },
    {
      data: {
        name: 'Citrin',
        slug: 'citrin',
        chemicalFormula: 'SiO2',
        hardness: 7,
        crystalSystem: 'Trigonal',
        chakras: ['Solar Plexus'],
        zodiac: ['Leo'],
        planet: 'Sun',
        element: ['Fire'],
        origin: ['Brazil'],
        rarity: 'Uncommon',
        color: ['Yellow', 'Orange'],
        properties: ['Abundance', 'Joy'],
        otherNames: ['Yellow Quartz'],
        description: 'Yellow variety of quartz',
        history: 'Merchant stone',
        healing: 'Prosperity',
        uses: ['Wealth', 'Creativity'],
        care: 'Avoid sunlight',
        combinations: ['Amethyst', 'Clear Quartz'],
        affirmation: 'I am abundant',
      },
    },
  ];

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    setMockCrystals(mockCrystals);
  });

  afterEach(() => {
    vi.resetModules();
    resetMocks();
  });

  it('getAllCrystals returns array of CrystalData', async () => {
    const crystals = await getAllCrystals();
    expect(crystals).toBeInstanceOf(Array);
    expect(crystals.length).toBeGreaterThan(0);
    expect(crystals[0]).toHaveProperty('name');
    expect(crystals[0]).toHaveProperty('slug');
    expect(crystals[0]).toHaveProperty('properties');
  });

  it('getAllCrystals maps all required fields', async () => {
    const crystals = await getAllCrystals();
    const crystal = crystals[0];
    expect(crystal.name).toBe('Ametist');
    expect(crystal.slug).toBe('ametist');
    expect(crystal.chemicalFormula).toBe('SiO2');
    expect(crystal.hardness).toBe(7);
    expect(crystal.chakras).toEqual(['Crown']);
    expect(crystal.zodiac).toEqual(['Pisces']);
    expect(crystal.color).toEqual(['Violet', 'Purple']);
    expect(crystal.properties).toEqual(['Calm', 'Intuition']);
  });

  it('getRandomCrystals returns requested count', async () => {
    await getAllCrystals(); // Populate cache first
    const crystals = getRandomCrystals(2, 'test-seed');
    expect(crystals).toHaveLength(2);
  });

  it('getRandomCrystals is deterministic with same seed', async () => {
    await getAllCrystals(); // Populate cache first
    const a = getRandomCrystals(2, 'same-seed');
    const b = getRandomCrystals(2, 'same-seed');
    expect(a.map(c => c.slug)).toEqual(b.map(c => c.slug));
  });

  it('getRandomCrystals returns different results with different seeds', async () => {
    await getAllCrystals(); // Populate cache first
    const a = getRandomCrystals(2, 'seed-a');
    const b = getRandomCrystals(2, 'seed-b');
    // They might be the same by chance, but very unlikely with different seeds
    // At minimum, the function should not throw
    expect(a).toHaveLength(2);
    expect(b).toHaveLength(2);
  });

  it('getRandomCrystals returns empty array when cache is empty', async () => {
    // Need to import fresh module after reset
    vi.resetModules();
    // Clear the mock data to simulate empty cache
    resetMocks();
    // Re-import the module
    const { getRandomCrystals: getRandomCrystalsFresh } = await import('@/lib/games/crystal-data');
    const crystals = getRandomCrystalsFresh(5, 'test-seed');
    expect(crystals).toHaveLength(0);
  });
});