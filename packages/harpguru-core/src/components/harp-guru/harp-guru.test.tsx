import { Linking } from 'react-native'
import React from 'react'
import { act, fireEvent, render } from '@testing-library/react-native'

import { MenuTabNextPage } from '../menu-tab-next-page'
import { DrawerChoice } from '../menu-of-display/drawer-choice'
import { MenuOfDisplay } from '../menu-of-display'
import { MenuAccessOpen } from '../menu-access-open'
import { isMomentToAsk } from '../../hooks/use-review-prompt/is-moment-to-ask'
import { reviewPromptPause } from '../../hooks/use-review-prompt'

import { HarpGuru } from './harp-guru'

jest.mock('@expo/vector-icons', () => ({
  AntDesign: () => null,
  Entypo: () => null,
  Feather: () => null,
  FontAwesome: () => null,
  MaterialCommunityIcons: () => null,
  MaterialIcons: () => null,
}))
jest.mock('../../hooks/use-review-prompt/is-moment-to-ask', () => ({
  isMomentToAsk: jest.fn(),
}))
const mockIsMomentToAsk = isMomentToAsk as jest.MockedFunction<
  typeof isMomentToAsk
>

const TABS_PER_PAGE = 5
const DRAWER_TAB = 3

const renderApp = () => {
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const rendered = render(<HarpGuru requestReview={requestReview} />)
  // Page 2 is drawn first, so page 1's tabs come after its own
  const tabs = rendered.UNSAFE_getAllByType(MenuAccessOpen)
  return {
    ...rendered,
    requestReview,
    page1Tabs: tabs.slice(TABS_PER_PAGE),
    page2Tabs: tabs.slice(0, TABS_PER_PAGE),
  }
}

type Tab = ReturnType<typeof renderApp>['page1Tabs'][number]
const tap = (tab: Tab) => act(() => tab.props.openCloseMenu())
const wait = async (ms: number) => {
  act(() => jest.advanceTimersByTime(ms))
  await act(() => Promise.resolve())
}

beforeEach(() => {
  // The testing library's cleanup waits on setImmediate, so that stays real
  jest.useFakeTimers({ doNotFake: ['setImmediate'] })
  mockIsMomentToAsk.mockReturnValue(true)
})
afterEach(() => {
  jest.useRealTimers()
  jest.clearAllMocks()
})

test('Nothing asks for a review while the app is only open', async () => {
  const { requestReview } = renderApp()
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})

test('The drawer tab opens the drawer, on its own page', () => {
  const { page1Tabs, UNSAFE_getAllByType } = renderApp()
  const areStashed = () =>
    UNSAFE_getAllByType(MenuOfDisplay).map((drawer) => drawer.props.isMenuStashed)
  expect(areStashed()).toEqual([true, true])
  tap(page1Tabs[DRAWER_TAB])
  expect(areStashed()).toEqual([true, false])
})

test('Closing any menu, or the drawer, on either page, asks after the pause', async () => {
  const { requestReview, page1Tabs, page2Tabs } = renderApp()
  const closings = [
    ...page1Tabs.slice(0, 4),
    ...page2Tabs.slice(0, 4),
  ]

  for (const [index, tab] of closings.entries()) {
    tap(tab)
    tap(tab)
    await wait(reviewPromptPause - 1)
    expect(requestReview).toHaveBeenCalledTimes(index)
    await wait(1)
    expect(requestReview).toHaveBeenCalledTimes(index + 1)
  }
})

test('A closing that loses the 1 in 50 chance never asks', async () => {
  mockIsMomentToAsk.mockReturnValue(false)
  const { requestReview, page1Tabs } = renderApp()
  tap(page1Tabs[0])
  tap(page1Tabs[0])
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})

test('Opening a menu during the pause stops the ask', async () => {
  const { requestReview, page1Tabs } = renderApp()
  tap(page1Tabs[0])
  tap(page1Tabs[0])
  await wait(reviewPromptPause / 2)
  tap(page1Tabs[1])
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})

test('Moving from one menu straight to another is not a closing', async () => {
  const { requestReview, page1Tabs } = renderApp()
  tap(page1Tabs[0])
  tap(page1Tabs[1])
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})

test('Closing a menu in quiz mode never asks, since that restarts the quiz', async () => {
  const { requestReview, page1Tabs, UNSAFE_getAllByType } = renderApp()
  const { [DRAWER_TAB]: drawerTab } = page1Tabs
  tap(drawerTab)
  // Each page has a store of its own, and page 1's drawer is drawn last
  const [quizOnPage1] = UNSAFE_getAllByType(DrawerChoice)
    .filter((choice) => choice.props.text === 'Quiz')
    .reverse()
  act(() => quizOnPage1.props.onTap())
  tap(drawerTab)
  await wait(reviewPromptPause * 10)

  tap(page1Tabs[0])
  tap(page1Tabs[0])
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})

test('A link opened into a harp face with a menu open does not ask over the menu', async () => {
  const addEventListener = jest.spyOn(Linking, 'addEventListener')
  const { requestReview, page1Tabs, getByText } = renderApp()
  // React Native's own mock, which keeps earlier tests' calls
  const [[, onUrl]] = addEventListener.mock.calls.slice(-1)
  tap(page1Tabs[0])
  act(() => onUrl({ url: 'https://harpguru.com/s/?t=major-diatonic&k=Bb&p=3&s=blues&m=pitch' }))
  fireEvent.press(getByText('Harp face 1'))
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})

test('Turning to a page with a menu open does not ask over the menu', async () => {
  const { requestReview, page1Tabs, page2Tabs, UNSAFE_getAllByType } =
    renderApp()
  tap(page2Tabs[0])
  tap(page1Tabs[0])
  tap(page1Tabs[0])
  const [, page1NextPage] = UNSAFE_getAllByType(MenuTabNextPage)
  act(() => page1NextPage.props.getNextPage())
  await wait(reviewPromptPause * 10)
  expect(requestReview).not.toHaveBeenCalled()
})
