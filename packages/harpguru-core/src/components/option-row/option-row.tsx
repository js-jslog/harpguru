import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet, View } from 'react-native'
import React from 'react'

import { OptionValueText } from '../option-value'
import type { OptionValueProps } from '../option-value'
import { OptionHighlight } from '../option-highlight'
import { getColors } from '../../utils'
import { useOptionSizes, useScaleAndCallbackOnTap } from '../../hooks'

// The share of a column's width at each end of a row that its band leaves out
const rowHighlightInset = 0.2

export type OptionRowProps = {
  // One value, or a row's two, each in a column of its own
  readonly values:
    | readonly [OptionValueProps['value']]
    | readonly [OptionValueProps['value'], OptionValueProps['value']]
  readonly isSelected: boolean
  readonly isMultiSelect?: boolean
  readonly onTap: () => void
}

// A list's item. A chosen one is bold on the half-height pink highlight. A
// two-column row is one choice, so its band runs unbroken from under the first
// value to under the second.
export const OptionRow = ({
  values,
  isSelected,
  isMultiSelect = false,
  onTap,
}: OptionRowProps): React.ReactElement => {
  const colors = getColors()
  const { tapSize, itemFont, itemPadding, itemGap, columnWidth } =
    useOptionSizes()
  const isRow = values.length === 2
  const isEnabled = !isSelected || isMultiSelect
  const [tapAnimationValue, tapGesture] = useScaleAndCallbackOnTap(onTap)
  const gesture = tapGesture.enabled(isEnabled)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tapAnimationValue.value }],
  }))

  const { item, column, unchosen } = StyleSheet.create({
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-end',
      height: tapSize,
      marginVertical: itemGap / 2,
      paddingHorizontal: isRow ? 0 : itemPadding - itemGap,
    },
    column: {
      width: columnWidth,
      alignItems: 'center',
    },
    unchosen: {
      flexDirection: 'row',
      paddingHorizontal: isRow ? 0 : itemGap,
    },
  })
  const texts = values.map((value, index) => (
    <View key={index} style={isRow ? column : undefined}>
      <OptionValueText
        value={value}
        fontSize={itemFont}
        fontWeight={isSelected ? 'bold' : 'normal'}
        color={isSelected ? colors.menuStrongText : colors.menuText}
      />
    </View>
  ))
  const content = isSelected ? (
    <OptionHighlight
      inset={isRow ? columnWidth * rowHighlightInset : undefined}
    >
      {texts}
    </OptionHighlight>
  ) : (
    <View style={unchosen}>{texts}</View>
  )

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        style={[item, animatedStyle]}
      >
        {content}
      </Animated.View>
    </GestureDetector>
  )
}
