const GAMES = [
  { id: 'bubble-pop', icon: '🫧', label: '戳泡泡' },
  { id: 'animal-sounds', icon: '🐱', label: '动物叫' },
  { id: 'music-keys', icon: '🎹', label: '弹琴' },
  { id: 'fireworks', icon: '🎆', label: '放烟花' },
  { id: 'finger-paint', icon: '🎨', label: '画画' },
  { id: 'catch-butterfly', icon: '🦋', label: '捉蝴蝶' },
  { id: 'whack-a-mole', icon: '🔨', label: '打地鼠' },
  { id: 'memory-cards', icon: '🃏', label: '翻卡片' },
  { id: 'shape-match', icon: '🧩', label: '拼形状' },
  { id: 'dress-up', icon: '👗', label: '换装' },
] as const

export type GameId = (typeof GAMES)[number]['id']

export default function HomeScreen({ onSelect }: { onSelect: (id: GameId) => void }) {
  return (
    <div
      style={{
        height: '100dvh',
        background: 'linear-gradient(135deg, #fef6ff 0%, #e8f4fd 50%, #f0fff4 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 12,
      }}
    >
      <h1
        style={{
          fontSize: 'clamp(24px, 5vw, 36px)',
          color: '#a855f7',
          textShadow: '0 2px 4px rgba(168,85,247,0.2)',
          marginBottom: 8,
        }}
      >
        🎮 宝宝游乐场
      </h1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
          gap: 12,
          width: '100%',
          maxWidth: 600,
          padding: '0 8px',
        }}
      >
        {GAMES.map(g => (
          <button
            key={g.id}
            onClick={() => onSelect(g.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              padding: '14px 8px',
              borderRadius: 20,
              background: 'rgba(255,255,255,0.8)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
              transition: 'transform 0.15s',
              minHeight: 90,
            }}
            onPointerDown={e => {
              const el = e.currentTarget
              el.style.transform = 'scale(0.9)'
            }}
            onPointerUp={e => {
              const el = e.currentTarget
              el.style.transform = 'scale(1)'
            }}
            onPointerLeave={e => {
              const el = e.currentTarget
              el.style.transform = 'scale(1)'
            }}
          >
            <span style={{ fontSize: 'clamp(32px, 8vw, 48px)' }}>{g.icon}</span>
            <span style={{ fontSize: 'clamp(12px, 2.5vw, 15px)', color: '#6b7280', fontWeight: 600 }}>
              {g.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
