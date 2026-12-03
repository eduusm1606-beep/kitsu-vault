# Guía de Arquitectura de KitsuVault

Bienvenido a **KitsuVault**, una aplicación web construida con **React + TypeScript + Tailwind CSS v4 + React Router** que muestra información de anime usando la API pública de **Kitsu.io**.

Si estás aprendiendo a programar, piensa en este proyecto como un **restaurante moderno** bien organizado: cada persona y cada área tiene un trabajo específico para que la comida salga rápido, sin choques en la cocina y sin desorden.

---

## 1. El Mapa General (¿Cómo funciona este proyecto sin Backend propio?)

Normalmente, una aplicación web tiene dos partes:
- **Frontend:** lo que el usuario ve y toca en el navegador (pantallas, botones, tarjetas).
- **Backend:** un servidor propio con una base de datos donde se guardan los datos.

**KitsuVault no necesita construir un Backend propio** porque consume una **API pública** (`https://kitsu.io/api/edge`). Es como un restaurante que no cultiva sus propios ingredientes, sino que hace pedidos a un **mercado mayorista externo** (Kitsu.io). Nuestro frontend le pide datos por internet (`fetch`), los limpia para que sean fáciles de usar, y los muestra en pantalla. Para los favoritos del usuario, usamos la memoria del navegador (`localStorage`), que funciona como una libreta personal en la mesa del cliente.

Para no mezclar todo en una sola carpeta gigante, dividimos `src/` en **3 grandes zonas** siguiendo la filosofía **Vertical Slice / Screaming Architecture** (arquitectura que "grita" qué hace el negocio con solo mirar las carpetas):

1. **`src/app/` (La Administración y el Mapa):** Enciende la aplicación, conecta las herramientas globales (como el enrutador y los favoritos) y decide qué página mostrar según la URL.
2. **`src/features/` (Las Estaciones de Cocina / Módulos de Negocio):** Cada carpeta aquí representa una función real del producto (`catalog`, `anime-detail`, `favorites`). Cada feature tiene su propia mini-cocina completa: sus tipos, sus llamadas a la API, sus hooks, sus componentes y sus páginas.
3. **`src/shared/` (La Despensa y Utensilios Compartidos):** Botones, tarjetas de carga, barras de navegación, formateadores de texto y el cliente HTTP. Son herramientas genéricas que cualquiera puede usar, pero que **no saben nada de anime ni de favoritos**.

### Viaje de un dato desde Kitsu API hasta la pantalla

```text
+-------------------+
|   Kitsu.io API    |  (Mercado mayorista: devuelve JSON crudo y complejo)
+---------+---------+
          |  1. Peticion HTTP (GET /anime)
          v
+-------------------+
| shared/lib/       |  (Camion de reparto: apiClient.ts hace el fetch)
| apiClient.ts      |
+---------+---------+
          |  2. Entrega respuesta JSON cruda
          v
+-------------------+
| features/*/       |  (Recepcion y limpieza: *Api.ts pide y *Mapper.ts
| services/         |   traduce el JSON crudo a un objeto limpio de TS)
+---------+---------+
          |  3. Devuelve datos limpios + estado (loading, error)
          v
+-------------------+
| features/*/       |  (Mesero: use*.ts guarda los datos y avisa a React
| hooks/            |   cuando llegan o cambian)
+---------+---------+
          |  4. Pasa props listas para dibujar
          v
+-------------------+
| features/*/       |  (Plato servido en la mesa: AnimeCard, DetailHeader, etc.
| pages & components|   dibuja la interfaz con Tailwind CSS en pantalla)
+-------------------+
```

---

## 2. Reglas de Oro de Comunicación (Las Aduanas)

Para que el proyecto no se convierta en un "espacio donde todo depende de todo" (código espagueti), seguimos tres reglas estrictas:

### 1. `shared/` nunca puede importar nada de `features/`
Piensa en `shared/` como una **ferretería**. Un martillo (`Button.tsx`) sirve para construir una casa, una mesa o un estante, pero el martillo no sabe qué estás construyendo. Si `shared/` importara algo de `catalog/` o `favorites/`, dejaría de ser reutilizable y crearía dependencias circulares. La flecha siempre apunta en un solo sentido: **`features/` → `shared/`**, nunca al revés.

### 2. Dos features nunca se importan directamente entre sí (Uso de "Slots")
`catalog` (la estación de catálogo) y `favorites` (la estación de favoritos) son módulos independientes. Si `AnimeCard.tsx` (en `catalog`) importara directamente a `FavoriteButton.tsx` (en `favorites`), estaríamos atando ambos módulos para siempre.

¿Cómo ponemos un botón de favorito dentro de una tarjeta de catálogo sin romper la regla? Usando **Slots (huecos o props de composición)**:
- `AnimeCard` deja un espacio vacío llamado `actionSlot?: ReactNode`.
- La página que une todo (por ejemplo `HomePage` o `CatalogPage`, o la capa superior) recibe piezas de ambos mundos a través de sus aduanas públicas (`index.ts`) y encaja `<FavoriteButton />` dentro del `actionSlot` de `<AnimeCard />`.
Así, `AnimeCard` solo sabe que ahí va "algún elemento visual", sin importarle quién lo creó.

### 3. Los archivos `index.ts` son la "aduana pública"
Cada carpeta de feature (`catalog/`, `anime-detail/`, `favorites/`) tiene un `index.ts` en su raíz. Es el **mostrador oficial** del módulo:
- Todo lo que está dentro de `services/`, `types/` o subcomponentes internos es **privado** del feature.
- Nadie de afuera debería hacer `import { HomePage } from "@/features/catalog/pages/HomePage"`.
- En su lugar, solo se importa lo que el `index.ts` autoriza exportar: `import { HomePage } from "@/features/catalog"`.
Esto permite reorganizar archivos internos sin romper el resto de la aplicación.

---

## 3. Guía Archivo por Archivo (Explicación + Código Mínimo)

### A. Archivos de Configuración Base

#### `.env`
- **¿Qué es y qué hace?** Es la libreta secreta de configuraciones del entorno. Guarda direcciones base o llaves (por ejemplo, la URL de Kitsu) fuera del código fuente para poder cambiarlas sin tocar TypeScript. En Vite, toda variable expuesta al navegador debe empezar con `VITE_`.
- **¿Con quién habla?** Es leído automáticamente por Vite al arrancar y consultado por `src/shared/lib/apiClient.ts` mediante `import.meta.env`.
- **Ejemplo mínimo de código:**
```env
VITE_KITSU_API_URL=https://kitsu.io/api/edge
VITE_APP_NAME=KitsuVault
```

