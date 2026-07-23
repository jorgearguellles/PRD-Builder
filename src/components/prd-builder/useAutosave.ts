import { useEffect, useRef } from "react";

const STORAGE_KEY = "prdBuilderData_v2";

export interface PersistedState {
  productName: string;
  answers: Record<string, string>;
}

export function loadPersisted(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedState;
  } catch {
    return null;
  }
}

export function persistNow(state: PersistedState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* localStorage puede fallar en modo privado; no es crítico */
  }
}

export function clearPersisted() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}

/**
 * Guarda con debounce mientras el usuario escribe, y expone un flush()
 * para forzar guardado inmediato (usado en onBlur y beforeunload).
 */
export function useDebouncedAutosave(state: PersistedState, onSave?: () => void, delay = 400) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const flush = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    persistNow(stateRef.current);
    onSave?.();
  };

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      persistNow(stateRef.current);
    }, delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.productName, JSON.stringify(state.answers)]);

  useEffect(() => {
    const handleBeforeUnload = () => persistNow(stateRef.current);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  return { flush };
}
