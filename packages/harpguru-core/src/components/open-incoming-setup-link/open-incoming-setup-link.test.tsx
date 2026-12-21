import { Linking } from 'react-native'
import React from 'react'
import { getPropsForHarpStrata, readSetupUrl } from 'harpstrata'
import type { Setup } from 'harpstrata'
import { act, fireEvent, render } from '@testing-library/react-native'

import { DisplayModes, ExperienceModes } from '../../types'
import { createHarpGuruStore } from '../../store'
import type { HarpGuruStoreInstance } from '../../store'
import { isMomentToAsk } from '../../hooks/use-review-prompt/is-moment-to-ask'
import {
  ReviewPromptProvider,
  reviewPromptPause,
} from '../../hooks/use-review-prompt'

import { OpenIncomingSetupLink } from './open-incoming-setup-link'

const link = 'https://harpguru.com/s/?t=major-diatonic&k=Bb&p=3&s=blues&m=pitch'
const { harpStrataProps: linkProps } = readSetupUrl(link) as Setup

const propsOf = (store: HarpGuruStoreInstance) =>
  getPropsForHarpStrata(store.getState().activeHarpStrata, 'DEGREE')

jest.mock('../../hooks/use-review-prompt/is-moment-to-ask', () => ({
  isMomentToAsk: jest.fn(),
}))
const mockIsMomentToAsk = isMomentToAsk as jest.MockedFunction<
  typeof isMomentToAsk
>

const renderOpenedBy = async (url: string | null, faceCount = 2) => {
  jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(url)
  const stores = Array.from({ length: faceCount }, () => createHarpGuruStore(1))
  const showHarpFace = jest.fn()
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const rendered = render(
    <ReviewPromptProvider requestReview={requestReview}>
      <OpenIncomingSetupLink
        harpFaceStores={stores}
        showHarpFace={showHarpFace}
      />
    </ReviewPromptProvider>
  )
  await act(() => Promise.resolve())
  return { ...rendered, stores, showHarpFace, requestReview }
}

afterEach(() => jest.restoreAllMocks())

test('Opened by a setup link, the app asks where it goes: each harp face, or the browser', async () => {
  const { getByText } = await renderOpenedBy(link, 3)
  getByText('Blues scale')
  getByText('Harp face 1')
  getByText('Harp face 2')
  getByText('Harp face 3')
  getByText('Open in the browser')
})

test('Opened by anything else, the app asks nothing', async () => {
  const { queryByText } = await renderOpenedBy(
    'https://harpguru.com/s/web?t=major-diatonic&k=Bb'
  )
  expect(queryByText('Open in the browser')).toBeNull()
})

test('The harp face chosen takes the setup, in Explore, and is shown; the other is left alone', async () => {
  const { getByText, queryByText, stores, showHarpFace } =
    await renderOpenedBy(link)
  const [first, second] = stores
  first.setState({ activeExperienceMode: ExperienceModes.Quiz })
  second.setState({ activeExperienceMode: ExperienceModes.Quiz })
  const firstBefore = propsOf(first)

  fireEvent.press(getByText('Harp face 2'))

  expect(propsOf(second)).toEqual(linkProps)
  expect(second.getState().activeDisplayMode).toBe(DisplayModes.Pitch)
  expect(second.getState().activeExperienceMode).toBe(ExperienceModes.Explore)
  expect(propsOf(first)).toEqual(firstBefore)
  expect(first.getState().activeExperienceMode).toBe(ExperienceModes.Quiz)
  expect(showHarpFace).toHaveBeenCalledWith(1)
  expect(queryByText('Open in the browser')).toBeNull()
})

test('The browser is handed the link at /s/web, as it was written, and no harp face changes', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue()
  const { getByText, queryByText, stores, showHarpFace } =
    await renderOpenedBy(link)
  const before = stores.map(propsOf)

  fireEvent.press(getByText('Open in the browser'))

  expect(openURL).toHaveBeenCalledWith(
    'https://harpguru.com/s/web?t=major-diatonic&k=Bb&p=3&s=blues&m=pitch'
  )
  expect(stores.map(propsOf)).toEqual(before)
  expect(showHarpFace).not.toHaveBeenCalled()
  expect(queryByText('Open in the browser')).toBeNull()
})

test('Cancel leaves every harp face as it was', async () => {
  const { getByText, queryByText, stores } = await renderOpenedBy(link)
  const before = stores.map(propsOf)
  fireEvent.press(getByText('Cancel'))
  expect(stores.map(propsOf)).toEqual(before)
  expect(queryByText('Open in the browser')).toBeNull()
})

describe('Asking for a review', () => {
  const wait = async (ms: number) => {
    act(() => jest.advanceTimersByTime(ms))
    await act(() => Promise.resolve())
  }

  beforeEach(() => {
    // The testing library's cleanup waits on setImmediate, so that stays real
    jest.useFakeTimers({ doNotFake: ['setImmediate'] })
    mockIsMomentToAsk.mockReturnValue(true)
  })
  afterEach(() => jest.useRealTimers())

  test('A link opened into a harp face asks, after the pause', async () => {
    const { getByText, requestReview } = await renderOpenedBy(link)
    fireEvent.press(getByText('Harp face 2'))
    await wait(reviewPromptPause - 1)
    expect(requestReview).not.toHaveBeenCalled()
    await wait(1)
    expect(requestReview).toHaveBeenCalledTimes(1)
  })

  test('A link opened in the browser, or cancelled, never asks', async () => {
    jest.spyOn(Linking, 'openURL').mockResolvedValue()
    const browser = await renderOpenedBy(link)
    fireEvent.press(browser.getByText('Open in the browser'))
    await wait(reviewPromptPause * 10)
    expect(browser.requestReview).not.toHaveBeenCalled()
    browser.unmount()

    const cancel = await renderOpenedBy(link)
    fireEvent.press(cancel.getByText('Cancel'))
    await wait(reviewPromptPause * 10)
    expect(cancel.requestReview).not.toHaveBeenCalled()
  })

  test('Another link arriving during the pause stops the ask', async () => {
    const addEventListener = jest.spyOn(Linking, 'addEventListener')
    const { getByText, requestReview } = await renderOpenedBy(link)
    // React Native's own mock, which keeps earlier tests' calls
    const [[, onUrl]] = addEventListener.mock.calls.slice(-1)
    fireEvent.press(getByText('Harp face 2'))
    await wait(reviewPromptPause / 2)

    act(() => onUrl({ url: link }))
    await wait(reviewPromptPause * 10)
    expect(requestReview).not.toHaveBeenCalled()
    getByText('Open in the browser')
  })
})
