import { InteractionIds } from 'harpparts'

export enum CellShapes {
  // A blow or a draw: the notes played most, as full square cells
  Note = 'NOTE',
  // A bend, valved or not: a smaller circle
  Bend = 'BEND',
  // An overblow or an overdraw: a cell squashed to half its height, so it
  // looks no more ordinary than a blow or a draw
  Over = 'OVER',
}

export const getCellShape = (interactionId: InteractionIds): CellShapes => {
  switch (interactionId) {
  case InteractionIds.Blow:
  case InteractionIds.Draw:
    return CellShapes.Note
  case InteractionIds.OverBlow1:
  case InteractionIds.OverBlow2:
  case InteractionIds.OverDraw1:
  case InteractionIds.OverDraw2:
    return CellShapes.Over
  default:
    return CellShapes.Bend
  }
}
