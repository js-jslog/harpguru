// A '#rgb' or '#rrggbb' colour as an 'rgba(…)' one, with the alpha given.
export const toTranslucentColor = (hexColor: string, alpha: number): string => {
  const digits = hexColor.replace('#', '')
  const fullDigits =
    digits.length === 3
      ? digits
        .split('')
        .map((digit) => digit + digit)
        .join('')
      : digits
  const [red, green, blue] = [0, 2, 4].map((start) =>
    parseInt(fullDigits.slice(start, start + 2), 16)
  )
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}
