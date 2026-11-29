// tests/unit/lib/games/quiz.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { generateQuizQuestions, QUIZ_DIFFICULTIES } from '@/lib/games/quiz-generator';
import type { CrystalData } from '@/lib/games/types';

describe('Quiz Game Logic', () => {
  const mockCrystals: CrystalData[] = [
    {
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
    {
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
    {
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
    {
      name: 'Rubin',
      slug: 'rubin',
      chemicalFormula: 'Al2O3',
      hardness: 9,
      crystalSystem: 'Trigonal',
      chakras: ['Root', 'Heart'],
      zodiac: ['Leo', 'Cancer'],
      planet: 'Mars',
      element: ['Fire'],
      origin: ['Myanmar', 'Thailand'],
      rarity: 'Rare',
      color: ['Red'],
      properties: ['Passion', 'Vitality'],
      otherNames: ['Ruby'],
      description: 'Red corundum',
      history: 'King of gems',
      healing: 'Energy',
      uses: ['Jewelry', 'Laser'],
      care: 'Ultrasonic safe',
      combinations: ['Diamond', 'Clear Quartz'],
      affirmation: 'I am passionate',
    },
    {
      name: 'Smarald',
      slug: 'smarald',
      chemicalFormula: 'Be3Al2Si6O18',
      hardness: 7.5,
      crystalSystem: 'Hexagonal',
      chakras: ['Heart'],
      zodiac: ['Taurus', 'Gemini'],
      planet: 'Mercury',
      element: ['Earth'],
      origin: ['Colombia', 'Zambia'],
      rarity: 'Rare',
      color: ['Green'],
      properties: ['Love', 'Wisdom'],
      otherNames: ['Emerald'],
      description: 'Green beryl',
      history: 'Cleopatra favorite',
      healing: 'Heart healing',
      uses: ['Jewelry', 'Collection'],
      care: 'Avoid heat',
      combinations: ['Diamond', 'Rose Quartz'],
      affirmation: 'I am loving',
    },
  ];

  beforeEach(() => {
    vi.resetModules();
  });

  it('generateQuizQuestions returns correct count per difficulty', () => {
    expect(generateQuizQuestions(mockCrystals, QUIZ_DIFFICULTIES.easy)).toHaveLength(10);
    expect(generateQuizQuestions(mockCrystals, QUIZ_DIFFICULTIES.medium)).toHaveLength(15);
    expect(generateQuizQuestions(mockCrystals, QUIZ_DIFFICULTIES.hard)).toHaveLength(20);
  });

  it('each question has 4 options with 1 correct', () => {
    const questions = generateQuizQuestions(mockCrystals, 5);
    questions.forEach(q => {
      expect(q.options).toHaveLength(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.question).toBeTruthy();
    });
  });

  it('questions cover different crystal properties', () => {
    const questions = generateQuizQuestions(mockCrystals, 10);
    const types = new Set(questions.map(q => q.type));
    expect(types.size).toBeGreaterThan(1);
  });

  it('each question has unique id', () => {
    const questions = generateQuizQuestions(mockCrystals, 10);
    const ids = questions.map(q => q.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('question types are valid', () => {
    const questions = generateQuizQuestions(mockCrystals, 10);
    const validTypes = ['formula', 'hardness', 'color', 'chakra', 'zodiac', 'property', 'rarity', 'origin'];
    questions.forEach(q => {
      expect(validTypes).toContain(q.type);
    });
  });

  it('correct answer is among the options', () => {
    const questions = generateQuizQuestions(mockCrystals, 10);
    questions.forEach(q => {
      expect(q.options[q.correctIndex]).toBeTruthy();
    });
  });

  it('questions reference valid crystal slugs', () => {
    const questions = generateQuizQuestions(mockCrystals, 10);
    const validSlugs = new Set(mockCrystals.map(c => c.slug));
    questions.forEach(q => {
      expect(validSlugs).toContain(q.crystalSlug);
    });
  });
});