import type { ReactNode } from 'react'

export default function GameShell({
  children,
  onBack,
  bg = 'linear-gradient(135deg, #fef6ff 0%, #e8f4fd 100%)',
}: {
  children: ReactNode
  onBack: () => void
  bg?: string
}) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: bg,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        touchAction: 'none',
      }}
      onContextMenu={e => e.preventDefault()}
    >
      <button
        onClick={onBack}
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 100,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(8px)',
          fontSize: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
        }}
      >
        ◀
      </button>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  )
}
