// Keeps the private animal sequence reliable, including after invalid taps.
// If a tap is wrong, we retain any suffix that could still be the start of the
// secret pattern. This lets a visitor recover naturally without visible hints.
export const SECRET_ANIMAL_PATTERN = Object.freeze(['1', '2', '3', '4'])

export function advanceAnimalSequence(currentSequence, tappedNumber, pattern = SECRET_ANIMAL_PATTERN) {
  const candidate = [...currentSequence, String(tappedNumber)]
  const maxPrefix = Math.min(candidate.length, pattern.length)

  for (let length = maxPrefix; length >= 1; length -= 1) {
    const suffix = candidate.slice(-length)
    const prefix = pattern.slice(0, length)
    if (suffix.every((value, index) => value === prefix[index])) {
      const completed = length === pattern.length
      return { sequence: completed ? [] : prefix, completed }
    }
  }

  return { sequence: [], completed: false }
}
