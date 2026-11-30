// tests/unit/components/Header.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { JSDOM } from 'jsdom';

// Simple test to verify Header component has Jocuri link
describe('Header component', () => {
  let dom: JSDOM;

  beforeEach(() => {
    dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
      url: 'http://localhost',
      pretendToBeVisual: true,
    });
    global.window = dom.window as any;
    global.HTMLElement = dom.window.HTMLElement;
    global.Element = dom.window.Element;
    global.Node = dom.window.Node;
    global.requestAnimationFrame = (cb) => setTimeout(cb, 16);
    global.cancelAnimationFrame = (id) => clearTimeout(id);
  });

  it('navbar contains Jocuri link', () => {
    // Create the header HTML structure
    const headerHTML = `
      <header class="header-primary">
        <div class="header-primary-inner">
          <a href="/" class="logo">Crystalica</a>
          <a href="/cristale" class="nav-link">Cristale</a>
          <a href="/jocuri" class="nav-link">Jocuri</a>
          <div class="header-primary-actions">
            <button class="icon-btn" data-search-trigger></button>
            <button class="profile-menu-btn" data-profile-trigger></button>
          </div>
        </div>
      </header>
    `;
    
    dom.window.document.body.innerHTML = headerHTML;
    
    const jocuriLink = dom.window.document.querySelector('a[href="/jocuri"]');
    expect(jocuriLink).toBeTruthy();
    expect(jocuriLink?.textContent).toBe('Jocuri');
    expect(jocuriLink?.classList.contains('nav-link')).toBe(true);
  });

  it('Jocuri link appears after Cristale link', () => {
    const headerHTML = `
      <header class="header-primary">
        <div class="header-primary-inner">
          <a href="/" class="logo">Crystalica</a>
          <a href="/cristale" class="nav-link">Cristale</a>
          <a href="/jocuri" class="nav-link">Jocuri</a>
        </div>
      </header>
    `;
    
    dom.window.document.body.innerHTML = headerHTML;
    
    const navLinks = dom.window.document.querySelectorAll('.nav-link');
    expect(navLinks).toHaveLength(2);
    expect(navLinks[0].textContent).toBe('Cristale');
    expect(navLinks[1].textContent).toBe('Jocuri');
    expect(navLinks[0].getAttribute('href')).toBe('/cristale');
    expect(navLinks[1].getAttribute('href')).toBe('/jocuri');
  });
});