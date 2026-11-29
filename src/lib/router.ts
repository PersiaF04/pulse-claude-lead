import { useCallback, useEffect, useState } from 'react'

export type Route = 'board' | 'history' | 'notfound'
export type Path = '/' | '/history'

export function parseRoute(pathname: string): Route {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  if (path === '/') return 'board'
  if (path === '/history') return 'history'
  return 'notfound'
}

const current = (): Route => parseRoute(window.location.pathname)

// Every mounted useRoute resyncs on popstate. pushState does not fire popstate,
// so navigate() dispatches one itself to keep all subscribers (e.g. several Links) in step.
export function useRoute(): { route: Route; navigate: (path: Path) => void } {
  const [route, setRoute] = useState<Route>(current)

  useEffect(() => {
    const sync = () => setRoute(current())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const navigate = useCallback((path: Path) => {
    window.history.pushState(null, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, [])

  return { route, navigate }
}
