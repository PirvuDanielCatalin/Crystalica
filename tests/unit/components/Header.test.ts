// tests/unit/components/Header.test.ts
// Header.astro is an Astro component, so these tests combine:
// 1. source-contract assertions on the component markup/template and CSS, and
// 2. JSDOM execution of the component's real inline navigation script.
import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const rootDir = process.cwd();
const headerSource = fs.readFileSync(
  path.join(rootDir, 'src/components/layout/Header.astro'),
  'utf8',
);
const globalCss = fs.readFileSync(path.join(rootDir, 'src/styles/global.css'), 'utf8');

// Parse the navItems array declared in Header.astro's frontmatter.
function parseNavItems() {
  const match = headerSource.match(/const navItems = (\[[\s\S]*?\n\]);/);
  if (!match) throw new Error('Could not find navItems in Header.astro');
  return new Function(`return ${match[1]};`)() as Array<{
    href: string;
    label: string;
    description: string;
  }>;
}

function extractInlineScript() {
  const match = headerSource.match(/<script[^>]*is:inline[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error('Could not find the inline header script');
  return match[1];
}

const navItems = parseNavItems();

const EXPECTED_NAV = [
  { href: '/cristale', label: 'Cristale' },
  { href: '/jocuri', label: 'Jocuri' },
  { href: '/magazine', label: 'Magazine' },
];

function buildFixture(activeHref = '/magazine') {
  const desktopLinks = navItems
    .map((item) => {
      const active = item.href === activeHref;
      return `<a href="${item.href}" class="nav-link${active ? ' is-active' : ''}"${
        active ? ' aria-current="page"' : ''
      }>${item.label}</a>`;
    })
    .join('');

  const mobileLinks = navItems
    .map(
      (item, index) => `
        <a href="${item.href}" class="mobile-nav-link${item.href === activeHref ? ' is-active' : ''}">
          <span class="mobile-nav-link-index">${String(index + 1).padStart(2, '0')}</span>
          <span class="mobile-nav-link-copy"><strong>${item.label}</strong><small>${item.description}</small></span>
        </a>`,
    )
    .join('');

  return `
    <header class="header-primary" data-header-primary>
      <div class="header-primary-inner">
        <a href="/" class="logo">Crystalica</a>
        <nav class="header-nav" aria-label="Navigare principală">${desktopLinks}</nav>
        <div class="header-primary-actions">
          <button type="button" class="icon-btn" data-search-trigger aria-label="Caută cristale">Search</button>
          <button type="button" class="profile-menu-btn" data-profile-trigger aria-label="Conectare">Profile</button>
          <button type="button" class="nav-menu-toggle" data-nav-toggle aria-expanded="false" aria-controls="mobile-nav-panel" aria-label="Deschide meniul">Menu</button>
        </div>
      </div>
      <div class="mobile-nav-backdrop" data-nav-backdrop hidden></div>
      <nav id="mobile-nav-panel" class="mobile-nav-panel" data-nav-panel data-nav-menu hidden aria-label="Navigare mobilă">
        <div class="mobile-nav-links">${mobileLinks}</div>
        <button type="button" class="mobile-nav-action" data-search-trigger>Search</button>
        <button type="button" class="mobile-nav-action" data-mobile-account>
          <span data-mobile-account-label>Conectare</span>
        </button>
      </nav>
    </header>
    <div class="header-secondary" data-header-secondary hidden>
      <div class="secondary-search" data-secondary-search>
        <input class="secondary-search-input" data-secondary-search-input readonly />
      </div>
      <div class="header-secondary-auth" data-secondary-auth></div>
    </div>
  `;
}

function mountHeader(activeHref = '/magazine') {
  const dom = new JSDOM(`<!DOCTYPE html><html><body>${buildFixture(activeHref)}</body></html>`, {
    url: 'http://localhost/',
    pretendToBeVisual: true,
    runScripts: 'dangerously',
  });
  const { window } = dom;

  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;

  // The inline script is not inserted through innerHTML, so run it explicitly.
  window.eval(extractInlineScript());

  return { dom, window, document: window.document };
}

describe('Header component source', () => {
  it('declares nav items with Cristale, Jocuri and Magazine in order', () => {
    expect(navItems.map(({ href, label }) => ({ href, label }))).toEqual(EXPECTED_NAV);
    expect(navItems.every((item) => item.description.length > 5)).toBe(true);
  });

  it('marks the active section from Astro.url for both desktop and mobile navigation', () => {
    expect(headerSource).toContain('const isActive = (href: string) =>');
    expect(headerSource).toContain("'nav-link', { 'is-active': isActive(item.href) }");
    expect(headerSource).toContain('aria-current={isActive(item.href) ? \'page\' : undefined}');
    expect(headerSource).toContain(
      "'mobile-nav-link', { 'is-active': isActive(item.href) }",
    );
    // Both the desktop nav and the mobile panel render the same navItems list.
    expect(headerSource.match(/navItems\.map\(/g)).toHaveLength(2);
  });

  it('includes the accessible mobile toggle, hidden panel and backdrop', () => {
    expect(headerSource).toContain('class="nav-menu-toggle"');
    expect(headerSource).toContain('data-nav-toggle');
    expect(headerSource).toContain('aria-expanded="false"');
    expect(headerSource).toContain('aria-controls="mobile-nav-panel"');
    expect(headerSource).toContain('id="mobile-nav-panel"');
    expect(headerSource).toContain('data-nav-panel data-nav-menu hidden');
    expect(headerSource).toContain('class="mobile-nav-backdrop" data-nav-backdrop hidden');
    expect(headerSource).toContain('data-search-trigger');
    expect(headerSource).toContain('data-mobile-account');
  });

  it('keeps the secondary search bar and auth area', () => {
    expect(headerSource).toContain('class="header-secondary" data-header-secondary hidden');
    expect(headerSource).toContain('data-secondary-search');
    expect(headerSource).toContain('data-secondary-search-input readonly');
    expect(headerSource).toContain('data-secondary-auth');
    expect(headerSource).toContain('data-profile-trigger');
  });

  it('collapses desktop nav to a menu at phone widths in CSS', () => {
    // Desktop links are hidden by default and only shown from tablet up.
    expect(globalCss).toMatch(/\.header-primary \.header-nav \{\s*display: none;/);
    expect(globalCss).toMatch(
      /@media \(min-width: 768px\) \{[\s\S]*?\.header-primary \.header-nav \{\s*display: flex;/,
    );
    // The hamburger is hidden by default and shown inside the phone media query.
    expect(globalCss).toMatch(/\.nav-menu-toggle \{\s*display: none;/);
    expect(globalCss).toMatch(
      /@media \(max-width: 767px\) \{[\s\S]*?\.nav-menu-toggle \{\s*display: inline-flex;/,
    );
    // Secondary auth hides on phones so only the full-width search row remains.
    expect(globalCss).toMatch(
      /@media \(max-width: 767px\) \{[\s\S]*?\.header-secondary-auth \{\s*display: none;/,
    );
  });
});

describe('Header mobile menu behaviour', () => {
  const doms: JSDOM[] = [];

  afterEach(() => {
    doms.splice(0).forEach((dom) => dom.window.close());
  });

  it('opens the panel and backdrop and updates aria state', () => {
    const { dom, document } = mountHeader();
    doms.push(dom);

    const header = document.querySelector<HTMLElement>('[data-header-primary]')!;
    const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]')!;
    const panel = document.querySelector<HTMLElement>('[data-nav-panel]')!;
    const backdrop = document.querySelector<HTMLElement>('[data-nav-backdrop]')!;

    expect(panel.hidden).toBe(true);
    expect(backdrop.hidden).toBe(true);

    toggle.click();

    expect(header.classList.contains('nav-open')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Închide meniul');
    expect(panel.hidden).toBe(false);
    expect(backdrop.hidden).toBe(false);

    toggle.click();
    expect(header.classList.contains('nav-open')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Deschide meniul');
    expect(panel.hidden).toBe(true);
    expect(backdrop.hidden).toBe(true);
  });

  it('closes on Escape, backdrop click and link click, returning focus on Escape', () => {
    const { dom, window, document } = mountHeader();
    doms.push(dom);

    const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]')!;
    const panel = document.querySelector<HTMLElement>('[data-nav-panel]')!;
    const backdrop = document.querySelector<HTMLElement>('[data-nav-backdrop]')!;

    toggle.click();
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
    expect(panel.hidden).toBe(true);
    expect(backdrop.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);

    toggle.click();
    backdrop.click();
    expect(panel.hidden).toBe(true);
    expect(backdrop.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    toggle.click();
    panel.querySelector<HTMLAnchorElement>('a[href="/magazine"]')!.click();
    expect(panel.hidden).toBe(true);
    expect(backdrop.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('exposes a close helper and closes the menu when the search shortcut is used', () => {
    const { dom, window, document } = mountHeader();
    doms.push(dom);

    const openSearch = vi.fn();
    (window as any).__crystalicaOpenSearch = openSearch;

    const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]')!;
    const panel = document.querySelector<HTMLElement>('[data-nav-panel]')!;

    expect(typeof (window as any).__crystalicaCloseMobileNav).toBe('function');

    toggle.click();
    expect(panel.hidden).toBe(false);

    panel.querySelector<HTMLButtonElement>('[data-search-trigger]')!.click();
    expect(openSearch).toHaveBeenCalledTimes(1);
    expect(panel.hidden).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('forwards the mobile account shortcut to the primary profile button', () => {
    const { dom, window, document } = mountHeader();
    doms.push(dom);

    const profileBtn = document.querySelector<HTMLButtonElement>('[data-profile-trigger]')!;
    const profileClick = vi.fn();
    profileBtn.addEventListener('click', profileClick);

    document.querySelector<HTMLButtonElement>('[data-mobile-account]')!.click();
    expect(profileClick).toHaveBeenCalledTimes(1);

    // Guest label defaults to "Conectare".
    expect(document.querySelector('[data-mobile-account-label]')?.textContent).toBe('Conectare');
  });

  it('opens the Clerk sign-in popup immediately when Clerk is ready', () => {
    const { dom, window, document } = mountHeader();
    doms.push(dom);

    const clerk = {
      user: null,
      openSignIn: vi.fn(),
      openSignUp: vi.fn(),
      addListener: vi.fn(),
    };
    (window as any).__crystalicaClerk = clerk;
    (window as any).__crystalicaClerkStatus = 'ready';

    document.querySelector<HTMLButtonElement>('[data-profile-trigger]')!.click();
    expect(clerk.openSignIn).toHaveBeenCalledTimes(1);
  });

  it('waits for Clerk to finish initializing before opening sign-in from an early click', async () => {
    const { dom, window, document } = mountHeader();
    doms.push(dom);

    document.querySelector<HTMLButtonElement>('[data-profile-trigger]')!.click();

    const clerk = {
      user: null,
      openSignIn: vi.fn(),
      openSignUp: vi.fn(),
      addListener: vi.fn(),
    };
    (window as any).__crystalicaClerk = clerk;
    (window as any).__crystalicaClerkStatus = 'ready';

    await new Promise((resolve) => window.setTimeout(resolve, 150));

    expect(clerk.openSignIn).toHaveBeenCalledTimes(1);
  });

  it('keeps the secondary bar visible at the top of the page', () => {
    const { dom, document } = mountHeader();
    doms.push(dom);

    const secondary = document.querySelector<HTMLElement>('[data-header-secondary]')!;
    expect(secondary.hidden).toBe(false);
    expect(secondary.classList.contains('visible')).toBe(true);
  });
});
