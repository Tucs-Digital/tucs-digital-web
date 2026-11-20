import { Card } from "@/components/ui/card";
import { LoginForm } from "@/components/admin/login-form";
import { Brand } from "@/components/website/brand";

export default function AdminLoginPage() {
  return (
    <><header className="cms-bar"><Brand /></header><main className="cms-body"><Card className="cms-login">
      <p className="cms-kicker">TUCS Digital · Administración</p>
      <h1>Iniciar sesión</h1>
      <p className="cms-intro">Ingresá con tu cuenta administrativa para gestionar el contenido del sitio.</p>
      <LoginForm />
    </Card></main></>
  );
}
