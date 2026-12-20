import { StyleSheet, View } from 'react-native'
import React from 'react'

import { getColors } from '../../utils'
import { useOptionSizes } from '../../hooks'

type OptionHighlightProps = {
  readonly children: React.ReactNode
  // How far in from each end the band starts, when the children aren't a single
  // run of text, such as a row's two columns. Without it the band reaches a
  // little past the text.
  readonly inset?: number
}

// The menus' mark for a current or chosen value: a pink band behind the lower
// half of the text
export const OptionHighlight = ({
  children,
  inset,
}: OptionHighlightProps): React.ReactElement => {
  const colors = getColors()
  const { itemGap } = useOptionSizes()
  const { wrapper, band } = StyleSheet.create({
    wrapper: {
      flexDirection: 'row',
      paddingHorizontal: inset === undefined ? itemGap : 0,
    },
    band: {
      position: 'absolute',
      left: inset ?? 0,
      right: inset ?? 0,
      bottom: 1,
      height: '45%',
      backgroundColor: colors.harpguruPink,
    },
  })
  // The outer column takes its height from the text, whatever the parent. In a
  // row of fixed height, React Native's Yoga sizes the band's percentage
  // against the row instead.
  return (
    <View>
      <View style={wrapper}>
        <View style={band} />
        {children}
      </View>
    </View>
  )
}
