import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

// Reusable styled input component with ref forwarding.
// Why needed: keeps form styling and accessibility behavior consistent everywhere.
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-md border border-[var(--border)] bg-white px-3 text-sm text-[var(--fg)]",
        // 🔥 IMPORTANT - Understand this: focus-visible styles preserve keyboard accessibility.
        "placeholder:text-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
        className
      )}
      // 🧪 TRY EDITING THIS: add `disabled:` utility classes to style disabled state globally.
      {...props}
    />
  )
);

Input.displayName = "Input";

// File summary:
// - Responsible for a consistent text input primitive used across forms.
// - Deeply understand ref forwarding + shared focus styles.
