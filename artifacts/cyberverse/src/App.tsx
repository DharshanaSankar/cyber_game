import { useGameStore } from './store/gameStore';
import { IntroScreen } from './components/IntroScreen';
import { StoryScreen } from './components/StoryScreen';
import { CaseSelectScreen } from './components/CaseSelectScreen';
import { BriefingScreen } from './components/BriefingScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { ResultScreen } from './components/ResultScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { FeedbackNotifications } from './components/FeedbackNotifications';

function App() {
  const phase = useGameStore(s => s.phase);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#050505',
        color: '#00ff41',
        fontFamily: "'Courier New', monospace",
      }}
    >
      {/* Global feedback notifications */}
      <FeedbackNotifications />

      {/* Screen routing */}
      {phase === 'intro' && <IntroScreen />}
      {phase === 'story' && <StoryScreen />}
      {phase === 'caseSelect' && <CaseSelectScreen />}
      {phase === 'briefing' && <BriefingScreen />}
      {phase === 'gameplay' && <GameplayScreen />}
      {phase === 'result' && <ResultScreen />}
      {phase === 'summary' && <SummaryScreen />}
    </div>
  );
}

export default App;
