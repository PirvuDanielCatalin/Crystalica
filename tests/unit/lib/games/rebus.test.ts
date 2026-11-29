// tests/unit/lib/games/rebus.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { generateRebus, REBUS_DIFFICULTIES } from '@/lib/games/rebus-generator';
import type { CrystalData } from '@/lib/games/types';

describe('Rebus Game Logic', () => {
  const mockCrystals: CrystalData[] = [
    {
      name: 'Ametist',
      slug: 'ametist',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Violet', 'Purple'],
      chakras: ['Crown'],
      zodiac: ['Pisces'],
      properties: ['Calm', 'Intuition'],
      origin: ['Brazil'],
      rarity: 'Common',
    },
    {
      name: 'Cuarț',
      slug: 'cuart',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Clear', 'White'],
      chakras: ['All'],
      zodiac: ['All'],
      properties: ['Amplify', 'Clarity'],
      origin: ['Worldwide'],
      rarity: 'Common',
    },
    {
      name: 'Citrin',
      slug: 'citrin',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Yellow', 'Orange'],
      chakras: ['Solar Plexus'],
      zodiac: ['Leo'],
      properties: ['Abundance', 'Joy'],
      origin: ['Brazil'],
      rarity: 'Uncommon',
    },
    {
      name: 'Rubin',
      slug: 'rubin',
      chemicalFormula: 'Al2O3',
      hardness: 9,
      color: ['Red'],
      chakras: ['Root', 'Heart'],
      zodiac: ['Leo', 'Cancer'],
      properties: ['Passion', 'Vitality'],
      origin: ['Myanmar'],
      rarity: 'Rare',
    },
    {
      name: 'Smarald',
      slug: 'smarald',
      chemicalFormula: 'Be3Al2Si6O18',
      hardness: 7.5,
      color: ['Green'],
      chakras: ['Heart'],
      zodiac: ['Taurus', 'Gemini'],
      properties: ['Love', 'Wisdom'],
      origin: ['Colombia'],
      rarity: 'Rare',
    },
    {
      name: 'Topaz',
      slug: 'topaz',
      chemicalFormula: 'Al2SiO4(F,OH)2',
      hardness: 8,
      color: ['Blue', 'Yellow'],
      chakras: ['Throat'],
      zodiac: ['Sagittarius'],
      properties: ['Communication', 'Truth'],
      origin: ['Brazil'],
      rarity: 'Uncommon',
    },
    {
      name: 'Diamant',
      slug: 'diamant',
      chemicalFormula: 'C',
      hardness: 10,
      color: ['Clear'],
      chakras: ['Crown'],
      zodiac: ['Aries'],
      properties: ['Strength', 'Purity'],
      origin: ['Africa'],
      rarity: 'Rare',
    },
    {
      name: 'Lazurit',
      slug: 'lazurit',
      chemicalFormula: 'Na3Ca(Al3Si3)O12S',
      hardness: 5.5,
      color: ['Blue'],
      chakras: ['Third Eye'],
      zodiac: ['Sagittarius'],
      properties: ['Wisdom', 'Truth'],
      origin: ['Afghanistan'],
      rarity: 'Uncommon',
    },
    {
      name: 'Turmalină',
      slug: 'turmalina',
      chemicalFormula: 'Complex',
      hardness: 7.5,
      color: ['Pink', 'Green', 'Black'],
      chakras: ['Heart', 'Root'],
      zodiac: ['Libra'],
      properties: ['Protection', 'Balance'],
      origin: ['Brazil'],
      rarity: 'Common',
    },
    {
      name: 'Peridot',
      slug: 'peridot',
      chemicalFormula: 'Mg2SiO4',
      hardness: 6.5,
      color: ['Green'],
      chakras: ['Heart', 'Solar Plexus'],
      zodiac: ['Leo'],
      properties: ['Prosperity', 'Healing'],
      origin: ['USA'],
      rarity: 'Uncommon',
    },
    {
      name: 'Opal',
      slug: 'opal',
      chemicalFormula: 'SiO2·nH2O',
      hardness: 6,
      color: ['White', 'Multicolor'],
      chakras: ['All'],
      zodiac: ['Libra'],
      properties: ['Inspiration', 'Creativity'],
      origin: ['Australia'],
      rarity: 'Common',
    },
    {
      name: 'Granat',
      slug: 'granat',
      chemicalFormula: 'Complex',
      hardness: 7,
      color: ['Red', 'Green'],
      chakras: ['Root'],
      zodiac: ['Aquarius'],
      properties: ['Energy', 'Passion'],
      origin: ['India'],
      rarity: 'Common',
    },
    {
      name: 'Aventurină',
      slug: 'aventurina',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Green', 'Blue'],
      chakras: ['Heart'],
      zodiac: ['Aries'],
      properties: ['Luck', 'Opportunity'],
      origin: ['India'],
      rarity: 'Common',
    },
    {
      name: 'Hematit',
      slug: 'hematit',
      chemicalFormula: 'Fe2O3',
      hardness: 6,
      color: ['Silver', 'Black'],
      chakras: ['Root'],
      zodiac: ['Aries'],
      properties: ['Grounding', 'Protection'],
      origin: ['Brazil'],
      rarity: 'Common',
    },
    {
      name: 'Labradorită',
      slug: 'labradorita',
      chemicalFormula: 'Complex',
      hardness: 6.5,
      color: ['Blue', 'Green', 'Gold'],
      chakras: ['Third Eye', 'Throat'],
      zodiac: ['Leo'],
      properties: ['Intuition', 'Magic'],
      origin: ['Canada'],
      rarity: 'Uncommon',
    },
    {
      name: 'Malachită',
      slug: 'malachita',
      chemicalFormula: 'Cu2CO3(OH)2',
      hardness: 4,
      color: ['Green'],
      chakras: ['Heart', 'Solar Plexus'],
      zodiac: ['Scorpio'],
      properties: ['Transformation', 'Protection'],
      origin: ['Congo'],
      rarity: 'Common',
    },
  ];

  beforeEach(() => {
    vi.resetModules();
  });

  it('generateRebus returns correct row count per difficulty', () => {
    const easy = generateRebus(mockCrystals, 'easy');
    const medium = generateRebus(mockCrystals, 'medium');
    const hard = generateRebus(mockCrystals, 'hard');

    expect(easy.rows.length).toBeGreaterThanOrEqual(REBUS_DIFFICULTIES.easy.min);
    expect(easy.rows.length).toBeLessThanOrEqual(REBUS_DIFFICULTIES.easy.max);
    expect(medium.rows.length).toBeGreaterThanOrEqual(REBUS_DIFFICULTIES.medium.min);
    expect(medium.rows.length).toBeLessThanOrEqual(REBUS_DIFFICULTIES.medium.max);
    expect(hard.rows.length).toBeGreaterThanOrEqual(REBUS_DIFFICULTIES.hard.min);
    expect(hard.rows.length).toBeLessThanOrEqual(REBUS_DIFFICULTIES.hard.max);
  });

  it('each row has answer and clues from crystal data', () => {
    const rebus = generateRebus(mockCrystals, 'easy');
    rebus.rows.forEach(row => {
      expect(row.answer).toBeTruthy();
      expect(row.clues).toBeInstanceOf(Array);
      expect(row.clues.length).toBeGreaterThan(0);
      expect(row.crystalSlug).toBeTruthy();
    });
  });

  it('solution is acrostic of row answers', () => {
    const rebus = generateRebus(mockCrystals, 'easy');
    const acrostic = rebus.rows.map(r => r.answer[0].toUpperCase()).join('');
    expect(rebus.solution).toBe(acrostic);
  });

  it('rows reference valid crystal slugs', () => {
    const rebus = generateRebus(mockCrystals, 'easy');
    const validSlugs = new Set(mockCrystals.map(c => c.slug));
    rebus.rows.forEach(row => {
      expect(validSlugs).toContain(row.crystalSlug);
    });
  });

  it('clues are derived from crystal properties', () => {
    const rebus = generateRebus(mockCrystals, 'easy');
    rebus.rows.forEach(row => {
      const crystal = mockCrystals.find(c => c.slug === row.crystalSlug);
      expect(crystal).toBeTruthy();
      
      // Check that clues match the crystal's properties
      const clueText = row.clues.join(' ');
      if (crystal) {
        // At least one clue should match
        const hasMatchingClue = 
          (crystal.color?.[0] && clueText.includes(crystal.color[0])) ||
          (crystal.chakras?.[0] && clueText.includes(crystal.chakras[0])) ||
          (crystal.zodiac?.[0] && clueText.includes(crystal.zodiac[0])) ||
          (crystal.properties?.[0] && clueText.includes(crystal.properties[0])) ||
          clueText.includes(`Începe cu: ${crystal.name[0]}`);
        expect(hasMatchingClue).toBe(true);
      }
    });
  });

  it('no duplicate crystal slugs in rows', () => {
    const rebus = generateRebus(mockCrystals, 'easy');
    const slugs = rebus.rows.map(r => r.crystalSlug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it('difficulty is correctly stored', () => {
    const easy = generateRebus(mockCrystals, 'easy');
    const medium = generateRebus(mockCrystals, 'medium');
    const hard = generateRebus(mockCrystals, 'hard');
    
    expect(easy.difficulty).toBe('easy');
    expect(medium.difficulty).toBe('medium');
    expect(hard.difficulty).toBe('hard');
  });
});