#### `index.html`
- **¿Qué es y qué hace?** Es la única página HTML real del sitio (recuerda que React crea una Single Page Application). Funciona como el **terreno vacío** donde se construirá toda la app: carga la fuente tipográfica (`Plus Jakarta Sans`), define el título de la pestaña y deja un `<div id="root">` vacío donde React montará todo.
- **¿Con quién habla?** Carga directamente a `src/main.tsx` mediante una etiqueta `<script type="module">`.
- **Ejemplo mínimo de código:**
```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <title>kitsuVault — Biblioteca y Catálogo de Anime</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

#### `vite.config.ts`
- **¿Qué es y qué hace?** Es el panel de control del empaquetador **Vite**. Le dice cómo compilar React, activa el plugin de Tailwind CSS v4 y configura el atajo `@` para que apunte a `./src`, evitando escribir rutas largas como `../../../shared/...`.
- **¿Con quién habla?** Trabaja junto con `tsconfig.app.json` (para que TypeScript y Vite entiendan el mismo alias `@/`) y procesa todo el código de `src/`.
- **Ejemplo mínimo de código:**
```ts
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

#### `tsconfig.app.json`
- **¿Qué es y qué hace?** Es el reglamento estricto de **TypeScript** para el código de la aplicación. Activa reglas como `verbatimModuleSyntax` (que exige usar `import type` cuando solo importas tipos) y define el alias `@/*` hacia `./src/*` para el editor.
- **¿Con quién habla?** Vigila todos los archivos `.ts` y `.tsx` dentro de `src/` y se alinea con `vite.config.ts`.
- **Ejemplo mínimo de código:**
```json
{
  "compilerOptions": {
    "target": "es2023",
    "jsx": "react-jsx",
    "verbatimModuleSyntax": true,
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
```

#### `src/index.css`
- **¿Qué es y qué hace?** Es la hoja de estilos global. En Tailwind CSS v4 reemplaza al antiguo `tailwind.config.js`: aquí se importa Tailwind con `@import "tailwindcss";`, se definen colores personalizados de marca con `@theme` y estilos base del `body`.
- **¿Con quién habla?** Es importado una sola vez por `src/main.tsx` y sus clases quedan disponibles en toda la aplicación.
- **Ejemplo mínimo de código:**
```css
@import "tailwindcss";

@theme {
  --font-sans: "Plus Jakarta Sans", sans-serif;
  --color-brand-primary: #f97316;
  --color-surface-dark: #0f172a;
}

body {
  @apply bg-surface-dark text-slate-100 font-sans antialiased;
}
```

#### `src/main.tsx`
- **¿Qué es y qué hace?** Es el **botón de encendido** de React. Busca el `<div id="root">` de `index.html`, carga los estilos globales (`index.css`) y renderiza el componente raíz `<App />` dentro de `<StrictMode>`.
- **¿Con quién habla?** Es llamado por `index.html`, importa `src/index.css` y monta `src/app/App.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import "@/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

---

### B. Capa `src/app/` (El Enchufe y el Mapa)

#### `src/app/App.tsx`
- **¿Qué es y qué hace?** Es el **tablero principal** de la aplicación. No tiene lógica compleja ni HTML de páginas; solo enchufa los proveedores globales (`Providers`) alrededor del mapa de rutas (`AppRouter`).
- **¿Con quién habla?** Es montado por `src/main.tsx` y envuelve a `src/app/Providers.tsx` y `src/app/AppRouter.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import { Providers } from "@/app/Providers";
import { AppRouter } from "@/app/AppRouter";

export function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}
```

#### `src/app/Providers.tsx`
- **¿Qué es y qué hace?** Es la **caja de fusibles** que reparte energía a toda la app. Envuelve a `children` con `<BrowserRouter>` (para navegar entre URLs) y con `<FavoritesProvider>` (para que cualquier pantalla sepa qué animes son favoritos).
- **¿Con quién habla?** Es usado por `src/app/App.tsx` e importa `BrowserRouter` de `react-router` y `FavoritesProvider` desde la aduana `@/features/favorites`.
- **Ejemplo mínimo de código:**
```tsx
import type { ReactNode } from "react";
import { BrowserRouter } from "react-router";
import { FavoritesProvider } from "@/features/favorites";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <FavoritesProvider>{children}</FavoritesProvider>
    </BrowserRouter>
  );
}
```

#### `src/app/AppRouter.tsx`
- **¿Qué es y qué hace?** Es el **mapa de carreteras** de la aplicación. Lee la URL del navegador (`/`, `/catalog`, `/anime/:id`, `/favorites`) y decide qué página mostrar dentro del marco común (`MainLayout`). Si la URL no existe, muestra `NotFoundPage`.
- **¿Con quién habla?** Es renderizado por `src/app/App.tsx`. Importa `MainLayout` y `NotFoundPage` de `shared/`, y las páginas públicas desde los `index.ts` de cada feature (`catalog`, `anime-detail`, `favorites`).
- **Ejemplo mínimo de código:**
```tsx
import { Route, Routes } from "react-router";
import { MainLayout } from "@/shared/components/layout/MainLayout";
import { NotFoundPage } from "@/shared/components/layout/NotFoundPage";
import { HomePage, CatalogPage } from "@/features/catalog";
import { AnimeDetailPage } from "@/features/anime-detail";
import { FavoritesPage } from "@/features/favorites";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/anime/:id" element={<AnimeDetailPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
```

---

### C. Capa `src/shared/` (La Caja de Herramientas Compartida)

#### `utils/`

##### `src/shared/utils/cn.ts`
- **¿Qué es y qué hace?** Es un **pegamento inteligente de clases CSS**. Combina `clsx` (para clases condicionales) y `tailwind-merge` (para evitar conflictos cuando pasas dos clases de Tailwind del mismo tipo, como `p-2` y `p-4`).
- **¿Con quién habla?** Lo usan los componentes de `shared/components/ui/` y cualquier componente de `features/` que necesite mezclar estilos base con estilos extra.
- **Ejemplo mínimo de código:**
```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

##### `src/shared/utils/formatters.ts`
- **¿Qué es y qué hace?** Es el **traductor de presentación**. Toma datos crudos como fechas ISO (`"2023-04-01"`), porcentajes de calificación (`"84.5"`) o cantidades de episodios y los convierte en texto amigable para humanos.
- **¿Con quién habla?** Es llamado por componentes visuales de `catalog/` y `anime-detail/` (por ejemplo `AnimeCard` o `DetailHeader`).
- **Ejemplo mínimo de código:**
```ts
export function formatRating(rating: string | null): string {
  if (!rating) return "Sin puntuación";
  return `${Math.round(Number(rating))}%`;
}

export function formatYear(dateString: string | null): string {
  return dateString ? new Date(dateString).getFullYear().toString() : "N/D";
}
```

##### `src/shared/utils/storage.ts`
- **¿Qué es y qué hace?** Es el **archivador seguro** para el `localStorage` del navegador. Lee y guarda datos en formato JSON evitando que la app se rompa si el navegador bloquea el almacenamiento o si hay datos corruptos.
- **¿Con quién habla?** Es utilizado principalmente por `FavoritesContext.tsx` para persistir la lista de animes favoritos entre recargas de página.
- **Ejemplo mínimo de código:**
```ts
export function getStorageItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}
```

#### `types/`

