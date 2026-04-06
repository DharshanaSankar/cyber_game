import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';

export function ResultScreen() {
  const { result, currentLevel, riskLevel, completedObjectives, setPhase } = useGameStore();
  const [showContent, setShowContent] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const isSuccess = result === 'success';

  useEffect(() => {
    setShowContent(false);
    setShowNext(false);
    const t1 = setTimeout(() => setShowContent(true), 300);
    const t2 = setTimeout(() => setShowNext(true), 2000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [result]);

  if (!currentLevel || !result) return null;

  const completedCount = completedObjectives.size;
  const totalCount = currentLevel.objectives.length;

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center px-6 py-8 ${isSuccess ? '' : 'shake'}`}
      style={{
        background: '#000',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: isSuccess
          ? 'radial-gradient(circle at center, rgba(0,255,65,0.05) 0%, transparent 70%)'
          : 'radial-gradient(circle at center, rgba(255,0,0,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Scanlines */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px)',
        pointerEvents: 'none',
      }} />

      {showContent && (
        <div className="fade-in relative z-10 text-center" style={{ maxWidth: 700 }}>
          {/* Main result text */}
          <div
            className={isSuccess ? 'result-success' : 'result-failed'}
            style={{
              fontSize: 'clamp(36px, 8vw, 72px)',
              fontWeight: 900,
              fontFamily: 'monospace',
              letterSpacing: 4,
              marginBottom: 16,
              lineHeight: 1,
            }}
          >
            {isSuccess ? 'MISSION COMPLETED ✓' : 'MISSION FAILED ✗'}
          </div>

          {/* Caption */}
          <div style={{
            color: isSuccess ? 'rgba(0,255,65,0.7)' : 'rgba(255,0,0,0.7)',
            fontSize: 16,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 40,
          }}>
            {isSuccess
              ? 'Threat successfully neutralized. System secured.'
              : 'Security breach detected. System compromised.'
            }
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
            marginBottom: 40,
            maxWidth: 480,
            margin: '0 auto 40px',
          }}>
            <div style={{
              border: `1px solid ${isSuccess ? 'rgba(0,255,65,0.4)' : 'rgba(255,0,0,0.4)'}`,
              padding: '16px',
              background: 'rgba(10,10,10,0.8)',
            }}>
              <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, letterSpacing: 2, marginBottom: 8 }}>OBJECTIVES</div>
              <div style={{ color: '#00ff41', fontSize: 28, fontWeight: 700, fontFamily: 'monospace' }}>
                {completedCount}/{totalCount}
              </div>
            </div>
            <div style={{
              border: `1px solid ${riskLevel >= 100 ? 'rgba(255,0,0,0.4)' : 'rgba(0,255,65,0.4)'}`,
              padding: '16px',
              background: 'rgba(10,10,10,0.8)',
            }}>
              <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, letterSpacing: 2, marginBottom: 8 }}>RISK LEVEL</div>
              <div style={{
                fontSize: 28,
                fontWeight: 700,
                fontFamily: 'monospace',
                color: riskLevel >= 80 ? '#ff0000' : riskLevel >= 50 ? '#ffa500' : '#00ff41',
              }}>
                {riskLevel}%
              </div>
            </div>
          </div>

          {/* Case info */}
          <div style={{
            color: 'rgba(0,255,65,0.4)',
            fontSize: 12,
            fontFamily: 'monospace',
            letterSpacing: 2,
            marginBottom: 32,
          }}>
            {currentLevel.title}
          </div>

          {/* Buttons */}
          {showNext && (
            <div className="fade-in flex gap-4 justify-center flex-wrap">
              {!isSuccess && (
                <button
                  className="cyber-btn cyber-btn-red"
                  style={{ padding: '12px 32px', letterSpacing: 3 }}
                  onClick={() => useGameStore.getState().resetLevel()}
                >
                  RETRY MISSION
                </button>
              )}
              <button
                className="cyber-btn"
                style={{ padding: '12px 32px', letterSpacing: 3 }}
                onClick={() => setPhase('summary')}
              >
                VIEW DEBRIEF →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
