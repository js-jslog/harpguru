import Animated, {
  useAnimatedStyle,
  useAnimatedProps,
} from 'react-native-reanimated'
import React from 'react'

import { MenuRoundButton } from '../menu-round-button'
import type { WithStateValue, WithTransition } from '../../types'
import { useOptionSizes } from '../../hooks'

import { useOptionStackPointerProperties } from './hooks'

export type OptionStackPointerProps = WithStateValue &
  WithTransition & {
    readonly stackLength: number
    readonly direction: 'NEXT' | 'PREVIOUS'
  }

export const OptionStackPointer = (
  props: OptionStackPointerProps
): React.ReactElement => {
  const {
    nextInStack,
    nextPointerEvents,
    nextPointerOpacity,
    prevInStack,
    prevPointerEvents,
    prevPointerOpacity,
  } = useOptionStackPointerProperties(props)
  const { smallGutter } = useOptionSizes()

  const { direction } = props
  const opacity = direction === 'NEXT' ? nextPointerOpacity : prevPointerOpacity
  const onPress = direction === 'NEXT' ? nextInStack : prevInStack
  const icon = direction === 'NEXT' ? 'up' : 'down'

  const animatedProps = useAnimatedProps(() => {
    const pointerEvents =
      direction === 'NEXT' ? nextPointerEvents.value : prevPointerEvents.value
    return {
      pointerEvents,
    }
  })
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      position: 'absolute',
      left: smallGutter,
      top: direction === 'NEXT' ? smallGutter : undefined,
      bottom: direction === 'NEXT' ? undefined : smallGutter,
    }
  })

  return (
    <Animated.View animatedProps={animatedProps} style={[animatedStyle]}>
      <MenuRoundButton
        glyph={icon}
        accessibilityLabel={direction === 'NEXT' ? 'Next list' : 'Previous list'}
        onTap={onPress}
      />
    </Animated.View>
  )
}
