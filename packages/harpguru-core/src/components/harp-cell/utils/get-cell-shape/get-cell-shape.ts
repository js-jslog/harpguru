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

// Every interaction is named, with no default, so a new one fails to compile
// here until it is given a shape
export const getCellShape = (interactionId: InteractionIds): CellShapes => {
  switch (interactionId) {
  case InteractionIds.Blow:
  case InteractionIds.Draw:
    return CellShapes.Note
  case InteractionIds.BlowBend1:
  case InteractionIds.BlowBend2:
  case InteractionIds.BlowBend3:
  case InteractionIds.BlowBend4:
  case InteractionIds.BlowBend5:
  case InteractionIds.DrawBend1:
  case InteractionIds.DrawBend2:
  case InteractionIds.DrawBend3:
  case InteractionIds.DrawBend4:
  case InteractionIds.DrawBend5:
  case InteractionIds.ValvedBlow1:
  case InteractionIds.ValvedDraw1:
    return CellShapes.Bend
  case InteractionIds.OverBlow1:
  case InteractionIds.OverBlow2:
  case InteractionIds.OverDraw1:
  case InteractionIds.OverDraw2:
    return CellShapes.Over
  }
}
