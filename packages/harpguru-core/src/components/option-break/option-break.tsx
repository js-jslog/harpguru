import { StyleSheet, View } from 'react-native'
import React from 'react'

import { TextWithoutOSScale } from '../text-without-os-scale'
import { getColors } from '../../utils'
import { useOptionSizes } from '../../hooks'

type OptionBreakProps = {
  readonly title?: string
  readonly isTopPadded?: boolean
}

// A quiet heading over part of a list, with a thin rule after it
export const OptionBreak = ({
  title,
  isTopPadded = true,
}: OptionBreakProps): React.ReactElement => {
  const { headingFont, itemGap, itemPadding } = useOptionSizes()
  const colors = getColors()

  const { wrapper, titleStyle, rule } = StyleSheet.create({
    wrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: itemPadding,
      marginTop: isTopPadded ? itemPadding : 0,
      marginBottom: itemGap,
    },
    titleStyle: {
      fontSize: headingFont,
      fontWeight: 'bold',
      letterSpacing: headingFont * 0.06,
      textTransform: 'uppercase',
      color: colors.inertOutline,
    },
    rule: {
      flex: 1,
      height: 1,
      backgroundColor: colors.menuRule,
    },
  })
  return (
    <View style={wrapper}>
      {title !== undefined && (
        <TextWithoutOSScale style={titleStyle}>{title}</TextWithoutOSScale>
      )}
      <View style={rule} />
    </View>
  )
}