##### `src/shared/types/api.types.ts`
- **¿Qué es y qué hace?** Es el **molde estándar de los paquetes** que envía Kitsu.io. La API de Kitsu sigue el estándar JSON:API (`data`, `included`, `meta`, `links`). Este archivo describe esa envoltura genérica para que cada feature no tenga que repetirla.
- **¿Con quién habla?** Es importado por los archivos de servicios y tipos de `features/catalog/` y `features/anime-detail/`.
- **Ejemplo mínimo de código:**
```ts
export interface KitsuResource<TAttributes> {
  id: string;
  type: string;
  attributes: TAttributes;
}

export interface KitsuListResponse<TAttributes> {
  data: KitsuResource<TAttributes>[];
  meta?: { count: number };
  links?: { next?: string; prev?: string };
}
```

#### `lib/`

##### `src/shared/lib/apiClient.ts`
- **¿Qué es y qué hace?** Es el **mensajero HTTP oficial**. Centraliza las llamadas `fetch` hacia Kitsu.io, agrega automáticamente la URL base (desde `.env`) y las cabeceras requeridas (`Accept: application/vnd.api+json`), y lanza errores claros si algo falla.
- **¿Con quién habla?** Lee `VITE_KITSU_API_URL` del entorno y es llamado por `catalogApi.ts` y `detailApi.ts`.
- **Ejemplo mínimo de código:**
```ts
const BASE_URL =
  import.meta.env.VITE_KITSU_API_URL ?? "https://kitsu.io/api/edge";

export async function apiGet<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { Accept: "application/vnd.api+json" },
  });
  if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
  return res.json() as Promise<T>;
}
```

##### `src/shared/lib/sweetAlert.ts`
- **¿Qué es y qué hace?** Es el **megáfono de avisos elegantes**. Envuelve la librería `sweetalert2` con los colores oscuros de KitsuVault para mostrar alertas de confirmación (por ejemplo, antes de vaciar favoritos) o notificaciones rápidas (toasts).
- **¿Con quién habla?** Lo llaman componentes o páginas de `features/favorites/` y los manejadores de errores que necesiten avisar al usuario.
- **Ejemplo mínimo de código:**
```ts
import Swal from "sweetalert2";

export function showToast(title: string, icon: "success" | "info" = "success") {
  return Swal.fire({
    toast: true,
    position: "bottom-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2000,
  });
}
```

#### `hooks/`

##### `src/shared/hooks/useDebounce.ts`
- **¿Qué es y qué hace?** Es un **freno de paciencia** para búsquedas. Si el usuario escribe `"Naruto"` letra por letra, evita hacer 6 llamadas a la API. Espera a que deje de teclear durante unos milisegundos (ej. 400 ms) antes de devolver el texto final.
- **¿Con quién habla?** Lo usan `SearchBar.tsx` o `useAnimeCatalog.ts` dentro de `features/catalog/`.
- **Ejemplo mínimo de código:**
```ts
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
```

#### `components/ui/`

##### `src/shared/components/ui/Badge.tsx`
- **¿Qué es y qué hace?** Es una **etiqueta pequeña** (pastilla visual) para mostrar datos cortos como estado (`En emisión`), género (`Acción`) o clasificación de edad.
- **¿Con quién habla?** Usa `cn.ts` para sus variantes y es utilizado por `AnimeCard`, `DetailHeader` y `CategoryChips`.
- **Ejemplo mínimo de código:**
```tsx
import type { ReactNode } from "react";
import { cn } from "@/shared/utils/cn";

interface BadgeProps {
  children: ReactNode;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium bg-slate-800", className)}>
      {children}
    </span>
  );
}
```

##### `src/shared/components/ui/Button.tsx`
- **¿Qué es y qué hace?** Es el **botón estándar** de toda la aplicación, con estilos consistentes (primario, secundario, fantasma) para no repetir clases de Tailwind en cada pantalla.
- **¿Con quién habla?** Usa `cn.ts` y es importado por páginas y componentes de los tres features.
- **Ejemplo mínimo de código:**
```tsx
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/utils/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost";
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn("px-4 py-2 rounded-lg font-medium transition", variant === "primary" ? "bg-orange-500 text-white" : "hover:bg-slate-800", className)}
      {...props}
    />
  );
}
```

##### `src/shared/components/ui/CardSkeleton.tsx`
- **¿Qué es y qué hace?** Es un **maniquí animado** (esqueleto gris pulsante) que ocupa el lugar de una tarjeta mientras los datos reales vienen viajando desde Kitsu.io, evitando saltos visuales en la pantalla.
- **¿Con quién habla?** Lo renderiza `AnimeGrid.tsx` o `FavoritesPage.tsx` cuando `isLoading` es `true`.
- **Ejemplo mínimo de código:**
```tsx
export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl bg-slate-800/60 overflow-hidden">
      <div className="aspect-[2/3] bg-slate-700" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 rounded bg-slate-700" />
        <div className="h-3 w-1/2 rounded bg-slate-700" />
      </div>
    </div>
  );
}
```

##### `src/shared/components/ui/Pagination.tsx`
- **¿Qué es y qué hace?** Es el **control de páginas** (`Anterior` / `Siguiente` y número de página actual) para navegar resultados largos sin cargar miles de animes de golpe.
- **¿Con quién habla?** Es usado por `CatalogPage.tsx` o `EpisodeList.tsx`, comunicándose únicamente mediante props (`page`, `totalPages`, `onPageChange`).
- **Ejemplo mínimo de código:**
```tsx
import { Button } from "@/shared/components/ui/Button";

interface PaginationProps {
  page: number;
  hasNext: boolean;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, hasNext, onPageChange }: PaginationProps) {
  return (
    <div className="flex items-center justify-center gap-4">
      <Button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Anterior</Button>
      <span>Página {page}</span>
      <Button disabled={!hasNext} onClick={() => onPageChange(page + 1)}>Siguiente</Button>
    </div>
  );
}
```

##### `src/shared/components/ui/Tabs.tsx`
- **¿Qué es y qué hace?** Es un **archivador con pestañas** reutilizable que permite alternar entre distintas vistas en un mismo espacio (por ejemplo: Episodios, Personajes, Reseñas).
- **¿Con quién habla?** Es utilizado principalmente en `AnimeDetailPage.tsx` para organizar las secciones del anime sin saturar la pantalla.
- **Ejemplo mínimo de código:**
```tsx
interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

export function Tabs({ items, activeId, onChange }: TabsProps) {
  return (
    <div className="flex gap-2 border-b border-slate-800">
      {items.map((tab) => (
        <button key={tab.id} onClick={() => onChange(tab.id)} className={activeId === tab.id ? "border-b-2 border-orange-500 pb-2" : "pb-2 text-slate-400"}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
```

#### `components/layout/`

##### `src/shared/components/layout/MainLayout.tsx`
- **¿Qué es y qué hace?** Es el **marco del cuadro** que rodea todas las pantallas. Coloca arriba el `Navbar`, en el medio deja un hueco `<Outlet />` (donde React Router inyecta la página actual) y abajo coloca el `Footer`.
- **¿Con quién habla?** Es usado como ruta padre en `src/app/AppRouter.tsx` y renderiza `Navbar.tsx`, `Footer.tsx` y `<Outlet />` de `react-router`.
- **Ejemplo mínimo de código:**
```tsx
import { Outlet } from "react-router";
import { Navbar } from "@/shared/components/layout/Navbar";
import { Footer } from "@/shared/components/layout/Footer";

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}
```

