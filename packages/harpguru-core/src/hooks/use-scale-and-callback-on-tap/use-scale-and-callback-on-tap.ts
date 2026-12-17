import { useSharedValue, runOnJS, withTiming } from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { Gesture } from 'react-native-gesture-handler'
import type { GestureType } from 'react-native-gesture-handler'

import {
  pressedScale,
  tapAnimationDuration,
  tapMaxDuration,
} from '../../constants'

// The scale is set in the gesture's own callbacks, which run on the UI thread,
// so the feedback starts at the touch rather than after a re-render.
export const useScaleAndCallbackOnTap = (
  callback: () => void
): [SharedValue<number>, GestureType] => {
  const animationValue = useSharedValue(1)

  const tapGesture = Gesture.Tap()
    .maxDuration(tapMaxDuration)
    .onBegin(() => {
      animationValue.value = withTiming(pressedScale, {
        duration: tapAnimationDuration,
      })
    })
    .onEnd(() => {
      runOnJS(callback)()
    })
    .onFinalize(() => {
      animationValue.value = withTiming(1, { duration: tapAnimationDuration })
    })

  return [animationValue, tapGesture]
}
