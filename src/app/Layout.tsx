import { useEffect, useState, type ComponentType } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { IS_ARTIFACT } from "./target";
import { apiConfigured } from "../services/api";
import { IconBible, IconHome, IconLibrary, IconSettings, IconThemes } from "./icons";

interface NavItem { to: string; label: string; icon: ComponentType<{ size?: number }>; end?: boolean }

const NAV: NavItem[] = [
  { to: "/", label: "Início", icon: IconHome, end: true },
  { to: "/temas", label: "Temas", icon: IconThemes },
  { to: "/biblia", label: "Bíblia", icon: IconBible },
  { to: "/biblioteca", label: "Biblioteca", icon: IconLibrary },
  { to: "/ajustes", label: "Ajustes", icon: IconSettings }
];

export const SETTINGS_EVENT = "pulpito:settings-changed";

function useApiConfigured() {
  const [configured, setConfigured] = useState(apiConfigured());
  useEffect(() => {
    const update = () => setConfigured(apiConfigured());
    window.addEventListener(SETTINGS_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(SETTINGS_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return configured;
}

export function Layout() {
  const { pathname } = useLocation();
  const configured = useApiConfigured();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <header className="app-header">
        <Link to="/" className="app-brand" aria-label="Púlpito, página inicial">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={28} height={28} />
          <span>Púlpito</span>
        </Link>
        <nav className="app-nav" aria-label="Navegação principal">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="app-nav-link">
              <Icon size={22} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      {!IS_ARTIFACT && !configured && pathname !== "/ajustes" && (
        <div className="app-notice" role="status">
          A geração com IA ainda não está configurada. <Link to="/ajustes">Configurar em Ajustes</Link>
        </div>
      )}
      <main id="conteudo" className="app-main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
