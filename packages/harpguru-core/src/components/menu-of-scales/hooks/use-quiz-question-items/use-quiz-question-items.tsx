import React from 'react'
import { getDegreeIds, getDegree } from 'harpparts'
import type { DegreeIds } from 'harpparts'

import { OptionItem } from '../../../option-item'
import type { OptionItemProps } from '../../../option-item'
import { OptionBreak } from '../../../option-break'
import { useMenuStore } from '../../../../hooks'

type ItemCallback = DegreeIds
type ItemTapHandler = (arg0: DegreeIds) => void

type ReturnType = ReadonlyArray<
  React.ReactElement<OptionItemProps<ItemCallback>>
>

export const useQuizQuestionItems = (
  itemTapHandler: ItemTapHandler
): ReturnType => {
  const activeQuizDegrees = useMenuStore(
    (state) => state.activeQuizDegrees
  )
  const items = getDegreeIds().map((id, index) => (
    <OptionItem
      key={`${index}`}
      value={getDegree(id).label}
      isSelected={activeQuizDegrees.includes(id)}
      isMultiSelect={true}
      itemTapHandler={itemTapHandler}
      callbackParam={id}
    />
  ))

  const setActiveQuizDegrees = useMenuStore(
    (state) => state.setActiveQuizDegrees
  )
  const activeDegreeIds = useMenuStore((state) => state.activeDegreeIds)
  const syncWithHarpTapHandler = () => setActiveQuizDegrees(activeDegreeIds)
  const syncItem = (
    <OptionItem
      value={'Sync with active harp'}
      isSelected={false}
      itemTapHandler={syncWithHarpTapHandler}
      callbackParam={undefined}
    />
  )
  const clearItem = (
    <OptionItem
      value={'Clear all'}
      isSelected={false}
      itemTapHandler={() => setActiveQuizDegrees([])}
      callbackParam={undefined}
    />
  )
  const breakItem = <OptionBreak />
  return [syncItem, clearItem, breakItem, ...items]
}
