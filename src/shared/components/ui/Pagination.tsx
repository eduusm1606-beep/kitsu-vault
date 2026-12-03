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