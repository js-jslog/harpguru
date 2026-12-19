import React from 'react'

import type { OptionValueProps } from '../option-value'
import { OptionChip } from '../option-chip'
import type { DisplayModes } from '../../types'

export type OptionItemWithDisplayModeProps<T> = {
  readonly value: OptionValueProps['value']
  // A row of two columns has its second column's value here
  readonly secondValue?: OptionValueProps['value']
  readonly isSelected: boolean
  readonly isMultiSelect?: boolean
  readonly itemTapHandler: (arg0: DisplayModes, arg1: T) => void
  readonly displayMode: DisplayModes
  readonly callbackParam: T
}

/* eslint-disable-next-line */
export const OptionItemWithDisplayMode = <T extends unknown>({
  value,
  secondValue,
  isSelected,
  isMultiSelect = false,
  itemTapHandler,
  displayMode,
  callbackParam,
}: OptionItemWithDisplayModeProps<T>): React.ReactElement => (
    <OptionChip
      values={secondValue === undefined ? [value] : [value, secondValue]}
      isSelected={isSelected}
      isMultiSelect={isMultiSelect}
      onTap={() => itemTapHandler(displayMode, callbackParam)}
    />
  )
