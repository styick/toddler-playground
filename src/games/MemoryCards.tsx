import { useState, useCallback, useRef, useEffect } from 'react'
import { playChime, playCelebration } from '../utils/sounds.ts'
import { PASTEL } from '../utils/colors.ts'
import Particles from '../components/Particles.tsx'

const EMOJI_POOL = ['🍎', '🍊', '🍋', '🍇', '🌈', '⭐', '🌸', '🎀'] as const

interface Card {
  id: number
  emoji: string
  flipped: boolean
  matched: boolean
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function newDeck(): Card[] {
  const pair = shuffle([...EMOJI_POOL]).slice(0, 2)
  const emojis = shuffle([pair[0], pair[0], pair[1], pair[1]])
  return emojis.map((emoji, id) => ({
    id,
    emoji,
    flipped: false,
    matched: false,
  }))
}

export default function MemoryCards() {
  const [deckKey, setDeckKey] = useState(0)
  const [cards, setCards] = useState<Card[]>(newDeck)
  const [lock, setLock] = useState(false)
  const [celebration, setCelebration] = useState<{ x: number; y: number } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const flippedRef = useRef<number[]>([])

  const reshuffle = useCallback(() => {
    flippedRef.current = []
    setCards(newDeck())
    setDeckKey(k => k + 1)
    setLock(false)
    setCelebration(null)
  }, [])

  const flipCard = useCallback(
    (index: number) => {
      if (lock) return
      setCards(prev => {
        const card = prev[index]
        if (card.flipped || card.matched) return prev
        const open = prev.filter(c => c.flipped && !c.matched).length
        if (open >= 2) return prev

        const next = prev.map((c, i) => (i === index ? { ...c, flipped: true } : c))
        const flipped = [...flippedRef.current, index]
        flippedRef.current = flipped

        if (flipped.length === 2) {
          const [a, b] = flipped
          setLock(true)
          if (next[a].emoji === next[b].emoji) {
            window.setTimeout(() => {
              setCards(c =>
                c.map((card, i) =>
                  i === a || i === b ? { ...card, matched: true } : card,
                ),
              )
              playChime()
              if (gridRef.current) {
                setCelebration({
                  x: gridRef.current.offsetWidth / 2,
                  y: gridRef.current.offsetHeight / 2,
                })
              }
              flippedRef.current = []
              setLock(false)
            }, 400)
          } else {
            window.setTimeout(() => {
              setCards(c =>
                c.map((card, i) =>
                  i === a || i === b ? { ...card, flipped: false } : card,
                ),
              )
              flippedRef.current = []
              setLock(false)
            }, 1000)
          }
        }
        return next
      })
    },
    [lock],
  )

  const allMatched = cards.length > 0 && cards.every(c => c.matched)
  const celebratedRef = useRef(false)

  useEffect(() => {
    if (!allMatched) {
      celebratedRef.current = false
      return
    }
    if (celebratedRef.current) return
    celebratedRef.current = true
    playCelebration()
    const t = window.setTimeout(reshuffle, 2000)
    return () => window.clearTimeout(t)
  }, [allMatched, reshuffle])

  return (
    <div
      ref={gridRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gridTemplateRows: 'repeat(2, 1fr)',
        gap: 16,
        padding: '60px 24px 24px',
        perspective: 800,
        position: 'relative',
      }}
    >
      {celebration && (
        <Particles
          x={celebration.x}
          y={celebration.y}
          count={20}
          onDone={() => setCelebration(null)}
        />
      )}
      {cards.map((card, index) => (
        <button
          key={`${deckKey}-${index}`}
          onPointerDown={() => flipCard(index)}
          style={{
            perspective: 600,
            minHeight: 0,
            touchAction: 'manipulation',
            background: 'none',
            padding: 0,
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: card.flipped || card.matched ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backfaceVisibility: 'hidden',
                borderRadius: 20,
                background: '#B8A9C9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
              }}
            >
              <span style={{ fontSize: 'clamp(48px, 12vw, 72px)' }}>❓</span>
            </div>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                borderRadius: 20,
                background: PASTEL[index % PASTEL.length],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
              }}
            >
              <span style={{ fontSize: 'clamp(56px, 14vw, 88px)' }}>{card.emoji}</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}
