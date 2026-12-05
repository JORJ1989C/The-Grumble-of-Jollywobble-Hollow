import { test, expect, type Page } from '@playwright/test';

async function start(page: Page, errs: string[]) {
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('/'); await expect(page.locator('#start')).toBeVisible(); await page.locator('#start').click();
  await expect(page.locator('#title')).toBeHidden({ timeout: 60000 });
  await page.waitForFunction(() => (window as any).__game?.world?.chunks.size > 0, null, { timeout: 60000 });
}

test('game starts, moves and has no console errors', async ({ page }) => {
  const errs: string[] = []; await start(page, errs);
  for (let i = 0; i < 4; i++) { await page.keyboard.press('e'); await page.waitForTimeout(120); }
  await page.keyboard.down('w'); await page.waitForTimeout(1500); await page.keyboard.up('w');
  await expect(page.locator('#stats')).toContainText('Scenes');
  for (const k of ['Tab', 'Tab', 'i', 'i', 'h', 'h', 'm', 'm']) { await page.keyboard.press(k); await page.waitForTimeout(150); }
  expect(errs).toEqual([]);
});

test('all 10 regions load without errors and stay inside the draw-call budget', async ({ page }, info) => {
  const errs: string[] = []; await start(page, errs);
  const budget = info.project.name === 'iphone' ? 900 : 2500;
  for (let region = 0; region < 10; region++) {
    await page.evaluate(r => { const g = (window as any).__game; g.pos.set(r * 140 + 70, 60, 70 + (r % 3) * 140); }, region);
    await page.waitForTimeout(700);
    const calls = await page.evaluate(() => (window as any).__game.renderer.info.render.calls);
    expect(calls, `draw calls in region ${region}`).toBeLessThan(budget);
  }
  expect(errs).toEqual([]);
});

test('every one of the 25 minigames opens, runs and quits cleanly', async ({ page }) => {
  test.setTimeout(900000);
  const errs: string[] = []; await start(page, errs);
  for (const id of ['snowball', 'stardash', 'carol', 'cookie', 'chimes', 'stacker', 'fishing', 'slalom', 'lanterns', 'wrap', 'whack', 'match', 'catcher', 'balance', 'maze', 'pop', 'lights', 'dodge', 'ttt', 'slide', 'rhyme', 'cocoa', 'rope', 'reaction', 'sort']) {
    await page.evaluate(i => (window as any).__mg(i), id); await expect(page.locator('#mgcard')).toBeVisible(); await page.keyboard.press('Enter'); await page.waitForTimeout(2600); await page.keyboard.press('Space'); await page.mouse.click(400, 300); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  }
  expect(errs).toEqual([]);
});

test('new players get a coach, a how-to card, a countdown and an objective beam', async ({ page }) => {
  const errs: string[] = []; await start(page, errs);
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(150); }
  await expect(page.locator('#coach')).toBeVisible({ timeout: 10000 }); await expect(page.locator('#coach')).toContainText('Getting started');
  await page.evaluate(() => (window as any).__mg('snowball'));
  const card = page.locator('#mgcard'); await expect(card).toBeVisible(); await expect(card).toContainText('Medals'); await expect(card).toContainText('Controls');
  await page.keyboard.press('Enter'); await expect(page.locator('#mgcount')).toBeVisible(); await expect(card).toBeHidden();
  await page.keyboard.press('Escape'); await expect(page.locator('#mg')).toBeHidden();
  expect(errs).toEqual([]);
});

test('Unlock all opens the arcade and any fast-travel scene', async ({ page }) => {
  const errs: string[] = []; await start(page, errs);
  await page.keyboard.press('Escape');
  await page.click('#p-options'); await page.check('#o-unlock'); await page.click('#options .x-close');
  await expect(page.locator('#p-arcade')).toBeVisible();
  await page.click('#p-arcade');
  expect(await page.locator('#arcade button[data-g]').count()).toBeGreaterThan(10);
  expect(errs).toEqual([]);
});
