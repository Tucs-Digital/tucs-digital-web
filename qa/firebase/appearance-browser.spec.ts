import { expect, test } from "@playwright/test";
import { Firestore } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { choose } from "./form-ui";

test("Apariencia: el tema publicado se aplica al visitante nuevo y no pisa su elección", async ({ page, browser, baseURL, request }) => {
  const projectId = "demo-tucs-projects", host = "127.0.0.1:8177", auth = "127.0.0.1:9177";
  expect(process.env.FIRESTORE_EMULATOR_HOST).toBe(host);
  expect(process.env.FIREBASE_AUTH_EMULATOR_HOST).toBe(auth);
  expect(process.env.GCLOUD_PROJECT).toBe(projectId);
  const email = `appearance-${randomUUID()}@example.invalid`, password = `demo-${randomUUID()}`;
  const registered = await fetch(`http://${auth}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  expect(registered.ok).toBe(true);
  const { localId } = await registered.json();
  const db = new Firestore({ projectId, host, ssl: false });
  const member = db.doc(`users/${localId}`), setting = db.doc("siteSettings/appearance");
  const endpoint = "/api/admin/apariencia";
  const origin = new URL(baseURL!).origin;
  const visitorContext = await browser.newContext({ baseURL, colorScheme: "dark" });
  const noScript = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    expect((await setting.get()).exists).toBe(false);
    await member.create({ role: "admin", active: true });
    expect((await request.post(endpoint, { headers: { Origin: origin }, data: { theme: "light", version: null } })).status()).toBe(401);
    expect((await request.post(endpoint, { headers: { Origin: "https://example.invalid" }, data: { theme: "light", version: null } })).status()).toBe(403);
    const visitor = await visitorContext.newPage();
    const plain = await noScript.newPage();
    await plain.goto("/servicios");
    await expect(plain.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.goto("/admin/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Ingresar al panel" }).click();
    await page.getByRole("link", { name: "Apariencia" }).click();
    await expect(page.getByRole("heading", { name: "Apariencia" })).toBeVisible();
    await expect(page.locator(".cms-workspace")).toHaveAttribute("data-theme", "light");
    const publish = async (name: "Claro" | "Oscuro") => {
      await choose(page, "Tema inicial", name);
      const saved = page.waitForResponse(res => res.url() === origin + endpoint && res.request().method() === "POST");
      await page.getByRole("button", { name: "Publicar tema" }).click();
      expect((await saved).status()).toBe(204);
      await expect(page.getByText(`Tema publicado: ${name}`)).toBeVisible();
    };
    await publish("Claro");
    expect((await page.request.post(endpoint, { headers: { Origin: origin }, data: { theme: "dark", version: null } })).status()).toBe(409);

    await plain.reload();
    await expect(plain.locator("html")).toHaveAttribute("data-theme", "light");
    await visitor.addInitScript(() => { if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("tucs-theme", "system");
      sessionStorage.setItem("seeded", "1");
    } });
    await visitor.goto("/servicios");
    await expect(visitor.locator("html")).toHaveAttribute("data-theme", "light");
    const toggle = visitor.getByRole("switch", { name: "Tema claro" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(visitor.locator("html")).toHaveAttribute("data-theme", "dark");
    await visitor.reload();
    await expect(toggle).not.toBeChecked();
    await expect(visitor.locator("html")).toHaveAttribute("data-theme", "dark");
    await toggle.click();
    await expect(toggle).toBeChecked();
    const evidence = process.env.TUCS_HEADER_EVIDENCE;
    if (evidence) {
      await mkdir(evidence, { recursive: true });
      await page.screenshot({ path: resolve(evidence, "apariencia_admin_publicada.png") });
    }
    await publish("Oscuro");
    await plain.reload();
    await expect(plain.locator("html")).toHaveAttribute("data-theme", "dark");
    await visitor.reload();
    await expect(visitor.locator("html")).toHaveAttribute("data-theme", "light");
  } finally {
    try {
      const cleanup = db.batch();
      cleanup.delete(member);
      cleanup.delete(setting);
      await cleanup.commit();
    } finally {
      await db.terminate();
      await visitorContext.close();
      await noScript.close();
    }
  }
});
