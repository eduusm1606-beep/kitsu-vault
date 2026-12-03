import { Search } from "lucide-react";
import { NavLink } from "react-router";

const NAV_ITEMS = [
  { to: "/", label: "Inicio" },
  { to: "/catalog", label: "Catálogo" },
  { to: "/favorites", label: "Favoritos" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-default bg-canvas/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
        <NavLink to="/" className="text-2xl font-extrabold sm:text-3xl">
          <span className="text-text-primary">Kitsu</span>
          <span className="text-accent-primary">Vault</span>
        </NavLink>

        <nav className="flex h-11 w-full items-center justify-around gap-3 sm:h-full sm:w-auto sm:justify-center sm:gap-5 md:gap-7">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `relative flex h-full items-center gap-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-accent-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent-primary"
                    : "text-text-secondary hover:text-text-primary"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex w-full items-center gap-2.5 rounded-lg border border-border-default/70 bg-surface-card/50 px-3 text-text-secondary sm:w-[255px]"
        >
          <Search size={17} />
          <input
            aria-label="Búsqueda rápida"
            placeholder="Buscar anime..."
            className="h-10 w-full bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none"
          />
          <kbd className="rounded border border-border-default px-1 text-xs">
            ↵
          </kbd>
        </form>
      </div>
    </header>
  );
}


