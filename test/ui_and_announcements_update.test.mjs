import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_ANNOUNCEMENTS as frontendAnnouncements } from '../src/data/announcementData.js';
import { getAllAnnouncements, getPublicAnnouncements } from '../server/src/services/announcementService.js';

test('UI and Announcements Updates Verification', async (t) => {
  await t.test('1. BrandLogo contains inverted prop and crisp contrast logic', () => {
    const brandLogoCode = fs.readFileSync(path.resolve('src/components/common/BrandLogo.jsx'), 'utf-8');
    assert.match(brandLogoCode, /inverted\s*=\s*false/);
    assert.match(brandLogoCode, /isDark\s*=\s*theme\s*===\s*'dark'\s*\|\|\s*inverted/);
    assert.match(brandLogoCode, /isDark\s*\?\s*'#ffffff'\s*:\s*'#0f172a'/);
  });

  await t.test('2. Footer and LoginPage pass inverted to BrandLogo for dark background visibility', () => {
    const footerCode = fs.readFileSync(path.resolve('src/components/common/Footer.jsx'), 'utf-8');
    assert.match(footerCode, /<BrandLogo[^>]*inverted/);

    const loginCode = fs.readFileSync(path.resolve('src/components/auth/LoginPage.jsx'), 'utf-8');
    assert.match(loginCode, /<BrandLogo[^>]*inverted/);
  });

  await t.test('3. HeroSection pill badge does not duplicate tagline', () => {
    const heroCode = fs.readFileSync(path.resolve('src/components/landing/HeroSection.jsx'), 'utf-8');
    assert.doesNotMatch(heroCode, /<span>Arise\. Learn\. Achieve\.<\/span>/);
    assert.match(heroCode, /<span>Verified Mentors • Doorstep Learning<\/span>/);
  });

  await t.test('4. LandingPage top AnnouncementBanner is removed', () => {
    const landingCode = fs.readFileSync(path.resolve('src/components/landing/LandingPage.jsx'), 'utf-8');
    assert.doesNotMatch(landingCode, /AnnouncementBanner/);
  });

  await t.test('5. Seed announcements are empty and under exclusive admin control', () => {
    assert.deepEqual(frontendAnnouncements, []);
    assert.deepEqual(getAllAnnouncements(), []);
    assert.deepEqual(getPublicAnnouncements(), []);
  });
});
