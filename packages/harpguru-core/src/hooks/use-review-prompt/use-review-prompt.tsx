import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import type { ReactElement, ReactNode } from 'react'

import { isMomentToAsk } from './is-moment-to-ask'

// How long the app must be left undisturbed after a good moment before the
// store is asked. Apple advises against asking as the direct result of a
// tap, and its own sample waits a few seconds on a calm screen.
export const reviewPromptPause = 3000

type ReviewPrompt = {
  // Something has just gone well: perhaps ask, after the pause
  readonly offerReviewPrompt: () => void
  // Something has started: don't ask over it
  readonly holdReviewPrompt: () => void
}

// Without a provider, as in the widget, nothing ever asks
const ReviewPromptContext = createContext<ReviewPrompt>({
  offerReviewPrompt: () => undefined,
  holdReviewPrompt: () => undefined,
})

type ReviewPromptProviderProps = {
  // The store's own prompt. Absent, nothing asks.
  readonly requestReview?: () => Promise<void>
  readonly children: ReactNode
}

export const ReviewPromptProvider = ({
  requestReview,
  children,
}: ReviewPromptProviderProps): ReactElement => {
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null)

  const holdReviewPrompt = useCallback(() => {
    if (pending.current === null) return
    clearTimeout(pending.current)
    pending.current = null
  }, [])

  const offerReviewPrompt = useCallback(() => {
    if (requestReview === undefined || !isMomentToAsk()) return
    holdReviewPrompt()
    pending.current = setTimeout(() => {
      pending.current = null
      // Neither store says whether its prompt showed, and Google asks that a
      // failure is never shown, so there is nothing to do with the outcome
      Promise.resolve()
        .then(requestReview)
        .catch(() => undefined)
    }, reviewPromptPause)
  }, [requestReview, holdReviewPrompt])

  useEffect(() => holdReviewPrompt, [holdReviewPrompt])

  const reviewPrompt = useMemo(
    () => ({ offerReviewPrompt, holdReviewPrompt }),
    [offerReviewPrompt, holdReviewPrompt]
  )

  return (
    <ReviewPromptContext.Provider value={reviewPrompt}>
      {children}
    </ReviewPromptContext.Provider>
  )
}

export const useReviewPrompt = (): ReviewPrompt =>
  useContext(ReviewPromptContext)
