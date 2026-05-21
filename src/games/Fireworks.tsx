import { useRef, useCallback } from 'react'
import { useCanvas } from '../hooks/useCanvas.ts'
import { playWhoosh, playCrackle } from '../utils/sounds.ts'
import { RAINBOW } from '../utils/colors.ts'

interface Star {
  x: number
  y: number
  size: number
  twinklePhase: number
}

interface Rocket {
  startX: number
  startY: number
  targetX: number
  targetY: number
  progress: number
}

interface FwParticle {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  life: number
  maxLife: number
  size: number
}

function randomRainbowColor(): string {
  return RAINBOW[Math.floor(Math.random() * RAINBOW.length)]
}

function spawnExplosion(x: number, y: number): FwParticle[] {
  const count = 40 + Math.floor(Math.random() * 25)
  return Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2
    const speed = 1.5 + Math.random() * 6
    const maxLife = 0.6 + Math.random() * 0.5
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: randomRainbowColor(),
      life: maxLife,
      maxLife,
      size: 3 + Math.random() * 5,
    }
  })
}

export default function Fireworks() {
  const starsRef = useRef<Star[]>([])
  const rocketsRef = useRef<Rocket[]>([])
  const particlesRef = useRef<FwParticle[]>([])
  const lastSizeRef = useRef({ w: 0, h: 0 })

  const initStars = (width: number, height: number) => {
    starsRef.current = Array.from({ length: 80 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 1 + Math.random() * 2,
      twinklePhase: Math.random() * Math.PI * 2,
    }))
  }

  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const time = performance.now()

    if (width !== lastSizeRef.current.w || height !== lastSizeRef.current.h) {
      lastSizeRef.current = { w: width, h: height }
      initStars(width, height)
    }

    const newRockets: Rocket[] = []
    for (const r of rocketsRef.current) {
      const next = { ...r, progress: r.progress + 0.028 }
      if (next.progress >= 1) {
        const x = r.targetX
        const y = r.targetY
        particlesRef.current = [...particlesRef.current, ...spawnExplosion(x, y)]
        playCrackle()
      } else {
        newRockets.push(next)
      }
    }
    rocketsRef.current = newRockets

    particlesRef.current = particlesRef.current
      .map(p => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        vy: p.vy + 0.08,
        vx: p.vx * 0.99,
        life: p.life - 0.016,
        size: p.size * 0.985,
      }))
      .filter(p => p.life > 0 && p.size > 0.3)

    ctx.clearRect(0, 0, width, height)

    const bgGrad = ctx.createLinearGradient(0, 0, 0, height)
    bgGrad.addColorStop(0, '#0f0c29')
    bgGrad.addColorStop(0.45, '#302b63')
    bgGrad.addColorStop(1, '#24243e')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, width, height)

    for (const s of starsRef.current) {
      const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * 0.002 + s.twinklePhase))
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`
      ctx.fill()
    }

    for (const r of rocketsRef.current) {
      const t = r.progress
      const x = r.startX + (r.targetX - r.startX) * t
      const y = r.startY + (r.targetY - r.startY) * t

      ctx.save()
      ctx.strokeStyle = 'rgba(255, 220, 150, 0.9)'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.beginPath()
      const trailLen = 12
      for (let i = 0; i < trailLen; i++) {
        const tt = Math.max(0, t - i * 0.018)
        const tx = r.startX + (r.targetX - r.startX) * tt
        const ty = r.startY + (r.targetY - r.startY) * tt
        if (i === 0) ctx.moveTo(tx, ty)
        else ctx.lineTo(tx, ty)
      }
      ctx.globalAlpha = 0.7
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#fff5c0'
      ctx.globalAlpha = 1
      ctx.fill()
      ctx.restore()
    }

    for (const p of particlesRef.current) {
      const alpha = p.life / p.maxLife
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fillStyle = p.color
      ctx.fill()
      ctx.restore()
    }
  }, [])

  const canvasRef = useCanvas(draw)

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const targetX = e.clientX - rect.left
    const targetY = e.clientY - rect.top
    const startX = rect.width / 2
    const startY = rect.height

    rocketsRef.current = [
      ...rocketsRef.current,
      {
        startX,
        startY,
        targetX,
        targetY,
        progress: 0,
      },
    ]
    playWhoosh()
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        touchAction: 'none',
        cursor: 'pointer',
      }}
    />
  )
}
