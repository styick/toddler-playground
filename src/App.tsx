import { useState } from 'react'
import HomeScreen from './components/HomeScreen.tsx'
import type { GameId } from './components/HomeScreen.tsx'
import GameShell from './components/GameShell.tsx'
import BubblePop from './games/BubblePop.tsx'
import AnimalSounds from './games/AnimalSounds.tsx'
import MusicKeys from './games/MusicKeys.tsx'
import Fireworks from './games/Fireworks.tsx'
import FingerPaint from './games/FingerPaint.tsx'
import CatchButterfly from './games/CatchButterfly.tsx'
import WhackAMole from './games/WhackAMole.tsx'
import MemoryCards from './games/MemoryCards.tsx'
import ShapeMatch from './games/ShapeMatch.tsx'
import DressUp from './games/DressUp.tsx'

const GAME_BG: Partial<Record<GameId, string>> = {
  fireworks: 'linear-gradient(to bottom, #0f0c29, #302b63, #24243e)',
  'finger-paint': '#ffffff',
  'music-keys': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
}

function GameContent({ id }: { id: GameId }) {
  switch (id) {
    case 'bubble-pop': return <BubblePop />
    case 'animal-sounds': return <AnimalSounds />
    case 'music-keys': return <MusicKeys />
    case 'fireworks': return <Fireworks />
    case 'finger-paint': return <FingerPaint />
    case 'catch-butterfly': return <CatchButterfly />
    case 'whack-a-mole': return <WhackAMole />
    case 'memory-cards': return <MemoryCards />
    case 'shape-match': return <ShapeMatch />
    case 'dress-up': return <DressUp />
  }
}

export default function App() {
  const [currentGame, setCurrentGame] = useState<GameId | null>(null)

  if (!currentGame) {
    return <HomeScreen onSelect={setCurrentGame} />
  }

  return (
    <GameShell onBack={() => setCurrentGame(null)} bg={GAME_BG[currentGame]}>
      <GameContent id={currentGame} />
    </GameShell>
  )
}
