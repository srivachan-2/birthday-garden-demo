// Synthesised garden ambience: soft wind, rustling leaves and distant birdsong.
// The Web Audio graph is created once and resumed from the visitor's first
// interaction when the browser's autoplay policy requires a gesture.
let ctx = null
let master = null
let timers = []

function noiseBuffer(context, seconds = 3) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate)
  const data = buffer.getChannelData(0)
  let last = 0
  for (let index = 0; index < data.length; index += 1) {
    const white = Math.random() * 2 - 1
    last = (last + 0.02 * white) / 1.02
    data[index] = last * 3.2
  }
  return buffer
}

function loopNoise(context, buffer) {
  const source = context.createBufferSource()
  source.buffer = buffer
  source.loop = true
  source.start(0, Math.random() * 2)
  return source
}

function lfo(context, frequency, depth, target, offset = 0) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.value = frequency
  gain.gain.value = depth
  oscillator.connect(gain).connect(target)
  oscillator.start(context.currentTime + offset)
}

function build() {
  if (ctx || typeof window === 'undefined') return Boolean(ctx)
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return false

  try {
    ctx = new AudioContextClass()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    const buffer = noiseBuffer(ctx)

    const wind = loopNoise(ctx, buffer)
    const windFilter = ctx.createBiquadFilter()
    const windGain = ctx.createGain()
    windFilter.type = 'lowpass'
    windFilter.frequency.value = 420
    windGain.gain.value = 0.22
    wind.connect(windFilter).connect(windGain).connect(master)
    lfo(ctx, 0.06, 260, windFilter.frequency)
    lfo(ctx, 0.045, 0.12, windGain.gain, 1.3)

    const rustle = loopNoise(ctx, buffer)
    const rustleFilter = ctx.createBiquadFilter()
    const rustleGain = ctx.createGain()
    rustleFilter.type = 'highpass'
    rustleFilter.frequency.value = 2600
    rustleGain.gain.value = 0.03
    rustle.connect(rustleFilter).connect(rustleGain).connect(master)
    lfo(ctx, 0.09, 0.025, rustleGain.gain, 0.6)

    const chirp = () => {
      if (!ctx || ctx.state === 'closed') return
      const start = ctx.currentTime
      const notes = 2 + Math.floor(Math.random() * 5)
      const base = 2400 + Math.random() * 2200
      const panner = ctx.createStereoPanner()
      panner.pan.value = Math.random() * 2 - 1
      panner.connect(master)
      for (let index = 0; index < notes; index += 1) {
        const time = start + index * (0.09 + Math.random() * 0.08)
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        const frequency = base * (0.85 + Math.random() * 0.4)
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(frequency, time)
        oscillator.frequency.exponentialRampToValueAtTime(frequency * (Math.random() < 0.5 ? 1.45 : 0.7), time + 0.07)
        gain.gain.setValueAtTime(0.0001, time)
        gain.gain.exponentialRampToValueAtTime(0.035, time + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.085)
        oscillator.connect(gain).connect(panner)
        oscillator.start(time)
        oscillator.stop(time + 0.1)
      }
      const timer = window.setTimeout(chirp, 1800 + Math.random() * 5000)
      timers.push(timer)
    }
    timers.push(window.setTimeout(chirp, 900))
    return true
  } catch (error) {
    console.warn('Garden ambience could not be initialized:', error)
    ctx = null
    master = null
    return false
  }
}

export async function setAmbience(on) {
  if (on && !build()) return false
  if (!ctx || !master) return false

  if (on && ctx.state === 'suspended') {
    try {
      await ctx.resume()
    } catch {
      // Expected before the first user gesture in browsers with autoplay limits.
      return false
    }
  }

  const time = ctx.currentTime
  master.gain.cancelScheduledValues(time)
  master.gain.setValueAtTime(master.gain.value, time)
  master.gain.linearRampToValueAtTime(on ? 0.28 : 0, time + 1.25)
  return true
}

export function disposeAmbience() {
  timers.forEach((timer) => window.clearTimeout(timer))
  timers = []
  if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
  ctx = null
  master = null
}
