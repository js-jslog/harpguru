import { StyleSheet, View } from 'react-native'
import React from 'react'

import { TextWithoutOSScale } from '../text-without-os-scale'
import { OptionValue } from '../option-value'
import type { OptionValueProps } from '../option-value'
import { getColors } from '../../utils'
import { useOptionSizes } from '../../hooks'

export type OptionLabelProps = {
  readonly title: string
  readonly value?: OptionValueProps['value']
  // The key and pozition menu's value is a single note or number, so it is
  // drawn larger, and centred under its title
  readonly isValueProminent?: boolean
}

export const OptionLabel = ({
  title,
  value,
  isValueProminent = false,
}: OptionLabelProps): React.ReactElement => {
  const { titleFont, itemGap } = useOptionSizes()
  const colors = getColors()
  const { wrapper, titleStyle } = StyleSheet.create({
    wrapper: {
      alignSelf: 'flex-start',
      alignItems: isValueProminent ? 'center' : 'flex-start',
      gap: itemGap * 2,
    },
    titleStyle: {
      fontSize: titleFont,
      fontWeight: 'bold',
      color: colors.inertOutline,
    },
  })
  return (
    <View style={wrapper}>
      <TextWithoutOSScale style={titleStyle}>{title}</TextWithoutOSScale>
      {value !== undefined && value !== '' && (
        <OptionValue value={value} isProminent={isValueProminent} />
      )}
    </View>
  )
}
