import React from 'react'
import { getPitch, getPozition } from 'harpparts'

import { OptionLabel } from '../../../option-label'
import type { OptionLabelProps } from '../../../option-label'
import { useMenuStore } from '../../../../hooks'

type CovariantMenuTitles = {
  readonly useHarpKeyTitle: () => React.ReactElement<OptionLabelProps>
  readonly usePozitionTitle: () => React.ReactElement<OptionLabelProps>
  readonly useRootPitchTitle: () => React.ReactElement<OptionLabelProps>
}

export const useCovariantTitles = (): CovariantMenuTitles => {
  const useHarpKeyTitle = () => {
    const harpKeyId = useMenuStore((state) => state.harpKeyId)
    return (
      <OptionLabel
        title={'Harp key'}
        value={getPitch(harpKeyId)}
        isValueProminent={true}
      />
    )
  }

  const usePozitionTitle = () => {
    const pozitionId = useMenuStore((state) => state.pozitionId)
    return (
      <OptionLabel
        title={'Position'}
        value={getPozition(pozitionId)}
        isValueProminent={true}
      />
    )
  }

  const useRootPitchTitle = () => {
    const rootPitchId = useMenuStore((state) => state.rootPitchId)
    return (
      <OptionLabel
        title={'Song key'}
        value={getPitch(rootPitchId)}
        isValueProminent={true}
      />
    )
  }

  return {
    useHarpKeyTitle,
    usePozitionTitle,
    useRootPitchTitle,
  }
}
