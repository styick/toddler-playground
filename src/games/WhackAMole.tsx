import { useState, useEffect, useCallback, useRef } from 'react'
import { playBounce } from '../utils/sounds.ts'
import Particles from '../components/Particles.tsx'

const HOLE_COUNT = 6

type MolePhase = 'hidden' | 'rising' | 'up' | 'sinking' | 'whacked'

export default function WhackAMole() {
  const [activeHole, setActiveHole] = useState<number | null>(null)
  const [phase, setPhase] = useState<MolePhase>('hidden')
  const [burst, setBurst] = useState<{ x: number; y: number } | null>(null)
  const holeRefs = useRef<(HTMLDivElement | null)[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const timersRef = useRef<number[]>([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(t => window.clearTimeout(t))
    timersRef.current = []
  }, [])

  const scheduleNextRef = useRef<() => void>(() => {})

  const spawnMole = useCallback(() => {
    clearTimers()
    const hole = Math.floor(Math.random() * HOLE_COUNT)
    setActiveHole(hole)
    setPhase('rising')
    const riseT = window.setTimeout(() => setPhase('up'), 400)
    timersRef.current.push(riseT)
    const hideT = window.setTimeout(() => {
      setPhase(prev => (prev === 'whacked' ? prev : 'sinking'))
      const sinkT = window.setTimeout(() => {
        setActiveHole(null)
        setPhase('hidden')
        scheduleNextRef.current()
      }, 600)
      timersRef.current.push(sinkT)
    }, 2400)
    timersRef.current.push(hideT)
  }, [clearTimers])

  scheduleNextRef.current = () => {
    const delay = 2000 + Math.random() * 1000
    const t = window.setTimeout(spawnMole, delay)
    timersRef.current.push(t)
  }

  useEffect(() => {
    const start = window.setTimeout(spawnMole, 1500)
    timersRef.current.push(start)
    return () => clearTimers()
  }, [spawnMole, clearTimers])

  const whack = useCallback(
    (holeIndex: number, e: React.PointerEvent) => {
      if (activeHole !== holeIndex || phase !== 'up' && phase !== 'rising') return
      e.stopPropagation()
      clearTimers()
      playBounce()
      setPhase('whacked')
      const el = holeRefs.current[holeIndex]
      const container = containerRef.current
      if (el && container) {
        const rect = el.getBoundingClientRect()
        const parent = container.getBoundingClientRect()
        setBurst({
          x: rect.left - parent.left + rect.width / 2,
          y: rect.top - parent.top + rect.height * 0.35,
        })
      }
      const t = window.setTimeout(() => {
        setBurst(null)
        setActiveHole(null)
        setPhase('hidden')
        scheduleNextRef.current()
      }, 500)
      timersRef.current.push(t)
    },
    [activeHole, phase, clearTimers],
  )

  const moleTranslate = (holeIndex: number): string => {
    if (activeHole !== holeIndex) return 'translateY(100%)'
    switch (phase) {
      case 'rising':
        return 'translateY(0%)'
      case 'up':
        return 'translateY(0%)'
      case 'sinking':
        return 'translateY(100%)'
      case 'whacked':
        return 'translateY(120%) scale(0.7)'
      default:
        return 'translateY(100%)'
    }
  }

  const moleTransition = (holeIndex: number): string => {
    if (activeHole !== holeIndex) return 'transform 0.4s ease-in'
    if (phase === 'whacked') return 'transform 0.25s ease-in'
    if (phase === 'rising') return 'transform 0.5s cubic-bezier(0.34, 1.2, 0.64, 1)'
    if (phase === 'sinking') return 'transform 0.6s ease-in'
    return 'transform 0.3s ease'
  }

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gridTemplateRows: 'repeat(2, 1fr)',
        gap: 16,
        padding: '60px 20px 24px',
        position: 'relative',
      }}
    >
      {burst && (
        <Particles
          x={burst.x}
          y={burst.y}
          count={16}
          colors={['#FFD700', '#FF6B6B', '#FECA57', '#48DBFB']}
          onDone={() => setBurst(null)}
        />
      )}
      {Array.from({ length: HOLE_COUNT }, (_, i) => (
        <div
          key={i}
          ref={el => {
            holeRefs.current[i] = el
          }}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            minHeight: 0,
          }}
        >
          <div
            style={{
              width: '85%',
              height: '75%',
              borderRadius: '50% / 40%',
              background: 'linear-gradient(180deg, #5D4037 0%, #3E2723 60%, #2d1f14 100%)',
              boxShadow: 'inset 0 12px 24px rgba(0,0,0,0.5), 0 4px 12px rgba(0,0,0,0.2)',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
          >
            <button
              onPointerDown={e => whack(i, e)}
              style={{
                position: 'absolute',
                bottom: '8%',
                left: '50%',
                transform: `${moleTranslate(i)} translateX(-50%)`,
                transition: moleTransition(i),
                background: 'none',
                padding: 0,
                fontSize: 'clamp(48px, 10vw, 72px)',
                lineHeight: 1,
                touchAction: 'manipulation',
                pointerEvents: activeHole === i && phase !== 'hidden' && phase !== 'sinking' && phase !== 'whacked'
                  ? 'auto'
                  : 'none',
              }}
            >
              🐹
            </button>
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '30%',
                background: 'linear-gradient(transparent, rgba(0,0,0,0.4))',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
