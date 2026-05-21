import { useState, useEffect } from 'react'

interface Particle {
  id: number
  x: number
  y: number
  color: string
  size: number
  vx: number
  vy: number
}

let nextId = 0

export default function Particles({
  x,
  y,
  count = 12,
  colors,
  onDone,
}: {
  x: number
  y: number
  count?: number
  colors?: string[]
  onDone?: () => void
}) {
  const palette = colors || ['#FF6B6B', '#FECA57', '#48DBFB', '#A29BFE', '#FD79A8', '#2ED573']
  const [particles, setParticles] = useState<Particle[]>(() => {
    return Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 2 + Math.random() * 4
      return {
        id: nextId++,
        x, y,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: 6 + Math.random() * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      }
    })
  })

  useEffect(() => {
    let frame: number
    let elapsed = 0
    const tick = () => {
      elapsed++
      setParticles(prev =>
        prev.map(p => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy + elapsed * 0.15,
          vy: p.vy + 0.2,
          size: Math.max(0, p.size - 0.15),
        }))
      )
      if (elapsed < 40) {
        frame = requestAnimationFrame(tick)
      } else {
        onDone?.()
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [onDone])

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {particles.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            borderRadius: '50%',
            background: p.color,
            transform: 'translate(-50%, -50%)',
            opacity: p.size / 14,
          }}
        />
      ))}
    </div>
  )
}
