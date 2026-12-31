import { useCallback, useRef, useState } from 'react'

/** Runs one action at a time. A second tap while the first is still saving does nothing, so nothing is saved twice. */
export function useOnce(): [busy: boolean, once: <T>(action: () => Promise<T>) => Promise<T | undefined>] {
  const [busy, setBusy] = useState(false)
  // State only changes on the next render, which is too late for a fast double tap. A ref changes right away.
  const running = useRef(false)
  const once = useCallback(async <T,>(action: () => Promise<T>) => {
    if (running.current) return undefined
    running.current = true
    setBusy(true)
    try {
      return await action()
    } finally {
      running.current = false
      setBusy(false)
    }
  }, [])
  return [busy, once]
}
