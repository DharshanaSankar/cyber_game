import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';

const STORY_LINES = [
  "You are a Cybersecurity Analyst.",
  "Multiple threats have been detected across the system.",
  "Your job is to investigate and secure the network.",
  "Each case presents a unique cyber threat.",
  "Use your tools wisely. Every action has consequences.",
  "The digital world is watching.",
  "Are you ready, Analyst?",
];

export function StoryScreen() {
  const setPhase = useGameStore(s => s.setPhase);
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < STORY_LINES.length) {
        setVisibleLines(prev => [...prev, STORY_LINES[idx]]);
        idx++;
      } else {
        clearInterval(interval);
        setTimeout(() => setShowButton(true), 500);
      }
    }, 700);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen cyber-grid flex flex-col items-center justify-center px-4" style={{ background: '#000' }}>
      <div style={{ maxWidth: 600, width: '100%', textAlign: 'center' }}>
        {/* Header */}
        <div className="mb-12">
          <div style={{ color: '#00ff41', fontSize: 11, letterSpacing: 4, marginBottom: 8, opacity: 0.6 }}>
            CYBERVERSE SECURITY DIVISION
          </div>
          <div style={{ width: '100%', height: 1, background: '#00ff41', opacity: 0.3 }} />
        </div>

        {/* Story text */}
        <div style={{ minHeight: 280 }}>
          {visibleLines.map((line, i) => (
            <div
              key={i}
              className="slide-in-left"
              style={{
                color: i === visibleLines.length - 1 ? '#00ff41' : 'rgba(0,255,65,0.7)',
                fontSize: i === visibleLines.length - 1 && visibleLines.length === STORY_LINES.length ? '1.4rem' : '1.1rem',
                fontFamily: 'monospace',
                marginBottom: 20,
                textShadow: i === visibleLines.length - 1 ? '0 0 8px #00ff41' : 'none',
                fontWeight: i === visibleLines.length - 1 && visibleLines.length === STORY_LINES.length ? 700 : 400,
              }}
            >
              <span style={{ color: '#00ff41', opacity: 0.5, marginRight: 12 }}>{'>'}</span>
              {line}
            </div>
          ))}
          {visibleLines.length < STORY_LINES.length && (
            <div className="cursor-blink" style={{ color: 'transparent', fontSize: '1.1rem' }}>_</div>
          )}
        </div>

        {/* Button */}
        {showButton && (
          <div className="fade-in mt-8">
            <button
              className="cyber-btn"
              style={{ padding: '12px 40px', fontSize: '0.95rem', letterSpacing: 4 }}
              onClick={() => setPhase('caseSelect')}
            >
              ACCESS CASE FILES
            </button>
          </div>
        )}
      </div>

      {/* ID card decoration */}
      <div style={{
        position: 'absolute',
        bottom: 30,
        left: 30,
        border: '1px solid rgba(0,255,65,0.3)',
        padding: '12px 16px',
        fontFamily: 'monospace',
        fontSize: 11,
        color: 'rgba(0,255,65,0.5)',
      }}>
        <div>ANALYST ID: [REDACTED]</div>
        <div>CLEARANCE: LEVEL 5 - TOP SECRET</div>
        <div>STATUS: ACTIVE DUTY</div>
      </div>
    </div>
  );
}
