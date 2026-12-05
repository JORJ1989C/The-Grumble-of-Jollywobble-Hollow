# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> all 10 regions load without errors and stay inside the draw-call budget
- Location: tests/e2e/smoke.spec.ts:19:1

# Error details

```
Error: draw calls in region 9

expect(received).toBeLessThan(expected)

Expected: < 900
Received:   904
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic:
    - generic: ★ 0/300 ● 0 Scenes 10/100 ⏱ 0:03
    - generic: Glimmermas Heights — Star Stair Landing · ★ 0/3
    - generic: "Act 1: The Grumble Wakes → head to Grumble's Lopsided Lair (Crooked Peak)"
  - status [ref=e3]: "Jollywobble Square: Festival crowds tip well: +25% coins."
  - dialog "Dialogue" [ref=e4]:
    - generic [ref=e5]: 📖 Narrator
    - text: High on the Crook, in a cave none could find, lived a Grumble of the grumpiest kind.
    - generic [ref=e6]: "[E] continue"
    - text: ▼
  - generic: ⬅ 1260 m
  - generic:
    - generic [ref=e8]:
      - button "JUMP" [ref=e9] [cursor=pointer]
      - button "Interact" [ref=e10] [cursor=pointer]: E
      - button "DASH" [ref=e11] [cursor=pointer]
      - button "Throw snowball" [ref=e12] [cursor=pointer]: SNOW
      - button "BARK" [ref=e13] [cursor=pointer]
    - generic [ref=e14]:
      - button "MENU" [ref=e15] [cursor=pointer]
      - button "MAP" [ref=e16] [cursor=pointer]
      - button "QUESTS" [ref=e17] [cursor=pointer]
      - button "PHOTO" [ref=e18] [cursor=pointer]
  - generic:
    - generic: ▲
    - text: 1260 m
```

# Test source

```ts
  1  | import { test, expect, type Page } from '@playwright/test';
  2  | 
  3  | async function start(page: Page, errs: string[]) {
  4  |   page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  5  |   await page.goto('/'); await expect(page.locator('#start')).toBeVisible(); await page.locator('#start').click();
  6  |   await expect(page.locator('#title')).toBeHidden({ timeout: 60000 });
  7  |   await page.waitForFunction(() => (window as any).__game?.world?.chunks.size > 0, null, { timeout: 60000 });
  8  | }
  9  | 
  10 | test('game starts, moves and has no console errors', async ({ page }) => {
  11 |   const errs: string[] = []; await start(page, errs);
  12 |   for (let i = 0; i < 4; i++) { await page.keyboard.press('e'); await page.waitForTimeout(120); }
  13 |   await page.keyboard.down('w'); await page.waitForTimeout(1500); await page.keyboard.up('w');
  14 |   await expect(page.locator('#stats')).toContainText('Scenes');
  15 |   for (const k of ['Tab', 'Tab', 'i', 'i', 'h', 'h', 'm', 'm']) { await page.keyboard.press(k); await page.waitForTimeout(150); }
  16 |   expect(errs).toEqual([]);
  17 | });
  18 | 
  19 | test('all 10 regions load without errors and stay inside the draw-call budget', async ({ page }, info) => {
  20 |   const errs: string[] = []; await start(page, errs);
  21 |   const budget = info.project.name === 'iphone' ? 900 : 2500;
  22 |   for (let region = 0; region < 10; region++) {
  23 |     await page.evaluate(r => { const g = (window as any).__game; g.pos.set(r * 140 + 70, 60, 70 + (r % 3) * 140); }, region);
  24 |     await page.waitForTimeout(700);
  25 |     const calls = await page.evaluate(() => (window as any).__game.renderer.info.render.calls);
> 26 |     expect(calls, `draw calls in region ${region}`).toBeLessThan(budget);
     |                                                     ^ Error: draw calls in region 9
  27 |   }
  28 |   expect(errs).toEqual([]);
  29 | });
  30 | 
  31 | test('every one of the 25 minigames opens, runs and quits cleanly', async ({ page }) => {
  32 |   test.setTimeout(900000);
  33 |   const errs: string[] = []; await start(page, errs);
  34 |   for (const id of ['snowball', 'stardash', 'carol', 'cookie', 'chimes', 'stacker', 'fishing', 'slalom', 'lanterns', 'wrap', 'whack', 'match', 'catcher', 'balance', 'maze', 'pop', 'lights', 'dodge', 'ttt', 'slide', 'rhyme', 'cocoa', 'rope', 'reaction', 'sort']) {
  35 |     await page.evaluate(i => (window as any).__mg(i), id); await expect(page.locator('#mgcard')).toBeVisible(); await page.keyboard.press('Enter'); await page.waitForTimeout(2600); await page.keyboard.press('Space'); await page.mouse.click(400, 300); await page.waitForTimeout(100); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  36 |   }
  37 |   expect(errs).toEqual([]);
  38 | });
  39 | 
  40 | test('new players get a coach, a how-to card, a countdown and an objective beam', async ({ page }) => {
  41 |   const errs: string[] = []; await start(page, errs);
  42 |   for (let i = 0; i < 6; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(150); }
  43 |   await expect(page.locator('#coach')).toBeVisible({ timeout: 10000 }); await expect(page.locator('#coach')).toContainText('Getting started');
  44 |   await page.evaluate(() => (window as any).__mg('snowball'));
  45 |   const card = page.locator('#mgcard'); await expect(card).toBeVisible(); await expect(card).toContainText('Medals'); await expect(card).toContainText('Controls');
  46 |   await page.keyboard.press('Enter'); await expect(page.locator('#mgcount')).toBeVisible(); await expect(card).toBeHidden();
  47 |   await page.keyboard.press('Escape'); await expect(page.locator('#mg')).toBeHidden();
  48 |   expect(errs).toEqual([]);
  49 | });
  50 | 
```