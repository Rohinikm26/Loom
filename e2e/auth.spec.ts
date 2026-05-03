import { test, expect } from '@playwright/test';
import { MOCK_USER } from '../fixtures/mockData';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
  });

  test('should sign in with Google and redirect to dashboard', async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__E2E__ = true;
    });
    await page.goto('/');
    
    // Wait for hydration to avoid "detached from DOM" errors
    await page.waitForLoadState('networkidle');

    // Intercept the sign-in button click
    const signInButton = page.getByRole('button', { name: /Sign in with Google/i });
    await expect(signInButton).toBeVisible();
    
    // Mock the Firebase sign-in popup/redirect
    await page.route('**/identitytoolkit.googleapis.com/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ localId: MOCK_USER.uid, email: MOCK_USER.email }),
      });
    });

    await signInButton.click();

    // Assert redirect or at least profile visible in sidebar
    await expect(page.getByText('Test Learner', { exact: true }).first()).toBeVisible({ timeout: 15000 });
  });
});
