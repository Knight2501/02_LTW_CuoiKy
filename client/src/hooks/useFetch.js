// client/src/hooks/useFetch.js
import { useCallback, useEffect, useState } from 'react';

// fetcher: () => Promise<envelope { data, meta? }>, vd () => recipesApi.list(params)
// deps: khi đổi thì tải lại. skip=true thì không gọi.
const useFetch = (fetcher, deps = [], { skip = false } = {}) => {
  const [state, setState] = useState({ data: null, meta: null, loading: !skip, error: null });
  const [tick, setTick] = useState(0);
  const refetch = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (skip) {
      setState((s) => (s.loading ? { ...s, loading: false } : s));
      return undefined;
    }
    let cancelled = false; // cờ hủy khi unmount / deps đổi
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.resolve()
      .then(() => fetcher())
      .then((envelope) => {
        if (!cancelled) setState({ data: envelope.data, meta: envelope.meta ?? null, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState((s) => ({ ...s, loading: false, error }));
      });
    return () => {
      cancelled = true;
    };
    // fetcher thường là arrow function tạo mới mỗi lần render nên chỉ phụ thuộc `deps`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, skip, tick]);

  return { ...state, refetch };
};

export default useFetch;
