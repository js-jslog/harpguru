import React from 'react'
import { act, render } from '@testing-library/react-native'

import { DrawerChoice } from '../menu-of-display/drawer-choice'
import { MenuAccessOpen } from '../menu-access-open'
import { HarpGuru } from '../harp-guru'
import { menuAnimationDuration } from '../../constants'

// Counts the renders of every harp cell, and every menu list's item, in the
// whole app.
const mockCellRenders = { count: 0 }
const mockRowRenders = { count: 0 }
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
jest.mock('../option-row', () => {
  const actual =
    jest.requireActual<typeof import('../option-row')>('../option-row')
  const OptionRow = (props: Parameters<typeof actual.OptionRow>[0]) => {
    mockRowRenders.count += 1
    return actual.OptionRow(props)
  }
  return { ...actual, OptionRow }
})

const TABS_PER_PAGE = 5
const DRAWER_TAB = 3

// Page 2 is drawn first, so page 1's tabs come after its own
const getTabsOfPage1 = (
  getAllByType: ReturnType<typeof render>['UNSAFE_getAllByType']
) => getAllByType(MenuAccessOpen).slice(TABS_PER_PAGE)

test('Opening and closing a menu redraws no harp cells', () => {
  const { UNSAFE_getAllByType } = render(<HarpGuru />)
  // Both pages' harp faces, so the count is seen to work
  expect(mockCellRenders.count).toBeGreaterThanOrEqual(140)
  const [firstTabOfPage1] = getTabsOfPage1(UNSAFE_getAllByType)

  mockCellRenders.count = 0
  act(() => firstTabOfPage1.props.openCloseMenu())
  expect(mockCellRenders.count).toBe(0)

  act(() => firstTabOfPage1.props.openCloseMenu())
  expect(mockCellRenders.count).toBe(0)
})

test('Each page has five tabs', () => {
  const { UNSAFE_getAllByType } = render(<HarpGuru />)
  expect(UNSAFE_getAllByType(MenuAccessOpen)).toHaveLength(TABS_PER_PAGE * 2)
})

test('Opening and closing the drawer redraws no harp cells', () => {
  const { UNSAFE_getAllByType } = render(<HarpGuru />)
  const { [DRAWER_TAB]: drawerTab } = getTabsOfPage1(UNSAFE_getAllByType)

  mockCellRenders.count = 0
  act(() => drawerTab.props.openCloseMenu())
  expect(mockCellRenders.count).toBe(0)

  act(() => drawerTab.props.openCloseMenu())
  expect(mockCellRenders.count).toBe(0)
})

const waitForMenusToSettle = () =>
  act(
    () =>
      new Promise<void>((resolve) =>
        setTimeout(resolve, menuAnimationDuration + 50)
      )
  )

test('Closed menus hold their lists still, and catch up when opened', async () => {
  const { UNSAFE_getAllByType } = render(<HarpGuru />)
  const { 0: keyMenuTab, [DRAWER_TAB]: drawerTab } =
    getTabsOfPage1(UNSAFE_getAllByType)
  await waitForMenusToSettle()

  act(() => drawerTab.props.openCloseMenu())
  // Each page has a store of its own, and page 1's drawer is drawn last
  const [showPitchesOnPage1] = UNSAFE_getAllByType(DrawerChoice)
    .filter((choice) => choice.props.text === 'Pitches')
    .reverse()
  mockRowRenders.count = 0
  act(() => showPitchesOnPage1.props.onTap())
  expect(mockRowRenders.count).toBe(0)

  act(() => drawerTab.props.openCloseMenu())
  act(() => keyMenuTab.props.openCloseMenu())
  expect(mockRowRenders.count).toBeGreaterThan(0)
})
