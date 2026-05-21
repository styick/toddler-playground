import { useState, useCallback } from 'react'
import { playNote } from '../utils/sounds.ts'
import { NOTE_COLORS } from '../utils/colors.ts'

const NOTES = [
  { letter: 'C', freq: 262 },
  { letter: 'D', freq: 294 },
  { letter: 'E', freq: 330 },
  { letter: 'F', freq: 349 },
  { letter: 'G', freq: 392 },
  { letter: 'A', freq: 440 },
  { letter: 'B', freq: 494 },
] as const

export default function MusicKeys() {
  const [active, setActive] = useState<Set<number>>(new Set())

  const press = useCallback((index: number, freq: number) => {
    setActive(prev => new Set(prev).add(index))
    playNote(freq)
  }, [])

  const release = useCallback((index: number) => {
    setActive(prev => {
      const next = new Set(prev)
      next.delete(index)
      return next
    })
  }, [])

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        padding: '52px 8px 12px',
        gap: 6,
        touchAction: 'none',
      }}
    >
      {NOTES.map((note, i) => {
        const lit = active.has(i)
        return (
          <button
            key={note.letter}
            onPointerDown={e => {
              e.currentTarget.setPointerCapture(e.pointerId)
              press(i, note.freq)
            }}
            onPointerUp={() => release(i)}
            onPointerCancel={() => release(i)}
            onPointerLeave={e => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
              release(i)
            }}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
              borderRadius: '16px 16px 8px 8px',
              background: NOTE_COLORS[i],
              filter: lit ? 'brightness(1.35) saturate(1.2)' : 'brightness(1)',
              boxShadow: lit
                ? '0 0 28px rgba(255,255,255,0.5), inset 0 -8px 20px rgba(0,0,0,0.1)'
                : '0 4px 16px rgba(0,0,0,0.15), inset 0 -8px 20px rgba(0,0,0,0.08)',
              transition: 'filter 0.08s ease, box-shadow 0.08s ease',
              paddingBottom: 20,
              minWidth: 0,
              touchAction: 'none',
            }}
          >
            <span
              style={{
                fontSize: 'clamp(28px, 6vw, 40px)',
                fontWeight: 800,
                color: 'rgba(255,255,255,0.95)',
                textShadow: '0 2px 6px rgba(0,0,0,0.25)',
              }}
            >
              {note.letter}
            </span>
          </button>
        )
      })}
    </div>
  )
}
