const SOUND_STORAGE_KEY = 'study-tracker:sound'

let audioCtx: AudioContext | null = null

export function getSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY)
    return raw === null ? true : raw === '1'
  } catch {
    return true
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? '1' : '0')
  } catch {
    // Ignore storage write failure
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !getSoundEnabled()) return null
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!audioCtx) {
    audioCtx = new Ctor()
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function playTone(
  freq: number,
  durationSec: number,
  delaySec = 0,
  volume = 0.06,
  type: OscillatorType = 'sine',
) {
  const ctx = getAudioContext()
  if (!ctx) return

  const start = ctx.currentTime + delaySec
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(start)
  osc.stop(start + durationSec + 0.02)
}

function gentleHaptic(ms: number) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(ms)
  }
}

/** Crisp subtle chime for marking a problem done or finishing cloze reveal */
export function playTickFeedback(): void {
  gentleHaptic(10)
  playTone(587.33, 0.09, 0, 0.055, 'triangle')
  playTone(880, 0.12, 0.045, 0.045, 'sine')
}

const STREAK_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]

/** Ascending pentatonic chime scaled gently with current flash-drill streak */
export function playSlashFeedback(streakCount: number): void {
  gentleHaptic(12)
  const idx = Math.min(STREAK_SCALE.length - 1, Math.max(0, streakCount - 1))
  const base = STREAK_SCALE[idx]
  playTone(base, 0.11, 0, 0.055, 'triangle')
  if (streakCount >= 3) {
    playTone(base * 1.25, 0.14, 0.05, 0.04, 'sine')
  }
}

/** Warm major triad arpeggio for finishing a round or completing the daily ring */
export function playCompleteFeedback(): void {
  gentleHaptic(18)
  playTone(523.25, 0.16, 0, 0.055, 'triangle')
  playTone(659.25, 0.18, 0.07, 0.055, 'triangle')
  playTone(783.99, 0.24, 0.14, 0.055, 'sine')
}
