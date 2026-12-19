import {
  withTiming,
  Easing,
  interpolate,
  interpolateColor,
  useDerivedValue,
} from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'

import { useScaledMenuLabelProtrusion } from '../use-scaled-menu-label-protrusion'
import { getColors, toTranslucentColor } from '../../utils'
import { MenuStashPosition } from '../../types'
import { getWindowDimensions } from '../../packages/get-window-dimensions'
import {
  menuAnimationDuration,
  menuStashedScale,
  menuScaleTranslationFactor,
  menuStashedYOffsetFactor,
  overlayOpacity,
} from '../../constants'

type MenuAnimationValues = {
  readonly slideX: SharedValue<number>
  readonly slideY: SharedValue<number>
  readonly scale: SharedValue<number>
  readonly backgroundColor: SharedValue<string>
  readonly labelCounterScale: SharedValue<number>
}

const UP2 = -2
const UP1 = -1
const MIDDLE = 0
const DOWN1 = 1
const DOWN2 = 2
const stashMap: Record<MenuStashPosition, number> = {
  [MenuStashPosition.First]: UP2,
  [MenuStashPosition.Second]: UP1,
  [MenuStashPosition.Third]: MIDDLE,
  [MenuStashPosition.Fourth]: DOWN1,
  [MenuStashPosition.Fifth]: DOWN2,
}

export const useMenuAnimationValues = (
  isMenuStashed: boolean,
  isLabelHidden: boolean,
  stashPosition: MenuStashPosition
): MenuAnimationValues => {
  const colors = getColors()
  const openColor = toTranslucentColor(colors.pageColor, overlayOpacity)
  const stashXDirection = 1
  const { [stashPosition]: stashYDirection } = stashMap

  const { shortEdge, longEdge } = getWindowDimensions()
  const stashMenuTiming = useDerivedValue(() => {
    return withTiming(isMenuStashed ? 1 : 0, {
      duration: menuAnimationDuration,
      easing: Easing.inOut(Easing.ease),
    })
  })

  const hideLabelTiming = useDerivedValue(() => {
    return withTiming(isLabelHidden ? 1 : 0, {
      duration: menuAnimationDuration,
      easing: Easing.inOut(Easing.ease),
    })
  })
  const hideLabelVector = useScaledMenuLabelProtrusion() * stashXDirection

  const slideX = useDerivedValue(() => {
    const scaledFullX = longEdge * menuScaleTranslationFactor
    const stashedX = longEdge - scaledFullX
    const stashXVector = stashedX * stashXDirection
    const stashXValue = interpolate(
      stashMenuTiming.value,
      [0, 1],
      [0, stashXVector]
    )
    const hideXValue = interpolate(
      hideLabelTiming.value,
      [0, 1],
      [0, hideLabelVector]
    )
    return stashXValue + hideXValue
  })

  const slideY = useDerivedValue(() => {
    const stashedY = shortEdge * menuStashedYOffsetFactor
    const scaledStashedY = stashedY * menuScaleTranslationFactor
    const stashedYVector = scaledStashedY * stashYDirection
    const stashYValue = interpolate(
      stashMenuTiming.value,
      [0, 1],
      [0, stashedYVector]
    )
    return stashYValue
  })
  // Only the ground is see-through: the menu's text and buttons stay solid.
  const backgroundColor = useDerivedValue(() =>
    interpolateColor(
      stashMenuTiming.value,
      [0, 1],
      [openColor, colors.inertOutline]
    )
  )

  const scale = useDerivedValue(() =>
    interpolate(stashMenuTiming.value, [0, 1], [1, menuStashedScale])
  )
  const labelCounterScale = useDerivedValue(() =>
    interpolate(scale.value, [menuStashedScale, 1], [1 / menuStashedScale, 0])
  )

  return {
    slideX,
    slideY,
    scale,
    backgroundColor,
    labelCounterScale,
  }
}
