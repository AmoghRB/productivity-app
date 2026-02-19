import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md";
};

// Shared button primitive with variant + size system.
// Why needed: consistent interactions, focus styles, and spacing in one place.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition",
          // 🔥 IMPORTANT - Understand this: keyboard focus ring is centralized here for accessibility.
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2",
          size === "sm" ? "h-8 px-3" : "h-10 px-4",
          variant === "primary" &&
            "bg-[var(--accent)] text-white hover:brightness-110",
          variant === "outline" &&
            "border border-[var(--border)] bg-white text-[var(--fg)] hover:bg-[var(--accent-soft)]",
          variant === "ghost" &&
            "bg-transparent text-[var(--fg)] hover:bg-black/5",
          className
        )}
        // 🧪 TRY EDITING THIS: add a new `danger` variant when you need destructive actions.
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

// File summary:
// - Responsible for the reusable button component API and visual variants.
// - Deeply understand variant composition and shared accessibility behavior.
