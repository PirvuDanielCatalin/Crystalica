// tests/unit/setup.ts
import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock Astro modules
vi.mock('astro:content', () => ({
  getCollection: vi.fn(),
}));

// Mock Clerk
vi.mock('@clerk/clerk-js', () => ({
  Clerk: vi.fn(),
}));

// Mock window.__crystalicaClerk
Object.defineProperty(window, '__crystalicaClerk', {
  value: null,
  writable: true,
  configurable: true,
});

Object.defineProperty(window, '__crystalicaClerkStatus', {
  value: 'ready',
  writable: true,
  configurable: true,
});

Object.defineProperty(window, '__crystalicaOpenSearch', {
  value: vi.fn(),
  writable: true,
  configurable: true,
});