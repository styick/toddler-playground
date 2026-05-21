import { useState, useCallback, useMemo, type CSSProperties } from 'react'
import { playDing, playCelebration } from '../utils/sounds.ts'
import { PASTEL } from '../utils/colors.ts'

type ShapeType = 'circle' | 'triangle' | 'star'

interface ShapeItem {
  type: ShapeType
  color: string
  matched: boolean
}

const SHAPES: ShapeType[] = ['circle', 'triangle', 'star']

const STAR_CLIP =
  'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'

const TRI_CLIP = 'polygon(50% 0%, 0% 100%, 100% 100%)'

function pickColors(): string[] {
  const shuffled = [...PASTEL].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

function shapeStyle(type: ShapeType, color: string, size: number): CSSProperties {
  const base: CSSProperties = {
    width: size,
    height: size,
    background: color,
    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
  }
  switch (type) {
    case 'circle':
      return { ...base, borderRadius: '50%' }
    case 'triangle':
      return { ...base, clipPath: TRI_CLIP }
    case 'star':
      return { ...base, clipPath: STAR_CLIP }
  }
}

function TargetOutline({ type, size }: { type: ShapeType; size: number }) {
  const stroke = 'rgba(80,80,80,0.5)'
  const dash = '8 6'
  if (type === 'circle') {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: '4px dashed rgba(80,80,80,0.45)',
          boxSizing: 'border-box',
        }}
      />
    )
  }
  const points =
    type === 'triangle'
      ? '50,4 4,96 96,96'
      : '50,4 61,36 96,36 68,58 79,94 50,72 21,94 32,58 4,36 39,36'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <polygon
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth={4}
        strokeDasharray={dash}
        strokeLinejoin="round"
      />
    </svg>
  )
}

function newRound(): ShapeItem[] {
  const colors = pickColors()
  return SHAPES.map((type, i) => ({
    type,
    color: colors[i],
    matched: false,
  }))
}

export default function ShapeMatch() {
  const [items, setItems] = useState<ShapeItem[]>(() => newRound())
  const [selected, setSelected] = useState<ShapeType | null>(null)
  const [flying, setFlying] = useState<ShapeType | null>(null)
  const [wiggle, setWiggle] = useState<ShapeType | null>(null)
  const [shake, setShake] = useState<ShapeType | null>(null)
  const [roundKey, setRoundKey] = useState(0)

  const unmatched = useMemo(() => items.filter(s => !s.matched), [items])
  const allMatched = items.every(s => s.matched)

  const handleSelectShape = useCallback((type: ShapeType) => {
    const item = items.find(s => s.type === type)
    if (!item || item.matched) return
    setSelected(type)
  }, [items])

  const handleTargetTap = useCallback(
    (target: ShapeType) => {
      if (!selected) return
      const shape = items.find(s => s.type === selected)
      if (!shape || shape.matched) return

      if (selected === target) {
        playDing()
        setFlying(selected)
        setWiggle(target)
        setSelected(null)
        window.setTimeout(() => {
          setItems(prev =>
            prev.map(s => (s.type === target ? { ...s, matched: true } : s)),
          )
          setFlying(null)
        }, 500)
        window.setTimeout(() => setWiggle(null), 700)

        const nextMatched = items.filter(s => !s.matched).length === 1
        if (nextMatched) {
          playCelebration()
          window.setTimeout(() => {
            setItems(newRound())
            setSelected(null)
            setRoundKey(k => k + 1)
          }, 2000)
        }
      } else {
        setShake(target)
        window.setTimeout(() => setShake(null), 450)
      }
    },
    [selected, items],
  )

  const shapeSize = 90
  const targetSize = 100

  return (
    <div
      key={roundKey}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '72px 20px 24px',
        gap: 16,
        touchAction: 'manipulation',
      }}
    >
      <style>{`
        @keyframes shape-fly {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(42vw, 0) scale(0.95); opacity: 0.3; }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-6deg); }
          75% { transform: rotate(6deg); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
      `}</style>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {unmatched.map(shape => (
          <button
            key={shape.type}
            onPointerDown={() => handleSelectShape(shape.type)}
            style={{
              padding: 8,
              borderRadius: 20,
              background:
                selected === shape.type
                  ? 'rgba(255,255,255,0.9)'
                  : 'transparent',
              boxShadow:
                selected === shape.type
                  ? '0 0 0 4px #a29bfe, 0 8px 24px rgba(0,0,0,0.1)'
                  : 'none',
              transform: selected === shape.type ? 'scale(1.08)' : 'scale(1)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              animation:
                flying === shape.type
                  ? 'shape-fly 0.5s ease-in forwards'
                  : undefined,
              pointerEvents: flying === shape.type ? 'none' : 'auto',
            }}
          >
            <div style={shapeStyle(shape.type, shape.color, shapeSize)} />
          </button>
        ))}
        {unmatched.length === 0 && (
          <span style={{ fontSize: 48 }}>🎉</span>
        )}
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {SHAPES.map(type => {
          const matched = items.find(s => s.type === type)?.matched
          return (
            <button
              key={type}
              onPointerDown={() => handleTargetTap(type)}
              style={{
                padding: 12,
                borderRadius: 20,
                background: matched ? 'rgba(255,255,255,0.5)' : 'transparent',
                animation:
                  shake === type
                    ? 'shake 0.45s ease'
                    : wiggle === type
                      ? 'wiggle 0.5s ease'
                      : undefined,
                position: 'relative',
                minWidth: targetSize + 24,
                minHeight: targetSize + 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {!matched && <TargetOutline type={type} size={targetSize} />}
              {matched && (
                <div
                  style={{
                    ...shapeStyle(
                      type,
                      items.find(s => s.type === type)!.color,
                      shapeSize,
                    ),
                    position: 'absolute',
                  }}
                />
              )}
            </button>
          )
        })}
      </div>

      {allMatched && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 64,
            pointerEvents: 'none',
          }}
        >
          ✨
        </div>
      )}
    </div>
  )
}
