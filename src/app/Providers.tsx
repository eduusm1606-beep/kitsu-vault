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