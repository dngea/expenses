import { useCallback, useEffect, useState, type DependencyList } from "react";

interface AsyncState<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  reload: () => void;
}

/**
 * Runs `load` on mount and whenever `deps` change (like useEffect). Pass `null` as `load`
 * to skip loading. Stale responses (from earlier deps) are ignored.
 */
export function useAsync<T>(
  load: (() => Promise<T>) | null,
  deps: DependencyList,
): AsyncState<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<unknown>();
  const [loading, setLoading] = useState(load !== null);
  const [reloadKey, setReloadKey] = useState(0);

  // When the deps change, reset loading/error during render (React's "adjust state when
  // a prop changes" pattern) instead of with setState inside the effect.
  const key = [...deps, reloadKey, load !== null];
  const [prevKey, setPrevKey] = useState(key);
  if (!sameDeps(prevKey, key)) {
    setPrevKey(key);
    setLoading(load !== null);
    setError(undefined);
  }

  useEffect(() => {
    if (!load) return;
    let active = true;
    load()
      .then((result) => active && setData(result))
      .catch((err: unknown) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // The caller passes the deps, like useEffect; `load` is a new function each render on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey, load !== null]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  return { data, error, loading, reload };
}

function sameDeps(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
}
