import { withTiming } from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import type { PanGestureHandlerGestureEvent } from 'react-native-gesture-handler'

import { getWithSnapProps } from '../get-withsnap-props'
import { getWithGestureOffset } from '../get-withgesture-offset'
import { getSlideFacts } from '../get-slide-facts'
import type { ColumnBounds } from '../../../../types'
import { slideSnapDuration } from '../../../../constants'

type GestureHandlerCallbacks = {
  readonly onGesture: (arg0: PanGestureHandlerGestureEvent) => void
  readonly onStateChange: (arg0: PanGestureHandlerGestureEvent) => void
}
export const getGestureHandlerCallbacks = (
  trackBounds: readonly [number, number],
  columnCount: number,
  slideOffsetAnimation: SharedValue<number>,
  setLabelColumnBounds: (arg0: readonly [number, number]) => void,
  setSlideColumnBounds: (arg0: readonly [number, number]) => void,
  setSourceColumnBounds: (arg0: ColumnBounds) => void
): GestureHandlerCallbacks => {
  const {
    slideOffsetLength,
    slideLength,
    trackLength,
    maxTrackIndex,
    slideIndexSpan,
  } = getSlideFacts(trackBounds, columnCount)

  const onGesture = ({
    nativeEvent: { translationY },
  }: PanGestureHandlerGestureEvent) => {
    const withGestureSlideOffset = getWithGestureOffset(
      slideOffsetLength,
      translationY,
      slideLength,
      trackLength
    )
    const { withSnapIndex } = getWithSnapProps(
      withGestureSlideOffset,
      trackLength,
      maxTrackIndex
    )
    const endHoleIndex = withSnapIndex + slideIndexSpan
    setLabelColumnBounds([withSnapIndex, endHoleIndex])
    slideOffsetAnimation.value = withGestureSlideOffset
  }

  const onStateChange = ({
    nativeEvent: { translationY, state },
  }: PanGestureHandlerGestureEvent) => {
    const END_GESTURE = 5
    if (state !== END_GESTURE) return
    const withGestureSlideOffset = getWithGestureOffset(
      slideOffsetLength,
      translationY,
      slideLength,
      trackLength
    )
    const { withSnapIndex, withSnapOffset } = getWithSnapProps(
      withGestureSlideOffset,
      trackLength,
      maxTrackIndex
    )
    // Snap the slide to the hole the harp face snaps to. Letting go near
    // where the drag began leaves the bounds unchanged, so the slide's
    // own effect wouldn't move it.
    slideOffsetAnimation.value = withTiming(withSnapOffset, {
      duration: slideSnapDuration,
    })
    const endHoleIndex = withSnapIndex + slideIndexSpan
    const nextColumnBounds = [withSnapIndex, endHoleIndex] as readonly [
      number,
      number,
    ]
    setSlideColumnBounds(nextColumnBounds)
    setSourceColumnBounds(nextColumnBounds)
  }

  return {
    onGesture,
    onStateChange,
  }
}
