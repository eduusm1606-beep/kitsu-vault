import { useEffect, useState } from "react";
import type { Category } from "../types/catalog.types";
import { fetchCategories } from "../services/catalogApi";
import { mapCategory } from "../services/catalogMapper";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(res.data.map(mapCategory)))
      .finally(() => setIsLoading(false));
  }, []);

  return { categories, isLoading };
}