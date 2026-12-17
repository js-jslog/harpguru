import React from 'react'
import { act, render } from '@testing-library/react-native'

import { MenuAccessOpen } from '../menu-access-open'
import { HarpGuru } from '../harp-guru'

// Counts the renders of every harp cell, and finds the menu tabs, in the whole
// app. A render the page needn't make is the stage 5b review's W1: opening or
// closing a menu once redrew all 70 cells of the harp face before the menu
// began to move.
const mockCellRenders = { count: 0 }
jest.mock('@expo/vector-icons', () => ({
  AntDesign: () => null,
  Entypo: () => null,
  Feather: () => null,
  FontAwesome: () => null,
  MaterialCommunityIcons: () => null,
  MaterialIcons: () => null,
}))
jest.mock('../harp-cell', () => {
  const actual = jest.requireActual<typeof import('../harp-cell')>('../harp-cell')
  const HarpCell = (props: Parameters<typeof actual.HarpCell>[0]) => {
    mockCellRenders.count += 1
    return actual.HarpCell(props)
  }
  return { ...actual, HarpCell }
})

test('Opening and closing a menu redraws no harp cells', () => {
  const { UNSAFE_getAllByType } = render(<HarpGuru />)
  // Both pages' harp faces, so the count is seen to work
  expect(mockCellRenders.count).toBeGreaterThanOrEqual(140)
  // Page 2 is drawn first, so page 1's tabs come after its seven
  const [firstTabOfPage1] = UNSAFE_getAllByType(MenuAccessOpen).slice(7)

  mockCellRenders.count = 0
  act(() => firstTabOfPage1.props.openCloseMenu())
  expect(mockCellRenders.count).toBe(0)

  act(() => firstTabOfPage1.props.openCloseMenu())
  expect(mockCellRenders.count).toBe(0)
})
