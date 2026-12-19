import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet, View } from 'react-native'
import React from 'react'

import { OptionValueText } from '../option-value'
import type { OptionValueProps } from '../option-value'
import { getColors } from '../../utils'
import { useOptionSizes, useScaleAndCallbackOnTap } from '../../hooks'

export type OptionChipProps = {
  // One value, or a row's two, each in a column of its own
  readonly values:
    | readonly [OptionValueProps['value']]
    | readonly [OptionValueProps['value'], OptionValueProps['value']]
  readonly isSelected: boolean
  readonly isMultiSelect?: boolean
  readonly onTap: () => void
}

// A list's item. A chosen one is a pink chip with a dark outline: a chip
// always means something that can be pressed.
export const OptionChip = ({
  values,
  isSelected,
  isMultiSelect = false,
  onTap,
}: OptionChipProps): React.ReactElement => {
  const colors = getColors()
  const {
    tapSize,
    itemFont,
    itemPadding,
    itemGap,
    cornerRadius,
    columnWidth,
  } = useOptionSizes()
  const isRow = values.length === 2
  const isEnabled = !isSelected || isMultiSelect
  const [tapAnimationValue, tapGesture] = useScaleAndCallbackOnTap(onTap)
  const gesture = tapGesture.enabled(isEnabled)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tapAnimationValue.value }],
  }))

  const { chip, column } = StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-end',
      height: tapSize,
      marginVertical: itemGap / 2,
      paddingHorizontal: isRow ? 0 : itemPadding,
      borderRadius: cornerRadius,
      borderWidth: 2,
      borderColor: isSelected ? colors.menuStrongText : 'transparent',
      backgroundColor: isSelected ? colors.harpguruPink : 'transparent',
    },
    column: {
      width: columnWidth,
      alignItems: 'center',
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

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        style={[chip, animatedStyle]}
      >
        {texts}
      </Animated.View>
    </GestureDetector>
  )
}
