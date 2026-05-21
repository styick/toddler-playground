import { useState, useCallback } from 'react'
import { playBounce } from '../utils/sounds.ts'
import { PASTEL } from '../utils/colors.ts'

type PartKey = 'hat' | 'body' | 'bow' | 'background'

const ROWS: { key: PartKey; icon: string; label: string }[] = [
  { key: 'hat', icon: '🎩', label: '帽子' },
  { key: 'body', icon: '👕', label: '衣服' },
  { key: 'bow', icon: '🎀', label: '领结' },
  { key: 'background', icon: '🌈', label: '背景' },
]

const COLOR_OPTIONS = PASTEL.slice(0, 6)

const INITIAL: Record<PartKey, string> = {
  hat: PASTEL[0],
  body: PASTEL[4],
  bow: PASTEL[6],
  background: PASTEL[8],
}

export default function DressUp() {
  const [colors, setColors] = useState(INITIAL)
  const [bouncing, setBouncing] = useState(false)

  const setPart = useCallback((key: PartKey, color: string) => {
    setColors(prev => ({ ...prev, [key]: color }))
    playBounce()
    setBouncing(true)
    window.setTimeout(() => setBouncing(false), 400)
  }, [])

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: colors.background,
        transition: 'background 0.3s ease',
        touchAction: 'manipulation',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes bunny-bounce {
          0%, 100% { transform: translateY(0) scale(1); }
          30% { transform: translateY(-14px) scale(1.04); }
          60% { transform: translateY(4px) scale(0.98); }
        }
      `}</style>

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 56,
          minHeight: 0,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 220,
            height: 280,
            animation: bouncing ? 'bunny-bounce 0.4s ease' : undefined,
          }}
        >
          {/* Party hat */}
          <div
            style={{
              position: 'absolute',
              top: -8,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 4,
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '28px solid transparent',
                borderRight: '28px solid transparent',
                borderBottom: `52px solid ${colors.hat}`,
                transition: 'border-bottom-color 0.3s ease',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 48,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 56,
                height: 10,
                borderRadius: 5,
                background: colors.hat,
                opacity: 0.85,
                transition: 'background 0.3s ease',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: 4,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#fff',
                boxShadow: '0 0 0 2px rgba(0,0,0,0.08)',
              }}
            />
          </div>

          {/* Ears */}
          <div
            style={{
              position: 'absolute',
              top: 28,
              left: 18,
              width: 36,
              height: 88,
              borderRadius: '50% 50% 40% 40%',
              background: '#f5d0c8',
              transform: 'rotate(-12deg)',
              boxShadow: 'inset -4px -4px 0 rgba(0,0,0,0.04)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 28,
              right: 18,
              width: 36,
              height: 88,
              borderRadius: '50% 50% 40% 40%',
              background: '#f5d0c8',
              transform: 'rotate(12deg)',
              boxShadow: 'inset 4px -4px 0 rgba(0,0,0,0.04)',
            }}
          />

          {/* Head */}
          <div
            style={{
              position: 'absolute',
              top: 52,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 130,
              height: 118,
              borderRadius: '50%',
              background: '#fce4ec',
              boxShadow: '0 6px 20px rgba(0,0,0,0.08)',
              zIndex: 2,
            }}
          >
            {/* Eyes */}
            <span
              style={{
                position: 'absolute',
                top: 42,
                left: 32,
                fontSize: 22,
                color: '#333',
              }}
            >
              ●
            </span>
            <span
              style={{
                position: 'absolute',
                top: 42,
                right: 32,
                fontSize: 22,
                color: '#333',
              }}
            >
              ●
            </span>
            {/* Nose */}
            <span
              style={{
                position: 'absolute',
                top: 68,
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: 14,
                color: '#e8919a',
              }}
            >
              ▼
            </span>
            {/* Whiskers */}
            {([-1, 1] as const).map(side => (
              <div key={side}>
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      top: 72 + i * 8,
                      ...(side < 0 ? { left: 8 } : { right: 8 }),
                      width: 28,
                      height: 2,
                      background: '#ccc',
                      borderRadius: 1,
                      transform: `rotate(${side * (8 + i * 6)}deg)`,
                      transformOrigin: side < 0 ? 'right center' : 'left center',
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Bow tie */}
          <div
            style={{
              position: 'absolute',
              top: 168,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 5,
              display: 'flex',
              alignItems: 'center',
              gap: 0,
            }}
          >
            <div
              style={{
                width: 22,
                height: 18,
                background: colors.bow,
                borderRadius: '40% 60% 60% 40%',
                transition: 'background 0.3s ease',
              }}
            />
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: colors.bow,
                transition: 'background 0.3s ease',
                margin: '0 -2px',
              }}
            />
            <div
              style={{
                width: 22,
                height: 18,
                background: colors.bow,
                borderRadius: '60% 40% 40% 60%',
                transition: 'background 0.3s ease',
              }}
            />
          </div>

          {/* Body */}
          <div
            style={{
              position: 'absolute',
              top: 158,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 100,
              height: 110,
              borderRadius: '45% 45% 40% 40%',
              background: colors.body,
              transition: 'background 0.3s ease',
              zIndex: 1,
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            }}
          />

          {/* Arms */}
          <div
            style={{
              position: 'absolute',
              top: 175,
              left: 24,
              width: 28,
              height: 56,
              borderRadius: 20,
              background: '#fce4ec',
              transform: 'rotate(25deg)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 175,
              right: 24,
              width: 28,
              height: 56,
              borderRadius: 20,
              background: '#fce4ec',
              transform: 'rotate(-25deg)',
            }}
          />

          {/* Legs */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 62,
              width: 36,
              height: 48,
              borderRadius: '40% 40% 50% 50%',
              background: '#fce4ec',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              right: 62,
              width: 36,
              height: 48,
              borderRadius: '40% 40% 50% 50%',
              background: '#fce4ec',
            }}
          />
        </div>
      </div>

      <div
        style={{
          flexShrink: 0,
          padding: '12px 16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          background: 'rgba(255,255,255,0.55)',
          backdropFilter: 'blur(8px)',
          borderRadius: '24px 24px 0 0',
        }}
      >
        {ROWS.map(row => (
          <div
            key={row.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 28,
                width: 40,
                textAlign: 'center',
                flexShrink: 0,
              }}
              title={row.label}
            >
              {row.icon}
            </span>
            <div style={{ display: 'flex', gap: 8, flex: 1, flexWrap: 'nowrap' }}>
              {COLOR_OPTIONS.map(color => (
                <button
                  key={color}
                  onPointerDown={() => setPart(row.key, color)}
                  style={{
                    flex: 1,
                    minWidth: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: color,
                    boxShadow:
                      colors[row.key] === color
                        ? '0 0 0 3px #fff, 0 0 0 5px #a29bfe'
                        : '0 2px 8px rgba(0,0,0,0.12)',
                    transform:
                      colors[row.key] === color ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
