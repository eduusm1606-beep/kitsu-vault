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