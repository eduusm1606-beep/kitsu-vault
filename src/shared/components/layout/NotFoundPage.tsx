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