import React from 'react'

import { RenderedTone } from '../rendered-tone'
import { NotificationFlash } from '../notification-flash'
import { getRenderableToneTuples } from '../../utils'
import type { RenderableToneTuples } from '../../types'
import { useHarpGuruStore } from '../../store'

import { useQuizQuestionCycle } from './hooks'

type NotifyOfQuizQuestionProps = {
  readonly isScreenFree: boolean
}

const selectToneVersionForDisplay = (
  toneTuples: RenderableToneTuples
): RenderableToneTuples => {
  if (toneTuples.length === 1) return toneTuples

  const random = Math.floor(Math.random() * 2)

  if (random === 0) return [toneTuples[0]]
  return [toneTuples[1]]
}

export const NotifyOfQuizQuestion = ({
  isScreenFree,
}: NotifyOfQuizQuestionProps): React.ReactElement => {
  const [quizQuestion, shouldDisplay] = useQuizQuestionCycle(isScreenFree)
  const activeExperienceMode = useHarpGuruStore((state) => state.activeExperienceMode)

  // Sharp or flat is picked once per question. Picked on every render, a
  // question could change its spelling as its fade-out began.
  const displayedToneTuples = React.useMemo(
    () => selectToneVersionForDisplay(getRenderableToneTuples(quizQuestion)),
    [quizQuestion]
  )

  return (
    <NotificationFlash shouldDisplay={shouldDisplay}>
      <RenderedTone
        toneTuples={displayedToneTuples}
        isActive={false}
        isQuestion={true}
        splitType={'FLAT'}
        activeExperienceMode={activeExperienceMode}
        overrideSizes={[10, 8, 9]}
      />
    </NotificationFlash>
  )
}
