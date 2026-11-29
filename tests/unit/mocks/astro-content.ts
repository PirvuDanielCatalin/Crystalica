// tests/unit/mocks/astro-content.ts
import { vi } from 'vitest';

// Mock collection data
const mockCollectionData: Record<string, any[]> = {
  crystals: [],
};

export function setMockCrystals(crystals: any[]) {
  mockCollectionData.crystals = crystals;
}

export function getMockCrystals() {
  return mockCollectionData.crystals;
}

export async function getCollection(collectionName: string) {
  return mockCollectionData[collectionName] || [];
}

// Reset function for tests
export function resetMocks() {
  mockCollectionData.crystals = [];
}

export const defineCollection = vi.fn();
export const z = {
  string: () => ({ optional: () => ({}) }),
  number: () => ({ optional: () => ({}) }),
  array: () => ({ optional: () => ({}) }),
  enum: () => ({ optional: () => ({}) }),
  object: () => ({ optional: () => ({}) }),
};

// Ensure all exports are available
export default {
  getCollection,
  setMockCrystals,
  getMockCrystals,
  resetMocks,
  defineCollection,
  z,
};