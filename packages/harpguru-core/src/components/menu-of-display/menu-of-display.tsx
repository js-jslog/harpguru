import React, { useCallback, useState } from 'react'
import { Entypo } from '@expo/vector-icons'

import { ShareSheet } from '../share-sheet'
import { MenuFace } from '../menu-face'
import { MenuAccessOpen } from '../menu-access-open'
import { Menu } from '../menu'
import { getColors } from '../../utils'
import type { MenuProps } from '../../types'
import { useHarpGuruStore } from '../../store'

import { DisplayDrawer } from './display-drawer'

// The drawer: how the face is shown, the mode, and sharing it
export const MenuOfDisplay = (menuProps: MenuProps): React.ReactElement => {
  const [isShareSheetVisible, setIsShareSheetVisible] = useState(false)
  const openShareSheet = useCallback(() => setIsShareSheetVisible(true), [])
  const closeShareSheet = useCallback(() => setIsShareSheetVisible(false), [])
  const dynamicSizes = useHarpGuruStore((state) => state.dynamicSizes)

  return (
    <Menu {...menuProps}>
      <MenuFace {...menuProps}>
        <DisplayDrawer openShareSheet={openShareSheet} />
      </MenuFace>
      <MenuAccessOpen {...menuProps}>
        <Entypo
          name="dots-three-vertical"
          size={dynamicSizes.labelIconSize}
          color={getColors().harpguruGold}
        />
      </MenuAccessOpen>
      <ShareSheet isVisible={isShareSheetVisible} onDismiss={closeShareSheet} />
    </Menu>
  )
}
