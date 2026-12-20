import { useHarpGuruStore } from '../../store'

type OptionSizes = {
  readonly titleFont: number
  readonly itemFont: number
  readonly superscriptFont: number
  readonly headingFont: number
  readonly keyValueFont: number
  readonly tapSize: number
  readonly glyphSize: number
  readonly iconTileSize: number
  readonly columnWidth: number
  readonly choiceMinWidth: number
  readonly cornerRadius: number
  readonly itemPadding: number
  readonly itemGap: number
  readonly listGutter: number
  readonly smallGutter: number
}

// Every size is a step of the static scale, or two steps added. Added steps
// are never neighbours: neighbouring steps add up to the next step exactly.
// tapSize is the smallest such size that is 44 points or more on a screen
// 640 points long, and everything that can be pressed is at least that big.
export const useOptionSizes = (): OptionSizes => {
  const staticSizes = useHarpGuruStore((state) => state.staticSizes)
  const dynamicSizes = useHarpGuruStore((state) => state.dynamicSizes)
  const step = staticSizes
  const tapSize = step[9] + step[5]

  return {
    titleFont: step[8],
    itemFont: step[7] + step[4],
    superscriptFont: step[6] + step[4],
    headingFont: step[7],
    keyValueFont: step[8] + step[5],
    tapSize,
    glyphSize: step[8],
    iconTileSize: step[9],
    columnWidth: step[11] + step[5],
    choiceMinWidth: step[10] + step[8],
    cornerRadius: step[6],
    itemPadding: step[6],
    itemGap: step[3],
    listGutter: tapSize + step[6],
    smallGutter: dynamicSizes[9],
  }
}
