"use client";

import { useRef, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { signInAdmin } from "@/lib/auth/client-session";

export function LoginForm() {
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !email.current || !password.current) return;
    setBusy(true);
    setError("");
    try {
      await signInAdmin(email.current.value.trim(), password.current.value);
      // Nueva solicitud: no reutilizar contenido privado de la caché del router.
      window.location.replace("/admin");
    } catch {
      password.current.value = "";
      setError("No se pudo iniciar sesión. Revisá los datos o consultá si tu cuenta tiene acceso.");
      setBusy(false);
    }
  }
  return (
    <form className="cms-form" method="post" onSubmit={submit} aria-busy={busy}>
      <label htmlFor="cms-email">Correo electrónico</label>
      <Input id="cms-email" ref={email} type="email" autoComplete="username" required />
      <label htmlFor="cms-password">Contraseña</label>
      <Input id="cms-password" ref={password} type="password" autoComplete="current-password" required />
      <div role="alert" className="cms-error">{error}</div>
      <button className="cms-primary" disabled={busy}>{busy ? "Ingresando…" : "Ingresar al panel"}</button>
      <noscript>Activá JavaScript para iniciar sesión con Firebase.</noscript>
    </form>
  );
}
