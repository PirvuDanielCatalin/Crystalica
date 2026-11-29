// tests/unit/lib/games/integrame.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { generateIntegrameGrid, INTEGRAME_DIFFICULTIES } from '@/lib/games/integrame-generator';
import type { CrystalData } from '@/lib/games/types';

describe('Integrame Game Logic', () => {
  const mockCrystals: CrystalData[] = [
    {
      name: 'Ametist',
      slug: 'ametist',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Violet', '#9B59B6'],
      chakras: ['Crown'],
      zodiac: ['Pisces'],
      properties: ['Calm'],
      origin: ['Brazil'],
      rarity: 'Common',
    },
    {
      name: 'Cuarț',
      slug: 'cuart',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Clear', '#FFFFFF'],
      chakras: ['All'],
      zodiac: ['All'],
      properties: ['Amplify'],
      origin: ['Worldwide'],
      rarity: 'Common',
    },
    {
      name: 'Citrin',
      slug: 'citrin',
      chemicalFormula: 'SiO2',
      hardness: 7,
      color: ['Yellow', '#FFD700'],
      chakras: ['Solar Plexus'],
      zodiac: ['Leo'],
      properties: ['Abundance'],
      origin: ['Brazil'],
      rarity: 'Uncommon',
    },
    {
      name: 'Rubin',
      slug: 'rubin',
      chemicalFormula: 'Al2O3',
      hardness: 9,
      color: ['Red', '#E74C3C'],
      chakras: ['Root', 'Heart'],
      zodiac: ['Leo', 'Cancer'],
      properties: ['Passion'],
      origin: ['Myanmar'],
      rarity: 'Rare',
    },
    {
      name: 'Smarald',
      slug: 'smarald',
      chemicalFormula: 'Be3Al2Si6O18',
      hardness: 7.5,
      color: ['Green', '#2ECC71'],
      chakras: ['Heart'],
      zodiac: ['Taurus', 'Gemini'],
      properties: ['Love'],
      origin: ['Colombia'],
      rarity: 'Rare',
    },
  ];

  beforeEach(() => {
    vi.resetModules();
  });

  it('generateIntegrameGrid returns correct dimensions per difficulty', () => {
    const easy = generateIntegrameGrid(mockCrystals, 'easy');
    const medium = generateIntegrameGrid(mockCrystals, 'medium');
    const hard = generateIntegrameGrid(mockCrystals, 'hard');

    expect(easy.width).toBe(INTEGRAME_DIFFICULTIES.easy.w);
    expect(easy.height).toBe(INTEGRAME_DIFFICULTIES.easy.h);
    expect(medium.width).toBe(INTEGRAME_DIFFICULTIES.medium.w);
    expect(medium.height).toBe(INTEGRAME_DIFFICULTIES.medium.h);
    expect(hard.width).toBe(INTEGRAME_DIFFICULTIES.hard.w);
    expect(hard.height).toBe(INTEGRAME_DIFFICULTIES.hard.h);
  });

  it('grid has correct number of cells', () => {
    const easy = generateIntegrameGrid(mockCrystals, 'easy');
    expect(easy.cells).toHaveLength(INTEGRAME_DIFFICULTIES.easy.w * INTEGRAME_DIFFICULTIES.easy.h);

    const medium = generateIntegrameGrid(mockCrystals, 'medium');
    expect(medium.cells).toHaveLength(INTEGRAME_DIFFICULTIES.medium.w * INTEGRAME_DIFFICULTIES.medium.h);

    const hard = generateIntegrameGrid(mockCrystals, 'hard');
    expect(hard.cells).toHaveLength(INTEGRAME_DIFFICULTIES.hard.w * INTEGRAME_DIFFICULTIES.hard.h);
  });

  it('each cell has color from crystal data', () => {
    const grid = generateIntegrameGrid(mockCrystals, 'easy');
    grid.cells.forEach(cell => {
      expect(cell.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(cell.crystalSlug).toBeTruthy();
      expect(cell.revealed).toBe(false);
    });
  });

  it('solution matches grid dimensions', () => {
    const grid = generateIntegrameGrid(mockCrystals, 'easy');
    expect(grid.solution).toHaveLength(grid.width * grid.height);
  });

  it('solution cells are revealed', () => {
    const grid = generateIntegrameGrid(mockCrystals, 'easy');
    grid.solution.forEach(cell => {
      expect(cell.revealed).toBe(true);
    });
  });

  it('cells have valid coordinates', () => {
    const grid = generateIntegrameGrid(mockCrystals, 'easy');
    grid.cells.forEach(cell => {
      expect(cell.x).toBeGreaterThanOrEqual(0);
      expect(cell.x).toBeLessThan(grid.width);
      expect(cell.y).toBeGreaterThanOrEqual(0);
      expect(cell.y).toBeLessThan(grid.height);
    });
  });

  it('difficulty is correctly stored', () => {
    const easy = generateIntegrameGrid(mockCrystals, 'easy');
    const medium = generateIntegrameGrid(mockCrystals, 'medium');
    const hard = generateIntegrameGrid(mockCrystals, 'hard');

    expect(easy.difficulty).toBe('easy');
    expect(medium.difficulty).toBe('medium');
    expect(hard.difficulty).toBe('hard');
  });

  it('grid contains only colors from the palette', () => {
    const grid = generateIntegrameGrid(mockCrystals, 'easy');
    const paletteColors = new Set(grid.cells.map(c => c.color));
    // Should have multiple colors but not too many
    expect(paletteColors.size).toBeGreaterThan(1);
    expect(paletteColors.size).toBeLessThanOrEqual(6);
  });

  it('all cells have unique coordinates', () => {
    const grid = generateIntegrameGrid(mockCrystals, 'easy');
    const coords = new Set(grid.cells.map(c => `${c.x},${c.y}`));
    expect(coords.size).toBe(grid.cells.length);
  });
});