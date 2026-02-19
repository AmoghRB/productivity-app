"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
};

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  // Close modal on Escape for keyboard accessibility.
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // 🔥 IMPORTANT - Understand this
  // Guarding document access prevents crashes during server rendering.
  if (typeof document === "undefined") return null;
  if (!open) return null;

  // Portal renders modal at document.body so it escapes layout stacking constraints.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div
        className={cn(
          "card w-full max-w-lg rounded-2xl p-6 shadow-soft",
          className
        )}
      >
        <div className="flex items-center justify-between">
          {title && <h3 className="font-display text-lg">{title}</h3>}
          <button
            onClick={onClose}
            className="rounded-md px-2 py-1 text-sm text-[var(--muted)] hover:bg-black/5"
          >
            Close
          </button>
        </div>
        {/* 🧪 TRY EDITING THIS: add backdrop click handling if you want click-outside-to-close behavior. */}
        {/* Modal body content is injected from parent */}
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body
  );
}

// File summary:
// - Responsible for generic modal overlay rendering and close behavior.
// - Deeply understand portal usage and SSR-safe document guards.
