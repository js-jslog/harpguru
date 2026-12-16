import { DegreeIds } from 'harpparts'

import { renderInGestureRoot } from '../../../../testing'
import { mockStoreImplementation } from '../../../../test-resources'
import { useHarpGuruStore } from '../../../../store'

import { getHarpCells } from './get-harp-cells'

jest.mock('../../../../store', () => ({ useHarpGuruStore: jest.fn() }))
const mockUseHarpGuruStore = useHarpGuruStore as jest.Mock
mockUseHarpGuruStore.mockImplementation(mockStoreImplementation({}))

test('getHarpCells returns an array of HarpCells, the length of the range supplied', () => {
  const yCoord = 0
  const xRange = [0, 1, 2, 3, 4, 5, 6, 7, 8]
  const harpCells = getHarpCells(yCoord, xRange, 'harpface1')
  expect(harpCells.length).toBe(9)
})

test('getHarpCells returns an array of HarpCells, with a sample containing the expected values', () => {
  // This test should be covering the blow row holes 2, 3 and 4 of a major diatonic tuned c harp
  const yCoord = 2
  const xRange = [1, 2, 3]
  const harpCells = getHarpCells(yCoord, xRange, 'harpface1')
  const { getByText: getByText_0 } = renderInGestureRoot(harpCells[0])
  const { getByText: getByText_1 } = renderInGestureRoot(harpCells[1])
  const { getByText: getByText_2 } = renderInGestureRoot(harpCells[2])

  expect(getByText_0(DegreeIds.Sixth)).toBeTruthy()
  expect(getByText_1(DegreeIds.Root)).toBeTruthy()
  expect(getByText_2(DegreeIds.Fourth)).toBeTruthy()
})
