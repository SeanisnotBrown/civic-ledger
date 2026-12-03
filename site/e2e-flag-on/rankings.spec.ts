import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// P10 increment (f): /rankings on the flag-on build. Ranks and ties come from the ranking
// file, a filter never re-ranks, delegates are not ranked, and the page works with
// JavaScript off (every view stacked).

const RANK = JSON.parse(fs.readFileSync(fileURLToPath(new URL("../../data/rankings/attendance.json", import.meta.url)), "utf-8"));

test("opens on the Attendance view; the other views say there is no data", async ({ page }) => {
  await page.goto("/rankings");
  await expect(page.locator(".rk-view:not([hidden])")).toHaveAttribute("data-view", "attendance");
  await page.locator('.rk-views a[data-view="overall"]').click();
  await expect(page.locator("#rk-overall .sl-none")).toBeVisible();
  await page.goto("/rankings#rk-consistency");
  await expect(page.locator(".rk-view:not([hidden])")).toHaveAttribute("data-view", "consistency");
});

test("every rank shown is the file's rank, before and after a filter", async ({ page }) => {
  await page.goto("/rankings");
  const check = async () => {
    const rows = await page.locator('.rk-chamber[data-chamber="house"] [data-body] .rk-row').evaluateAll((lis) =>
      lis.map((li) => [li.querySelector("a")!.getAttribute("href")!.split("/")[2], parseInt(li.querySelector(".rk-rank")!.textContent!, 10)]));
    expect(rows.length).toBeGreaterThan(0);
    for (const [id, rank] of rows) expect(rank, id as string).toBe(RANK.chambers.house.members[id as string].rank);
  };
  await check();
  await page.selectOption("#rk-party", "R");
  await check();
});

test("ties at the edge are kept: no rank is cut in two", async ({ page }) => {
  await page.goto("/rankings");
  const ranks = await page.locator('.rk-chamber[data-chamber="house"] [data-body] .rk-list').first()
    .locator(".rk-rank").evaluateAll((els) => els.map((e) => parseInt(e.textContent!, 10)));
  const edge = ranks[ranks.length - 1];
  const inFile = Object.values(RANK.chambers.house.members as Record<string, { rank: number }>).filter((m) => m.rank === edge).length;
  expect(ranks.filter((r) => r === edge).length).toBe(inFile);
});

test("non-voting delegates are listed as not ranked, never ranked", async ({ page }) => {
  await page.goto("/rankings");
  for (const id of RANK.chambers.house.excluded_delegates as string[]) {
    await expect(page.locator(`[data-body] a[href="/m/${id}/1"]`)).toHaveCount(0);
    await expect(page.locator(`[data-not-ranked] a[href="/m/${id}/1"]`)).toHaveCount(1);
  }
});

test("with JavaScript off every view is shown and the filters are hidden", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("/rankings");
  await expect(page.locator(".rk-view")).toHaveCount(6);
  for (const v of await page.locator(".rk-view").all()) await expect(v).toBeVisible();
  await expect(page.locator("[data-rk-filters]")).toBeHidden();
  await ctx.close();
});
