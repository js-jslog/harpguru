import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import React from 'react'

import { MemoHarpCellInaccessible } from '../harp-cell-inaccessible'
import { MemoHarpCellAccessible } from '../harp-cell-accessible'
import { useHarpGuruStore } from '../../store'

import { getBaseHarpCellStyles, getCellShape } from './utils'
import { usePositionAnalysis, useTapRerenderLogic } from './hooks'

import type { YXCoord } from './types'

type HarpCellProps = {
  readonly yxCoord: YXCoord
  readonly harpfaceIndex: 'harpface1' | 'harpface2'
}

export const HarpCell = ({
  yxCoord,
  harpfaceIndex,
}: HarpCellProps): React.ReactElement => {
  const { thisDegreeId, thisPitchId, thisInteractionId, thisIsActive } =
    usePositionAnalysis(yxCoord, harpfaceIndex)
  const baseHarpCellStyles = getBaseHarpCellStyles()
  const activeDisplayMode = useHarpGuruStore((state) => state.activeDisplayMode)
  const activeExperienceMode = useHarpGuruStore((state) => state.activeExperienceMode)
  const [cellState, tapGesture, tapScale] = useTapRerenderLogic(
    thisDegreeId,
    thisIsActive
  )
  const tapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: tapScale.value }],
  }))
  const isInteractive = useHarpGuruStore((state) => state.isCellInteractive)

  if (
    thisDegreeId === undefined ||
    thisPitchId === undefined ||
    thisInteractionId === undefined
  )
    return <MemoHarpCellInaccessible baseStyles={baseHarpCellStyles} />

  const harpCellAccessibleProps = {
    degreeId: thisDegreeId,
    pitchId: thisPitchId,
    shape: getCellShape(thisInteractionId),
    displayMode: activeDisplayMode,
    activeExperienceMode: activeExperienceMode,
    cellState,
    baseStyles: baseHarpCellStyles,
  }

  return (
    <GestureDetector gesture={tapGesture.enabled(isInteractive)}>
      <Animated.View style={tapStyle}>
        <MemoHarpCellAccessible {...harpCellAccessibleProps} />
      </Animated.View>
    </GestureDetector>
  )
}
