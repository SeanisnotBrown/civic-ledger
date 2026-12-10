import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// P10 increment (f): /rankings on the flag-on build. Ranks and ties come from the ranking
// file, a filter never re-ranks, delegates are not ranked, and the page works with
// JavaScript off (every view stacked).

const RANK = JSON.parse(fs.readFileSync(fileURLToPath(new URL("../../data/rankings/attendance.json", import.meta.url)), "utf-8"));
const GRADES = JSON.parse(fs.readFileSync(fileURLToPath(new URL("../../data/grades/attendance.json", import.meta.url)), "utf-8"));
// R8 (owner, 2026-12-10): members the grade file marks with an exception label (not delegates,
// which have their own list) are not ranked. Read from the data, never typed in.
const EXCEPTION_IDS = Object.entries(GRADES.exceptions as Record<string, string>)
  .filter(([, reason]) => reason !== "delegate").map(([id]) => id);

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
  // R2 still applies to the members who remain: everyone at the edge rank, minus the R8 exception members.
  const inFile = Object.entries(RANK.chambers.house.members as Record<string, { rank: number }>)
    .filter(([id, m]) => m.rank === edge && !EXCEPTION_IDS.includes(id)).length;
  expect(ranks.filter((r) => r === edge).length).toBe(inFile);
});

test("R8: members with a grade exception label are not in the ranked lists; they are under Not ranked with their label", async ({ page }) => {
  await page.goto("/rankings");
  expect(EXCEPTION_IDS.length).toBeGreaterThan(0);
  const ranked = (RANK.chambers.house.members as Record<string, unknown>);
  expect(EXCEPTION_IDS.some((id) => id in ranked), "fixture: an exception member the file ranks").toBe(true);
  for (const id of EXCEPTION_IDS) {
    await expect(page.locator(`[data-body] a[href="/m/${id}/1"]`)).toHaveCount(0);
    const row = page.locator(`[data-not-ranked] a[href="/m/${id}/1"]`);
    await expect(row).toHaveCount(1);
    await expect(row.locator("xpath=ancestor::li").locator(".rk-reason")).toHaveText(GRADES.exception_label);
  }
  // Still out of the lists after a filter that would otherwise include them.
  for (const party of ["D", "R", "I"]) {
    await page.selectOption("#rk-party", party);
    for (const id of EXCEPTION_IDS) await expect(page.locator(`[data-body] a[href="/m/${id}/1"]`)).toHaveCount(0);
  }
  await page.selectOption("#rk-party", "");
  // Everyone who remains keeps the file's rank: nobody is renumbered, rank 1 is still rank 1.
  const rows = await page.locator('.rk-chamber[data-chamber="house"] [data-body] .rk-row').evaluateAll((lis) =>
    lis.map((li) => [li.querySelector("a")!.getAttribute("href")!.split("/")[2], parseInt(li.querySelector(".rk-rank")!.textContent!, 10)]));
  for (const [id, rank] of rows) expect(rank, id as string).toBe(RANK.chambers.house.members[id as string].rank);
  expect(rows.map(([id]) => id).filter((id) => EXCEPTION_IDS.includes(id as string))).toEqual([]);
  expect(Math.min(...rows.map(([, r]) => r as number))).toBe(1);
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
