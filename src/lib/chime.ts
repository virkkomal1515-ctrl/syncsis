let audio: AudioContext | undefined

/** Browsers only allow sound after a tap, so get ready on the first one. */
export function unlockSound() {
  audio ??= new AudioContext()
  void audio.resume()
}
if (typeof window !== 'undefined') window.addEventListener('pointerdown', unlockSound)

/** Three soft bell notes. */
export function chime() {
  if (audio?.state !== 'running') return
  const start = audio.currentTime
  for (const [i, pitch] of [523.25, 659.25, 783.99].entries()) {
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const at = start + i * 0.22
    tone.frequency.value = pitch
    volume.gain.setValueAtTime(0, at)
    volume.gain.linearRampToValueAtTime(0.25, at + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 1.2)
    tone.connect(volume).connect(audio.destination)
    tone.start(at)
    tone.stop(at + 1.3)
  }
}
