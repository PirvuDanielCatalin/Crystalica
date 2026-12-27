import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  magazineShops,
  getMagazineShop,
  getOtherMagazineShop,
} from '../../../src/data/magazine';
import { iconPaths } from '../../../src/components/magazine/icon-paths';

const publicDir = path.resolve(process.cwd(), 'public');
const EXPECTED_SLUGS = ['stonemania', 'universul-cristalelor'];

function publicFileExists(src: string) {
  expect(src.startsWith('/')).toBe(true);
  const filePath = path.join(publicDir, src);
  return fs.existsSync(filePath) && fs.statSync(filePath).size > 0;
}

describe('magazine data', () => {
  it('contains exactly the two featured Bucharest shops', () => {
    expect(magazineShops).toHaveLength(2);
    expect(magazineShops.map((shop) => shop.slug)).toEqual(EXPECTED_SLUGS);
    expect(magazineShops.map((shop) => shop.name)).toEqual([
      'StoneMania',
      'Universul Cristalelor',
    ]);
  });

  it('has unique slugs and themes and resolves shops by slug', () => {
    const slugs = magazineShops.map((shop) => shop.slug);
    const themes = magazineShops.map((shop) => shop.theme);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(themes).size).toBe(themes.length);

    for (const shop of magazineShops) {
      expect(getMagazineShop(shop.slug)).toBe(shop);
      const other = getOtherMagazineShop(shop.slug);
      expect(other).toBeTruthy();
      expect(other?.slug).not.toBe(shop.slug);
    }
    expect(getMagazineShop('nu-exista')).toBeUndefined();
  });

  it.each(magazineShops.map((shop) => [shop.name, shop] as const))(
    '%s has complete promotional content, contact details and source links',
    (_name, shop) => {
      expect(shop.kicker.length).toBeGreaterThan(10);
      expect(shop.tagline.length).toBeGreaterThan(30);
      expect(shop.lead.length).toBeGreaterThan(40);
      expect(shop.story.length).toBeGreaterThanOrEqual(2);
      expect(shop.story.every((paragraph) => paragraph.length > 80)).toBe(true);
      expect(shop.storyTitle.length).toBeGreaterThan(10);
      expect(shop.established).toMatch(/^Din \d{4}$/);
      expect(shop.verified.length).toBeGreaterThan(0);

      expect(shop.panelLead.length).toBeGreaterThan(40);
      expect(shop.panelPoints.length).toBeGreaterThanOrEqual(3);
      expect(shop.highlights).toHaveLength(4);
      expect(shop.categories).toHaveLength(4);
      for (const item of [...shop.highlights, ...shop.categories]) {
        expect(item.title.length).toBeGreaterThan(5);
        expect(item.text.length).toBeGreaterThan(20);
        expect(Object.keys(iconPaths)).toContain(item.icon);
      }

      // Visit info
      expect(shop.visit.address).toMatch(/^Bd\. (Ion C\.|I\.C\.) Brătianu/);
      expect(shop.visit.address).toContain('Sector 3');
      expect(shop.visit.address).toContain('București');
      expect(shop.visit.addressShort).toMatch(/^Bd\. I\.C\. Brătianu \d+$/);
      expect(shop.visit.hours.length).toBeGreaterThanOrEqual(2);
      expect(shop.visit.hoursShort.length).toBeGreaterThan(5);
      expect(shop.visit.visitNote.length).toBeGreaterThan(20);
      expect(shop.visit.transport.length).toBeGreaterThanOrEqual(1);
      expect(shop.visit.website).toMatch(/^https:\/\//);
      expect(shop.visit.mapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\/search\//);
      expect(shop.visit.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
      expect(shop.visit.phones.length).toBeGreaterThanOrEqual(1);
      for (const phone of shop.visit.phones) {
        expect(phone.href).toMatch(/^tel:\+40\d{9}$/);
        expect(phone.display.replace(/\s/g, '')).toBe(phone.href.replace('tel:+40', '0'));
      }
      if (shop.visit.whatsapp) {
        expect(shop.visit.whatsapp.href).toMatch(/^https:\/\/wa\.me\/40\d{9}$/);
      }

      // Socials and sources
      expect(shop.socials.length).toBeGreaterThanOrEqual(4);
      for (const social of shop.socials) {
        expect(social.href).toMatch(/^https:\/\//);
        expect(social.handle.length).toBeGreaterThan(0);
        expect(Object.keys(iconPaths)).toContain(social.icon);
      }
      expect(shop.sources.length).toBeGreaterThanOrEqual(2);
      for (const source of shop.sources) {
        expect(source.href).toMatch(/^https:\/\//);
        expect(source.label.length).toBeGreaterThan(5);
      }
    },
  );

  it('uses verified details for StoneMania', () => {
    const shop = getMagazineShop('stonemania')!;
    expect(shop.visit.addressShort).toBe('Bd. I.C. Brătianu 12');
    expect(shop.visit.phones[0].display).toBe('0766 613 696');
    expect(shop.visit.email).toBe('contact@stonemania.ro');
    expect(shop.visit.website).toBe('https://www.stonemania.ro/');
    expect(shop.visit.hours).toEqual([
      { days: 'Luni – Vineri', hours: '09:00 – 20:00' },
      { days: 'Sâmbătă – Duminică', hours: '10:00 – 18:00' },
    ]);
    expect(shop.visit.secondLocation?.address).toBe('Bd. Carol I nr. 25, București');
    expect(shop.visit.secondLocation?.hours).toContain('09:00 – 17:00');
    expect(shop.visit.secondLocation?.hours).toContain('închis');
  });

  it('uses verified details for Universul Cristalelor', () => {
    const shop = getMagazineShop('universul-cristalelor')!;
    expect(shop.visit.addressShort).toBe('Bd. I.C. Brătianu 5');
    expect(shop.visit.phones.map((phone) => phone.display)).toEqual([
      '0799 879 911',
      '0725 542 038',
    ]);
    expect(shop.visit.email).toBe('office@universulcristalelor.ro');
    expect(shop.visit.website).toBe('https://universulcristalelor.ro/');
    expect(shop.visit.hours).toEqual([
      { days: 'Luni – Vineri', hours: '10:00 – 19:00' },
      { days: 'Sâmbătă', hours: '11:00 – 17:00' },
      { days: 'Duminică', hours: 'Închis' },
    ]);
  });

  it('references existing, non-empty image assets with declared dimensions', () => {
    for (const shop of magazineShops) {
      const images = [shop.logo, shop.heroImage, ...shop.gallery];
      expect(shop.gallery.length).toBeGreaterThanOrEqual(3);
      for (const image of images) {
        expect(publicFileExists(image.src)).toBe(true);
        expect(image.alt.length).toBeGreaterThan(8);
        expect(image.width).toBeGreaterThan(0);
        expect(image.height).toBeGreaterThan(0);
      }
      for (const image of shop.gallery) {
        expect(image.caption.length).toBeGreaterThan(8);
      }
    }
  });

  it('references existing shared styles and icons', () => {
    expect(iconPaths).toHaveProperty('pin');
    expect(iconPaths).toHaveProperty('whatsapp');
    expect(iconPaths).toHaveProperty('youtube');
    expect(fs.existsSync(path.resolve(process.cwd(), 'src/styles/magazine.css'))).toBe(true);
  });
});
