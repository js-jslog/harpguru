import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'
import React from 'react'

import { useLabelCounterScale } from '../menu'
import type { MenuProps, ChildrenProps } from '../../types'
import {
  useScaleAndCallbackOnTap,
  useScaledMenuLabelProtrusion,
} from '../../hooks'

export const MenuAccessOpen = ({
  openCloseMenu,
  children,
}: Pick<MenuProps, 'openCloseMenu'> & ChildrenProps): React.ReactElement => {
  const labelCounterScale = useLabelCounterScale()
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
