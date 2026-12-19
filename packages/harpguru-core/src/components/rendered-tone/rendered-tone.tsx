import { View, Text, StyleSheet } from 'react-native'
import React from 'react'

import { getColors } from '../../utils'
import { ExperienceModes } from '../../types'
import type { RenderableToneTuples } from '../../types'
import { useHarpGuruStore } from '../../store'

type RenderedToneProps = {
  readonly toneTuples: RenderableToneTuples
  readonly isActive: boolean
  readonly isQuestion: boolean
  readonly splitType: 'FLAT' | 'SLANT'
  readonly activeExperienceMode: ExperienceModes
  readonly overrideSizes?: [7, 5, 6] | [10, 8, 9]
  readonly fontWeight?: 'normal' | '600'
}

export const RenderedTone = ({
  toneTuples,
  isActive,
  isQuestion,
  splitType,
  activeExperienceMode,
  // TODO: See whether the static sizes might be a solution to this
  // TODO: I think I might have some trouble here. This component is
  // used both in contexts where I would want them to be dynamic &
  // static (I think). Anyway, this is somewhere I should spend some
  // attention.
  overrideSizes = [7, 5, 6],
  fontWeight = 'normal',
}: RenderedToneProps): React.ReactElement => {
  const isQuizMode = activeExperienceMode === ExperienceModes.Quiz

  const dynamicSizes = useHarpGuruStore((state) => state.dynamicSizes)
  const isUpright = useHarpGuruStore((state) => state.isUpright)
  const {
    [overrideSizes[0]]: noteFontSize,
    [overrideSizes[1]]: modifierTopMargin,
    [overrideSizes[2]]: modifierFontSize,
  } = dynamicSizes
  const { pageColor, inertOutline: borderColor } = getColors()

  const styles = StyleSheet.create({
    naturalContentsWrapper: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sharpContentsWrapper: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'center',
      alignItems: 'center',
      bottom: splitType === 'SLANT' ? dynamicSizes['5'] : 0,
      right: splitType === 'SLANT' ? dynamicSizes['7'] : dynamicSizes['7'],
    },
    flatContentsWrapper: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'center',
      alignItems: 'center',
      top: splitType === 'SLANT' ? dynamicSizes['5'] : 0,
      left: splitType === 'SLANT' ? dynamicSizes['6'] : dynamicSizes['7'],
    },
    note: {
      display: isQuizMode && !isQuestion && !isActive ? 'none' : 'flex',
      color: isActive ? pageColor : borderColor,
      fontSize: noteFontSize,
      fontWeight,
    },
    // Turned back against the harp face's quarter turn, so it reads upright
    upright: {
      ...StyleSheet.absoluteFill,
      transform: [{ rotate: '-90deg' }],
    },
    modifier: {
      bottom: modifierTopMargin,
      left: modifierTopMargin,
      display: isQuizMode && !isQuestion && !isActive ? 'none' : 'flex',
      color: isActive ? pageColor : borderColor,
      fontSize: modifierFontSize,
      fontWeight,
    },
  })

  const fragment =
    toneTuples.length === 2 ? (
      <>
        <View style={styles.sharpContentsWrapper}>
          <Text style={styles.note}>{toneTuples[0][0]}</Text>
        </View>
        <View style={styles.sharpContentsWrapper}>
          <Text style={styles.modifier}>{toneTuples[0][1]}</Text>
        </View>
        <View style={styles.flatContentsWrapper}>
          <Text style={styles.note}>{toneTuples[1][0]}</Text>
        </View>
        <View style={styles.flatContentsWrapper}>
          <Text style={styles.modifier}>{toneTuples[1][1]}</Text>
        </View>
      </>
    ) : (
      <>
        <View style={styles.naturalContentsWrapper}>
          <Text style={styles.note}>{toneTuples[0][0]}</Text>
        </View>
        <View style={styles.naturalContentsWrapper}>
          <Text style={styles.modifier}>{toneTuples[0][1]}</Text>
        </View>
      </>
    )

  if (isUpright) return <View style={styles.upright}>{fragment}</View>
  return fragment
}
