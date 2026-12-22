import { expect, type Page, test } from '@playwright/test';

// Docsify's group id "1:N" is the Nth item of the second sidebar list, so "1:2" is Chapter 2.
const PAGE_2_1 = '/#/2-version-control/2.1-local-version-control';
const PAGE_9_1 = '/#/9-kubernetes-container-orchestration/9.1-kubectl-ref';

const chapter = (page: Page, n: number) => page.locator(`.sidebar-nav li.group:has(> p[data-group-id="1:${n}"])`);
const activeItem = (page: Page) => page.locator('.sidebar-nav li.active');

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(activeItem(page)).toBeAttached();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      localStorage.setItem('dark_mode', 'false');
      sessionStorage.setItem('seeded', '1');
    }
  });
});

test('a page with subpages folds from its chevron button', async ({ page }) => {
  await open(page, PAGE_2_1);
  const toggle = activeItem(page).locator('> .subgroup-toggle');
  const subpage = page.locator('.sidebar-nav a[href="#/2-version-control/2.1.1-git-basics"]');
  await expect(subpage).toBeVisible();
  await toggle.click();
  await expect(subpage).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(new RegExp(`${PAGE_2_1.slice(2)}$`));
  await toggle.press('Enter');
  await expect(subpage).toBeVisible();
});

test('moving into a folded chapter unfolds it to show the current page', async ({ page }) => {
  await open(page, PAGE_2_1);
  await chapter(page, 2).locator('> p').click();
  await expect(chapter(page, 2)).toHaveClass(/collapse/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/2\.1\.1-git-basics/);
  await expect(chapter(page, 2)).not.toHaveClass(/collapse/);
  await expect(activeItem(page)).toBeVisible();
});

test('folds survive a reload', async ({ page }) => {
  await open(page, '/');
  await chapter(page, 3).locator('> p').click();
  await page.reload();
  await expect(chapter(page, 3)).toHaveClass(/collapse/);
  await expect(chapter(page, 3).locator('.group-topic')).toHaveText('AI Engineering Overview');
  await expect(chapter(page, 1)).not.toHaveClass(/collapse/);
});

test('a deep link scrolls the sidebar to the current page', async ({ page }) => {
  await open(page, PAGE_9_1);
  await expect(activeItem(page).locator('> a')).toBeInViewport();
});

test('clicking a visible sidebar link does not move the sidebar', async ({ page }) => {
  await open(page, PAGE_9_1);
  const sidebar = page.locator('.sidebar');
  const scrollTop = () => sidebar.evaluate((el) => el.scrollTop);
  const before = await scrollTop();
  await page.locator('.sidebar-nav a[href="#/9-kubernetes-container-orchestration/9.2-volumes"]').click();
  await expect(activeItem(page).locator('> a')).toHaveText('9.2 - Volumes');
  await page.waitForTimeout(500);
  expect(await scrollTop()).toBe(before);
});

test('collapse all keeps the current page in view, expand all reopens everything', async ({ page }) => {
  await open(page, PAGE_9_1);
  await page.locator('[data-fold-all="collapse"]').click();
  await expect(chapter(page, 1)).toHaveClass(/collapse/);
  await expect(chapter(page, 9)).not.toHaveClass(/collapse/);
  await expect(activeItem(page)).toBeVisible();
  await page.locator('[data-fold-all="expand"]').click();
  await expect(page.locator('.sidebar-nav li.collapse')).toHaveCount(0);
});

test('the dark-mode switch does not cover the Chapter 1 title', async ({ page }) => {
  await open(page, '/');
  const title = await chapter(page, 1).locator('> p').boundingBox();
  const toggle = await page.locator('#dark_mode').boundingBox();
  expect(title && toggle).toBeTruthy();
  if (title && toggle) {
    expect(toggle.y + toggle.height).toBeLessThanOrEqual(title.y);
  }
});
