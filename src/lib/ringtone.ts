// The ringtone is made in the browser with Web Audio, so there is no sound file.

const RING_SECONDS = 60
const SECONDS_BETWEEN_RINGS = 3
const MELODY = [659, 784, 988]; // E5, G5, B5

let context: AudioContext | null = null
let playing: OscillatorNode[] = []

/**
 * Browsers block sound until the visitor clicks or types on the page. Call this
 * from a click or key press, so that a later reminder may ring.
 */
export function unlockSound() {
  if (typeof AudioContext === 'undefined') return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
}

function playNote(audio: AudioContext, frequency: number, start: number) {
  const oscillator = audio.createOscillator()
  const volume = audio.createGain()
  oscillator.frequency.value = frequency
  // Fade in and out, because a sudden start or stop makes a click.
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(0.35, start + 0.02)
  volume.gain.exponentialRampToValueAtTime(0.001, start + 0.6)
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + 0.6)
  playing.push(oscillator)
}

/** Rings for one minute, or once for a test. Returns false when sound is blocked. */
export function startRinging({ once = false } = {}): boolean {
  stopRinging()
  if (!context || context.state !== 'running') return false

  // Plan every ring now. Browsers slow down timers in background tabs, but
  // sound that is already planned plays on time.
  const rings = once ? 1 : RING_SECONDS / SECONDS_BETWEEN_RINGS
  for (let ring = 0; ring < rings; ring++) {
    const start = context.currentTime + 0.05 + ring * SECONDS_BETWEEN_RINGS
    for (const [index, frequency] of MELODY.entries()) {
      playNote(context, frequency, start + index * 0.2)
    }
  }
  return true
}

export function stopRinging() {
  for (const oscillator of playing) oscillator.disconnect()
  playing = []
}
