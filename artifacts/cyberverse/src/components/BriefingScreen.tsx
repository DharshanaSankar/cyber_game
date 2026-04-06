import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: '#00ff41',
  Medium: '#ffa500',
  Hard: '#ff6600',
  Expert: '#ff0000',
};

export function BriefingScreen() {
  const { currentLevel, startLevel, setPhase } = useGameStore();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    setTimeout(() => setVisible(true), 100);
  }, [currentLevel?.id]);

  if (!currentLevel) return null;

  return (
    <div className="min-h-screen cyber-grid flex flex-col items-center justify-center px-6 py-8" style={{ background: '#000' }}>
      <div
        className={`${visible ? 'fade-in' : ''}`}
        style={{ maxWidth: 720, width: '100%' }}
      >
        {/* Back button */}
        <button
          style={{ color: 'rgba(0,255,65,0.5)', fontSize: 12, letterSpacing: 2, marginBottom: 24, fontFamily: 'monospace', background: 'none', border: 'none', cursor: 'pointer' }}
          onClick={() => setPhase('caseSelect')}
        >
          ← BACK TO CASE FILES
        </button>

        {/* Header bar */}
        <div style={{
          border: '1px solid rgba(0,255,65,0.4)',
          borderBottom: 'none',
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(0,255,65,0.05)',
        }}>
          <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, letterSpacing: 3, fontFamily: 'monospace' }}>
            MISSION BRIEFING // CASE {String(currentLevel.id).padStart(2, '0')}
          </div>
          <div style={{
            color: DIFFICULTY_COLORS[currentLevel.difficulty],
            fontSize: 11,
            letterSpacing: 2,
            border: `1px solid ${DIFFICULTY_COLORS[currentLevel.difficulty]}`,
            padding: '2px 10px',
            fontFamily: 'monospace',
          }}>
            {currentLevel.difficulty}
          </div>
        </div>

        {/* Main content */}
        <div style={{
          border: '1px solid rgba(0,255,65,0.4)',
          padding: '24px',
          background: 'rgba(10,10,10,0.9)',
        }}>
          <h2 style={{
            color: '#00ff41',
            fontSize: '1.4rem',
            fontWeight: 700,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 16,
            textShadow: '0 0 10px #00ff41',
          }}>
            {currentLevel.title}
          </h2>

          <div style={{ width: '100%', height: 1, background: 'rgba(0,255,65,0.2)', marginBottom: 20 }} />

          {/* Description */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, letterSpacing: 3, marginBottom: 10 }}>SITUATION REPORT</div>
            <p style={{ color: 'rgba(0,255,65,0.85)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.7 }}>
              {currentLevel.description}
            </p>
          </div>

          {/* Objectives */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, letterSpacing: 3, marginBottom: 12 }}>MISSION OBJECTIVES</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {currentLevel.objectives.map((obj, i) => (
                <div
                  key={obj.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                >
                  <div style={{
                    width: 22,
                    height: 22,
                    border: '1px solid rgba(0,255,65,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'rgba(0,255,65,0.4)',
                    fontSize: 11,
                    flexShrink: 0,
                    fontFamily: 'monospace',
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div style={{ color: 'rgba(0,255,65,0.8)', fontSize: 13, fontFamily: 'monospace' }}>
                    {obj.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tools available */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, letterSpacing: 3, marginBottom: 10 }}>AVAILABLE TOOLS</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {currentLevel.tools.map(tool => (
                <div
                  key={tool}
                  style={{
                    border: '1px solid rgba(0,255,65,0.3)',
                    padding: '4px 12px',
                    color: 'rgba(0,255,65,0.6)',
                    fontSize: 11,
                    letterSpacing: 1,
                    fontFamily: 'monospace',
                    textTransform: 'uppercase',
                  }}
                >
                  {tool.replace(/([A-Z])/g, ' $1').trim()}
                </div>
              ))}
            </div>
          </div>

          {/* Warning */}
          <div style={{
            border: '1px solid rgba(255,165,0,0.4)',
            padding: '10px 14px',
            background: 'rgba(255,165,0,0.05)',
            marginBottom: 28,
          }}>
            <div style={{ color: '#ffa500', fontSize: 12, fontFamily: 'monospace' }}>
              ⚠ WARNING: Wrong actions will increase the RISK METER. If risk reaches 100%, the mission fails.
            </div>
          </div>

          {/* Start button */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button
              className="cyber-btn"
              style={{ padding: '14px 60px', fontSize: '1rem', letterSpacing: 4, fontWeight: 700 }}
              onClick={() => startLevel(currentLevel)}
            >
              START MISSION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
