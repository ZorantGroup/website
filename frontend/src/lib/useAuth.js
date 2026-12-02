import { useSyncExternalStore } from "react";
import { getCurrentUser, subscribe } from "./auth";

// Returns the logged-in user (or null). Re-renders on login, logout and profile changes.
export default function useAuth() {
  return useSyncExternalStore(subscribe, getCurrentUser, () => null);
}
