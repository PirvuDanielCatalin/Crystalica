// src/lib/games/crystal-data.ts
import { getCollection } from 'astro:content';
import type { CrystalData } from './types';

let cachedCrystals: CrystalData[] | null = null;

export async function getAllCrystals(): Promise<CrystalData[]> {
  if (cachedCrystals) return cachedCrystals;

  const crystals = await getCollection('crystals');
  cachedCrystals = crystals.map(c => ({
    name: c.data.name,
    slug: c.data.slug,
    chemicalFormula: c.data.chemicalFormula,
    hardness: c.data.hardness,
    crystalSystem: c.data.crystalSystem,
    chakras: c.data.chakras,
    zodiac: c.data.zodiac,
    planet: c.data.planet,
    element: c.data.element,
    origin: c.data.origin,
    rarity: c.data.rarity,
    color: c.data.color,
    properties: c.data.properties,
    otherNames: c.data.otherNames,
    description: c.data.description,
    history: c.data.history,
    healing: c.data.healing,
    uses: c.data.uses,
    care: c.data.care,
    combinations: c.data.combinations,
    affirmation: c.data.affirmation,
  }));
  return cachedCrystals;
}

export function getRandomCrystals(count: number, seed?: string): CrystalData[] {
  // This is a sync version that requires cachedCrystals to be populated first
  const crystals = cachedCrystals || [];
  if (crystals.length === 0) return [];
  
  const arr = [...crystals];
  let seedVal = seed ? hashString(seed) : Date.now();

  for (let i = arr.length - 1; i > 0; i--) {
    seedVal = (seedVal * 1664525 + 1013904223) % 4294967296;
    const j = Math.floor((seedVal / 4294967296) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}