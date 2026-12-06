// @ts-check
// Marcos montados sob demanda (pós-retrofit, 06 dez 2026). Opening a course
// builds every milestone's HTML but downloads no diagram module: a
// milestone's figures are drawn when it is first opened (sections.js
// hydrateMilestone). diagram-svg.js is the shared SVG helper the minimap,
// paths and capstone import statically, on every route, so it is not
// counted as a diagram module here.
const { test, expect } = require('@playwright/test');

const SLUG = 'system-design';
const MARCO = 'caso-pix-ponta-a-ponta';
const node = (page, id = MARCO) => page.locator(`.timeline-node[data-id="${id}"]`);

/** Diagram/walkthrough modules and the sprite downloaded by the page, in order. */
function watchModules(page) {
  /** @type {string[]} */
  const got = [];
  page.on('request', (req) => {
    const p = new URL(req.url()).pathname;
    if (/^\/(js\/courses\/(diagram|walkthrough)[^/]*\.js|assets\/icones\.svg)$/.test(p) && p !== '/js/courses/diagram-svg.js') got.push(p);
  });
  return got;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/learn');
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

test('opening a course downloads no diagram module; opening a milestone with a figure does', async ({ page }) => {
  const got = watchModules(page);
  await page.goto(`/#/learn/${SLUG}`);
  await expect(node(page)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(got, 'the course alone downloaded a diagram module').toEqual([]);
  // The figures are already in the page, static: title and textual description.
  await expect(node(page).locator('figure.diagrama').first()).toBeAttached();
  await expect(node(page).locator('figure.diagrama svg')).toHaveCount(0);

  await node(page).locator('.node-toggle').click();
  const fig = node(page).locator('figure.diagrama').first();
  await fig.scrollIntoViewIfNeeded();
  await expect(fig.locator('svg').first()).toBeVisible();
  expect(got).toContain('/js/courses/diagram.js');
});

test('closing and reopening a milestone neither downloads again nor duplicates a figure', async ({ page }) => {
  await page.goto(`/#/learn/${SLUG}`);
  const toggle = node(page).locator('.node-toggle');
  await toggle.click();
  const figs = node(page).locator('figure.diagrama, figure.walkthrough');
  const n = await figs.count();
  for (let i = 0; i < n; i++) {
    await figs.nth(i).scrollIntoViewIfNeeded();
    await expect(figs.nth(i).locator('svg').first()).toBeVisible();
  }
  await page.waitForLoadState('networkidle');
  const svgs = await node(page).locator('figure svg').count();

  const got = watchModules(page);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  for (let i = 0; i < n; i++) await figs.nth(i).scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  expect(got, 'reopening downloaded a module again').toEqual([]);
  await expect(node(page).locator('figure svg')).toHaveCount(svgs);
});

test('"Continuar" opens and draws the milestone it points to', async ({ page }) => {
  await page.evaluate(([slug, marco]) => {
    localStorage.setItem(`tr:lastvisited:${slug}`, marco);
  }, [SLUG, MARCO]);
  await page.goto(`/#/learn/${SLUG}`);
  await page.locator('.continue-btn').click();
  await expect(node(page).locator('.node-toggle')).toHaveAttribute('aria-expanded', 'true');
  const fig = node(page).locator('figure.diagrama').first();
  await fig.scrollIntoViewIfNeeded();
  await expect(fig.locator('svg').first()).toBeVisible();
});

test('a deep link to a milestone draws only that milestone', async ({ page }) => {
  await page.goto(`/#/learn/${SLUG}/${MARCO}`);
  await expect(node(page).locator('.node-toggle')).toHaveAttribute('aria-expanded', 'true');
  const fig = node(page).locator('figure.diagrama').first();
  await fig.scrollIntoViewIfNeeded();
  await expect(fig.locator('svg').first()).toBeVisible();
  // Another milestone with figures stays static until opened.
  const other = page.locator(`.timeline-node:not([data-id="${MARCO}"]):has(figure.diagrama)`).first();
  await expect(other.locator('figure.diagrama').first()).toBeAttached();
  await expect(other.locator('figure.diagrama svg')).toHaveCount(0);
});

test('when diagram.js fails to load, the opened figure keeps its title and description (C8)', async ({ page }) => {
  await page.route('**/js/courses/diagram.js', (route) => route.abort());
  await page.goto(`/#/learn/${SLUG}`);
  await node(page).locator('.node-toggle').click();
  const fig = node(page).locator('figure.diagrama').first();
  await fig.scrollIntoViewIfNeeded();
  await expect(fig).toBeVisible();
  await expect(fig.locator('figcaption')).not.toBeEmpty();
  await expect(fig.locator('details.diagrama-descricao')).toBeAttached();
  await expect(fig.locator('svg')).toHaveCount(0);
});
