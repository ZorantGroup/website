import { useMemo, useSyncExternalStore } from "react";
import { getCurrentUser, getSessionEmail, subscribe } from "./auth";

// Returns the logged-in user ({ name, email, createdAt }) or null.
// Re-renders automatically on login/logout (also across browser tabs).
export default function useAuth() {
  const email = useSyncExternalStore(subscribe, getSessionEmail, () => null);
  return useMemo(() => (email ? getCurrentUser() : null), [email]);
}
