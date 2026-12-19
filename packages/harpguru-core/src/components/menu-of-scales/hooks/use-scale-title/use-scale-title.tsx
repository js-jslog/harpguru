import React from 'react'
import { getScaleByDegreeIds, ScaleCategory } from 'harpparts'

import { OptionLabel } from '../../../option-label'
import type { OptionLabelProps } from '../../../option-label'
import { useMenuStore } from '../../../../hooks'

export const useScaleTitle = (): React.ReactElement<OptionLabelProps> => {
  const activeDegreeIds = useMenuStore((state) => state.activeDegreeIds)
  const { label: scaleLabel, category: scaleCategory } =
    getScaleByDegreeIds(activeDegreeIds) || {}
  const title = scaleCategory === ScaleCategory.Chord ? 'Chord' : 'Scale'
  return (
    <OptionLabel
      title={title}
      value={scaleLabel || ''}
    />
  )
}
