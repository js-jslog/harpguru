import { DegreeIds } from 'harpparts'

import { harpguruColors } from './harp-guru-colors'

import type { ColorSheme } from './types'

const {
  pink: harpguruPink,
  gold: harpguruGold,
  darkgold: harpguruDarkGold,
} = harpguruColors

const degreeColors = {
  [DegreeIds.Root]: '#0f9d58',
  [DegreeIds.Flat2]: '#8ac926',
  [DegreeIds.Second]: '#323031',
  [DegreeIds.Flat3]: '#f18701',
  [DegreeIds.Third]: '#f4b400',
  [DegreeIds.Fourth]: '#6a4c93',
  [DegreeIds.Flat5]: '#175676',
  [DegreeIds.Fifth]: '#4285f4',
  [DegreeIds.Flat6]: '#e07a5f',
  [DegreeIds.Sixth]: '#da627d',
  [DegreeIds.Flat7]: '#f72585',
  [DegreeIds.Seventh]: '#db4437',
} as const

const pageColor = '#fefefe' as const
// The blow and draw rows' container is quiet, as are the hole numbers on it
const homeRowsColor = '#f1f1f1' as const
const zoomSlideColor = '#ddd' as const
const inertOutline = '#555' as const
// A chosen cell's outline is softened, so its colour carries it
const activeOutline = 'rgba(0, 0, 0, 0.55)' as const
const holeNumbersColor = '#666' as const
// The menus' text and lines: plain text, then chosen text and a chosen
// choice's outline, the rules under headings, and an unchosen choice and its
// outline
const menuText = '#444' as const
const menuStrongText = '#222' as const
const menuRule = '#ddd' as const
const menuChoice = '#fff' as const
const menuChoiceOutline = '#aaa' as const
// The menus' own tabs' icons, light on the tabs' dark grey
const tabIcon = '#ddd' as const

export const colors: ColorSheme = {
  pageColor,
  degreeColors,
  homeRowsColor,
  zoomSlideColor,
  inertOutline,
  activeOutline,
  holeNumbersColor,
  harpguruPink,
  harpguruGold,
  harpguruDarkGold,
  menuText,
  menuStrongText,
  menuRule,
  menuChoice,
  menuChoiceOutline,
  tabIcon,
} as const
