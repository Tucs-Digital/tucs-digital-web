import type { Page } from "@playwright/test";

export async function choose(page: Page, field: string, option: string) {
  await page.getByRole("combobox", { name: field, exact: true }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

export async function setToggle(page: Page, label: string, checked: boolean) {
  const box = page.getByRole("checkbox", { name: label, exact: true });
  if (await box.getAttribute("aria-checked") !== String(checked)) await box.click();
}
