import type {
  PitchIds,
  Pitch,
  Degree,
  DegreeIds,
  InteractionIds,
} from 'harpparts'

import type { YXCoord } from '../../../harp-cell'
import { extractHarpFaceFacts } from '../../../../utils'
import { useHarpGuruStore } from '../../../../store'

export type PositionFacts = {
  readonly thisDegree: Degree | undefined
  readonly thisPitch: Pitch | undefined
  readonly thisDegreeId: DegreeIds | undefined
  readonly thisPitchId: PitchIds | undefined
  readonly thisInteractionId: InteractionIds | undefined
  readonly thisIsActive: boolean
}

export const usePositionAnalysis = (
  yxCoord: YXCoord,
  harpfaceIndex: 'harpface1' | 'harpface2'
): PositionFacts => {
  const degreeMatrices = useHarpGuruStore((state) => state.activeDegreeMatrix)
  const pitchMatrices = useHarpGuruStore((state) => state.activePitchMatrix)
  const interactionMatrices = useHarpGuruStore(
    (state) => state.activeInteractionMatrix
  )
  const activeDegreeIds = useHarpGuruStore((state) => state.activeDegreeIds)
  const [yCoord, xCoord] = yxCoord
  const degreeMatrix = extractHarpFaceFacts(degreeMatrices, harpfaceIndex)
  const pitchMatrix = extractHarpFaceFacts(pitchMatrices, harpfaceIndex)
  const interactionMatrix = extractHarpFaceFacts(
    interactionMatrices,
    harpfaceIndex
  )

  const {
    [yCoord]: { [xCoord]: thisDegree },
  } = degreeMatrix
  const {
    [yCoord]: { [xCoord]: thisPitch },
  } = pitchMatrix
  const { id: thisDegreeId } = thisDegree || { id: undefined }
  const { id: thisPitchId } = thisPitch || { id: undefined }
  const {
    [yCoord]: { [xCoord]: thisInteraction },
  } = interactionMatrix
  const { id: thisInteractionId } = thisInteraction || { id: undefined }
  const thisIsActive = (() => {
    if (thisDegreeId === undefined) return false
    if (activeDegreeIds.includes(thisDegreeId)) return true
    return false
  })()
  return {
    thisDegree,
    thisPitch,
    thisDegreeId,
    thisPitchId,
    thisInteractionId,
    thisIsActive,
  }
}