##### `src/shared/components/layout/Navbar.tsx`
- **¿Qué es y qué hace?** Es la **barra de navegación superior**. Muestra el logo de KitsuVault y los enlaces principales (`Inicio`, `Catálogo`, `Favoritos`) usando `<NavLink>` para resaltar la ruta activa.
- **¿Con quién habla?** Vive dentro de `MainLayout.tsx` y usa `NavLink` de `react-router`. (Si muestra un contador de favoritos, lo recibe como slot/prop para no romper la regla de `shared/`).
- **Ejemplo mínimo de código:**
```tsx
import { NavLink } from "react-router";

export function Navbar() {
  return (
    <header className="border-b border-slate-800 px-6 py-4 flex justify-between">
      <NavLink to="/" className="font-bold text-lg">KitsuVault</NavLink>
      <nav className="flex gap-6">
        <NavLink to="/catalog">Catálogo</NavLink>
        <NavLink to="/favorites">Favoritos</NavLink>
      </nav>
    </header>
  );
}
```

##### `src/shared/components/layout/Footer.tsx`
- **¿Qué es y qué hace?** Es el **pie de página** fijo al fondo de la aplicación con créditos a la API de Kitsu.io y enlaces informativos.
- **¿Con quién habla?** Es renderizado únicamente por `MainLayout.tsx`.
- **Ejemplo mínimo de código:**
```tsx
export function Footer() {
  return (
    <footer className="border-t border-slate-800 py-6 text-center text-sm text-slate-400">
      KitsuVault · Datos provistos por la API pública de Kitsu.io
    </footer>
  );
}
```

##### `src/shared/components/layout/NotFoundPage.tsx`
- **¿Qué es y qué hace?** Es el **cartel de calle sin salida (Error 404)**. Aparece cuando el usuario escribe una dirección que no existe y le ofrece un botón para volver al inicio.
- **¿Con quién habla?** Es invocado por `AppRouter.tsx` en la ruta comodín `path="*"` y usa `Link` de `react-router`.
- **Ejemplo mínimo de código:**
```tsx
import { Link } from "react-router";
import { Button } from "@/shared/components/ui/Button";

export function NotFoundPage() {
  return (
    <section className="py-20 text-center space-y-4">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-slate-400">No encontramos la página que buscas.</p>
      <Link to="/"><Button>Volver al inicio</Button></Link>
    </section>
  );
}
```

---

### D. Capa `src/features/` (Los Módulos de Negocio)

#### `features/catalog/` (Estación del Catálogo y Tendencias)

##### `src/features/catalog/types/catalog.types.ts`
- **¿Qué es y qué hace?** Define los **contratos de datos** del catálogo. Separa claramente el formato crudo que llega de Kitsu (`KitsuAnimeAttributes`) del formato limpio que usan nuestros componentes (`AnimeSummary`, `Category`, `CatalogFiltersState`).
- **¿Con quién habla?** Lo importan `catalogApi.ts`, `catalogMapper.ts`, los hooks del catálogo y los componentes visuales de `catalog/`.
- **Ejemplo mínimo de código:**
```ts
export interface AnimeSummary {
  id: string;
  title: string;
  posterUrl: string;
  rating: string | null;
  status: string;
}

export interface Category {
  id: string;
  title: string;
  slug: string;
}
```

##### `src/features/catalog/services/catalogApi.ts`
- **¿Qué es y qué hace?** Es el **comprador especializado** del catálogo. Sabe exactamente qué URLs de Kitsu pedir para traer animes en tendencia, resultados filtrados o la lista de categorías.
- **¿Con quién habla?** Usa `apiGet` de `@/shared/lib/apiClient`, `KitsuListResponse` de `@/shared/types/api.types`, y es llamado por los hooks de `catalog/hooks/`.
- **Ejemplo mínimo de código:**
```ts
import { apiGet } from "@/shared/lib/apiClient";
import type { KitsuListResponse } from "@/shared/types/api.types";

export function fetchTrendingAnime() {
  return apiGet<KitsuListResponse<Record<string, unknown>>>(
    "/trending/anime?limit=10"
  );
}
```

##### `src/features/catalog/services/catalogMapper.ts`
- **¿Qué es y qué hace?** Es el **cocinero de preparación** que pela y corta los ingredientes. Transforma el objeto gigante y anidado de Kitsu (`attributes.titles.en_jp`, `posterImage.medium`) en un `AnimeSummary` simple y seguro contra campos nulos.
- **¿Con quién habla?** Recibe respuestas de `catalogApi.ts` (invocado desde los hooks) y devuelve objetos con la forma definida en `catalog.types.ts`.
- **Ejemplo mínimo de código:**
```ts
import type { KitsuResource } from "@/shared/types/api.types";
import type { AnimeSummary } from "../types/catalog.types";

export function mapAnimeSummary(raw: KitsuResource<any>): AnimeSummary {
  return {
    id: raw.id,
    title: raw.attributes.canonicalTitle ?? "Sin título",
    posterUrl: raw.attributes.posterImage?.medium ?? "",
    rating: raw.attributes.averageRating ?? null,
    status: raw.attributes.status ?? "unknown",
  };
}
```

##### `src/features/catalog/hooks/useTrendingAnime.ts`
- **¿Qué es y qué hace?** Es el **mesero de tendencias**. Al montar la portada, pide los animes populares a `catalogApi`, los pasa por `catalogMapper` y entrega `{ animes, isLoading, error }`.
- **¿Con quién habla?** Llama a `catalogApi.ts` y `catalogMapper.ts`, y es consumido por `HomePage.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useEffect, useState } from "react";
import type { AnimeSummary } from "../types/catalog.types";
import { fetchTrendingAnime } from "../services/catalogApi";
import { mapAnimeSummary } from "../services/catalogMapper";

export function useTrendingAnime() {
  const [animes, setAnimes] = useState<AnimeSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTrendingAnime().then((res) => setAnimes(res.data.map(mapAnimeSummary))).finally(() => setIsLoading(false));
  }, []);

  return { animes, isLoading };
}
```

##### `src/features/catalog/hooks/useAnimeCatalog.ts`
- **¿Qué es y qué hace?** Es el **mesero del catálogo completo**. Maneja búsqueda por texto, categoría seleccionada, ordenamiento y número de página, pidiendo a Kitsu solo los resultados que coinciden.
- **¿Con quién habla?** Usa `catalogApi.ts`, `catalogMapper.ts` y `useDebounce` (`shared/hooks/`). Es consumido por `CatalogPage.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useState } from "react";
import type { AnimeSummary } from "../types/catalog.types";

export function useAnimeCatalog() {
  const [items, setItems] = useState<AnimeSummary[]>([]);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");

  return { items, page, setPage, query, setQuery };
}
```

##### `src/features/catalog/hooks/useCategories.ts`
- **¿Qué es y qué hace?** Carga la lista de géneros/categorías disponibles desde Kitsu para poder filtrar el catálogo.
- **¿Con quién habla?** Llama a `catalogApi.ts` y entrega la lista a `CatalogPage.tsx` (que la pasa a `CategoryChips.tsx`).
- **Ejemplo mínimo de código:**
```ts
import { useState } from "react";
import type { Category } from "../types/catalog.types";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  return { categories, isLoading };
}
```

