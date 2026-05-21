let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function createGain(audio: AudioContext, volume: number): GainNode {
  const g = audio.createGain()
  g.gain.value = volume
  g.connect(audio.destination)
  return g
}

export function playPop() {
  const a = getCtx()
  const bufSize = a.sampleRate * 0.08
  const buf = a.createBuffer(1, bufSize, a.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize)
  }
  const src = a.createBufferSource()
  src.buffer = buf
  const g = createGain(a, 0.3)
  src.connect(g)
  src.start()
}

export function playNote(freq: number, duration = 0.3, type: OscillatorType = 'sine') {
  const a = getCtx()
  const osc = a.createOscillator()
  const g = createGain(a, 0.4)
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.4, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + duration)
  osc.connect(g)
  osc.start()
  osc.stop(a.currentTime + duration)
}

export function playChime() {
  playNote(880, 0.15)
  setTimeout(() => playNote(1100, 0.2), 80)
}

export function playWhoosh() {
  const a = getCtx()
  const osc = a.createOscillator()
  const g = createGain(a, 0.15)
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(200, a.currentTime)
  osc.frequency.exponentialRampToValueAtTime(1200, a.currentTime + 0.3)
  g.gain.setValueAtTime(0.15, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.4)
  osc.connect(g)
  osc.start()
  osc.stop(a.currentTime + 0.4)
}

export function playDing() {
  playNote(660, 0.15)
  setTimeout(() => playNote(880, 0.25), 100)
}

export function playCelebration() {
  const freqs = [523, 659, 784, 1047]
  freqs.forEach((f, i) => {
    setTimeout(() => playNote(f, 0.15), i * 80)
  })
}

export function playCrackle() {
  const a = getCtx()
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      const bufSize = a.sampleRate * 0.03
      const buf = a.createBuffer(1, bufSize, a.sampleRate)
      const data = buf.getChannelData(0)
      for (let j = 0; j < bufSize; j++) {
        data[j] = (Math.random() * 2 - 1) * (1 - j / bufSize) * 0.3
      }
      const src = a.createBufferSource()
      src.buffer = buf
      const g = createGain(a, 0.15)
      src.connect(g)
      src.start()
    }, i * 50 + Math.random() * 30)
  }
}

export function playBounce() {
  const a = getCtx()
  const osc = a.createOscillator()
  const g = createGain(a, 0.25)
  osc.type = 'sine'
  osc.frequency.setValueAtTime(600, a.currentTime)
  osc.frequency.exponentialRampToValueAtTime(200, a.currentTime + 0.15)
  g.gain.setValueAtTime(0.25, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.2)
  osc.connect(g)
  osc.start()
  osc.stop(a.currentTime + 0.2)
}

const ANIMAL_CONFIGS: Record<string, { freq: number; endFreq: number; dur: number; type: OscillatorType }> = {
  cat:   { freq: 700, endFreq: 400, dur: 0.4, type: 'sine' },
  dog:   { freq: 300, endFreq: 200, dur: 0.2, type: 'square' },
  cow:   { freq: 180, endFreq: 150, dur: 0.6, type: 'sawtooth' },
  duck:  { freq: 500, endFreq: 350, dur: 0.15, type: 'square' },
  frog:  { freq: 250, endFreq: 180, dur: 0.12, type: 'square' },
  chick: { freq: 1200, endFreq: 900, dur: 0.1, type: 'sine' },
}

export function playAnimal(animal: string) {
  const cfg = ANIMAL_CONFIGS[animal]
  if (!cfg) return
  const repeats = animal === 'duck' || animal === 'chick' || animal === 'frog' ? 3 : animal === 'dog' ? 2 : 1
  for (let i = 0; i < repeats; i++) {
    setTimeout(() => {
      const a = getCtx()
      const osc = a.createOscillator()
      const g = createGain(a, 0.3)
      osc.type = cfg.type
      osc.frequency.setValueAtTime(cfg.freq, a.currentTime)
      osc.frequency.exponentialRampToValueAtTime(cfg.endFreq, a.currentTime + cfg.dur)
      g.gain.setValueAtTime(0.3, a.currentTime)
      g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + cfg.dur + 0.05)
      osc.connect(g)
      osc.start()
      osc.stop(a.currentTime + cfg.dur + 0.05)
    }, i * (cfg.dur * 1000 + 80))
  }
}
