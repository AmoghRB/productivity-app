import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

// Thin wrapper for card styling.
// Why needed: keeps panel visuals consistent without repeating long class strings.
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  // 🔥 IMPORTANT - Understand this: changing base classes here updates every card in the app.
  // 🧪 TRY EDITING THIS: tweak padding/radius globally for all card usages.
  return <div className={cn("card rounded-xl p-4", className)} {...props} />;
}

// File summary:
// - Responsible for standardized card container styles.
// - Deeply understand that changing this file impacts every card-based section.
