import assert from 'node:assert/strict'
import { advanceAnimalSequence, SECRET_ANIMAL_PATTERN } from '../src/animalCode.js'

function runSequence(taps) {
  let sequence = []
  let completed = false
  for (const tap of taps) {
    const result = advanceAnimalSequence(sequence, tap, SECRET_ANIMAL_PATTERN)
    sequence = result.sequence
    completed = result.completed
    if (completed) break
  }
  return completed
}

assert.equal(runSequence(['1','2','3','4']),true)
assert.equal(runSequence(['2','1','2','3','4']),true)
assert.equal(runSequence(['1','2','3']),false)
console.log('Demo puzzle passed')
