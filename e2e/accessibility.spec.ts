import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  '/',
  '/dashboard',
  '/learn/contextual',
  '/learn/puzzle',
  '/learn/mindmap',
];

test.describe('Accessibility Audits', () => {
  for (const path of pages) {
    test(`should have no critical violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      
      // Wait for the page to be ready
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveTitle(/Loom/);
      
      // Inject axe and run scan
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      // We only care about critical and serious violations for this test
      const criticalViolations = accessibilityScanResults.violations.filter(
        v => v.impact === 'critical' || v.impact === 'serious'
      );

      if (criticalViolations.length > 0) {
        console.log(`ACCESSIBILITY VIOLATIONS ON ${path}:`, JSON.stringify(criticalViolations, null, 2));
      }

      expect(criticalViolations).toHaveLength(0);
    });
  }
});
