import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'
import React from 'react'

import type { MenuProps, ChildrenProps } from '../../types'
import {
  useScaleAndCallbackOnTap,
  useMenuAnimationValues,
  useScaledMenuLabelProtrusion,
} from '../../hooks'

export const MenuAccessOpen = ({
  isMenuStashed,
  isLabelHidden,
  stashPosition,
  openCloseMenu,
  children,
}: MenuProps & ChildrenProps): React.ReactElement => {
  const { labelCounterScale } = useMenuAnimationValues(
    isMenuStashed,
    isLabelHidden,
    stashPosition
  )
  const scaledLabelProtrusion = useScaledMenuLabelProtrusion()

  const { style } = StyleSheet.create({
    style: {
      alignItems: 'center',
      justifyContent: 'center',
      width: scaledLabelProtrusion,
    },
  })

  const [tapAnimationValue, tapGesture] =
    useScaleAndCallbackOnTap(openCloseMenu)

  // The label's resting size is 1 plus its counter scale; the tap shrinks
  // that whole size, so the feedback looks the same whichever the menu state.
  const animatedStyle = useAnimatedStyle(() => {
    const restingScaleValue = 1 + labelCounterScale.value
    return {
      transform: [{ scale: restingScaleValue * tapAnimationValue.value }],
    }
  })

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View style={style}>
        <Animated.View style={[animatedStyle]}>{children}</Animated.View>
      </Animated.View>
    </GestureDetector>
  )
}
