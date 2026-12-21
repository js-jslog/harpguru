import './global'
import '../typings/polyfills.d'

import type { ReactElement } from 'react'

export type HarpGuruProps = {
  // The store's own review prompt. Absent, nothing ever asks.
  readonly requestReview?: () => Promise<void>
}

export const HarpGuru: (props: HarpGuruProps) => ReactElement
