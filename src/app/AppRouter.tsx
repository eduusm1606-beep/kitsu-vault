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