##### `src/features/catalog/components/HeroBanner.tsx`
- **¿Qué es y qué hace?** Es la **vitrina principal** en la parte superior de la portada (`HomePage`). Destaca un anime popular con imagen grande, sinopsis breve y un enlace directo a su ficha.
- **¿Con quién habla?** Recibe un `AnimeSummary` desde `HomePage.tsx` y usa `Link` de `react-router` y `Button` de `shared/`.
- **Ejemplo mínimo de código:**
```tsx
import { Link } from "react-router";
import type { AnimeSummary } from "../types/catalog.types";

export function HeroBanner({ anime }: { anime: AnimeSummary }) {
  return (
    <section className="rounded-2xl bg-slate-900 p-8 flex flex-col gap-4">
      <h1 className="text-3xl font-extrabold">{anime.title}</h1>
      <Link to={`/anime/${anime.id}`} className="text-orange-400 font-semibold">
        Ver detalles →
      </Link>
    </section>
  );
}
```

##### `src/features/catalog/components/AnimeCard.tsx`
- **¿Qué es y qué hace?** Es la **tarjeta individual** de cada anime en las cuadrículas. Muestra póster, título, calificación y deja un hueco (`actionSlot`) para que otro módulo pueda colocar ahí un botón (como el corazón de favoritos).
- **¿Con quién habla?** Usa `Badge` (`shared/`), `formatRating` (`shared/utils/`) y `Link` (`react-router`). Es renderizado por `AnimeGrid.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { AnimeSummary } from "../types/catalog.types";

interface AnimeCardProps {
  anime: AnimeSummary;
  actionSlot?: ReactNode;
}

export function AnimeCard({ anime, actionSlot }: AnimeCardProps) {
  return (
    <article className="relative rounded-xl bg-slate-900 overflow-hidden">
      <Link to={`/anime/${anime.id}`}>
        <img src={anime.posterUrl} alt={anime.title} className="aspect-[2/3] w-full object-cover" />
      </Link>
      <div className="p-3 flex justify-between items-center">
        <h3 className="font-semibold truncate">{anime.title}</h3>
        {actionSlot}
      </div>
    </article>
  );
}
```

##### `src/features/catalog/components/AnimeGrid.tsx`
- **¿Qué es y qué hace?** Es la **estantería ordenada** que acomoda múltiples `AnimeCard` en columnas responsivas. Si los datos están cargando, muestra varios `CardSkeleton` en su lugar.
- **¿Con quién habla?** Recibe `animes`, `isLoading` y una función `renderAction?: (anime: AnimeSummary) => ReactNode` desde `HomePage.tsx` o `CatalogPage.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import type { ReactNode } from "react";
import { CardSkeleton } from "@/shared/components/ui/CardSkeleton";
import type { AnimeSummary } from "../types/catalog.types";
import { AnimeCard } from "./AnimeCard";

interface AnimeGridProps {
  animes: AnimeSummary[];
  isLoading: boolean;
  renderAction?: (anime: AnimeSummary) => ReactNode;
}

export function AnimeGrid({ animes, isLoading, renderAction }: AnimeGridProps) {
  if (isLoading) return <div className="grid grid-cols-2 md:grid-cols-5 gap-4"><CardSkeleton /></div>;
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {animes.map((a) => <AnimeCard key={a.id} anime={a} actionSlot={renderAction?.(a)} />)}
    </div>
  );
}
```

##### `src/features/catalog/components/SearchBar.tsx`
- **¿Qué es y qué hace?** Es la **caja de búsqueda** donde el usuario escribe el nombre de un anime. Avisa hacia arriba cada cambio de texto para filtrar resultados.
- **¿Con quién habla?** Es renderizado por `CatalogPage.tsx` y se comunica con `useAnimeCatalog`.
- **Ejemplo mínimo de código:**
```tsx
interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Buscar anime..."
      className="w-full rounded-lg bg-slate-800 px-4 py-2"
    />
  );
}
```

##### `src/features/catalog/components/CatalogFilters.tsx`
- **¿Qué es y qué hace?** Es el **panel de filtros** (por ejemplo: ordenar por popularidad, calificación o estado de emisión) que acompaña al buscador.
- **¿Con quién habla?** Vive dentro de `CatalogPage.tsx` y actualiza los parámetros que lee `useAnimeCatalog.ts`.
- **Ejemplo mínimo de código:**
```tsx
interface CatalogFiltersProps {
  sort: string;
  onSortChange: (sort: string) => void;
}

export function CatalogFilters({ sort, onSortChange }: CatalogFiltersProps) {
  return (
    <select value={sort} onChange={(e) => onSortChange(e.target.value)} className="rounded-lg bg-slate-800 px-3 py-2">
      <option value="-userCount">Más populares</option>
      <option value="-averageRating">Mejor calificados</option>
    </select>
  );
}
```

##### `src/features/catalog/components/CategoryChips.tsx`
- **¿Qué es y qué hace?** Muestra una fila de **botones rápidos de género** (Acción, Comedia, Fantasía) para filtrar el catálogo con un solo clic.
- **¿Con quién habla?** Recibe la lista de categorías de `useCategories` a través de `CatalogPage.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import type { Category } from "../types/catalog.types";

interface CategoryChipsProps {
  categories: Category[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}

export function CategoryChips({ categories, selectedSlug, onSelect }: CategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => (
        <button key={cat.id} onClick={() => onSelect(selectedSlug === cat.slug ? null : cat.slug)} className="rounded-full px-3 py-1 bg-slate-800 text-sm">
          {cat.title}
        </button>
      ))}
    </div>
  );
}
```

##### `src/features/catalog/pages/HomePage.tsx`
- **¿Qué es y qué hace?** Es la **portada de bienvenida** (`/`). Une el `HeroBanner` con una grilla de tendencias y conecta los datos de `useTrendingAnime`.
- **¿Con quién habla?** Se expone por `catalog/index.ts` hacia `AppRouter.tsx`. Usa `useTrendingAnime`, `HeroBanner` y `AnimeGrid`.
- **Ejemplo mínimo de código:**
```tsx
import { useTrendingAnime } from "../hooks/useTrendingAnime";
import { HeroBanner } from "../components/HeroBanner";
import { AnimeGrid } from "../components/AnimeGrid";

export function HomePage() {
  const { animes, isLoading } = useTrendingAnime();
  return (
    <div className="space-y-8 p-6">
      {animes[0] && <HeroBanner anime={animes[0]} />}
      <AnimeGrid animes={animes} isLoading={isLoading} />
    </div>
  );
}
```

