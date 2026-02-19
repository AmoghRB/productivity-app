import { useEffect, useState } from "react";

// Marks when client-side hydration has completed.
// This prevents UI mismatches when reading localStorage-backed state.
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  // 🔥 IMPORTANT - Understand this
  // `useEffect` only runs in the browser, so this flips true after mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHydrated(true);
  }, []);

  // 🧪 TRY EDITING THIS
  // Temporarily return `true` here to observe hydration mismatch behavior.
  return hydrated;
}

// File summary:
// - Responsible for client-hydration detection.
// - Deeply understand why hydration guards are needed with persisted client state.
