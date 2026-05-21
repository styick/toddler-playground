import { useState, useCallback } from 'react'
import { playAnimal } from '../utils/sounds.ts'
import { PASTEL } from '../utils/colors.ts'

const ANIMALS = [
  { id: 'cat', emoji: '🐱', name: '猫咪' },
  { id: 'dog', emoji: '🐶', name: '小狗' },
  { id: 'cow', emoji: '🐮', name: '奶牛' },
  { id: 'duck', emoji: '🦆', name: '鸭子' },
  { id: 'frog', emoji: '🐸', name: '青蛙' },
  { id: 'chick', emoji: '🐥', name: '小鸡' },
] as const

type AnimalId = (typeof ANIMALS)[number]['id']

export default function AnimalSounds() {
  const [bouncing, setBouncing] = useState<AnimalId | null>(null)

  const handleTap = useCallback((id: AnimalId) => {
    setBouncing(id)
    playAnimal(id)
    window.setTimeout(() => setBouncing(null), 350)
  }, [])

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gridTemplateRows: 'repeat(2, 1fr)',
        gap: 14,
        padding: '60px 16px 20px',
      }}
    >
      {ANIMALS.map((animal, i) => (
        <button
          key={animal.id}
          onPointerDown={() => handleTap(animal.id)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            borderRadius: 24,
            background: PASTEL[i % PASTEL.length],
            boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
            transform: bouncing === animal.id ? 'scale(0.88)' : 'scale(1)',
            transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            touchAction: 'manipulation',
            minHeight: 0,
          }}
        >
          <span style={{ fontSize: 'clamp(56px, 12vw, 80px)', lineHeight: 1 }}>
            {animal.emoji}
          </span>
          <span
            style={{
              fontSize: 'clamp(18px, 4vw, 24px)',
              fontWeight: 700,
              color: '#4b5563',
            }}
          >
            {animal.name}
          </span>
        </button>
      ))}
    </div>
  )
}