##### `src/features/catalog/pages/CatalogPage.tsx`
- **¿Qué es y qué hace?** Es la **página exploradora** (`/catalog`). Junta `SearchBar`, `CatalogFilters`, `CategoryChips`, `AnimeGrid` y `Pagination` para navegar todo el catálogo de Kitsu.
- **¿Con quién habla?** Se expone por `catalog/index.ts` hacia `AppRouter.tsx`. Coordina `useAnimeCatalog` y `useCategories`.
- **Ejemplo mínimo de código:**
```tsx
import { useAnimeCatalog } from "../hooks/useAnimeCatalog";
import { SearchBar } from "../components/SearchBar";
import { AnimeGrid } from "../components/AnimeGrid";

export function CatalogPage() {
  const { items, query, setQuery } = useAnimeCatalog();
  return (
    <div className="space-y-6 p-6">
      <SearchBar value={query} onChange={setQuery} />
      <AnimeGrid animes={items} isLoading={false} />
    </div>
  );
}
```

##### `src/features/catalog/index.ts`
- **¿Qué es y qué hace?** Es la **aduana pública** del módulo `catalog`. Exporta únicamente las páginas y componentes que el resto de la app tiene permiso de usar, ocultando los detalles internos.
- **¿Con quién habla?** Es importado por `src/app/AppRouter.tsx` (y por `FavoritesPage` si necesita reutilizar `AnimeGrid` o tipos).
- **Ejemplo mínimo de código:**
```ts
export { HomePage } from "./pages/HomePage";
export { CatalogPage } from "./pages/CatalogPage";
export { AnimeGrid } from "./components/AnimeGrid";
export type { AnimeSummary } from "./types/catalog.types";
```

---

#### `features/anime-detail/` (Estación de Ficha Completa del Anime)

##### `src/features/anime-detail/types/detail.types.ts`
- **¿Qué es y qué hace?** Define la forma exacta de la **ficha extendida** de un anime: sinopsis completa, tráiler de YouTube, enlaces de streaming, episodios, personajes y reseñas.
- **¿Con quién habla?** Es la base de tipos para `detailApi.ts`, `detailMapper.ts`, todos los hooks de `anime-detail/` y sus componentes.
- **Ejemplo mínimo de código:**
```ts
export interface AnimeDetail {
  id: string;
  title: string;
  synopsis: string;
  coverUrl: string | null;
  youtubeVideoId: string | null;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
}
```

##### `src/features/anime-detail/services/detailApi.ts`
- **¿Qué es y qué hace?** Realiza las peticiones específicas para un único anime usando su `id`: detalles principales, lista de episodios, personajes, reseñas y plataformas de streaming.
- **¿Con quién habla?** Usa `apiGet` de `@/shared/lib/apiClient` y entrega datos crudos a los hooks de `anime-detail/hooks/`.
- **Ejemplo mínimo de código:**
```ts
import { apiGet } from "@/shared/lib/apiClient";
import type { KitsuResource } from "@/shared/types/api.types";

export function fetchAnimeById(id: string) {
  return apiGet<{ data: KitsuResource<Record<string, unknown>> }>(`/anime/${id}`);
}

export function fetchAnimeEpisodes(id: string) {
  return apiGet(`/anime/${id}/episodes?page[limit]=20`);
}
```

##### `src/features/anime-detail/services/detailMapper.ts`
- **¿Qué es y qué hace?** Limpia y adapta la información profunda de un anime (sinopsis, portada panorámica, episodios, personajes) desde la estructura JSON:API de Kitsu hacia los tipos de `detail.types.ts`.
- **¿Con quién habla?** Es llamado por los hooks de `anime-detail/hooks/` con las respuestas de `detailApi.ts`.
- **Ejemplo mínimo de código:**
```ts
import type { KitsuResource } from "@/shared/types/api.types";
import type { AnimeDetail } from "../types/detail.types";

export function mapAnimeDetail(raw: KitsuResource<any>): AnimeDetail {
  return {
    id: raw.id,
    title: raw.attributes.canonicalTitle ?? "Sin título",
    synopsis: raw.attributes.synopsis ?? "Sin descripción.",
    coverUrl: raw.attributes.coverImage?.large ?? null,
    youtubeVideoId: raw.attributes.youtubeVideoId ?? null,
  };
}
```

##### `src/features/anime-detail/hooks/useAnimeDetail.ts`
- **¿Qué es y qué hace?** Busca la información principal de un anime según el `id` de la URL y maneja los estados de carga y error.
- **¿Con quién habla?** Llama a `detailApi.ts` y `detailMapper.ts`, y es consumido por `AnimeDetailPage.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useEffect, useState } from "react";
import type { AnimeDetail } from "../types/detail.types";
import { fetchAnimeById } from "../services/detailApi";
import { mapAnimeDetail } from "../services/detailMapper";

export function useAnimeDetail(id: string) {
  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  useEffect(() => {
    fetchAnimeById(id).then((res) => setAnime(mapAnimeDetail(res.data)));
  }, [id]);
  return { anime };
}
```

##### `src/features/anime-detail/hooks/useAnimeEpisodes.ts`
- **¿Qué es y qué hace?** Obtiene y pagina la lista de episodios del anime actual (idealmente solo cuando el usuario entra o abre la pestaña de episodios).
- **¿Con quién habla?** Llama a `detailApi.ts` y `detailMapper.ts`, y alimenta a `EpisodeList.tsx` desde `AnimeDetailPage.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useState } from "react";
import type { Episode } from "../types/detail.types";

export function useAnimeEpisodes(animeId: string) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  return { animeId, episodes, isLoading };
}
```

##### `src/features/anime-detail/hooks/useAnimeCharacters.ts`
- **¿Qué es y qué hace?** Carga el elenco de personajes principales y secundarios del anime desde Kitsu.
- **¿Con quién habla?** Llama a `detailApi.ts` y `detailMapper.ts`, y entrega los personajes a `CharacterGrid.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useState } from "react";

export interface CharacterItem {
  id: string;
  name: string;
  imageUrl: string;
}

export function useAnimeCharacters(animeId: string) {
  const [characters, setCharacters] = useState<CharacterItem[]>([]);
  return { animeId, characters };
}
```

##### `src/features/anime-detail/hooks/useAnimeReviews.ts`
- **¿Qué es y qué hace?** Trae las reseñas escritas por la comunidad de Kitsu para ese anime.
- **¿Con quién habla?** Llama a `detailApi.ts` y entrega las reseñas a `ReviewList.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useState } from "react";

export interface ReviewItem {
  id: string;
  content: string;
  rating: number;
}

export function useAnimeReviews(animeId: string) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  return { animeId, reviews };
}
```

##### `src/features/anime-detail/components/DetailHeader.tsx`
- **¿Qué es y qué hace?** Es la **cabecera cinematográfica** del detalle: muestra la imagen de portada panorámica, título, sinopsis, un botón para ver el tráiler y un `actionSlot` para el botón de favoritos.
- **¿Con quién habla?** Recibe un `AnimeDetail` desde `AnimeDetailPage.tsx` y usa `Button` de `shared/`.
- **Ejemplo mínimo de código:**
```tsx
import type { ReactNode } from "react";
import type { AnimeDetail } from "../types/detail.types";

interface DetailHeaderProps {
  anime: AnimeDetail;
  actionSlot?: ReactNode;
  onOpenTrailer?: () => void;
}

export function DetailHeader({ anime, actionSlot }: DetailHeaderProps) {
  return (
    <header className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{anime.title}</h1>
        {actionSlot}
      </div>
      <p className="text-slate-300">{anime.synopsis}</p>
    </header>
  );
}
```

