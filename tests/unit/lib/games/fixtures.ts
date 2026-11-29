// tests/unit/lib/games/fixtures.ts
import type { CrystalData } from '@/lib/games/types';

/**
 * Deterministic crystal fixture used by generator tests. Names are single
 * words so they are valid crossword answers; descriptions never contain the
 * answer, matching the real content collection.
 */
export const TEST_CRYSTAL_NAMES = [
  'Actinolit', 'Acvamarin', 'Adamit', 'Aerinit', 'Afghanit', 'Agat',
  'Albit', 'Alexandrit', 'Amazonit', 'Ametist', 'Ametrin', 'Anapait',
  'Anatase', 'Ancestralit', 'Angelit', 'Apatit', 'Apofilit', 'Aragonit',
  'Argint', 'Astrofilit', 'Atacamit', 'Atlantisit', 'Aur', 'Auricalcit',
  'Auripigment', 'Aventurin', 'Axinit', 'Azeztulit', 'Azurit', 'Baritină',
  'Bastnäsit', 'Bazalt', 'Beril', 'Berillonit', 'Bismut', 'Boracit',
  'Brazilianit', 'Brochantit', 'Bronzit', 'Brookit', 'Brucit', 'Calcedonie',
  'Calcit', 'Calcopirită', 'Carneol', 'Carolit', 'Cavansit', 'Celestit',
  'Ceruzit', 'Charoit', 'Chiastolit', 'Chihlimbar', 'Cinabru', 'Cintamani',
  'Citrin', 'Clinozoisit', 'Cobaltit', 'Cobaltocalcit', 'Conicalcit', 'Copal',
  'Coral', 'Creedit', 'Crisocolă', 'Crisopraz', 'Crocoit', 'Cromdiopsid',
  'Cuarț', 'Cuprit', 'Cupru', 'Danburit', 'Datolit', 'Diamant',
  'Diaspor', 'Dioptaz', 'Dolomit', 'Dravit', 'Dumortierit', 'Egirin',
  'Enstatit', 'Epidot', 'Eudialit', 'Feldspat', 'Fenacit', 'Feroaxinit',
  'Fluorit', 'Fosfosiderit', 'Fosile', 'Fuchsit', 'Fulgurit', 'Galenă',
  'Garnierit', 'Gaspeit', 'Gibbsit', 'Gips', 'Goethit', 'Granat',
  'Grandidierit', 'Hackmanit', 'Halit', 'Hanksit', 'Heliodor', 'Heliotrop',
  'Hematit', 'Hemimorfit', 'Herderit', 'Heulandit', 'Hialit', 'Hiddenit',
  'Hipersten', 'Howlit', 'Iolit', 'Iowait', 'Jadeit', 'Jais',
  'Jasp', 'Kianit', 'Kornerupin', 'Kunzit', 'Labradorit', 'Larimar',
  'Larvikit', 'Lawsonit', 'Lazulit', 'Lepidolit', 'Limonit', 'Magnetit',
  'Magnezit', 'Malachit', 'Mangan', 'Melinit', 'Menilit', 'Merlinit',
  'Meteorit', 'Mică', 'Moldavit', 'Molibdenit', 'Morganit', 'Muscovit',
  'Natrolit', 'Nefrit',
];

const COLORS = ['Verde', 'Albastru', 'Violet', 'Roșu', 'Galben', 'Roz'];
const PROPERTIES = ['Claritate', 'Echilibru', 'Energie', 'Protecție', 'Armonie'];
const ORIGINS = ['Brazilia', 'India', 'Madagascar', 'Namibia', 'Canada'];
const ELEMENTS = ['Aer', 'Apă', 'Foc', 'Pământ'];
const SYSTEMS = ['Cubic', 'Hexagonal', 'Monoclinic', 'Trigonal'];

export function createTestCrystals(count = TEST_CRYSTAL_NAMES.length): CrystalData[] {
  return TEST_CRYSTAL_NAMES.slice(0, count).map((name, index) => ({
    name,
    slug: `crystal-${index + 1}`,
    chemicalFormula: 'SiO2',
    hardness: 5 + (index % 5),
    crystalSystem: SYSTEMS[index % SYSTEMS.length],
    chakras: [`Chakra ${(index % 7) + 1}`],
    zodiac: ['Berbec'],
    element: [ELEMENTS[index % ELEMENTS.length]],
    origin: [ORIGINS[index % ORIGINS.length]],
    rarity: index % 3 === 0 ? 'Rar' : 'Comun',
    color: [COLORS[index % COLORS.length]],
    properties: [PROPERTIES[index % PROPERTIES.length]],
    otherNames: [`Sinonim ${index + 1}`],
    description: `Mineral folosit în bijuterii și colecții, cu aspect caracteristic și duritate medie.`,
  }));
}
