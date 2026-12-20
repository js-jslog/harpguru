import { createContext, useContext, useRef } from 'react'
import type { MutableRefObject } from 'react'

import { useHarpGuruStore } from '../../store'
import type { HarpGuruStore } from '../../store'

type MenuHold = {
  // Read as a selector runs, so a held menu ignores the store without
  // re-rendering to learn that it should
  readonly isHeldRef: MutableRefObject<boolean>
  // Changes each time the menu opens, so its contents re-render then and
  // catch up with the store
  readonly openings: number
}

export const MenuHoldContext = createContext<MenuHold | null>(null)

// Reads the store as useHarpGuruStore does, except inside a closed menu,
// where it keeps the value it last read, so a change to the harp face doesn't
// redraw lists nobody can see. Outside a menu it reads the store as ever.
export const useMenuStore = <T>(selector: (state: HarpGuruStore) => T): T => {
  const menuHold = useContext(MenuHoldContext)
  const lastRead = useRef<{ readonly value: T } | null>(null)
  return useHarpGuruStore((state) => {
    if (menuHold?.isHeldRef.current && lastRead.current !== null) {
      return lastRead.current.value
    }
    const value = selector(state)
    lastRead.current = { value }
    return value
  })
}