##### `src/features/anime-detail/components/StreamingLinks.tsx`
- **¿Qué es y qué hace?** Muestra los **enlaces legales** donde se puede ver el anime (Crunchyroll, Netflix, etc.) con íconos claros.
- **¿Con quién habla?** Recibe la lista de enlaces de streaming desde `AnimeDetailPage.tsx`.
- **Ejemplo mínimo de código:**
```tsx
interface StreamingLink {
  id: string;
  url: string;
  platform: string;
}

export function StreamingLinks({ links }: { links: StreamingLink[] }) {
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link) => (
        <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="underline text-orange-400">
          {link.platform}
        </a>
      ))}
    </div>
  );
}
```

##### `src/features/anime-detail/components/EpisodeList.tsx`
- **¿Qué es y qué hace?** Es la **guía de capítulos** del anime, listando número y título de cada episodio de forma ordenada.
- **¿Con quién habla?** Recibe los datos de `useAnimeEpisodes` a través de `AnimeDetailPage.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import type { Episode } from "../types/detail.types";

export function EpisodeList({ episodes }: { episodes: Episode[] }) {
  return (
    <ul className="divide-y divide-slate-800">
      {episodes.map((ep) => (
        <li key={ep.id} className="py-3">
          Ep. {ep.number}: {ep.title}
        </li>
      ))}
    </ul>
  );
}
```

##### `src/features/anime-detail/components/CharacterGrid.tsx`
- **¿Qué es y qué hace?** Muestra una cuadrícula con la foto y el nombre de los personajes del anime.
- **¿Con quién habla?** Recibe la lista de personajes desde `AnimeDetailPage.tsx` (obtenida con `useAnimeCharacters`).
- **Ejemplo mínimo de código:**
```tsx
import type { CharacterItem } from "../hooks/useAnimeCharacters";

export function CharacterGrid({ characters }: { characters: CharacterItem[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {characters.map((char) => (
        <div key={char.id} className="rounded-lg bg-slate-900 p-2 text-center">
          <p className="text-sm font-medium">{char.name}</p>
        </div>
      ))}
    </div>
  );
}
```

##### `src/features/anime-detail/components/ReviewList.tsx`
- **¿Qué es y qué hace?** Muestra las opiniones y calificaciones que otros usuarios dejaron sobre el anime.
- **¿Con quién habla?** Recibe las reseñas de `useAnimeReviews` mediante `AnimeDetailPage.tsx`.
- **Ejemplo mínimo de código:**
```tsx
import type { ReviewItem } from "../hooks/useAnimeReviews";

export function ReviewList({ reviews }: { reviews: ReviewItem[] }) {
  return (
    <div className="space-y-4">
      {reviews.map((rev) => (
        <article key={rev.id} className="rounded-xl bg-slate-900 p-4 text-sm text-slate-300">
          {rev.content}
        </article>
      ))}
    </div>
  );
}
```

##### `src/features/anime-detail/components/TrailerModal.tsx`
- **¿Qué es y qué hace?** Es una **ventana flotante (modal)** que reproduce el tráiler de YouTube sin sacar al usuario de la página.
- **¿Con quién habla?** Es controlado por `AnimeDetailPage.tsx` (recibe `youtubeVideoId`, `isOpen` y `onClose`).
- **Ejemplo mínimo de código:**
```tsx
interface TrailerModalProps {
  youtubeVideoId: string | null;
  onClose: () => void;
}

export function TrailerModal({ youtubeVideoId, onClose }: TrailerModalProps) {
  if (!youtubeVideoId) return null;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <iframe className="w-full max-w-2xl aspect-video rounded-xl" src={`https://www.youtube.com/embed/${youtubeVideoId}`} />
    </div>
  );
}
```

##### `src/features/anime-detail/pages/AnimeDetailPage.tsx`
- **¿Qué es y qué hace?** Es la **página completa del anime** (`/anime/:id`). Lee el `id` de la URL con `useParams()`, coordina los hooks de detalle, episodios, personajes y reseñas, y organiza todo con `Tabs`.
- **¿Con quién habla?** Se exporta en `anime-detail/index.ts` para `AppRouter.tsx`. Usa `useParams` de `react-router` y `Tabs` de `shared/components/ui/`.
- **Ejemplo mínimo de código:**
```tsx
import { useParams } from "react-router";
import { useAnimeDetail } from "../hooks/useAnimeDetail";
import { DetailHeader } from "../components/DetailHeader";

export function AnimeDetailPage() {
  const { id = "" } = useParams();
  const { anime } = useAnimeDetail(id);

  if (!anime) return <p className="p-6">Cargando ficha...</p>;
  return <div className="p-6"><DetailHeader anime={anime} /></div>;
}
```

##### `src/features/anime-detail/index.ts`
- **¿Qué es y qué hace?** Es la **aduana pública** de `anime-detail`. Expone `AnimeDetailPage` para que el enrutador pueda mostrarla sin conocer sus archivos internos.
- **¿Con quién habla?** Es importado por `src/app/AppRouter.tsx`.
- **Ejemplo mínimo de código:**
```ts
export { AnimeDetailPage } from "./pages/AnimeDetailPage";
```

---

#### `features/favorites/` (Estación de Favoritos y Memoria Local)

##### `src/features/favorites/types/favorite.types.ts`
- **¿Qué es y qué hace?** Define qué guardamos de cada anime favorito (por ejemplo, `id`, `title`, `posterUrl`, `addedAt`) y qué funciones ofrece el contexto de favoritos.
- **¿Con quién habla?** Lo usan `FavoritesContext.tsx`, `useFavorites.ts`, `FavoriteButton.tsx` y `FavoritesPage.tsx`.
- **Ejemplo mínimo de código:**
```ts
export interface FavoriteItem {
  id: string;
  title: string;
  posterUrl: string;
}

export interface FavoritesContextValue {
  favorites: FavoriteItem[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (item: FavoriteItem) => void;
}
```

##### `src/features/favorites/context/FavoritesContext.tsx`
- **¿Qué es y qué hace?** Es la **memoria compartida** de los favoritos. Guarda la lista en un estado de React sincronizado con `localStorage` (usando `storage.ts`) para que no se pierda al cerrar el navegador.
- **¿Con quién habla?** Usa `getStorageItem` y `setStorageItem` de `@/shared/utils/storage`. Envuelve a toda la app desde `src/app/Providers.tsx` y es leído por `useFavorites.ts`.
- **Ejemplo mínimo de código:**
```tsx
import { createContext, useState, type ReactNode } from "react";
import { getStorageItem, setStorageItem } from "@/shared/utils/storage";
import type { FavoriteItem, FavoritesContextValue } from "../types/favorite.types";

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => getStorageItem("kitsu_favs", []));
  const isFavorite = (id: string) => favorites.some((f) => f.id === id);
  const toggleFavorite = (item: FavoriteItem) => {
    const next = isFavorite(item.id) ? favorites.filter((f) => f.id !== item.id) : [...favorites, item];
    setFavorites(next);
    setStorageItem("kitsu_favs", next);
  };
  return <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite }}>{children}</FavoritesContext.Provider>;
}
```

##### `src/features/favorites/hooks/useFavorites.ts`
- **¿Qué es y qué hace?** Es un **atajo seguro** para leer `FavoritesContext`. Verifica que el componente esté dentro de `FavoritesProvider` y devuelve `{ favorites, isFavorite, toggleFavorite }`.
- **¿Con quién habla?** Consume `FavoritesContext.tsx` y es usado por `FavoriteButton.tsx` y `useFavoriteAnimes.ts`.
- **Ejemplo mínimo de código:**
```ts
import { useContext } from "react";
import { FavoritesContext } from "../context/FavoritesContext";

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites debe usarse dentro de FavoritesProvider");
  return ctx;
}
```

##### `src/features/favorites/hooks/useFavoriteAnimes.ts`
- **¿Qué es y qué hace?** Prepara o filtra los animes guardados para mostrarlos en `FavoritesPage` (por ejemplo, ordenándolos o permitiendo búsqueda local dentro de tus favoritos).
- **¿Con quién habla?** Usa `useFavorites.ts` y entrega la lista lista para renderizar a `FavoritesPage.tsx`.
- **Ejemplo mínimo de código:**
```ts
import { useFavorites } from "./useFavorites";

