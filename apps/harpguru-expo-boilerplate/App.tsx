import { StatusBar } from 'react-native'
import React from 'react'
import type { ReactElement } from 'react'
import { HarpGuru } from 'harpguru-core'
import { requestReview } from 'expo-store-review'

const App = (): ReactElement => {
  return (
    <>
      <StatusBar hidden={true} />
      <HarpGuru requestReview={requestReview} />
    </>
  )
}

export default App
