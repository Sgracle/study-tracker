const SOUND_STORAGE_KEY = 'study-tracker:sound'

let audioCtx: AudioContext | null = null
let audioSessionConfigured = false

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

function configureIOSAudioSession() {
  if (audioSessionConfigured || typeof navigator === 'undefined') return
  audioSessionConfigured = true
  try {
    const nav = navigator as Navigator & {
      audioSession?: { type: string }
    }
    // On iOS 17+ Safari, 'playback' allows interactive study cues even when ringer is muted
    if (nav.audioSession) {
      nav.audioSession.type = 'playback'
    }
  } catch {
    // Ignore unsupported audioSession environments
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !getSoundEnabled()) return null
  configureIOSAudioSession()
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  if (!audioCtx) {
    audioCtx = new Ctor()
  }
  return audioCtx
}

interface ToneSpec {
  freq: number
  durationSec: number
  delaySec?: number
  volume?: number
  type?: OscillatorType
}

function scheduleTones(ctx: AudioContext, tones: ToneSpec[]) {
  const baseTime = ctx.currentTime + 0.005
  for (const tone of tones) {
    const start = baseTime + (tone.delaySec ?? 0)
    const duration = tone.durationSec
    const volume = tone.volume ?? 0.22
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = tone.type ?? 'triangle'
    osc.frequency.setValueAtTime(tone.freq, start)

    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(start)
    osc.stop(start + duration + 0.025)
  }
}

function playSequence(tones: ToneSpec[]) {
  const ctx = getAudioContext()
  if (!ctx) return

  if (ctx.state === 'suspended') {
    void ctx.resume().then(() => {
      scheduleTones(ctx, tones)
    })
  } else {
    scheduleTones(ctx, tones)
  }
}

function gentleHaptic(ms: number) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(ms)
  }
}

/** Subtle tactile click for stepping through algorithm visualizer frames */
export function playStepFeedback(): void {
  gentleHaptic(6)
  playSequence([
    { freq: 466.16, durationSec: 0.055, delaySec: 0, volume: 0.14, type: 'triangle' },
  ])
}

/** Crisp subtle chime for marking a problem done or finishing cloze reveal */
export function playTickFeedback(): void {
  gentleHaptic(10)
  playSequence([
    { freq: 587.33, durationSec: 0.1, delaySec: 0, volume: 0.22, type: 'triangle' },
    { freq: 880.0, durationSec: 0.14, delaySec: 0.05, volume: 0.18, type: 'sine' },
  ])
}

const STREAK_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]

/** Ascending pentatonic chime scaled gently with current flash-drill streak */
export function playSlashFeedback(streakCount: number): void {
  gentleHaptic(12)
  const idx = Math.min(STREAK_SCALE.length - 1, Math.max(0, streakCount - 1))
  const base = STREAK_SCALE[idx]
  const tones: ToneSpec[] = [
    { freq: base, durationSec: 0.12, delaySec: 0, volume: 0.24, type: 'triangle' },
  ]
  if (streakCount >= 3) {
    tones.push({
      freq: base * 1.25,
      durationSec: 0.16,
      delaySec: 0.055,
      volume: 0.18,
      type: 'sine',
    })
  }
  playSequence(tones)
}

/** Warm major triad arpeggio for finishing a round or completing the daily ring */
export function playCompleteFeedback(): void {
  gentleHaptic(18)
  playSequence([
    { freq: 523.25, durationSec: 0.17, delaySec: 0, volume: 0.22, type: 'triangle' },
    { freq: 659.25, durationSec: 0.19, delaySec: 0.075, volume: 0.22, type: 'triangle' },
    { freq: 783.99, durationSec: 0.26, delaySec: 0.15, volume: 0.22, type: 'sine' },
  ])
}