export function useFavoriteAnimes() {
  const { favorites, toggleFavorite } = useFavorites();
  return {
    favorites,
    count: favorites.length,
    toggleFavorite,
  };
}
```

##### `src/features/favorites/components/FavoriteButton.tsx`
- **¿Qué es y qué hace?** Es el **botón de corazón** reutilizable. Se pinta encendido si el anime ya está guardado y apagado si no; al hacer clic, lo agrega o lo quita de favoritos.
- **¿Con quién habla?** Usa `useFavorites.ts` y `showToast` (`shared/lib/sweetAlert.ts`). Se exporta en `favorites/index.ts` para insertarse en slots de tarjetas o cabeceras.
- **Ejemplo mínimo de código:**
```tsx
import { useFavorites } from "../hooks/useFavorites";
import type { FavoriteItem } from "../types/favorite.types";

export function FavoriteButton({ item }: { item: FavoriteItem }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(item.id);
  return (
    <button onClick={() => toggleFavorite(item)} aria-label="Alternar favorito">
      {active ? "❤️" : "🤍"}
    </button>
  );
}
```

##### `src/features/favorites/components/EmptyFavorites.tsx`
- **¿Qué es y qué hace?** Es la **pantalla amable de bandeja vacía**. Cuando el usuario aún no ha guardado ningún anime, le explica cómo hacerlo y le da un botón para ir al catálogo.
- **¿Con quién habla?** Es renderizado por `FavoritesPage.tsx` cuando `favorites.length === 0`. Usa `Link` de `react-router` y `Button` de `shared/`.
- **Ejemplo mínimo de código:**
```tsx
import { Link } from "react-router";
import { Button } from "@/shared/components/ui/Button";

export function EmptyFavorites() {
  return (
    <div className="py-16 text-center space-y-4">
      <p className="text-slate-400">Aún no tienes animes en tu bóveda de favoritos.</p>
      <Link to="/catalog"><Button>Explorar catálogo</Button></Link>
    </div>
  );
}
```

##### `src/features/favorites/pages/FavoritesPage.tsx`
- **¿Qué es y qué hace?** Es la **bóveda personal** (`/favorites`). Muestra todos los animes guardados por el usuario o, si no hay ninguno, muestra `EmptyFavorites`.
- **¿Con quién habla?** Se expone por `favorites/index.ts` hacia `AppRouter.tsx`. Usa `useFavoriteAnimes`, `EmptyFavorites` y `FavoriteButton`.
- **Ejemplo mínimo de código:**
```tsx
import { useFavoriteAnimes } from "../hooks/useFavoriteAnimes";
import { EmptyFavorites } from "../components/EmptyFavorites";
import { FavoriteButton } from "../components/FavoriteButton";

export function FavoritesPage() {
  const { favorites } = useFavoriteAnimes();
  if (favorites.length === 0) return <EmptyFavorites />;
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-6">
      {favorites.map((fav) => <div key={fav.id}>{fav.title} <FavoriteButton item={fav} /></div>)}
    </div>
  );
}
```

##### `src/features/favorites/index.ts`
- **¿Qué es y qué hace?** Es la **aduana pública** de `favorites`. Expone `FavoritesProvider` (para `Providers.tsx`), `FavoritesPage` (para `AppRouter.tsx`) y `FavoriteButton` (para insertarlo en slots).
- **¿Con quién habla?** Es el único punto de entrada que deben importar `app/` u otras capas externas.
- **Ejemplo mínimo de código:**
```ts
export { FavoritesProvider } from "./context/FavoritesContext";
export { FavoritesPage } from "./pages/FavoritesPage";
export { FavoriteButton } from "./components/FavoriteButton";
export type { FavoriteItem } from "./types/favorite.types";
```

---

## 4. Ejemplo Práctico: La Vida de un Clic

Imagina que el usuario está viendo la portada o el catálogo y hace clic en el corazón **"Agregar a Favoritos"** dentro de una tarjeta de anime. Esto es exactamente lo que ocurre en orden cronológico:

1. **Paso 1 — El escenario preparado (`src/features/catalog/components/AnimeCard.tsx`):**
   `AnimeCard` dibujó la tarjeta del anime y dejó un hueco (`actionSlot`). En ese hueco está montado `<FavoriteButton />` (que vino a través de la aduana `features/favorites/index.ts`). El usuario hace clic sobre el corazón.
2. **Paso 2 — El botón captura el clic (`src/features/favorites/components/FavoriteButton.tsx`):**
   El evento `onClick` de `FavoriteButton` se dispara y llama a `toggleFavorite(item)` pasándole el `id`, `title` y `posterUrl` del anime.
3. **Paso 3 — El puente hacia la memoria (`src/features/favorites/hooks/useFavorites.ts`):**
   `FavoriteButton` obtuvo la función `toggleFavorite` gracias al hook `useFavorites()`, que está conectado al `FavoritesContext` provisto arriba por `src/app/Providers.tsx`.
4. **Paso 4 — Se actualiza el estado global (`src/features/favorites/context/FavoritesContext.tsx`):**
   `FavoritesContext` revisa si el `id` ya existía en `favorites`. Como es nuevo, crea un nuevo arreglo agregándolo y actualiza el estado de React (`setFavorites(next)`).
5. **Paso 5 — Se guarda en disco (`src/shared/utils/storage.ts`):**
   Inmediatamente después, `FavoritesContext` llama a `setStorageItem("kitsu_favs", next)` para escribir la lista actualizada en `localStorage`, asegurando que sobreviva si el usuario recarga la página.
6. **Paso 6 — La pantalla reacciona y confirma (`FavoriteButton.tsx` + `src/shared/lib/sweetAlert.ts`):**
   Como el estado del contexto cambió, React vuelve a renderizar `FavoriteButton`: ahora `isFavorite(item.id)` devuelve `true`, el ícono pasa de `🤍` a `❤️`, y opcionalmente `showToast("Agregado a favoritos")` muestra una notificación rápida en la esquina de la pantalla.
