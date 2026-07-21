import { useCallback, useRef, useState } from 'react';

const MAX_HISTORY = 50;

/**
 * Generic undo/redo history manager for any serializable state (used by the
 * editor to track ArtworkLayer[] snapshots).
 */
export function useUndoRedo<T>(initialState: T) {
  const [state, setState] = useState<T>(initialState);
  const past = useRef<T[]>([]);
  const future = useRef<T[]>([]);
  const [, forceRender] = useState(0);

  const set = useCallback(
    (next: T, recordHistory = true) => {
      if (recordHistory) {
        past.current = [...past.current, state].slice(-MAX_HISTORY);
        future.current = [];
      }
      setState(next);
      forceRender((n) => n + 1);
    },
    [state],
  );

  const undo = useCallback(() => {
    if (past.current.length === 0) return;
    const previous = past.current[past.current.length - 1];
    past.current = past.current.slice(0, -1);
    future.current = [state, ...future.current];
    setState(previous);
    forceRender((n) => n + 1);
  }, [state]);

  const redo = useCallback(() => {
    if (future.current.length === 0) return;
    const next = future.current[0];
    future.current = future.current.slice(1);
    past.current = [...past.current, state];
    setState(next);
    forceRender((n) => n + 1);
  }, [state]);

  const reset = useCallback((next: T) => {
    past.current = [];
    future.current = [];
    setState(next);
    forceRender((n) => n + 1);
  }, []);

  return {
    state,
    set,
    undo,
    redo,
    reset,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
  };
}
