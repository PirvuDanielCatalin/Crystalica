// src/lib/games/integrame-generator.ts
import type { CrystalData } from './types';

export const INTEGRAME_DIFFICULTIES = {
  easy: { w: 10, h: 10 },
  medium: { w: 15, h: 20 },
  hard: { w: 20, h: 30 },
} as const;

export type IntegrameDifficulty = keyof typeof INTEGRAME_DIFFICULTIES;

export interface Cell {
  x: number;
  y: number;
  color: string;
  crystalSlug: string;
  revealed: boolean;
}

export interface IntegrameGrid {
  width: number;
  height: number;
  cells: Cell[];
  solution: Cell[];
  difficulty: IntegrameDifficulty;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}

function colorDistance(c1: [number, number, number], c2: [number, number, number]): number {
  return Math.sqrt(
    Math.pow(c1[0] - c2[0], 2) +
    Math.pow(c1[1] - c2[1], 2) +
    Math.pow(c1[2] - c2[2], 2)
  );
}

function getCrystalColor(crystal: CrystalData): string {
  // Map known crystal colors to hex
  const colorMap: Record<string, string> = {
    'alb': '#FFFFFF', 'albastru': '#3498DB', 'roz': '#FF69B4', 'roșu': '#E74C3C',
    'verde': '#2ECC71', 'galben': '#FFD700', 'portocaliu': '#E67E22', 'violet': '#9B59B6',
    'maro': '#8B4513', 'negru': '#2C3E50', 'gri': '#95A5A6', 'transparent': '#FFFFFF',
    'auriu': '#FFD700', 'argintiu': '#C0C0C0', 'incolor': '#FFFFFF', 'multicolor': '#FF6B6B',
  };

  const colorName = crystal.color?.[0]?.toLowerCase() || 'transparent';
  for (const [key, hex] of Object.entries(colorMap)) {
    if (colorName.includes(key)) return hex;
  }
  return '#95A5A6'; // default gray
}

function createPatternGrid(width: number, height: number, colors: string[]): Cell[] {
  const cells: Cell[] = [];
  const colorRgb = colors.map(hexToRgb);

  // Create a pattern (diagonal stripes, checkerboard, or random noise)
  const patternType = Math.floor(Math.random() * 3);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let colorIndex = 0;

      switch (patternType) {
        case 0: // Diagonal stripes
          colorIndex = (x + y) % colors.length;
          break;
        case 1: // Checkerboard
          colorIndex = (Math.floor(x / 2) + Math.floor(y / 2)) % colors.length;
          break;
        case 2: // Concentric rectangles
          const dist = Math.min(x, y, width - 1 - x, height - 1 - y);
          colorIndex = dist % colors.length;
          break;
      }

      const crystalSlug = colors[colorIndex];
      cells.push({
        x,
        y,
        color: colors[colorIndex],
        crystalSlug,
        revealed: false,
      });
    }
  }

  return cells;
}

export function generateIntegrameGrid(crystals: CrystalData[], difficulty: IntegrameDifficulty): IntegrameGrid {
  const { w: width, h: height } = INTEGRAME_DIFFICULTIES[difficulty];

  // Get distinct colors from crystals
  const crystalColors = [...new Set(crystals.map(getCrystalColor))];
  const selectedColors = crystalColors.slice(0, Math.min(5, crystalColors.length));

  // If not enough colors, add some defaults
  const defaultColors = ['#9B59B6', '#3498DB', '#2ECC71', '#E74C3C', '#FFD700', '#E67E22', '#FFFFFF', '#2C3E50'];
  const allColors = [...new Set([...selectedColors, ...defaultColors])].slice(0, 6);

  const cells = createPatternGrid(width, height, allColors);
  const solution = cells.map(c => ({ ...c, revealed: true }));

  return {
    width,
    height,
    cells,
    solution,
    difficulty,
  };
}