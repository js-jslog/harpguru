import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated'
import { LegacyFlatList as FlatList } from 'react-native-gesture-handler'
import { StyleSheet, View } from 'react-native'
import React from 'react'

import { TextWithoutOSScale } from '../text-without-os-scale'
import { getColors, toTranslucentColor } from '../../utils'
import type { WithTransition } from '../../types'
import { getWindowDimensions } from '../../packages/get-window-dimensions'
import { useOptionSizes } from '../../hooks'
import { leftColumnShare } from '../../constants'

export type OptionListProps = WithTransition & {
  readonly useItems: () => ReadonlyArray<React.ReactElement>
  // A list of two columns names them in headings that stay in view
  readonly columnHeadings?: readonly [string, string]
}

export const OptionList = ({
  useItems,
  columnHeadings,
  transitionValue,
}: OptionListProps): React.ReactElement => {
  const { listGutter, columnWidth, headingFont, itemGap } = useOptionSizes()
  const { longEdge } = getWindowDimensions()
  const colors = getColors()
  const { list, content, headings, heading } = StyleSheet.create({
    list: {
      marginLeft: longEdge * leftColumnShare,
    },
    content: {
      paddingVertical: itemGap * 2,
      paddingRight: listGutter,
    },
    headings: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingVertical: itemGap,
      backgroundColor: toTranslucentColor(colors.pageColor, 0.92),
    },
    heading: {
      width: columnWidth,
      textAlign: 'center',
      fontSize: headingFont,
      fontWeight: 'bold',
      letterSpacing: headingFont * 0.06,
      textTransform: 'uppercase',
      color: colors.inertOutline,
    },
  })

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(transitionValue.value, [0, 1], [longEdge, 0])
    return {
      transform: [{ translateX }],
      opacity: transitionValue.value,
    }
  })

  const headingsElement =
    columnHeadings === undefined ? undefined : (
      <View style={headings}>
        {columnHeadings.map((text) => (
          <TextWithoutOSScale key={text} style={heading}>
            {text}
          </TextWithoutOSScale>
        ))}
      </View>
    )

  return (
    <Animated.View style={[{ ...StyleSheet.absoluteFill }, animatedStyle]}>
      <FlatList
        style={list}
        contentContainerStyle={content}
        data={useItems()}
        ListHeaderComponent={headingsElement}
        stickyHeaderIndices={headingsElement === undefined ? undefined : [0]}
        renderItem={({ item }) => <>{item}</>}
        keyExtractor={(_item, index) => `${index}`}
      />
    </Animated.View>
  )
}
