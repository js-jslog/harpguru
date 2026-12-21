import { isMomentToAsk, reviewPromptOneIn } from './is-moment-to-ask'

afterEach(() => jest.restoreAllMocks())

test('One in 50 moments asks', () => {
  expect(reviewPromptOneIn).toBe(50)
})

test('A moment asks when the dice land in the lowest fiftieth, and only then', () => {
  const random = jest.spyOn(Math, 'random')
  random.mockReturnValue(0)
  expect(isMomentToAsk()).toBe(true)
  random.mockReturnValue(0.0199)
  expect(isMomentToAsk()).toBe(true)
  random.mockReturnValue(0.02)
  expect(isMomentToAsk()).toBe(false)
  random.mockReturnValue(0.9999)
  expect(isMomentToAsk()).toBe(false)
})
