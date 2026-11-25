import { expect, type Locator, type Page } from "@playwright/test";

// A locator click scrolls elements into view. The sticky header is already on screen during a pin.
async function clickVisibleHeader(page: Page, control: Locator) {
  await expect(control).toBeInViewport();
  const box = (await control.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

export async function chooseTheme(page: Page, theme: "light" | "dark") {
  const control = page.getByRole("switch", { name: "Tema claro" });
  const checked = String(theme === "light");
  if (await control.getAttribute("aria-checked") !== checked) await clickVisibleHeader(page, control);
  await expect(control).toHaveAttribute("aria-checked", checked);
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}

export async function openServicesCatalog(page: Page, activate: (locator: Locator) => Promise<unknown> = link => clickVisibleHeader(page, link)) {
  const nav = page.getByRole("navigation", { name: "Principal" });
  await activate(nav.getByRole("button", { name: "Servicios", exact: true }));
  await activate(nav.getByRole("link", { name: "Ver todos los servicios", exact: true }));
}
