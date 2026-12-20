import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'
import React from 'react'

import { TextWithoutOSScale } from '../../text-without-os-scale'
import { OptionHighlight } from '../../option-highlight'
import { getColors } from '../../../utils'
import { useOptionSizes, useScaleAndCallbackOnTap } from '../../../hooks'

type DrawerChoiceProps = {
  readonly text: string
  readonly isChosen: boolean
  readonly onTap: () => void
}

// One of a pair of choices, each a white outlined button. The chosen one has a
// dark outline and its word in bold on the half-height highlight, as a chosen
// item in a menu's list has.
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
      backgroundColor: colors.menuChoice,
    },
    label: {
      fontSize: itemFont,
      fontWeight: isChosen ? 'bold' : 'normal',
      color: colors.menuStrongText,
    },
  })
  const labelText = (
    <TextWithoutOSScale style={label}>{text}</TextWithoutOSScale>
  )
  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        accessibilityRole="button"
        accessibilityState={{ selected: isChosen }}
        style={[choice, animatedStyle]}
      >
        {isChosen ? <OptionHighlight>{labelText}</OptionHighlight> : labelText}
      </Animated.View>
    </GestureDetector>
  )
}
