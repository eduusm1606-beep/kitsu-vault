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