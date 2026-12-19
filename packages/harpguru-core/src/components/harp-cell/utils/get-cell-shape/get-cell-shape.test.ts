import { InteractionIds } from 'harpparts'

import { CellShapes, getCellShape } from './get-cell-shape'

test('blows and draws are full note cells', () => {
  expect(getCellShape(InteractionIds.Blow)).toBe(CellShapes.Note)
  expect(getCellShape(InteractionIds.Draw)).toBe(CellShapes.Note)
})

test('bends, valved or not, are circles', () => {
  expect(getCellShape(InteractionIds.BlowBend1)).toBe(CellShapes.Bend)
  expect(getCellShape(InteractionIds.DrawBend3)).toBe(CellShapes.Bend)
  expect(getCellShape(InteractionIds.ValvedBlow1)).toBe(CellShapes.Bend)
  expect(getCellShape(InteractionIds.ValvedDraw1)).toBe(CellShapes.Bend)
})

test('overblows and overdraws are squashed cells', () => {
  expect(getCellShape(InteractionIds.OverBlow1)).toBe(CellShapes.Over)
  expect(getCellShape(InteractionIds.OverBlow2)).toBe(CellShapes.Over)
  expect(getCellShape(InteractionIds.OverDraw1)).toBe(CellShapes.Over)
  expect(getCellShape(InteractionIds.OverDraw2)).toBe(CellShapes.Over)
})
