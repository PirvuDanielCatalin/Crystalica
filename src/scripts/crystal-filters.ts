import {
  FILTER_CATEGORIES,
  countActiveFilters,
  matchesCrystalFilters,
  type CrystalFilterValues,
  type FilterCategory,
  type FilterSelections,
} from '../lib/crystal-filters';

interface FilterCard {
  element: HTMLElement;
  values: CrystalFilterValues;
  name: string;
}

const createEmptySelections = (): FilterSelections => ({
  chakra: [],
  element: [],
  zodiac: [],
  planet: [],
  rarity: [],
});

export function initCrystalFilters(): void {
  const root = document.querySelector<HTMLElement>('[data-crystal-filters]');
  if (!root) {
    return;
  }

  const toggle = root.querySelector<HTMLButtonElement>('[data-filters-toggle]');
  const panel = root.querySelector<HTMLElement>('[data-filters-panel]');
  const resetButton = root.querySelector<HTMLButtonElement>('[data-filters-reset]');
  const badge = root.querySelector<HTMLElement>('[data-filters-badge]');
  const checkboxes = Array.from(
    root.querySelectorAll<HTMLInputElement>('input[data-filter-category][data-filter-value]'),
  );

  const cardElements = Array.from(
    document.querySelectorAll<HTMLElement>('[data-crystal-card]'),
  );

  const cards: FilterCard[] = cardElements.map((element) => {
    let values = createEmptySelections();

    try {
      const parsed = JSON.parse(element.dataset.filterValues || '{}');
      values = {
        chakra: Array.isArray(parsed.chakra) ? parsed.chakra : [],
        element: Array.isArray(parsed.element) ? parsed.element : [],
        zodiac: Array.isArray(parsed.zodiac) ? parsed.zodiac : [],
        planet: Array.isArray(parsed.planet) ? parsed.planet : [],
        rarity: Array.isArray(parsed.rarity) ? parsed.rarity : [],
      };
    } catch (error) {
      console.error('CrystalFilters: invalid filter data', error);
    }

    return {
      element,
      values,
      name: element.dataset.name || '',
    };
  });

  const groupElements = Array.from(document.querySelectorAll<HTMLElement>('.az-group'));
  const letterElements = Array.from(document.querySelectorAll<HTMLElement>('.az-letter'));
  const navElement = document.querySelector<HTMLElement>('.az-nav');
  const emptyState = document.querySelector<HTMLElement>('[data-crystals-empty]');
  const countElement = document.querySelector<HTMLElement>('[data-crystals-count]');
  const searchInput = document.querySelector<HTMLInputElement>('.search-page .search-field');
  const initialCountText = countElement?.textContent?.trim() || '';

  const selected = new Set<string>();
  let query = searchInput?.value || '';

  const getSelections = (): FilterSelections => {
    const selections = createEmptySelections();

    for (const key of selected) {
      const separatorIndex = key.indexOf(':');
      const category = key.slice(0, separatorIndex) as FilterCategory;
      const value = key.slice(separatorIndex + 1);

      if (FILTER_CATEGORIES.includes(category)) {
        selections[category].push(value);
      }
    }

    return selections;
  };

  const applyFilters = (): void => {
    const selections = getSelections();
    const activeFilters = countActiveFilters(selections);
    let visibleCount = 0;

    for (const card of cards) {
      const matches = matchesCrystalFilters(card.values, card.name, selections, query);
      card.element.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    }

    for (const group of groupElements) {
      const groupHasVisibleCards = Array.from(
        group.querySelectorAll<HTMLElement>('[data-crystal-card]'),
      ).some((card) => !card.hidden);
      group.hidden = !groupHasVisibleCards;

      const letter = group.id.replace(/^group-/, '');
      const letterElement = letterElements.find(
        (element) => element.getAttribute('href') === `#group-${letter}`,
      );
      if (letterElement) {
        letterElement.hidden = !groupHasVisibleCards;
      }
    }

    const hasVisibleLetters = letterElements.some((element) => !element.hidden);
    if (navElement) {
      navElement.hidden = !hasVisibleLetters;
    }

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }

    if (countElement) {
      const isFiltered = Boolean(query.trim()) || activeFilters > 0;
      countElement.textContent = isFiltered
        ? `${visibleCount} ${visibleCount === 1 ? 'cristal găsit' : 'cristale găsite'}`
        : initialCountText;
    }

    if (badge) {
      badge.textContent = String(activeFilters);
      badge.hidden = activeFilters === 0;
    }

    if (resetButton) {
      resetButton.hidden = activeFilters === 0;
    }
  };

  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      panel.hidden = isOpen;
    });
  }

  for (const checkbox of checkboxes) {
    checkbox.addEventListener('change', () => {
      const category = checkbox.dataset.filterCategory;
      const value = checkbox.dataset.filterValue;

      if (!category || !value) {
        return;
      }

      const key = `${category}:${value}`;
      if (checkbox.checked) {
        selected.add(key);
      } else {
        selected.delete(key);
      }

      applyFilters();
    });
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      selected.clear();
      for (const checkbox of checkboxes) {
        checkbox.checked = false;
      }
      applyFilters();
    });
  }

  document.addEventListener('crystal-search-change', (event) => {
    const customEvent = event as CustomEvent<{ query?: string }>;
    query = customEvent.detail?.query || '';
    applyFilters();
  });

  applyFilters();
}
