import { GestureHandlerRootView } from 'react-native-gesture-handler'
import React from 'react'
import type { ReactElement, ReactNode } from 'react'
import { render } from '@testing-library/react-native'

const GestureRoot = ({
  children,
}: {
  readonly children: ReactNode
}): ReactElement => <GestureHandlerRootView>{children}</GestureHandlerRootView>

// Gesture handler 3 refuses to draw a GestureDetector outside a
// GestureHandlerRootView, in development builds and tests. The app and the
// standalone harp face both provide one at their root; a test rendering part
// of the harp face on its own provides it here, rerenders included.
export const renderInGestureRoot = (
  component: ReactElement
): ReturnType<typeof render> => render(component, { wrapper: GestureRoot })
