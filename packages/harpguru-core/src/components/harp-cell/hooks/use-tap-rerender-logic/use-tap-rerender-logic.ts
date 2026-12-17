import {
  Easing,
  runOnJS,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { Gesture } from 'react-native-gesture-handler'
import type { GestureType } from 'react-native-gesture-handler'
import React from 'react'
import { DegreeIds } from 'harpparts'

import { useAddBufferedActivityToggle } from '../use-add-buffered-activity-toggle'
import { CellStates } from '../../../../types'
import { useHarpGuruStore } from '../../../../store'
import {
  pressedScale,
  tapAnimationDuration,
  tapMaxDuration,
} from '../../../../constants'

export const useTapRerenderLogic = (
  thisDegreeId: DegreeIds | undefined,
  thisIsActive: boolean
): [CellStates, GestureType, SharedValue<number>] => {
  const bufferedActivityToggles = useHarpGuruStore((state) => state.bufferedActivityToggles)
  const isGloballyActive = thisIsActive
  const isLocallyActive =
    (thisDegreeId !== undefined &&
      !isGloballyActive &&
      bufferedActivityToggles.includes(thisDegreeId)) ||
    (thisDegreeId !== undefined &&
      isGloballyActive &&
      !bufferedActivityToggles.includes(thisDegreeId))

  const initialCellState = isGloballyActive ? CellStates.On : CellStates.Off
  const [cellState, setCellState] = React.useState(initialCellState)
  const addBufferedActivityToggle = useAddBufferedActivityToggle()

  const onStartSetCellStateWrapper = () => {
    setCellState(isGloballyActive ? CellStates.TappedOff : CellStates.TappedOn)
  }
  const onCancelSetCellStateWrapper = () => {
    setCellState(isLocallyActive ? CellStates.On : CellStates.Off)
  }
  const addBufferedActivityToggleWrapper = () => {
    if (thisDegreeId === undefined) return
    addBufferedActivityToggle(thisDegreeId)
  }

  // The cell's drop and regrowth start here, on the UI thread, at the touch.
  // Its colour still follows cellState, which needs a re-render.
  const tapScale = useSharedValue(1)

  const tapGesture = Gesture.Tap()
    .maxDuration(tapMaxDuration)
    .onBegin(() => {
      tapScale.value = withSequence(
        withTiming(pressedScale, { duration: 0 }),
        withTiming(1, {
          duration: tapAnimationDuration,
          easing: Easing.inOut(Easing.circle),
        })
      )
      runOnJS(onStartSetCellStateWrapper)()
    })
    .onEnd(() => {
      runOnJS(addBufferedActivityToggleWrapper)()
    })
    .onFinalize((_event, success) => {
      if (!success) {
        runOnJS(onCancelSetCellStateWrapper)()
      }
    })

  // This ensures that once the harpstrata's activity has been updated from
  // the toggle buffer, a render is produced in all the cells by their state
  // being set accordingly. It is preferable to drive the cell renders from
  // this state rather than the harpstrata's activity directly since so much
  // of the cells render logic is already associated with it's CellState and
  // it will be easier to grasp the logic if it is centred on a single value.
  React.useEffect(() => {
    if (thisDegreeId === undefined) return
    const relevantState = isGloballyActive ? CellStates.On : CellStates.Off
    if (cellState !== relevantState) {
      setCellState(relevantState)
    }
  }, [isGloballyActive, setCellState])

  // This sets the cellState to the untapped version after an interval as long
  // as the tap's animation. The animation once depended on it, to replay when
  // a cell was tapped again before the harpface updated; since it moved to the
  // UI thread it doesn't, so W2 should look at whether this is still needed.
  React.useEffect(() => {
    if (cellState !== CellStates.TappedOn && cellState !== CellStates.TappedOff)
      return
    const postTapStateSet = setTimeout(() => {
      const relevantState =
        cellState === CellStates.TappedOn ? CellStates.On : CellStates.Off
      setCellState(relevantState)
    }, tapAnimationDuration)
    return () => {
      clearTimeout(postTapStateSet)
    }
  }, [cellState, setCellState])

  return [cellState, tapGesture, tapScale]
}
