import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'
import React from 'react'
import { AntDesign } from '@expo/vector-icons'

import { getColors } from '../../utils'
import { useOptionSizes, useScaleAndCallbackOnTap } from '../../hooks'

type MenuRoundButtonProps = {
  readonly glyph: 'up' | 'down' | 'close'
  readonly accessibilityLabel: string
  readonly onTap: () => void
}

// The menus' arrows and close cross: dark round buttons with gold glyphs,
// the pairing of the tabs, so they stand out from the menu's own content
export const MenuRoundButton = ({
  glyph,
  accessibilityLabel,
  onTap,
}: MenuRoundButtonProps): React.ReactElement => {
  const { tapSize, glyphSize } = useOptionSizes()
  const colors = getColors()
  const [tapAnimationValue, tapGesture] = useScaleAndCallbackOnTap(onTap)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tapAnimationValue.value }],
  }))
  const { button } = StyleSheet.create({
    button: {
      width: tapSize,
      height: tapSize,
      borderRadius: tapSize / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.inertOutline,
      elevation: 4,
      shadowColor: '#000',
      shadowOpacity: 0.3,
      shadowRadius: 3,
      shadowOffset: { width: 0, height: 2 },
    },
  })
  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[button, animatedStyle]}
      >
        <AntDesign name={glyph} size={glyphSize} color={colors.harpguruGold} />
      </Animated.View>
    </GestureDetector>
  )
}
