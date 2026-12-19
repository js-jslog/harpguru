import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { StyleSheet } from 'react-native'
import React, { createContext, useContext } from 'react'

import type { MenuProps, ChildrenProps } from '../../types'
import { useHarpGuruStore } from '../../store'
import {
  useMenuAnimationValues,
  useScaledMenuLabelProtrusion,
} from '../../hooks'

// The tab inside a menu counter-scales by the menu's own scale, so it shares
// the menu's animated values rather than deriving a second set.
const LabelCounterScaleContext = createContext<SharedValue<number> | null>(
  null
)

export const useLabelCounterScale = (): SharedValue<number> => {
  const labelCounterScale = useContext(LabelCounterScaleContext)
  if (labelCounterScale === null) {
    throw new Error('useLabelCounterScale must be used within a Menu')
  }
  return labelCounterScale
}

export const Menu = ({
  isMenuStashed,
  isLabelHidden,
  stashPosition,
  children,
}: Omit<MenuProps, 'openCloseMenu'> & ChildrenProps): React.ReactElement => {
  const { slideX, slideY, scale, backgroundColor, labelCounterScale } =
    useMenuAnimationValues(isMenuStashed, isLabelHidden, stashPosition)
  const scaledLabelProtrusion = useScaledMenuLabelProtrusion()

  const dynamicSizes = useHarpGuruStore((state) => state.dynamicSizes)
  const { 9: borderRadius } = dynamicSizes
  const styles = StyleSheet.create({
    animated: {
      ...StyleSheet.absoluteFill,
      zIndex: 10,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      left: scaledLabelProtrusion * -1,
      flexDirection: 'row',
      justifyContent: 'flex-start',
      borderRadius,
    },
  })

  const animatedStyle1 = useAnimatedStyle(() => {
    return {
      // WARNING: the order these transforms are listed is
      // important. I think the size of the translations
      // will be reduced proportionally to the scaling if
      // the scaling is performed first. This is platform
      // independent.
      transform: [
        { translateY: slideY.value },
        { translateX: slideX.value },
        { scale: scale.value },
      ],
    }
  })

  const animatedStyle2 = useAnimatedStyle(() => {
    return {
      backgroundColor: backgroundColor.value,
    }
  })

  return (
    <LabelCounterScaleContext.Provider value={labelCounterScale}>
      <Animated.View style={[styles.animated, animatedStyle1]}>
        <Animated.View style={[styles.overlay, animatedStyle2]}>
          {children}
        </Animated.View>
      </Animated.View>
    </LabelCounterScaleContext.Provider>
  )
}
