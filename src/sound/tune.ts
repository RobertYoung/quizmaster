import { Tune } from '../types'

export interface Note {
  midi: number
  start: number
  seconds: number
}

const SAMPLE_RATE = 44100
const TAIL_SECONDS = 0.4
const HARMONICS = [0, 1, 0.5, 0.3, 0.15, 0.08]
const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

const pitchClass = (name: string) => STEPS[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0)

function slots(notation: string, bpm: number) {
  let beat = 0
  return notation.split(' ').map((token) => {
    const [name, length = '1'] = token.split(':')
    const beats = Number(length)
    const start = (beat * 60) / bpm
    beat += beats
    return { name, beats, start, seconds: (beats * 60) / bpm }
  })
}

export function melodyNotes(tune: Tune): Note[] {
  return slots(tune.melody, tune.bpm).map(({ name, start, seconds }) => ({
    midi: 12 * (Number(name.slice(-1)) + 1) + pitchClass(name),
    start,
    seconds,
  }))
}

// The accompaniment stays below middle C and the melody on or above it, so the tune is the top voice.
function accompaniment(tune: Tune) {
  const beat = 60 / tune.bpm
  return slots(tune.chords, tune.bpm).flatMap(({ name, beats, start, seconds }) => {
    const root = pitchClass(name)
    const intervals = [0, name.endsWith('m') ? 3 : 4, 7, ...(name.endsWith('7') ? [10] : [])]
    if (tune.isOomPah) {
      return Array.from({ length: beats }, (_, i) => [
        { midi: 36 + (i % 2 ? (root + 7) % 12 : root), start: start + i * beat, seconds: beat / 2, level: 0.35 },
        ...intervals.map((interval) => ({ midi: 48 + ((root + interval) % 12), start: start + (i + 0.5) * beat, seconds: beat / 2, level: 0.15 })),
      ]).flat()
    }
    const strums = Array.from({ length: beats }, (_, i) =>
      intervals.map((interval) => ({ midi: 48 + ((root + interval) % 12), start: start + i * beat, seconds: beat, level: 0.15 }))
    )
    return [{ midi: 36 + root, start, seconds, level: 0.35 }, ...strums.flat()]
  })
}

interface Clip {
  forwards: AudioBuffer
  backwards: AudioBuffer
}

async function render(tune: Tune): Promise<Clip> {
  const melody = melodyNotes(tune)
  const end = melody[melody.length - 1]
  const length = Math.ceil((end.start + end.seconds + TAIL_SECONDS) * SAMPLE_RATE)
  const context = new OfflineAudioContext(1, length, SAMPLE_RATE)
  const wave = context.createPeriodicWave(new Float32Array(HARMONICS.length), new Float32Array(HARMONICS))
  const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: 2500 })
  filter.connect(context.destination)

  for (const { midi, start, seconds, level } of [...melody.map((note) => ({ ...note, level: 1 })), ...accompaniment(tune)]) {
    const oscillator = new OscillatorNode(context, { frequency: 440 * 2 ** ((midi - 69) / 12), periodicWave: wave })
    const envelope = new GainNode(context, { gain: 0 })
    envelope.gain.setValueAtTime(0, start)
    envelope.gain.linearRampToValueAtTime(level, start + 0.01)
    envelope.gain.setTargetAtTime(level * 0.4, start + 0.01, 0.2)
    envelope.gain.setTargetAtTime(0, start + seconds - 0.03, 0.03)
    oscillator.connect(envelope).connect(filter)
    oscillator.start(start)
    oscillator.stop(start + seconds + 0.2)
  }

  const forwards = await context.startRendering()
  const samples = forwards.getChannelData(0)
  const peak = samples.reduce((loudest, sample) => Math.max(loudest, Math.abs(sample)), 0)
  samples.forEach((sample, i) => {
    samples[i] = (sample * 0.9) / peak
  })
  const backwards = new AudioBuffer({ length, sampleRate: SAMPLE_RATE })
  backwards.copyToChannel(samples.slice().reverse(), 0)
  return { forwards, backwards }
}

const clips = new WeakMap<Tune, Promise<Clip>>()
let output: AudioContext | undefined
let stopCurrent = () => {}

export function stopClip() {
  stopCurrent()
}

export async function playClip(tune: Tune, direction: keyof Clip, onPlaying: (isPlaying: boolean) => void) {
  stopCurrent()
  // Safari leaves a context suspended unless it is made and resumed inside the click or key press, which ends at the await below.
  const context = (output ??= new AudioContext())
  void context.resume()
  let source: AudioBufferSourceNode | undefined = undefined
  let isStopped = false
  const stop = () => {
    if (isStopped) return
    isStopped = true
    source?.stop()
    onPlaying(false)
  }
  stopCurrent = stop
  onPlaying(true)

  if (!clips.has(tune)) clips.set(tune, render(tune))
  const clip = await clips.get(tune)!
  if (isStopped) return
  source = new AudioBufferSourceNode(context, { buffer: clip[direction] })
  source.onended = stop
  source.connect(context.destination)
  source.start()
}
