import {
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated'
import { useState, useEffect } from 'react'
import type { MutableRefObject } from 'react'

import { useLabelStateSetterRef } from '../use-label-state-setter-ref'
import { getSlideFacts } from '../../utils'
import { isMatchColumnBounds } from '../../../../utils'
import { slideSnapDuration } from '../../../../constants'

type SlideStateObjects = {
  readonly trackBounds: readonly [number, number]
  readonly setTrackBounds: (arg0: readonly [number, number]) => void
  readonly labelStateSetterRef: MutableRefObject<
    (arg0: readonly [number, number]) => void
  >
  readonly slideOffsetAnimation: SharedValue<number>
}
export const useSlideState = (
  columnBounds: readonly [number, number],
  columnCount: number
): SlideStateObjects => {
  const [trackBounds, setTrackBounds] =
    useState<readonly [number, number]>(columnBounds)
  const labelStateSetterRef = useLabelStateSetterRef(trackBounds)
  const { slideOffsetLength } = getSlideFacts(trackBounds, columnCount)
  const slideOffsetAnimation = useSharedValue<number>(slideOffsetLength)

  // useSharedValue reads its argument on the first render only, so the slide
  // is moved here whenever its bounds change: when a drag ends, and when the
  // zoom is changed from elsewhere, such as by a new tuning.
  useEffect(() => {
    slideOffsetAnimation.value = withTiming(slideOffsetLength, {
      duration: slideSnapDuration,
    })
  }, [slideOffsetLength, slideOffsetAnimation])

  // This effect makes sure that when the columnBounds are updated
  // by other elements of the app, that the trackBounds are updated
  // to reflect the change.
  useEffect(() => {
    if (!isMatchColumnBounds(trackBounds, columnBounds)) {
      setTrackBounds(columnBounds)
      labelStateSetterRef.current(columnBounds)
    }
  }, [trackBounds, columnBounds, setTrackBounds, labelStateSetterRef])

  return {
    trackBounds,
    setTrackBounds,
    labelStateSetterRef,
    slideOffsetAnimation,
  }
}
