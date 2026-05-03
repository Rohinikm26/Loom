import { test, expect } from '@playwright/test';
import { MOCK_SYNC_RESPONSE, MOCK_USER } from '../fixtures/mockData';

test.describe('Dashboard Flow', () => {
  test('should sync progress to Google Sheets', async ({ page }) => {
    // Set mock user cookie
    await page.context().addCookies([{
      name: '__MOCK_USER__',
      value: encodeURIComponent(JSON.stringify(MOCK_USER)),
      domain: 'localhost',
      path: '/'
    }]);

    await page.goto('/dashboard');

    // Mock Sync API
    await page.route('**/api/sync-sheets', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_SYNC_RESPONSE),
      });
    });

    // Click Sync button
    const syncButton = page.getByRole('button', { name: /Sync to Sheets/i });
    await syncButton.click();

    // Assert "Last synced" timestamp updates
    // It should show some date/time text now
    await expect(page.getByText(/Last synced:/i)).toBeVisible();
  });
});
