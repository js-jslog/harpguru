import { DegreeIds } from 'harpparts'

import { harpguruColors } from './harp-guru-colors'

import type { ColorSheme } from './types'

const {
  pink: harpguruPink,
  gold: harpguruGold,
  darkgold: harpguruDarkGold,
} = harpguruColors

const red = '#f94144'
const burntRed = '#c8553d'
const orange = '#f8961e'
const skyBlue = '#6699cc'
const yellow = '#f9c74f'
const limeGreen = '#90be6d'
const aubergine = '#aa4465'
const mossGreen = '#43aa8b'
const coal = '#484a47'
const deepBlue = '#577590'
const grey = '#5c6d70'
const mauve = '#6d597a'

const degreeColors = {
  [DegreeIds.Root]: red,
  [DegreeIds.Flat2]: burntRed,
  [DegreeIds.Second]: orange,
  [DegreeIds.Flat3]: skyBlue,
  [DegreeIds.Third]: yellow,
  [DegreeIds.Fourth]: limeGreen,
  [DegreeIds.Flat5]: aubergine,
  [DegreeIds.Fifth]: mossGreen,
  [DegreeIds.Flat6]: coal,
  [DegreeIds.Sixth]: deepBlue,
  [DegreeIds.Flat7]: grey,
  [DegreeIds.Seventh]: mauve,
} as const

const pageColor = '#fefefe' as const
const homeRowsColor = '#eee' as const
const zoomSlideColor = homeRowsColor
const inertOutline = '#ddd' as const
const activeOutline = '#ddd' as const
const holeNumbersColor = '#495057' as const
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
