import { useAuthContext } from '../contexts/AuthContext';

/**
 * Thin re-export so components import from `hooks/` consistently rather
 * than reaching into contexts directly — keeps the context implementation
 * swappable later (e.g. moving to a store) without touching every component.
 */
export function useAuth() {
  return useAuthContext();
}
