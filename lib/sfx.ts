export type SfxKind = "tap" | "hover" | "door"

type SfxApi = {
  enabled: boolean
  setEnabled: (on: boolean) => void
  play: (kind: SfxKind) => void
  unlock: () => void
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let enabled = true
let unlocked = false
let lastHover = 0
let unlocking: Promise<void> | null = null

function ensure() {
  if (typeof window === "undefined") return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 1
    master.connect(ctx.destination)
    const length = Math.floor(ctx.sampleRate * 0.35)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
    noise = buffer
  }
  return ctx
}

async function resume() {
  const audio = ensure()
  if (!audio || !master) return
  if (audio.state === "suspended") {
    unlocking = audio.resume().then(() => {
      unlocked = true
    })
    await Promise.race([
      unlocking,
      new Promise<void>((resolve) => window.setTimeout(resolve, 300)),
    ])
  } else {
    unlocked = true
  }
}

function env(gain: GainNode, peak: number, attack: number, decay: number, now: number) {
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay)
}

function tone(
  type: OscillatorType,
  from: number,
  to: number,
  duration: number,
  peak: number,
  attack = 0.004,
) {
  const audio = ensure()
  if (!audio || !master || !enabled) return
  const now = audio.currentTime
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, now)
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + duration)
  env(gain, peak, attack, duration, now)
  osc.connect(gain)
  gain.connect(master)
  osc.start(now)
  osc.stop(now + duration + 0.05)
}

function noiseBurst(from: number, to: number, duration: number, peak: number, q: number, attack: number) {
  const audio = ensure()
  if (!audio || !master || !noise || !enabled) return
  const now = audio.currentTime
  const source = audio.createBufferSource()
  source.buffer = noise
  const filter = audio.createBiquadFilter()
  filter.type = "bandpass"
  filter.Q.value = q
  filter.frequency.setValueAtTime(from, now)
  filter.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + duration)
  const gain = audio.createGain()
  env(gain, peak, attack, duration, now)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  source.start(now)
  source.stop(now + duration + 0.05)
}

function playTap() {
  tone("triangle", 900, 240, 0.09, 0.32)
  noiseBurst(2600, 900, 0.05, 0.3, 0.8, 0.015)
}

function playHover() {
  const now = performance.now()
  if (now - lastHover < 70) return
  lastHover = now
  tone("sine", 620, 940, 0.11, 0.17)
}

function playDoor() {
  tone("sine", 190, 42, 0.9, 0.7)
  tone("triangle", 380, 84, 0.6, 0.28)
  tone("sawtooth", 900, 120, 0.4, 0.07)
  noiseBurst(260, 3200, 0.7, 0.45, 1.2, 0.21)
}

export const sfx: SfxApi = {
  get enabled() {
    return enabled
  },
  setEnabled(on) {
    enabled = on
    if (typeof window !== "undefined") localStorage.setItem("nx-sound", on ? "1" : "0")
  },
  unlock() {
    void resume()
  },
  play(kind) {
    if (!enabled) return
    if (kind === "hover" && !unlocked) return
    void resume().then(() => {
      if (!enabled) return
      if (kind === "hover" && !unlocked) return
      if (kind === "tap") playTap()
      else if (kind === "hover") playHover()
      else playDoor()
    })
  },
}

export function readSoundPref() {
  if (typeof window === "undefined") return true
  const saved = localStorage.getItem("nx-sound")
  if (saved === null) return true
  return saved === "1"
}
