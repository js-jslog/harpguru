import React from 'react'
import { DegreeIds, PitchIds } from 'harpparts'
import { fireEvent } from '@testing-library/react-native'

import { DisplayModes, ExperienceModes } from '../../types'
import { renderInGestureRoot } from '../../testing'
import {
  inactiveCellsHarpStrata,
  mockStoreImplementation,
} from '../../test-resources'
import { useHarpGuruStore } from '../../store'

import { HarpCell } from './harp-cell'

jest.mock('../../store', () => ({ useHarpGuruStore: jest.fn() }))
const mockUseHarpGuruStore = useHarpGuruStore as jest.Mock

test('A component is rendered with the Degree or Pitch value in its text view depending on the DisplayMode selected', () => {
  mockUseHarpGuruStore.mockImplementation(mockStoreImplementation({}))
  const harpCellProps = {
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const
  const { getByText, rerender } = renderInGestureRoot(<HarpCell {...harpCellProps} />)

  expect(getByText(DegreeIds.Fifth)).toBeTruthy()

  mockUseHarpGuruStore.mockImplementation(
    mockStoreImplementation({
      displayMode: DisplayModes.Pitch,
    })
  )

  rerender(<HarpCell {...harpCellProps} />)

  expect(getByText(PitchIds.D)).toBeTruthy()
})

test('A component is rendered with an a11y role of button', () => {
  mockUseHarpGuruStore.mockImplementation(mockStoreImplementation({}))
  const harpCellProps = {
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const
  const { getByRole } = renderInGestureRoot(<HarpCell {...harpCellProps} />)

  expect(getByRole('button')).toBeTruthy()
})

test('A component is rendered without an a11y role of button if it has no content', () => {
  mockUseHarpGuruStore.mockImplementation(mockStoreImplementation({}))
  const harpCellProps = {
    yxCoord: [0, 0] as [0, 0],
    harpfaceIndex: 'harpface1',
  } as const
  const { queryByRole } = renderInGestureRoot(<HarpCell {...harpCellProps} />)

  expect(queryByRole('button')).toBeNull()
})

test.skip('A press of the componenet results in toggled active ids in the harpstrata passed to the paramaterised setter', () => {
  const setActiveHarpStrata = jest.fn()
  const harpCellProps = {
    activeHarpStrata: inactiveCellsHarpStrata,
    activeDisplayMode: DisplayModes.Degree,
    setActiveHarpStrata,
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const

  const { getByText } = renderInGestureRoot(<HarpCell {...harpCellProps} />)

  fireEvent.press(getByText(DegreeIds.Second))

  const {
    mock: {
      calls: [[newHarpStrata]],
    },
  } = setActiveHarpStrata
  const { activeDegreeIds: newDegreeIds, activePitchIds: newPitchIds } =
    newHarpStrata

  const expectedDegreeIds = [DegreeIds.Second]
  const expectedPitchIds = [PitchIds.D]

  expect(setActiveHarpStrata.mock.calls.length).toBe(1)
  expect(newDegreeIds).toStrictEqual(expectedDegreeIds)
  expect(newPitchIds).toStrictEqual(expectedPitchIds)
})

test('A snapshot of a populated cell', () => {
  mockUseHarpGuruStore.mockImplementation(
    mockStoreImplementation({
      sourceHarpStrata: inactiveCellsHarpStrata,
    })
  )
  const harpCellProps = {
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const

  const { toJSON } = renderInGestureRoot(<HarpCell {...harpCellProps} />)
  expect(toJSON()).toMatchSnapshot()
})

test('A snapshot of an active cell', () => {
  mockUseHarpGuruStore.mockImplementation(mockStoreImplementation({}))
  const harpCellProps = {
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const

  const { toJSON } = renderInGestureRoot(<HarpCell {...harpCellProps} />)
  expect(toJSON()).toMatchSnapshot()
})

test('A snapshot of an empty cell', () => {
  mockUseHarpGuruStore.mockImplementation(
    mockStoreImplementation({
      sourceHarpStrata: inactiveCellsHarpStrata,
    })
  )
  const harpFaceProps = {
    yxCoord: [0, 0] as [0, 0],
    harpfaceIndex: 'harpface1',
  } as const

  const { toJSON } = renderInGestureRoot(<HarpCell {...harpFaceProps} />)
  expect(toJSON()).toMatchSnapshot()
})

test('A snapshot of an inactive cell in Explore mode', () => {
  mockUseHarpGuruStore.mockImplementation(
    mockStoreImplementation({
      sourceHarpStrata: inactiveCellsHarpStrata,
      experienceMode: ExperienceModes.Explore,
    })
  )
  const harpCellProps = {
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const

  const { toJSON } = renderInGestureRoot(<HarpCell {...harpCellProps} />)
  expect(toJSON()).toMatchSnapshot()
})

// The important difference between this and the previous is just that
// the contents of the cells should be hidden in Quiz mode.
test('A snapshot of an inactive cell in Quiz mode', () => {
  mockUseHarpGuruStore.mockImplementation(
    mockStoreImplementation({
      sourceHarpStrata: inactiveCellsHarpStrata,
      experienceMode: ExperienceModes.Quiz,
    })
  )
  const harpCellProps = {
    yxCoord: [3, 0] as [3, 0],
    harpfaceIndex: 'harpface1',
  } as const

  const { toJSON } = renderInGestureRoot(<HarpCell {...harpCellProps} />)
  expect(toJSON()).toMatchSnapshot()
})
