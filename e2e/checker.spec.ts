import { expect, test } from '@playwright/test';

test.describe('CIN & LLPIN Checker E2E', () => {
  test.beforeEach(async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/');
    expect(errors).toEqual([]);
  });

  test('handles empty and whitespace-only inputs cleanly', async ({ page }) => {
    await page.getByRole('button', { name: 'Check identifiers' }).click();
    await expect(page.getByRole('status')).toContainText('Paste at least one CIN or LLPIN');

    await page.getByLabel('Enter CINs and LLPINs').fill('   \n  \t \n  ');
    await expect(page.getByTestId('live-count')).toContainText('0 identifiers');
    await page.getByRole('button', { name: 'Check identifiers' }).click();
    await expect(page.getByRole('status')).toContainText('Only whitespace or blank lines');
  });

  test('loads sample mixed batch, validates, filters, expands, copies, and exports CSV', async ({
    page,
    context,
  }, testInfo) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});

    await page.getByRole('button', { name: 'Try sample data' }).click();

    await expect(page.getByTestId('stat-total')).toHaveText('11');
    await expect(page.getByTestId('stat-valid')).toHaveText('9');
    await expect(page.getByTestId('stat-invalid')).toHaveText('2');
    await expect(page.getByTestId('stat-companies')).toHaveText('8');
    await expect(page.getByTestId('stat-llps')).toHaveText('3');

    // Expand an LLPIN row on desktop or mobile and verify "Not encoded in LLPIN"
    const isMobile = testInfo.project.name.includes('mobile');
    if (isMobile) {
      await page.getByRole('button', { name: 'Inspect segments & details' }).nth(5).click();
      await expect(page.locator('#detail-mobile-6-AAC-4362').getByText('Not encoded in LLPIN').first()).toBeVisible();
    } else {
      await page.getByRole('button', { name: 'Inspect' }).nth(5).click();
      await expect(page.locator('#detail-desktop-6-AAC-4362').getByText('Not encoded in LLPIN').first()).toBeVisible();
    }

    // Filter to invalid results
    await page.getByRole('button', { name: /Invalid results/i }).click();
    await expect(page.getByText('X1234ABH2099ZZZ12345A').first()).toBeVisible();

    // Filter with search producing empty state
    await page.getByLabel('Search results').fill('zzzz-no-match-9999');
    await expect(page.getByText('No matching filtered results')).toBeVisible();
    await page.getByRole('button', { name: 'Reset filters' }).click();
    await expect(page.getByLabel('Search results')).toHaveValue('');

    // Copy action
    await page.getByRole('button', { name: 'Copy results' }).click();

    // CSV download verification
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('cin-llpin-validation-results.csv');

    // Expand CIN Anatomy disclosure
    await page.getByRole('button', { name: /CIN Anatomy/i }).click();
    await expect(page.getByRole('tab', { name: /17110/i })).toBeVisible();

    // Capture full-page screenshots for visual inspection
    await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1280, height: 800 });
    await page.screenshot({
      path: `screenshots/${isMobile ? 'mobile' : 'desktop'}-results.png`,
      fullPage: true,
    });
  });

  test('edits invalidate results and notices until the next check', async ({ page }) => {
    const check = page.getByRole('button', { name: 'Check identifiers' });
    const input = page.getByLabel('Enter CINs and LLPINs');
    await check.click();
    await input.fill('AAC-4362');
    await expect(page.getByRole('status')).toHaveCount(0);
    await check.click();
    await expect(page.getByTestId('stat-valid')).toHaveText('1');
    await input.fill('broken');
    await expect(page.getByTestId('stat-total')).toHaveCount(0);
    await expect(page.getByLabel('Search results')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Export CSV' })).toHaveCount(0);
    await check.click();
    await expect(page.getByTestId('stat-invalid')).toHaveText('1');
  });

  test('CIN tabs move focus and selection together', async ({ page }) => {
    await page.getByRole('button', { name: /CIN Anatomy/i }).click();
    await page.keyboard.press('Tab');
    const tabs = page.getByRole('tab');
    await expect(tabs.first()).toBeFocused();
    for (const [key, index] of [
      ['ArrowLeft', 5], ['ArrowRight', 0], ['End', 5], ['Home', 0], ['ArrowRight', 1],
    ] as const) {
      await page.keyboard.press(key);
      await expect(tabs.nth(index)).toBeFocused();
      await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', `cin-tab-${index}`);
    }
    await expect(page.getByRole('tabpanel')).toContainText('Industry Code');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('tabpanel')).toBeFocused();
  });

  test('verifies zero unintended horizontal overflow across mobile and desktop', async ({ page }) => {
    await page.getByRole('button', { name: 'Try sample data' }).click();

    await page.getByRole('button', { name: /CIN Anatomy/i }).click();
    for (const width of [320, 360, 390, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth + 1;
      });
      expect(overflow, `Horizontal overflow detected at ${width}px`).toBe(false);
    }
  });

  test('handles large batch of 1,000+ identifiers with pagination', async ({ page }) => {
    const lines: string[] = [];
    for (let i = 0; i < 1200; i += 1) {
      if (i % 2 === 0) lines.push(`U62013MH2023PTC${String(i).padStart(6, '0')}`);
      else lines.push(`AAC-${String(i % 10000).padStart(4, '0')}`);
    }
    await page.getByLabel('Enter CINs and LLPINs').fill(lines.join('\n'));
    await page.getByRole('button', { name: 'Check identifiers' }).click();

    await expect(page.getByTestId('stat-total')).toHaveText('1,200');
    await expect(page.getByText('Page 1 / 48')).toBeVisible();

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByText('Page 2 / 48')).toBeVisible();
  });

  test('shows clear multi-error diagnostics for broken CIN and clears cleanly', async ({ page }, testInfo) => {
    await page.getByLabel('Enter CINs and LLPINs').fill('X1234AZZ2099ZZZ12345A');
    await page.getByRole('button', { name: 'Check identifiers' }).click();

    await expect(page.getByTestId('stat-invalid')).toHaveText('1');
    await expect(page.getByRole('alert')).toContainText('Invalid listing indicator');
    await expect(page.getByRole('alert')).toContainText('future');

    if (testInfo.project.name.includes('desktop')) {
      await page.screenshot({ path: 'screenshots/desktop-errors.png', fullPage: true });
    }

    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.getByLabel('Enter CINs and LLPINs')).toHaveValue('');
  });
});
