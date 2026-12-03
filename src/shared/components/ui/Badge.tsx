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