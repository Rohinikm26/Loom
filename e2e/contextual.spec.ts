import { test, expect } from '@playwright/test';
import { MOCK_ARTICLES, MOCK_USER } from '../fixtures/mockData';

test.describe('Contextual Learning Flow', () => {
  test('should read an article and trigger progress tracking', async ({ page }) => {
    // Set mock user cookie
    await page.context().addCookies([{
      name: '__MOCK_USER__',
      value: encodeURIComponent(JSON.stringify(MOCK_USER)),
      domain: 'localhost',
      path: '/'
    }]);

    // Mock Firestore articles fetch
    await page.route('**/firestore.googleapis.com/**/articles**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          documents: MOCK_ARTICLES.map(a => ({
            name: `projects/test/databases/(default)/documents/articles/${a.id}`,
            fields: {
              title: { stringValue: a.title },
              topic: { stringValue: a.topic },
              difficulty: { stringValue: a.difficulty },
              body: { stringValue: a.body },
            }
          }))
        }),
      });
    });

    await page.goto('/learn/contextual');

    // Click on the first article
    const articleTitle = MOCK_ARTICLES[0].title;
    await page.getByRole('link', { name: articleTitle }).first().click();
    await expect(page).toHaveURL(new RegExp(`/learn/contextual\\?id=${MOCK_ARTICLES[0].id}`));

    // Scroll to the bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Assert "Test my understanding" CTA appears
    // The ArticleReader component should show this when intersection observer triggers
    await expect(page.getByRole('button', { name: /Test my understanding/i })).toBeVisible();

    // Verify progress indicator appears in UI
    await expect(page.getByText('100% Read')).toBeVisible({ timeout: 15000 });
  });
});
