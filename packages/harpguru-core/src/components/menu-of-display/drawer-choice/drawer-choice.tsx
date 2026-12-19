import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'
import React from 'react'

import { TextWithoutOSScale } from '../../text-without-os-scale'
import { getColors } from '../../../utils'
import { useOptionSizes, useScaleAndCallbackOnTap } from '../../../hooks'

type DrawerChoiceProps = {
  readonly text: string
  readonly isChosen: boolean
  readonly onTap: () => void
}

// One of a pair of choices: the chosen one is a chip, as a chosen item in a
// menu's list is, and the other a plain outlined button
export const DrawerChoice = ({
  text,
  isChosen,
  onTap,
}: DrawerChoiceProps): React.ReactElement => {
  const colors = getColors()
  const { tapSize, choiceMinWidth, itemPadding, cornerRadius, itemFont } =
    useOptionSizes()
  const [tapAnimationValue, tapGesture] = useScaleAndCallbackOnTap(onTap)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tapAnimationValue.value }],
  }))
  const { choice, label } = StyleSheet.create({
    choice: {
      minWidth: choiceMinWidth,
      height: tapSize,
      paddingHorizontal: itemPadding,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: cornerRadius,
      borderWidth: isChosen ? 2 : 1,
      borderColor: isChosen ? colors.menuStrongText : colors.menuChoiceOutline,
      backgroundColor: isChosen ? colors.harpguruPink : colors.menuChoice,
    },
    label: {
      fontSize: itemFont,
      fontWeight: isChosen ? 'bold' : 'normal',
      color: colors.menuStrongText,
    },
  })
  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        accessibilityRole="button"
        accessibilityState={{ selected: isChosen }}
        style={[choice, animatedStyle]}
      >
        <TextWithoutOSScale style={label}>{text}</TextWithoutOSScale>
      </Animated.View>
    </GestureDetector>
  )
}
