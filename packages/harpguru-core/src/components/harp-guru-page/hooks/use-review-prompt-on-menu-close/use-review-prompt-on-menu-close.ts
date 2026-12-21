import { useEffect } from 'react'

import { ExperienceModes, MenuStates } from '../../../../types'
import { useHarpGuruStoreInstance } from '../../../../store'
import { useReviewPrompt } from '../../../../hooks/use-review-prompt'
import { usePrevious } from '../../../../hooks'

// A menu closed back to the bare harp face is a good moment to ask for a
// review, and an open menu is something not to ask over
export const useReviewPromptOnMenuClose = (menuState: MenuStates): void => {
  const { offerReviewPrompt, holdReviewPrompt } = useReviewPrompt()
  const store = useHarpGuruStoreInstance()
  const previousMenuState = usePrevious(menuState, MenuStates.NoMenu)

  useEffect(() => {
    if (menuState !== MenuStates.NoMenu) return holdReviewPrompt()
    if (previousMenuState === MenuStates.NoMenu) return undefined
    // Closing a menu is what restarts the quiz, so a prompt would land on its
    // first question
    const { activeExperienceMode } = store.getState()
    if (activeExperienceMode === ExperienceModes.Quiz) return undefined
    offerReviewPrompt()
    return undefined
  }, [menuState])
}
