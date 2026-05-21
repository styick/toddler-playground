import { useRef, useCallback } from 'react'
import { useCanvas } from '../hooks/useCanvas.ts'
import { playPop } from '../utils/sounds.ts'
import { randomPastel } from '../utils/colors.ts'

interface Bubble {
  x: number
  y: number
  radius: number
  speed: number
  color: string
  wobblePhase: number
  wobbleAmp: number
}

interface PopParticle {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  life: number
  size: number
}

function spawnBubble(width: number, height: number): Bubble {
  const radius = 40 + Math.random() * 30
  return {
    x: radius + Math.random() * (width - radius * 2),
    y: height + radius,
    radius,
    speed: 0.6 + Math.random() * 1.2,
    color: randomPastel(),
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleAmp: 8 + Math.random() * 12,
  }
}

function spawnPopParticles(x: number, y: number, color: string): PopParticle[] {
  const count = 14 + Math.floor(Math.random() * 8)
  return Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2
    const speed = 2 + Math.random() * 5
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      life: 1,
      size: 4 + Math.random() * 10,
    }
  })
}

export default function BubblePop() {
  const bubblesRef = useRef<Bubble[]>([])
  const particlesRef = useRef<PopParticle[]>([])
  const frameRef = useRef(0)
  const spawnTimerRef = useRef(0)

  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const time = performance.now()
    frameRef.current++
    spawnTimerRef.current++

    if (spawnTimerRef.current > 45 + Math.random() * 30) {
      spawnTimerRef.current = 0
      if (bubblesRef.current.length < 18) {
        bubblesRef.current = [...bubblesRef.current, spawnBubble(width, height)]
      }
    }

    if (frameRef.current === 1) {
      for (let i = 0; i < 6; i++) {
        const b = spawnBubble(width, height)
        b.y = height * (0.3 + Math.random() * 0.6)
        bubblesRef.current.push(b)
      }
    }

    bubblesRef.current = bubblesRef.current
      .map(b => ({ ...b, y: b.y - b.speed }))
      .filter(b => b.y + b.radius > -20)

    particlesRef.current = particlesRef.current
      .map(p => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        vy: p.vy + 0.12,
        life: p.life - 0.035,
        size: p.size * 0.96,
      }))
      .filter(p => p.life > 0 && p.size > 0.5)

    ctx.clearRect(0, 0, width, height)

    const skyGrad = ctx.createLinearGradient(0, 0, 0, height)
    skyGrad.addColorStop(0, '#e8f4fd')
    skyGrad.addColorStop(1, '#fef6ff')
    ctx.fillStyle = skyGrad
    ctx.fillRect(0, 0, width, height)

    for (const b of bubblesRef.current) {
      const wobbleX = Math.sin(time * 0.003 + b.wobblePhase) * b.wobbleAmp
      const bx = b.x + wobbleX
      const by = b.y
      const r = b.radius

      ctx.save()
      ctx.globalAlpha = 0.85
      const grad = ctx.createRadialGradient(bx - r * 0.35, by - r * 0.35, r * 0.05, bx, by, r)
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      grad.addColorStop(0.35, b.color)
      grad.addColorStop(0.85, b.color)
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.25)')
      ctx.beginPath()
      ctx.arc(bx, by, r, 0, Math.PI * 2)
      ctx.fillStyle = grad
      ctx.fill()

      ctx.beginPath()
      ctx.ellipse(bx - r * 0.35, by - r * 0.35, r * 0.18, r * 0.1, -0.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.fill()
      ctx.restore()
    }

    for (const p of particlesRef.current) {
      ctx.save()
      ctx.globalAlpha = p.life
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
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const time = performance.now()

    let hit: Bubble | null = null
    let hitDist = Infinity

    for (const b of bubblesRef.current) {
      const wobbleX = Math.sin(time * 0.003 + b.wobblePhase) * b.wobbleAmp
      const dx = b.x + wobbleX - px
      const dy = b.y - py
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist <= b.radius && dist < hitDist) {
        hit = b
        hitDist = dist
      }
    }

    if (!hit) return

    const wobbleX = Math.sin(time * 0.003 + hit.wobblePhase) * hit.wobbleAmp
    const popX = hit.x + wobbleX
    const popY = hit.y

    bubblesRef.current = bubblesRef.current.filter(b => b !== hit)
    particlesRef.current = [
      ...particlesRef.current,
      ...spawnPopParticles(popX, popY, hit.color),
    ]
    playPop()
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
