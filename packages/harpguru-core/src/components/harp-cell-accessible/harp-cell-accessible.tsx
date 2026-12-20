import { StyleSheet, View, ViewStyle } from 'react-native'
import React from 'react'
import type { DegreeIds, PitchIds } from 'harpparts'

import { RenderedTone } from '../rendered-tone'
import { CellShapes } from '../harp-cell/utils/get-cell-shape'
import { getRenderableToneTuples } from '../../utils'
import { CellStates } from '../../types'
import type { DisplayModes, ExperienceModes } from '../../types'

import { getRenderableToneId } from './utils'
import { useAccessibleStyles } from './hooks'

type HarpCellAccessibleProps = {
  readonly degreeId: DegreeIds
  readonly pitchId: PitchIds
  readonly shape: CellShapes
  readonly displayMode: DisplayModes
  readonly activeExperienceMode: ExperienceModes
  readonly cellState: CellStates
  readonly baseStyles: ViewStyle
}

// A bend is a circle, an overblow or overdraw a cell at half height, each
// centred where a full cell would be. The touch area is always a full cell.
const shapeScales: Record<CellShapes, { width: number; height: number }> = {
  [CellShapes.Note]: { width: 1, height: 1 },
  [CellShapes.Bend]: { width: 0.84, height: 0.84 },
  [CellShapes.Over]: { width: 1, height: 0.5 },
}

// How much a shape's note is shrunk to fit it. A squashed cell shrinks a note
// with an accidental more, as it is drawn on a slant across the cell.
const getContentScale = (shape: CellShapes, isSplit: boolean): number => {
  if (shape === CellShapes.Bend) return shapeScales[CellShapes.Bend].width
  if (shape === CellShapes.Over) return isSplit ? 0.5 : 0.7
  return 1
}

export const HarpCellAccessible = (
  props: HarpCellAccessibleProps
): React.ReactElement => {
  const {
    degreeId,
    pitchId,
    shape,
    displayMode,
    activeExperienceMode,
    cellState,
    baseStyles,
  } = props

  const isActive =
    cellState === CellStates.On || cellState === CellStates.TappedOn
  const renderableToneId = getRenderableToneId(degreeId, pitchId, displayMode)
  const renderableToneTuples = getRenderableToneTuples(renderableToneId)
  const accessibleStyles = useAccessibleStyles(degreeId, isActive)

  const cellSize = Number(baseStyles.width)
  const shapeWidth = cellSize * shapeScales[shape].width
  const shapeHeight = cellSize * shapeScales[shape].height
  const contentScale = getContentScale(shape, renderableToneTuples.length === 2)
  const styles = StyleSheet.create({
    touchArea: {
      width: cellSize,
      height: cellSize,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shape: {
      width: shapeWidth,
      height: shapeHeight,
      borderRadius:
        shape === CellShapes.Bend
          ? shapeWidth / 2
          : Math.min(Number(baseStyles.borderRadius), shapeHeight / 2),
    },
    // The note is laid out for a full cell, then shrunk to fit the shape
    content: {
      position: 'absolute',
      width: cellSize,
      height: cellSize,
      left: (shapeWidth - cellSize) / 2,
      top: (shapeHeight - cellSize) / 2,
      transform: [{ scale: contentScale }],
    },
  })

  return (
    <View accessible={true} accessibilityRole="button" style={styles.touchArea}>
      <View style={[styles.shape, accessibleStyles]}>
        <View style={styles.content}>
          <RenderedTone
            toneTuples={renderableToneTuples}
            isActive={isActive}
            isQuestion={false}
            splitType={'SLANT'}
            activeExperienceMode={activeExperienceMode}
            fontWeight={'600'}
          />
        </View>
      </View>
    </View>
  )
}

const areEqual = (
  prevProps: HarpCellAccessibleProps,
  nextProps: HarpCellAccessibleProps
) => {
  // The baseStyle object is too deep to be successfully analysed by the memo comparison.
  // It's only the width and height which will vary in each render and they are
  // correlated so we only need to check one of them.
  const equalStyle = prevProps.baseStyles.width === nextProps.baseStyles.width
  const equalDegree = prevProps.degreeId === nextProps.degreeId
  const equalPitch = prevProps.pitchId === nextProps.pitchId
  const equalShape = prevProps.shape === nextProps.shape
  const equalDisplayMode = prevProps.displayMode === nextProps.displayMode
  const equalExperienceMode =
    prevProps.activeExperienceMode === nextProps.activeExperienceMode
  const equalCellState = prevProps.cellState === nextProps.cellState

  const areEqual =
    equalStyle &&
    equalDegree &&
    equalPitch &&
    equalShape &&
    equalDisplayMode &&
    equalExperienceMode &&
    equalCellState

  return areEqual
}

export const MemoHarpCellAccessible = React.memo(HarpCellAccessible, areEqual)
