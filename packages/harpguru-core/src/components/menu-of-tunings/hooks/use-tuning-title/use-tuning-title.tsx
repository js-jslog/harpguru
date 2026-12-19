import React from 'react'

import { OptionLabel } from '../../../option-label'
import type { OptionLabelProps } from '../../../option-label'
import { useMenuStore } from '../../../../hooks'

export const useTuningTitle = (): React.ReactElement<OptionLabelProps> => {
  const tuningId = useMenuStore((state) => state.tuningId)
  return (
    <OptionLabel
      title={'Tuning'}
      value={tuningId}
    />
  )
}
