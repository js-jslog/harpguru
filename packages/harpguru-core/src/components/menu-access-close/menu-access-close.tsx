import { View } from 'react-native'
import React from 'react'

import { MenuRoundButton } from '../menu-round-button'
import type { MenuProps } from '../../types'
import { useOptionSizes } from '../../hooks'

export const MenuAccessClose = ({
  openCloseMenu,
}: Pick<MenuProps, 'openCloseMenu'>): React.ReactElement => {
  const { itemPadding } = useOptionSizes()
  return (
    <View style={{ position: 'absolute', top: itemPadding, right: itemPadding }}>
      <MenuRoundButton
        glyph="close"
        accessibilityLabel="Close the menu"
        onTap={openCloseMenu}
      />
    </View>
  )
}
