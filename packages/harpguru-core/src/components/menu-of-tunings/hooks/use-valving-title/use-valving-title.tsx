import React from 'react'

import { OptionLabel } from '../../../option-label'
import type { OptionLabelProps } from '../../../option-label'
import { useMenuStore } from '../../../../hooks'

export const useValvingTitle = (): React.ReactElement<OptionLabelProps> => {
  const valvingId = useMenuStore((state) => state.valvingId)
  return (
    <OptionLabel
      title={'Valving'}
      value={valvingId}
    />
  )
}
