import { test, expect } from '@playwright/test';
import { MOCK_MINDMAP, MOCK_USER } from '../fixtures/mockData';

test.describe('MindMap Flow', () => {
  test('should generate a mind map and interact with nodes', async ({ page }) => {
    // Set mock user cookie
    await page.context().addCookies([{
      name: '__MOCK_USER__',
      value: encodeURIComponent(JSON.stringify(MOCK_USER)),
      domain: 'localhost',
      path: '/'
    }]);

    await page.goto('/learn/mindmap');

    // Mock API response
    await page.route('**/api/mindmap', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_MINDMAP),
      });
    });

    // Enter topic
    const input = page.getByPlaceholder(/Enter an election topic/i);
    await input.fill('Electoral College');
    await page.getByRole('button', { name: /Generate/i }).click();

    // Assert React Flow canvas renders nodes
    const nodes = page.locator('.react-flow__node');
    await expect(nodes).toHaveCount(5);
    
    // Click a node
    await nodes.first().click();

    // Assert side panel text visible
    // Based on the NodeSidePanel.tsx (if it exists) or general UI
    await expect(page.locator('aside, .side-panel')).toBeVisible();
    await expect(page.getByText('Electoral College', { exact: true }).first()).toBeVisible();
  });
});
