import React from 'react'

import type { OptionValueProps } from '../option-value'
import { OptionChip } from '../option-chip'

export type OptionItemProps<T> = {
  readonly value: OptionValueProps['value']
  readonly isSelected: boolean
  readonly isMultiSelect?: boolean
  readonly itemTapHandler: (arg0: T) => void
  readonly callbackParam: T
}

/* eslint-disable-next-line */
export const OptionItem = <T extends unknown>({
  value,
  isSelected,
  isMultiSelect = false,
  itemTapHandler,
  callbackParam,
}: OptionItemProps<T>): React.ReactElement => (
    <OptionChip
      values={[value]}
      isSelected={isSelected}
      isMultiSelect={isMultiSelect}
      onTap={() => itemTapHandler(callbackParam)}
    />
  )
