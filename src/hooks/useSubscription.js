import { useEffect, useState } from 'react'

// One hook for any "subscribeTo…" service function. deps = the arguments it needs.
export function useSubscription(subscribe, deps, initial = null) {
  const [state, setState] = useState(() => ({
    data: initial,
    loading: true,
    error: null,
    deps: [...deps],
  }))
  const depsChanged =
    state.deps.length !== deps.length ||
    deps.some((value, index) => !Object.is(value, state.deps[index]))

  useEffect(() => {
    if (deps.some((d) => d == null)) return

    let active = true
    const unsubscribe = subscribe(
      ...deps,
      (value) => {
        if (!active) return
        setState((current) => ({
          ...current,
          data: value,
          loading: false,
          error: null,
          deps: [...deps],
        }))
      },
      (err) => {
        if (!active) return
        setState((current) => ({
          ...current,
          loading: false,
          error: err.message,
          deps: [...deps],
        }))
      },
    )
    return () => {
      active = false
      unsubscribe()
    }
  // The hook's API defines deps as the subscription arguments.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscribe, ...deps])

  return {
    data: state.data,
    loading: state.loading || depsChanged || deps.some((d) => d == null),
    error: state.error,
  }
}
