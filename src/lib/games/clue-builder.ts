// src/lib/games/clue-builder.ts
import type { CrystalData } from './types';
import { normalizeAnswer } from './crossword';

export interface CrystalClue {
  clue: string;
  shortClue: string;
}

const MAX_FULL_CLUE = 190;
const MAX_SHORT_CLUE = 20;

const STOP_WORDS = new Set([
  'DE', 'DIN', 'CU', 'ȘI', 'SI', 'SAU', 'LA', 'PENTRU', 'PRIN', 'ÎN', 'IN',
  'PE', 'CA', 'CE', 'UN', 'O', 'ALE', 'AL', 'A', 'DUPĂ', 'DUPA', 'SUB',
  'PESTE', 'ÎNTRE', 'INTRE', 'FĂRĂ', 'FARA', 'SAU', 'ORI', 'CĂ', 'CA',
]);

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function cleanHint(value: string): string {
  return clean(value.replace(/\s*\([^)]*\)/g, ' '));
}

function stripTrailing(value: string): string {
  return value.replace(/[\s,;:.\-–—]+$/g, '').trim();
}

function dropTrailingStopWords(value: string): string {
  const words = stripTrailing(value).split(' ').filter(Boolean);
  while (
    words.length > 1 &&
    (STOP_WORDS.has(words[words.length - 1]) ||
      STOP_WORDS.has(normalizeAnswer(words[words.length - 1])))
  ) {
    words.pop();
  }
  return stripTrailing(words.join(' '));
}

function dropUnbalancedTail(value: string): string {
  let depth = 0;
  for (const character of value) {
    if (character === '(') depth += 1;
    else if (character === ')') depth = Math.max(0, depth - 1);
  }
  if (depth === 0) return value;
  const lastOpen = value.lastIndexOf('(');
  return lastOpen > 0 ? value.slice(0, lastOpen).trim() : value;
}

function firstSentence(value: string): string {
  const text = clean(value);
  if (!text) return '';
  const match = text.match(/^(.+?[.!?])(?:\s|$)/);
  if (match && match[1].length >= 20) return match[1];
  return text;
}

function truncate(value: string, max: number): string {
  const text = clean(value);
  if (text.length <= max) return dropUnbalancedTail(text);

  // Prefer a complete clause over a mid-sentence cut.
  const comma = text.indexOf(',', 60);
  if (comma > 0 && comma < max) {
    return dropUnbalancedTail(dropTrailingStopWords(text.slice(0, comma)));
  }

  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > Math.floor(max * 0.55) ? cut.slice(0, lastSpace) : cut;
  return `${dropUnbalancedTail(dropTrailingStopWords(base))}…`;
}

function shorten(value: string): string {
  let text = cleanHint(value).toUpperCase();
  if (!text) return '';

  // Long synonym lists ("Almandin, pirop, grossular") are clearer as the
  // first meaningful name than as an arbitrary truncation.
  const comma = text.indexOf(',');
  if (comma > 2) text = text.slice(0, comma);

  if (text.length > MAX_SHORT_CLUE) {
    const cut = text.slice(0, MAX_SHORT_CLUE);
    const lastSpace = cut.lastIndexOf(' ');
    text = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  }

  return dropTrailingStopWords(text);
}

function attributeCandidates(crystal: CrystalData): string[] {
  const candidates: string[] = [];
  const color = crystal.color?.[0];
  const hardness = crystal.hardness;
  const otherName = crystal.otherNames?.[0];
  const property = crystal.properties?.[0];
  const element = crystal.element?.[0];
  const chakra = crystal.chakras?.[0];
  const rarity = crystal.rarity;
  const system = crystal.crystalSystem;

  if (otherName) {
    const cleanedName = cleanHint(otherName);
    const first = cleanedName.split(',')[0].trim();
    if (first) candidates.push(first);
    if (first !== cleanedName) candidates.push(cleanedName);
  }
  if (color && hardness !== undefined) candidates.push(`${cleanHint(color)} ${hardness}`);
  if (color) candidates.push(cleanHint(color));
  if (property) candidates.push(cleanHint(property));
  if (element) candidates.push(cleanHint(element));
  if (chakra) candidates.push(cleanHint(chakra).replace(/^Chakra\s+/i, ''));
  if (rarity) candidates.push(cleanHint(rarity));
  if (system) candidates.push(cleanHint(system));

  return candidates;
}

export function buildCrystalClue(crystal: CrystalData): CrystalClue {
  const color = crystal.color?.[0];
  const hardness = crystal.hardness;
  const origin = crystal.origin?.[0];
  const otherName = crystal.otherNames?.[0];

  let clue = crystal.description
    ? truncate(firstSentence(crystal.description), 125)
    : '';

  if (!clue) {
    const parts: string[] = [];
    if (otherName) parts.push(`cunoscut și ca ${cleanHint(otherName)}`);
    if (color) parts.push(`culoare ${cleanHint(color).toLowerCase()}`);
    if (hardness !== undefined) parts.push(`duritate ${hardness}`);
    if (origin) parts.push(`origine ${cleanHint(origin)}`);
    clue = parts.length > 0
      ? `Cristal ${parts.join(', ')}.`
      : 'Cristal din enciclopedia Crystalica.';
  }

  const lowerClue = clue.toLowerCase();
  const hints: string[] = [];
  const colorHint = color ? cleanHint(color) : '';
  const originHint = origin ? cleanHint(origin) : '';
  if (colorHint && !lowerClue.includes(colorHint.toLowerCase())) {
    hints.push(colorHint.toLowerCase());
  }
  if (hardness !== undefined && !lowerClue.includes('duritate')) {
    hints.push(`duritate ${hardness}`);
  }
  if (
    hints.length < 2 &&
    originHint &&
    !lowerClue.includes(originHint.toLowerCase())
  ) {
    hints.push(`origine ${originHint}`);
  }

  if (hints.length > 0) {
    const suffix = ` (${hints.join(', ')})`;
    if (clue.length + suffix.length <= MAX_FULL_CLUE) {
      const wasTruncated = clue.endsWith('…');
      clue = `${clue.replace(/[.…]+$/, '')}${wasTruncated ? '…' : ''}${suffix}.`;
    }
  }

  clue = truncate(clue, MAX_FULL_CLUE);
  clue = dropUnbalancedTail(clue);

  const answer = normalizeAnswer(crystal.name);
  let shortClue = '';

  for (const candidate of attributeCandidates(crystal)) {
    const shortened = shorten(candidate);
    if (shortened && normalizeAnswer(shortened) !== answer) {
      shortClue = shortened;
      break;
    }
  }

  if (!shortClue) shortClue = 'CRISTAL';

  return { clue, shortClue };
}
