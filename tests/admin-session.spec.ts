import { expect, test } from "@playwright/test";

// Todos estos rechazos deben ocurrir antes de inicializar Admin o consultar Firebase.
test("la API privada no revela sesión ni acepta un rol/identidad provistos por el navegador", async ({ request, baseURL }) => {
  const url = "/api/admin/session";
  const anonymous = await request.get(url);
  expect(anonymous.status()).toBe(401);
  expect(anonymous.headers()["cache-control"]).toContain("no-store");
  const admin = await request.get("/api/admin/access");
  expect(admin.status()).toBe(401);
  expect(admin.headers()["cache-control"]).toContain("no-store");
  const forgedRole = await request.post(url, { headers: { Origin: baseURL! }, data: { uid: "untrusted", role: "admin" } });
  expect(forgedRole.status()).toBe(401);
  expect(forgedRole.headers()["set-cookie"]).toBeUndefined();
});

test("el panel exige login y una credencial rechazada no abre una sesión", async ({ page, request }) => {
  const attempt = await request.get("/admin", { maxRedirects: 0 });
  expect(attempt.status()).toBe(307);
  expect(attempt.headers().location).toBe("/admin/login");
  await page.goto("/admin/login");
  await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
  // Interceptar todo Identity Toolkit: nunca autenticar una cuenta real en E2E.
  await page.route("https://identitytoolkit.googleapis.com/**", route => route.fulfill({
    status: 400, contentType: "application/json", body: JSON.stringify({ error: { message: "INVALID_LOGIN_CREDENTIALS" } }),
  }));
  await page.getByLabel("Correo electrónico").fill("fixture@example.invalid");
  await page.getByLabel("Contraseña").fill("fixture-only");
  await page.getByRole("button", { name: "Ingresar al panel" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("No se pudo iniciar sesión");
  await expect(page.getByLabel("Contraseña")).toHaveValue("");
  expect((await page.context().cookies()).some(c => c.name.endsWith("tucs-session"))).toBe(false);
});

test("mutaciones de sesión exigen el mismo Origin; logout sólo expira la cookie local", async ({ request, baseURL }) => {
  const url = "/api/admin/session";
  expect((await request.post(url)).status()).toBe(403);
  expect((await request.delete(url, { headers: { Origin: "https://other.invalid" } })).status()).toBe(403);
  expect((await request.delete(url, {
    headers: { Origin: "https://other.invalid", "X-Forwarded-Host": "other.invalid" },
  })).status()).toBe(403);
  const logout = await request.delete(url, { headers: { Origin: baseURL! } });
  expect(logout.status()).toBe(204);
  expect(logout.headers()["set-cookie"]).toMatch(/__Host-tucs-session=.*Max-Age=0/i);
  expect(logout.headers()["set-cookie"]).toMatch(/HttpOnly/i);
  expect(logout.headers()["set-cookie"]).toMatch(/Secure/i);
});

test("los catálogos redirigen al login antes de leer contenido privado", async ({ request }) => {
  for (const catalog of ["proyectos", "servicios", "planes"]) {
    for (const path of ["", "/nuevo", "/editar/ejemplo"]) {
      const response = await request.get(`/admin/${catalog}${path}`, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expect(response.headers().location).toBe("/admin/login");
    }
  }
});

test("guardar contenido exige mismo origen y cookie; un rol del formulario no autoriza", async ({ request, baseURL }) => {
  for (const url of ["/api/admin/catalog/proyectos", "/api/admin/catalog/planes"]) {
    expect((await request.post(url, { headers: { Origin: "https://otro.invalid" } })).status()).toBe(403);
    expect((await request.post(url, { headers: { Origin: baseURL! }, data: { role: "admin" } })).status()).toBe(401);
  }
});
