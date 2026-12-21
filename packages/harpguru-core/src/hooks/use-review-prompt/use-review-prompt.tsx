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

// How long after a good moment the store is asked: long enough for the menu or
// the link picker to have gone, and short enough to come before the user settles
// into playing, which is when an interruption is least welcome.
export const reviewPromptPause = 1000

type ReviewPrompt = {
  // Something has just gone well: perhaps ask, after the pause
  readonly offerReviewPrompt: () => void
  // Something is open: don't ask over it, until the function this returns is
  // called
  readonly holdReviewPrompt: () => () => void
}

// Without a provider, as in the widget, nothing ever asks
const ReviewPromptContext = createContext<ReviewPrompt>({
  offerReviewPrompt: () => undefined,
  holdReviewPrompt: () => () => undefined,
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

  // Counted, since each page can have a menu open, whichever is showing
  const holds = useRef(0)

  const cancelPending = useCallback(() => {
    if (pending.current === null) return
    clearTimeout(pending.current)
    pending.current = null
  }, [])

  const holdReviewPrompt = useCallback(() => {
    cancelPending()
    holds.current += 1
    return () => {
      holds.current -= 1
    }
  }, [cancelPending])

  const offerReviewPrompt = useCallback(() => {
    if (requestReview === undefined || !isMomentToAsk()) return
    cancelPending()
    pending.current = setTimeout(() => {
      pending.current = null
      if (holds.current > 0) return
      // Neither store says whether its prompt showed, and Google asks that a
      // failure is never shown, so there is nothing to do with the outcome
      Promise.resolve()
        .then(requestReview)
        .catch(() => undefined)
    }, reviewPromptPause)
  }, [requestReview, cancelPending])

  useEffect(() => cancelPending, [cancelPending])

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
