import { useRef, useEffect, useState, useCallback } from 'react'
import { playChime } from '../utils/sounds.ts'
import { RAINBOW } from '../utils/colors.ts'
import Particles from '../components/Particles.tsx'

interface Butterfly {
  id: number
  baseX: number
  baseY: number
  speed: number
  amplitudeX: number
  amplitudeY: number
  phaseX: number
  phaseY: number
  hueRotate: number
}

let nextId = 0

function randomInRange(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function createButterfly(width: number, height: number): Butterfly {
  const margin = 80
  return {
    id: nextId++,
    baseX: randomInRange(margin, width - margin),
    baseY: randomInRange(margin, height - margin),
    speed: 0.4 + Math.random() * 0.5,
    amplitudeX: 40 + Math.random() * 60,
    amplitudeY: 30 + Math.random() * 50,
    phaseX: Math.random() * Math.PI * 2,
    phaseY: Math.random() * Math.PI * 2,
    hueRotate: Math.floor(Math.random() * 360),
  }
}

interface Burst {
  id: number
  x: number
  y: number
}

export default function CatchButterfly() {
  const containerRef = useRef<HTMLDivElement>(null)
  const butterfliesRef = useRef<Butterfly[]>([])
  const elementRefs = useRef<Map<number, HTMLSpanElement>>(new Map())
  const sizeRef = useRef({ width: 800, height: 600 })
  const rafRef = useRef(0)

  const [butterflyIds, setButterflyIds] = useState<number[]>([])
  const [caught, setCaught] = useState(0)
  const [bursts, setBursts] = useState<Burst[]>([])

  const syncIds = useCallback(() => {
    setButterflyIds(butterfliesRef.current.map(b => b.id))
  }, [])

  const initButterflies = useCallback((count: number) => {
    const { width, height } = sizeRef.current
    butterfliesRef.current = Array.from({ length: count }, () =>
      createButterfly(width, height),
    )
    syncIds()
  }, [syncIds])

  const spawnOne = useCallback(() => {
    const { width, height } = sizeRef.current
    const b = createButterfly(width, height)
    butterfliesRef.current = [...butterfliesRef.current, b]
    syncIds()
  }, [syncIds])

  const removeButterfly = useCallback((id: number) => {
    butterfliesRef.current = butterfliesRef.current.filter(b => b.id !== id)
    elementRefs.current.delete(id)
    syncIds()
  }, [syncIds])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const measure = () => {
      const rect = container.getBoundingClientRect()
      sizeRef.current = { width: rect.width, height: rect.height }
    }
    measure()

    const count = 6 + Math.floor(Math.random() * 3)
    initButterflies(count)

    const observer = new ResizeObserver(measure)
    observer.observe(container)

    const loop = (time: number) => {
      const t = time * 0.001
      for (const b of butterfliesRef.current) {
        const el = elementRefs.current.get(b.id)
        if (!el) continue
        const x =
          b.baseX + Math.sin(t * b.speed + b.phaseX) * b.amplitudeX
        const y =
          b.baseY + Math.cos(t * b.speed * 0.85 + b.phaseY) * b.amplitudeY
        const wobble = Math.sin(t * 2 + b.phaseX) * 8
        el.style.transform = `translate(-50%, -50%) rotate(${wobble}deg)`
        el.style.left = `${x}px`
        el.style.top = `${y}px`
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafRef.current)
      observer.disconnect()
    }
  }, [initButterflies])

  const handleCatch = useCallback(
    (id: number, clientX: number, clientY: number) => {
      const container = containerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      playChime()
      setCaught(c => c + 1)
      setBursts(prev => [...prev, { id: nextId++, x, y }])
      removeButterfly(id)
      window.setTimeout(() => spawnOne(), 600)
    },
    [removeButterfly, spawnOne],
  )

  const clearBurst = useCallback((burstId: number) => {
    setBursts(prev => prev.filter(b => b.id !== burstId))
  }, [])

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background:
          'linear-gradient(160deg, #c8f7c5 0%, #a8e6cf 35%, #dcedc1 60%, #b3e5fc 100%)',
        touchAction: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 6,
          zIndex: 10,
          pointerEvents: 'none',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <span style={{ fontSize: 36 }}>⭐</span>
        <span
          style={{
            fontSize: 'clamp(28px, 6vw, 40px)',
            fontWeight: 800,
            color: '#5c4033',
            minWidth: 32,
            textAlign: 'center',
          }}
        >
          {caught}
        </span>
      </div>

      {butterflyIds.map(id => {
        const b = butterfliesRef.current.find(x => x.id === id)
        if (!b) return null
        return (
          <span
            key={id}
            ref={el => {
              if (el) elementRefs.current.set(id, el)
              else elementRefs.current.delete(id)
            }}
            onPointerDown={e => {
              e.preventDefault()
              handleCatch(id, e.clientX, e.clientY)
            }}
            style={{
              position: 'absolute',
              fontSize: 'clamp(48px, 10vw, 72px)',
              lineHeight: 1,
              cursor: 'pointer',
              touchAction: 'manipulation',
              filter: `hue-rotate(${b.hueRotate}deg) drop-shadow(0 4px 8px rgba(0,0,0,0.15))`,
              userSelect: 'none',
              zIndex: 5,
            }}
          >
            🦋
          </span>
        )
      })}

      {bursts.map(burst => (
        <Particles
          key={burst.id}
          x={burst.x}
          y={burst.y}
          count={16}
          colors={[...RAINBOW]}
          onDone={() => clearBurst(burst.id)}
        />
      ))}
    </div>
  )
}
