import React from 'react'

import { getZoomText } from '../../utils'
import { OptionLabel } from '../../../option-label'
import type { OptionLabelProps } from '../../../option-label'
import { determineZoomId } from '../../../../utils'
import { useMenuStore } from '../../../../hooks'

export const useZoomTitle = (): React.ReactElement<OptionLabelProps> => {
  const columnBounds = useMenuStore((state) => state.columnBounds)
  const zoomId = determineZoomId(columnBounds)
  const labelText = getZoomText(zoomId)
  return (
    <OptionLabel
      title={'Zoom'}
      value={labelText}
    />
  )
}
