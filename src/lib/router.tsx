import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { parseRoute, useRoute, type Path } from './router'

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: Path
  children: ReactNode
}

// Plain left-clicks navigate in-app; modified clicks keep the browser default (new tab, etc.).
export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const { route, navigate } = useRoute()
  const active = parseRoute(to) === route

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    navigate(to)
  }

  return (
    <a {...rest} href={to} aria-current={active ? 'page' : undefined} onClick={handleClick}>
      {children}
    </a>
  )
}
