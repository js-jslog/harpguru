import { StyleSheet, View } from 'react-native'
import React from 'react'
import type { Pozition, Pitch } from 'harpparts'

import { TextWithoutOSScale } from '../text-without-os-scale'
import { getColors } from '../../utils'
import { useOptionSizes } from '../../hooks'

type Value = Pozition | Pitch | string

type OptionValueTextProps = {
  readonly value: Value
  readonly fontSize: number
  readonly fontWeight: 'normal' | '600' | 'bold'
  readonly color: string
}

// A value as text, with a pozition's ordinal or a pitch's accidental raised
export const OptionValueText = ({
  value,
  fontSize,
  fontWeight,
  color,
}: OptionValueTextProps): React.ReactElement => {
  const { superscriptFont } = useOptionSizes()
  const [regularscript, superscript] =
    typeof value !== 'string' ? value.simpleSplitValue : [value, '']
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      <TextWithoutOSScale style={{ fontSize, fontWeight, color }}>
        {regularscript}
      </TextWithoutOSScale>
      {superscript !== '' && (
        <TextWithoutOSScale
          style={{ fontSize: superscriptFont, fontWeight, color }}
        >
          {superscript}
        </TextWithoutOSScale>
      )}
    </View>
  )
}

export type OptionValueProps = {
  readonly value: Value
  readonly isProminent: boolean
}

// A menu's current value, under its title, on a half-height pink highlight
export const OptionValue = ({
  value,
  isProminent,
}: OptionValueProps): React.ReactElement => {
  const colors = getColors()
  const { itemFont, keyValueFont, itemGap } = useOptionSizes()
  const { highlight, wrapper } = StyleSheet.create({
    wrapper: {
      paddingHorizontal: itemGap,
    },
    highlight: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 1,
      height: '45%',
      backgroundColor: colors.harpguruPink,
    },
  })
  return (
    <View style={wrapper}>
      <View style={highlight} />
      <OptionValueText
        value={value}
        fontSize={isProminent ? keyValueFont : itemFont}
        fontWeight={isProminent ? '600' : 'normal'}
        color={colors.menuText}
      />
    </View>
  )
}
