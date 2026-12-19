import { View, StyleSheet } from 'react-native'
import React, { useEffect, useMemo, useRef, useState } from 'react'

import { MenuAccessClose } from '../menu-access-close'
import type { MenuProps, ChildrenProps } from '../../types'
import { MenuHoldContext, useScaledMenuLabelProtrusion } from '../../hooks/'
import { menuAnimationDuration } from '../../constants'

// A closed menu's contents are held still (see useMenuStore), once the menu
// has finished shrinking into its tab, and let go as it opens.
const useMenuHold = (isMenuStashed: boolean) => {
  const isHeldRef = useRef(false)
  const [wasMenuStashed, setWasMenuStashed] = useState(isMenuStashed)
  const [openings, setOpenings] = useState(0)
  if (wasMenuStashed !== isMenuStashed) {
    setWasMenuStashed(isMenuStashed)
    if (!isMenuStashed) setOpenings((count) => count + 1)
  }
  if (!isMenuStashed) isHeldRef.current = false
  useEffect(() => {
    if (!isMenuStashed) return
    const timeout = setTimeout(() => {
      isHeldRef.current = true
    }, menuAnimationDuration)
    return () => clearTimeout(timeout)
  }, [isMenuStashed])
  return useMemo(() => ({ isHeldRef, openings }), [openings])
}

export const MenuFace = ({
  isMenuStashed,
  openCloseMenu,
  children,
}: Pick<MenuProps, 'isMenuStashed' | 'openCloseMenu'> &
  ChildrenProps): React.ReactElement => {
  const menuHold = useMenuHold(isMenuStashed)
  const scaledLabelProtrusion = useScaledMenuLabelProtrusion()
  const { style } = StyleSheet.create({
    style: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      left: scaledLabelProtrusion,
    },
  })
  return (
    <View style={style}>
      <MenuHoldContext.Provider value={menuHold}>
        {children}
      </MenuHoldContext.Provider>
      <MenuAccessClose openCloseMenu={openCloseMenu} />
    </View>
  )
}
