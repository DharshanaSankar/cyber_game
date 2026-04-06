import { useGameStore } from '../store/gameStore';
import { levels } from '../data/levels';

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: '#00ff41',
  Medium: '#ffa500',
  Hard: '#ff6600',
  Expert: '#ff0000',
};

export function CaseSelectScreen() {
  const { completedLevels, startLevel } = useGameStore();

  const handleSelectLevel = (levelId: number) => {
    const maxUnlocked = Math.max(...Array.from(completedLevels), 0) + 1;
    if (levelId > maxUnlocked) return;
    const level = levels.find(l => l.id === levelId);
    if (!level) return;
    useGameStore.getState().setPhase('briefing');
    useGameStore.setState({ currentLevel: level });
  };

  const maxUnlocked = Math.max(...Array.from(completedLevels), 0) + 1;
  const totalCompleted = completedLevels.size;

  return (
    <div className="min-h-screen cyber-grid px-6 py-8" style={{ background: '#000' }}>
      {/* Header */}
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, letterSpacing: 4, marginBottom: 4 }}>
              CYBERVERSE // CASE FILES
            </div>
            <h2 style={{ color: '#00ff41', fontSize: '1.8rem', fontWeight: 700, fontFamily: 'monospace', letterSpacing: 2, textShadow: '0 0 10px #00ff41' }}>
              SELECT MISSION
            </h2>
          </div>
          <div style={{ textAlign: 'right', fontFamily: 'monospace' }}>
            <div style={{ color: '#00ff41', fontSize: 14 }}>
              PROGRESS: {totalCompleted} / {levels.length}
            </div>
            <div style={{ marginTop: 6, width: 200, background: '#111', border: '1px solid #333', height: 4, borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${(totalCompleted / levels.length) * 100}%`,
                background: '#00ff41',
                boxShadow: '0 0 6px #00ff41',
                transition: 'width 0.5s ease',
              }} />
            </div>
          </div>
        </div>

        <div style={{ width: '100%', height: 1, background: 'rgba(0,255,65,0.2)', marginBottom: 32 }} />

        {/* Grid of cases */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 16,
        }}>
          {levels.map(level => {
            const isCompleted = completedLevels.has(level.id);
            const isUnlocked = level.id <= maxUnlocked;
            const isLocked = !isUnlocked;

            return (
              <div
                key={level.id}
                className={`level-card ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`}
                onClick={() => handleSelectLevel(level.id)}
              >
                {/* Level number */}
                <div className="flex items-start justify-between mb-3">
                  <div style={{
                    color: isCompleted ? '#00ff41' : isLocked ? '#333' : 'rgba(0,255,65,0.6)',
                    fontSize: 28,
                    fontWeight: 900,
                    fontFamily: 'monospace',
                    lineHeight: 1,
                  }}>
                    {String(level.id).padStart(2, '0')}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                    <div style={{
                      color: DIFFICULTY_COLORS[level.difficulty],
                      fontSize: 10,
                      letterSpacing: 2,
                      border: `1px solid ${DIFFICULTY_COLORS[level.difficulty]}`,
                      padding: '2px 8px',
                      opacity: isLocked ? 0.4 : 1,
                    }}>
                      {level.difficulty}
                    </div>
                    {isCompleted && (
                      <div style={{ color: '#00ff41', fontSize: 11, letterSpacing: 1 }}>✓ CLEARED</div>
                    )}
                    {isLocked && (
                      <div style={{ color: '#666', fontSize: 11, letterSpacing: 1 }}>🔒 LOCKED</div>
                    )}
                  </div>
                </div>

                {/* Title */}
                <div style={{
                  color: isLocked ? '#444' : '#00ff41',
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  marginBottom: 8,
                  letterSpacing: 1,
                }}>
                  {level.title}
                </div>

                {/* Description preview */}
                {isUnlocked && (
                  <div style={{
                    color: 'rgba(0,255,65,0.5)',
                    fontSize: 11,
                    fontFamily: 'monospace',
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {level.description}
                  </div>
                )}

                {/* Objectives count */}
                {isUnlocked && (
                  <div style={{
                    marginTop: 12,
                    display: 'flex',
                    gap: 8,
                    alignItems: 'center',
                    color: 'rgba(0,255,65,0.4)',
                    fontSize: 10,
                    letterSpacing: 1,
                  }}>
                    <span>{level.objectives.length} OBJECTIVES</span>
                    <span>•</span>
                    <span>{level.tools.length} TOOLS</span>
                  </div>
                )}

                {/* Locked overlay */}
                {isLocked && (
                  <div style={{ color: '#333', fontSize: 11, fontFamily: 'monospace', marginTop: 8 }}>
                    Complete previous mission to unlock
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
