import React from 'react'
import type { HarpStrataProps } from 'harpstrata'
import { PozitionIds, PitchIds, getPozition, getPitch } from 'harpparts'
import type { CovariancePrimer } from 'harpcovariance'
import { getCovarianceSeries, CovariantMembers } from 'harpcovariance'

import { OptionItemWithDisplayMode } from '../../../option-item-with-display-mode'
import type { OptionItemWithDisplayModeProps } from '../../../option-item-with-display-mode'
import type { DisplayModes } from '../../../../types'
import { useMenuStore } from '../../../../hooks'

type ItemCallback = Pick<HarpStrataProps, 'harpKeyId' | 'pozitionId'>
type ItemTapHandler = (arg0: DisplayModes, arg1: ItemCallback) => void

type UseCovariantItems = (
  arg0: ItemTapHandler
) => ReadonlyArray<
  React.ReactElement<OptionItemWithDisplayModeProps<ItemCallback>>
>

type CovariantItems = {
  readonly useHarpKeyItems: UseCovariantItems
  readonly usePozitionItems: UseCovariantItems
  readonly useRootPitchItems: UseCovariantItems
}

export const useCovariantItems = (): CovariantItems => {
  const useHarpKeyItems = (itemTapHandler: ItemTapHandler) => {
    const harpKeyId = useMenuStore((state) => state.harpKeyId)
    const pozitionId = useMenuStore((state) => state.pozitionId)
    const activeDisplayMode = useMenuStore(
      (state) => state.activeDisplayMode
    )
    const harpKeyPrimer: CovariancePrimer = {
      lockedType: CovariantMembers.HarpKey,
      variedType: CovariantMembers.Pozition,
      lockedValue: harpKeyId,
      variedValue: PozitionIds.First,
    }
    const harpKeySeries = getCovarianceSeries(harpKeyPrimer)
    const harpKeyItems = harpKeySeries
      .map((item, index) => (
        <OptionItemWithDisplayMode
          key={`${index}`}
          value={getPozition(item.pozitionId)}
          secondValue={getPitch(item.rootPitchId)}
          isSelected={item.pozitionId === pozitionId}
          itemTapHandler={itemTapHandler}
          displayMode={activeDisplayMode}
          callbackParam={{
            harpKeyId: item.harpKeyId,
            pozitionId: item.pozitionId,
          }}
        />
      ))
    return harpKeyItems
  }

  const usePozitionItems = (itemTapHandler: ItemTapHandler) => {
    const pozitionId = useMenuStore((state) => state.pozitionId)
    const rootPitchId = useMenuStore((state) => state.rootPitchId)
    const activeDisplayMode = useMenuStore(
      (state) => state.activeDisplayMode
    )
    const pozitionPrimer: CovariancePrimer = {
      lockedType: CovariantMembers.Pozition,
      variedType: CovariantMembers.RootPitch,
      lockedValue: pozitionId,
      variedValue: PitchIds.A,
    }
    const pozitionSeries = getCovarianceSeries(pozitionPrimer)
    const pozitionItems = pozitionSeries
      .map((item, index) => (
        <OptionItemWithDisplayMode
          key={`${index}`}
          value={getPitch(item.rootPitchId)}
          secondValue={getPitch(item.harpKeyId)}
          isSelected={item.rootPitchId === rootPitchId}
          itemTapHandler={itemTapHandler}
          displayMode={activeDisplayMode}
          callbackParam={{
            harpKeyId: item.harpKeyId,
            pozitionId: item.pozitionId,
          }}
        />
      ))
    return pozitionItems
  }

  const useRootPitchItems = (itemTapHandler: ItemTapHandler) => {
    const harpKeyId = useMenuStore((state) => state.harpKeyId)
    const rootPitchId = useMenuStore((state) => state.rootPitchId)
    const activeDisplayMode = useMenuStore(
      (state) => state.activeDisplayMode
    )
    const rootPitchPrimer: CovariancePrimer = {
      lockedType: CovariantMembers.RootPitch,
      variedType: CovariantMembers.HarpKey,
      lockedValue: rootPitchId,
      variedValue: PitchIds.A,
    }
    const rootPitchSeries = getCovarianceSeries(rootPitchPrimer)
    const rootPitchItems = rootPitchSeries
      .map((item, index) => (
        <OptionItemWithDisplayMode
          key={`${index}`}
          value={getPitch(item.harpKeyId)}
          secondValue={getPozition(item.pozitionId)}
          isSelected={item.harpKeyId === harpKeyId}
          itemTapHandler={itemTapHandler}
          displayMode={activeDisplayMode}
          callbackParam={{
            harpKeyId: item.harpKeyId,
            pozitionId: item.pozitionId,
          }}
        />
      ))
    return rootPitchItems
  }

  return {
    useHarpKeyItems,
    usePozitionItems,
    useRootPitchItems,
  }
}
