import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { levels } from '../data/levels';

function TypedParagraph({ text, delay = 0 }: { text: string; delay?: number }) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      setStarted(true);
      let idx = 0;
      const interval = setInterval(() => {
        idx++;
        setDisplayed(text.substring(0, idx));
        if (idx >= text.length) clearInterval(interval);
      }, 12);
      return () => clearInterval(interval);
    }, delay);
    return () => clearTimeout(startTimer);
  }, [text, delay]);

  return (
    <p style={{ color: 'rgba(0,255,65,0.75)', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.7 }}>
      {started ? displayed : ''}
    </p>
  );
}

export function SummaryScreen() {
  const { currentLevel, result, playerSteps, completedObjectives, nextLevel, setPhase } = useGameStore();
  const [showSections, setShowSections] = useState(false);

  useEffect(() => {
    setShowSections(false);
    const t = setTimeout(() => setShowSections(true), 400);
    return () => clearTimeout(t);
  }, []);

  if (!currentLevel) return null;

  const isSuccess = result === 'success';
  const nextLevelData = levels.find(l => l.id === currentLevel.id + 1);
  const isLastLevel = currentLevel.id === levels.length;

  const sections = [
    {
      id: 'overview',
      label: '01 // ATTACK OVERVIEW',
      content: currentLevel.summary.attack,
      delay: 200,
    },
    {
      id: 'happened',
      label: '02 // WHAT HAPPENED',
      content: currentLevel.summary.whatHappened,
      delay: 600,
    },
    {
      id: 'actions',
      label: '03 // YOUR ACTIONS',
      content: `You completed ${completedObjectives.size} of ${currentLevel.objectives.length} objectives. ${isSuccess ? 'All required steps were completed correctly, securing the system.' : 'Some critical steps were missed or performed incorrectly, leading to mission failure.'}`,
      delay: 1000,
    },
    {
      id: 'solution',
      label: '04 // CORRECT SOLUTION',
      content: `The correct approach was to: ${currentLevel.objectives.map(o => o.label.toLowerCase()).join(', then ')}. Following this sequence would ensure complete threat neutralization.`,
      delay: 1400,
    },
    {
      id: 'prevention',
      label: '05 // PREVENTION TIPS',
      content: currentLevel.summary.prevention,
      delay: 1800,
    },
  ];

  return (
    <div className="min-h-screen cyber-grid px-6 py-8" style={{ background: '#000' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, letterSpacing: 4, marginBottom: 6, fontFamily: 'monospace' }}>
            CYBERVERSE // POST-MISSION DEBRIEF
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h2 style={{
              color: '#00ff41',
              fontSize: '1.4rem',
              fontWeight: 700,
              fontFamily: 'monospace',
              letterSpacing: 2,
              textShadow: '0 0 8px #00ff41',
            }}>
              {currentLevel.title}
            </h2>
            <div style={{
              border: `1px solid ${isSuccess ? 'rgba(0,255,65,0.5)' : 'rgba(255,0,0,0.5)'}`,
              padding: '4px 14px',
              color: isSuccess ? '#00ff41' : '#ff0000',
              fontSize: 12,
              letterSpacing: 2,
              fontFamily: 'monospace',
              flexShrink: 0,
            }}>
              {isSuccess ? 'CLEARED' : 'FAILED'}
            </div>
          </div>
          <div style={{ width: '100%', height: 1, background: 'rgba(0,255,65,0.2)', marginTop: 16 }} />
        </div>

        {/* Sections */}
        {showSections && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {sections.map(section => (
              <div key={section.id} className="fade-in" style={{ animationDelay: `${section.delay}ms` }}>
                <div style={{
                  color: '#00ff41',
                  fontSize: 11,
                  letterSpacing: 4,
                  marginBottom: 10,
                  fontFamily: 'monospace',
                  borderLeft: '3px solid #00ff41',
                  paddingLeft: 12,
                }}>
                  {section.label}
                </div>
                {section.id === 'actions' ? (
                  <div>
                    <p style={{ color: 'rgba(0,255,65,0.75)', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.7, marginBottom: 8 }}>
                      {section.content}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                      {currentLevel.objectives.map(obj => {
                        const done = completedObjectives.has(obj.id);
                        return (
                          <div
                            key={obj.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              color: done ? '#00ff41' : '#ff0000',
                              fontSize: 12,
                              fontFamily: 'monospace',
                              opacity: 0.85,
                            }}
                          >
                            <span>{done ? '✓' : '✗'}</span>
                            <span style={{ textDecoration: done ? 'none' : 'line-through', opacity: done ? 1 : 0.6 }}>
                              {obj.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <TypedParagraph text={section.content} delay={section.delay} />
                )}
              </div>
            ))}

            {/* Actions */}
            <div style={{ width: '100%', height: 1, background: 'rgba(0,255,65,0.2)', marginTop: 8 }} />
            <div className="fade-in flex gap-4 justify-center flex-wrap" style={{ paddingBottom: 40, animationDelay: '2200ms' }}>
              {!isSuccess && (
                <button
                  className="cyber-btn cyber-btn-red"
                  style={{ padding: '12px 28px', letterSpacing: 3 }}
                  onClick={() => useGameStore.getState().resetLevel()}
                >
                  RETRY MISSION
                </button>
              )}
              <button
                className="cyber-btn"
                style={{ padding: '12px 28px', letterSpacing: 2 }}
                onClick={() => {
                  if (isSuccess) {
                    nextLevel();
                  } else {
                    setPhase('caseSelect');
                  }
                }}
              >
                {isSuccess
                  ? isLastLevel
                    ? 'GAME COMPLETE'
                    : `NEXT: CASE ${String(currentLevel.id + 1).padStart(2, '0')} →`
                  : 'BACK TO CASES'
                }
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
