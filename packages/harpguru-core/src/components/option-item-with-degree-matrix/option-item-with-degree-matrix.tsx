import React from 'react'
import type { HarpFaceMatrix, Degree } from 'harpparts'

import type { OptionValueProps } from '../option-value'
import { OptionChip } from '../option-chip'

export type OptionItemWithDegreeMatrixProps<T> = {
  readonly value: OptionValueProps['value']
  readonly isSelected: boolean
  readonly isMultiSelect?: boolean
  readonly itemTapHandler: (arg0: HarpFaceMatrix<Degree>, arg1: T) => void
  readonly degreeMatrix: HarpFaceMatrix<Degree>
  readonly callbackParam: T
}

/* eslint-disable-next-line */
export const OptionItemWithDegreeMatrix = <T extends unknown>({
  value,
  isSelected,
  isMultiSelect = false,
  itemTapHandler,
  degreeMatrix,
  callbackParam,
}: OptionItemWithDegreeMatrixProps<T>): React.ReactElement => (
    <OptionChip
      values={[value]}
      isSelected={isSelected}
      isMultiSelect={isMultiSelect}
      onTap={() => itemTapHandler(degreeMatrix, callbackParam)}
    />
  )
