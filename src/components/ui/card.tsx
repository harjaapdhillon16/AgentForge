import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-stone-200 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.04)]",
        className,
      )}
      {...props}
    />
  );
}
