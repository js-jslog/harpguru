import { Text } from 'react-native'
import React from 'react'
import { act, render } from '@testing-library/react-native'

import {
  ReviewPromptProvider,
  reviewPromptPause,
  useReviewPrompt,
} from './use-review-prompt'
import { isMomentToAsk } from './is-moment-to-ask'


jest.mock('./is-moment-to-ask', () => ({ isMomentToAsk: jest.fn() }))
const mockIsMomentToAsk = isMomentToAsk as jest.MockedFunction<
  typeof isMomentToAsk
>

type ReviewPrompt = ReturnType<typeof useReviewPrompt>

const renderWith = (requestReview?: () => Promise<void>) => {
  const captured: { current?: ReviewPrompt } = {}
  const Capture = () => {
    captured.current = useReviewPrompt()
    return <Text>harp face</Text>
  }
  const rendered = render(
    <ReviewPromptProvider requestReview={requestReview}>
      <Capture />
    </ReviewPromptProvider>
  )
  return { ...rendered, prompt: captured.current as ReviewPrompt }
}

const settle = () => act(() => Promise.resolve())

beforeEach(() => {
  // The testing library's cleanup waits on setImmediate, so that stays real
  jest.useFakeTimers({ doNotFake: ['setImmediate'] })
  mockIsMomentToAsk.mockReturnValue(true)
})
afterEach(() => {
  jest.useRealTimers()
  jest.clearAllMocks()
})

test('A lucky moment asks once the pause has passed, not before', async () => {
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const { prompt } = renderWith(requestReview)

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause - 1))
  await settle()
  expect(requestReview).not.toHaveBeenCalled()

  act(() => jest.advanceTimersByTime(1))
  await settle()
  expect(requestReview).toHaveBeenCalledTimes(1)
})

test('An unlucky moment never asks', async () => {
  mockIsMomentToAsk.mockReturnValue(false)
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const { prompt } = renderWith(requestReview)

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause * 10))
  await settle()
  expect(requestReview).not.toHaveBeenCalled()
})

test('Something starting during the pause stops the ask', async () => {
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const { prompt } = renderWith(requestReview)

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause / 2))
  act(() => {
    prompt.holdReviewPrompt()
  })
  act(() => jest.advanceTimersByTime(reviewPromptPause * 10))
  await settle()
  expect(requestReview).not.toHaveBeenCalled()
})

test('Nothing asks until everything open has closed', async () => {
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const { prompt } = renderWith(requestReview)
  const releases = [prompt.holdReviewPrompt(), prompt.holdReviewPrompt()]

  for (const release of releases) {
    act(() => prompt.offerReviewPrompt())
    act(() => jest.advanceTimersByTime(reviewPromptPause))
    await settle()
    expect(requestReview).not.toHaveBeenCalled()
    release()
  }

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause))
  await settle()
  expect(requestReview).toHaveBeenCalledTimes(1)
})

test('Two moments close together ask once, a pause after the second', async () => {
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const { prompt } = renderWith(requestReview)

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause / 2))
  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause / 2))
  await settle()
  expect(requestReview).not.toHaveBeenCalled()

  act(() => jest.advanceTimersByTime(reviewPromptPause))
  await settle()
  expect(requestReview).toHaveBeenCalledTimes(1)
})

test('A store that fails is ignored', async () => {
  const requestReview = jest.fn().mockRejectedValue(new Error('no Play Store'))
  const { prompt } = renderWith(requestReview)

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause))
  await settle()
  expect(requestReview).toHaveBeenCalledTimes(1)
})

test('Leaving the app stops the ask', async () => {
  const requestReview = jest.fn().mockResolvedValue(undefined)
  const { prompt, unmount } = renderWith(requestReview)

  act(() => prompt.offerReviewPrompt())
  act(() => unmount())
  act(() => jest.advanceTimersByTime(reviewPromptPause * 10))
  await settle()
  expect(requestReview).not.toHaveBeenCalled()
})

test('Without the store\'s prompt passed in, as in the widget, nothing asks or fails', () => {
  const { prompt } = renderWith()

  act(() => prompt.offerReviewPrompt())
  act(() => jest.advanceTimersByTime(reviewPromptPause * 10))
  expect(mockIsMomentToAsk).not.toHaveBeenCalled()
})

test('Outside any provider, the prompt does nothing', () => {
  const captured: { current?: ReviewPrompt } = {}
  const Capture = () => {
    captured.current = useReviewPrompt()
    return null
  }
  render(<Capture />)
  expect(() => captured.current?.offerReviewPrompt()).not.toThrow()
  expect(mockIsMomentToAsk).not.toHaveBeenCalled()
})
