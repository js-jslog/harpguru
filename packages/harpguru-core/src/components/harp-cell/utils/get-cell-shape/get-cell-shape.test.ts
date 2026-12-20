import { InteractionIds } from 'harpparts'

import { CellShapes, getCellShape } from './get-cell-shape'

const {
  Blow,
  Draw,
  BlowBend1,
  BlowBend2,
  BlowBend3,
  BlowBend4,
  BlowBend5,
  DrawBend1,
  DrawBend2,
  DrawBend3,
  DrawBend4,
  DrawBend5,
  ValvedBlow1,
  ValvedDraw1,
  OverBlow1,
  OverBlow2,
  OverDraw1,
  OverDraw2,
} = InteractionIds

const notes = [Blow, Draw]
const bends = [
  BlowBend1,
  BlowBend2,
  BlowBend3,
  BlowBend4,
  BlowBend5,
  DrawBend1,
  DrawBend2,
  DrawBend3,
  DrawBend4,
  DrawBend5,
  ValvedBlow1,
  ValvedDraw1,
]
const overs = [OverBlow1, OverBlow2, OverDraw1, OverDraw2]

test('blows and draws are full note cells', () => {
  notes.forEach((id) => expect(getCellShape(id)).toBe(CellShapes.Note))
})

test('bends, valved or not, are circles', () => {
  bends.forEach((id) => expect(getCellShape(id)).toBe(CellShapes.Bend))
})

test('overblows and overdraws are squashed cells', () => {
  overs.forEach((id) => expect(getCellShape(id)).toBe(CellShapes.Over))
})

test('every interaction is given a shape above', () => {
  expect([...notes, ...bends, ...overs].sort()).toEqual(
    Object.values(InteractionIds).sort()
  )
})
