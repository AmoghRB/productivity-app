import { forwardRef } from "react";
import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

// Reusable styled textarea with ref forwarding.
// Why needed: keeps multiline input behavior/style consistent in every modal/page.
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[96px] w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm text-[var(--fg)]",
      // 🔥 IMPORTANT - Understand this: matches focus treatment of Input for consistent UX.
      "placeholder:text-[var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
      className
    )}
    // 🧪 TRY EDITING THIS: increase `min-h` if you want longer notes by default.
    {...props}
  />
));

Textarea.displayName = "Textarea";

// File summary:
// - Responsible for the shared multiline text input primitive.
// - Deeply understand style consistency and forwarded refs for composability.
