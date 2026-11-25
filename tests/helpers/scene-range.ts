import { expect, type Page } from "@playwright/test";

const railNames: Record<string, string> = { technology: "technology", process: "process", decision: "benefits" };

export function sceneRange(page: Page, id: string) {
  const pin = `.pin-spacer-tucs-${id}`;
  return page.locator(railNames[id] ? `${pin}, [data-scene-rail="${railNames[id]}"][data-native-stage]` : pin);
}

export async function readSceneRange(page: Page, id: string) {
  const range = sceneRange(page, id);
  await expect(range).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  return range.evaluate(el => {
    const rect = el.getBoundingClientRect();
    return {
      start: rect.top + scrollY - document.querySelector("header")!.offsetHeight,
      length: Math.round(rect.height - el.firstElementChild!.getBoundingClientRect().height),
    };
  });
}
