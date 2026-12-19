import { toTranslucentColor } from './to-translucent-color'

test('a six digit colour keeps its channels', () => {
  expect(toTranslucentColor('#fefefe', 0.85)).toBe('rgba(254, 254, 254, 0.85)')
})

test('a three digit colour is read as its six digit form', () => {
  expect(toTranslucentColor('#555', 0.5)).toBe('rgba(85, 85, 85, 0.5)')
})
