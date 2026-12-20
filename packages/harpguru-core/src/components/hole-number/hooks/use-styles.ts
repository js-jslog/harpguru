import { StyleSheet } from 'react-native'
import type { ViewStyle, TextStyle } from 'react-native'

import { getColors } from '../../../utils'
import { useHarpGuruStore } from '../../../store'

type HoleNumberStyles = {
  readonly cell: ViewStyle
  readonly text: TextStyle
}

const { holeNumbersColor } = getColors()

export const useStyles = (): HoleNumberStyles => {
  const dynamicSizes = useHarpGuruStore((state) => state.dynamicSizes)
  const isUpright = useHarpGuruStore((state) => state.isUpright)
  const { 8: width } = dynamicSizes
  const cellSize = dynamicSizes['8'] + dynamicSizes['5']
  // Small, as the numbers should be quiet, but never too small to read
  const fontSize = Math.max(10, cellSize * 0.27)

  const styles = StyleSheet.create<HoleNumberStyles>({
    cell: {
      justifyContent: 'center',
      alignItems: 'center',
      width,
      height: fontSize,
      top: fontSize / -2,
    },
    text: {
      fontSize,
      color: holeNumbersColor,
      // The numbers fill the gap between the blow and draw cells, so they must
      // be centred on their digits. Android's font padding is deeper above the
      // text than below it, and would drop them onto the draw cell.
      includeFontPadding: false,
      textAlignVertical: 'center',
      // Turned back against the harp face's quarter turn
      ...(isUpright ? { transform: [{ rotate: '-90deg' }] } : {}),
    },
  })

  return styles
}
