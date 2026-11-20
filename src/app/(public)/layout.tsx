import { Footer } from "@/components/website/footer";
import { Navbar } from "@/components/website/navbar";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-frame">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <Navbar />
      <main id="contenido" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
