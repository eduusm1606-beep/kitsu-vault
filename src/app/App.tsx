import { Providers } from "@/app/Providers";
import { AppRouter } from "@/app/AppRouter";

export function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}