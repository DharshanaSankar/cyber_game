import { useGameStore } from '../store/gameStore';
import { Terminal } from './gameplay/Terminal';
import { EmailClient } from './gameplay/EmailClient';
import { Antivirus } from './gameplay/Antivirus';
import { Firewall } from './gameplay/Firewall';
import { NetworkMonitor } from './gameplay/NetworkMonitor';
import { LogAnalyzer } from './gameplay/LogAnalyzer';
import { Browser } from './gameplay/Browser';
import { FileExplorer } from './gameplay/FileExplorer';
import { URLInspector } from './gameplay/URLInspector';
import { levelContent } from '../data/levelContent';

const TOOL_ICONS: Record<string, string> = {
  email: '📧',
  browser: '🌐',
  fileExplorer: '📁',
  terminal: '💻',
  antivirus: '🛡️',
  firewall: '🔥',
  networkMonitor: '📡',
  urlInspector: '🔍',
  logAnalyzer: '📋',
};

const TOOL_LABELS: Record<string, string> = {
  email: 'Email',
  browser: 'Browser',
  fileExplorer: 'Files',
  terminal: 'Terminal',
  antivirus: 'Antivirus',
  firewall: 'Firewall',
  networkMonitor: 'Network',
  urlInspector: 'URL Scan',
  logAnalyzer: 'Log Analyzer',
};

const TOOL_COMPONENTS: Record<string, React.FC> = {
  email: EmailClient,
  browser: Browser,
  fileExplorer: FileExplorer,
  terminal: Terminal,
  antivirus: Antivirus,
  firewall: Firewall,
  networkMonitor: NetworkMonitor,
  urlInspector: URLInspector,
  logAnalyzer: LogAnalyzer,
};

function getRiskColor(risk: number) {
  if (risk < 30) return '#00ff41';
  if (risk < 60) return '#ffa500';
  if (risk < 85) return '#ff6600';
  return '#ff0000';
}

export function GameplayScreen() {
  const {
    currentLevel,
    openWindows,
    openWindow,
    completedObjectives,
    riskLevel,
    hintVisible,
    hintUsed,
    toggleHint,
    setPhase,
  } = useGameStore();

  if (!currentLevel) return null;

  const riskColor = getRiskColor(riskLevel);
  const completedCount = completedObjectives.size;
  const totalCount = currentLevel.objectives.length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div
      className="cyber-grid"
      style={{
        width: '100vw',
        height: '100vh',
        background: '#050505',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Scanline overlay */}
      <div style={{
        position: 'fixed',
        inset: 0,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)',
        pointerEvents: 'none',
        zIndex: 9998,
      }} />

      {/* Top HUD bar */}
      <div style={{
        background: 'rgba(0,0,0,0.9)',
        borderBottom: '1px solid rgba(0,255,65,0.3)',
        padding: '6px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        flexShrink: 0,
        zIndex: 999,
      }}>
        {/* Title */}
        <div style={{ color: '#00ff41', fontFamily: 'monospace', fontSize: 13, fontWeight: 700, letterSpacing: 2, flexShrink: 0 }}>
          CYBERVERSE
        </div>

        <div style={{ width: 1, height: 20, background: 'rgba(0,255,65,0.2)' }} />

        {/* Level info */}
        <div style={{ color: 'rgba(0,255,65,0.6)', fontFamily: 'monospace', fontSize: 11, flexShrink: 0 }}>
          {currentLevel.title}
        </div>

        <div style={{ flex: 1 }} />

        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, letterSpacing: 1 }}>OBJ</span>
          <div style={{ width: 80, height: 4, background: '#111', border: '1px solid #333', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progressPct}%`, background: '#00ff41', boxShadow: '0 0 4px #00ff41', transition: 'width 0.4s ease' }} />
          </div>
          <span style={{ color: '#00ff41', fontSize: 11, fontFamily: 'monospace' }}>{completedCount}/{totalCount}</span>
        </div>

        {/* Risk meter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span style={{ color: 'rgba(255,102,0,0.7)', fontSize: 10, letterSpacing: 1 }}>RISK</span>
          <div style={{ width: 80, height: 4, background: '#111', border: '1px solid #333', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${riskLevel}%`,
              background: riskColor,
              boxShadow: `0 0 4px ${riskColor}`,
              transition: 'width 0.5s ease, background-color 0.5s ease',
            }} />
          </div>
          <span style={{ color: riskColor, fontSize: 11, fontFamily: 'monospace', minWidth: 30 }}>{riskLevel}%</span>
        </div>

        {/* Hint button */}
        <button
          className="cyber-btn"
          style={{ fontSize: 10, padding: '4px 12px', letterSpacing: 1, flexShrink: 0, opacity: hintUsed && !hintVisible ? 0.5 : 1 }}
          onClick={toggleHint}
        >
          {hintVisible ? 'HIDE HINT' : 'AI HINT'}
        </button>

        {/* Abort */}
        <button
          className="cyber-btn cyber-btn-red"
          style={{ fontSize: 10, padding: '4px 12px', letterSpacing: 1, flexShrink: 0 }}
          onClick={() => setPhase('caseSelect')}
        >
          ABORT
        </button>
      </div>

      {/* Scenario Alert Banner */}
      {levelContent[currentLevel.id]?.scenarioAlert && (
        <div style={{
          background: 'rgba(255,50,0,0.08)',
          borderBottom: '1px solid rgba(255,80,0,0.35)',
          padding: '6px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexShrink: 0,
          animation: 'neonPulse 2s ease-in-out infinite',
        }}>
          <span style={{ color: '#ff4400', fontSize: 13, flexShrink: 0 }}>⚠</span>
          <span style={{ color: '#ffa040', fontSize: 11, fontFamily: 'monospace', letterSpacing: 0.5 }}>
            {levelContent[currentLevel.id].scenarioAlert}
          </span>
        </div>
      )}

      {/* Main area: sidebar + desktop */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left sidebar: objectives + tools */}
        <div style={{
          width: 220,
          borderRight: '1px solid rgba(0,255,65,0.15)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          background: 'rgba(0,0,0,0.6)',
          overflowY: 'auto',
        }}>
          {/* Objectives */}
          <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid rgba(0,255,65,0.1)' }}>
            <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 9, letterSpacing: 3, marginBottom: 8 }}>OBJECTIVES</div>
            {currentLevel.objectives.map((obj) => {
              const done = completedObjectives.has(obj.id);
              return (
                <div
                  key={obj.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 6,
                    marginBottom: 8,
                    opacity: done ? 0.5 : 1,
                  }}
                >
                  <div style={{
                    width: 14,
                    height: 14,
                    border: `1px solid ${done ? '#00ff41' : 'rgba(0,255,65,0.3)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 1,
                    background: done ? 'rgba(0,255,65,0.2)' : 'transparent',
                  }}>
                    {done && <span style={{ color: '#00ff41', fontSize: 9 }}>✓</span>}
                  </div>
                  <span style={{
                    color: done ? 'rgba(0,255,65,0.5)' : '#00ff41',
                    fontSize: 10,
                    fontFamily: 'monospace',
                    lineHeight: 1.4,
                    textDecoration: done ? 'line-through' : 'none',
                  }}>
                    {obj.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Tools */}
          <div style={{ padding: '12px 12px 8px' }}>
            <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 9, letterSpacing: 3, marginBottom: 8 }}>TOOLS</div>
            {currentLevel.tools.map(toolId => {
              const isOpen = openWindows.includes(toolId);
              const isHighlighted = !openWindows.some(t => currentLevel.tools.includes(t));
              return (
                <div
                  key={toolId}
                  onClick={() => openWindow(toolId)}
                  className={`desktop-icon ${isHighlighted && !isOpen ? 'highlighted' : ''}`}
                  style={{
                    flexDirection: 'row',
                    width: '100%',
                    padding: '8px 10px',
                    gap: 10,
                    alignItems: 'center',
                    borderRadius: 2,
                    marginBottom: 4,
                    background: isOpen ? 'rgba(0,255,65,0.08)' : 'transparent',
                    border: isOpen ? '1px solid rgba(0,255,65,0.3)' : '1px solid transparent',
                  }}
                >
                  <span style={{ fontSize: 16 }}>{TOOL_ICONS[toolId] || '🔧'}</span>
                  <span style={{ fontSize: 11, color: isOpen ? '#00ff41' : 'rgba(0,255,65,0.7)', fontFamily: 'monospace' }}>
                    {TOOL_LABELS[toolId] || toolId}
                  </span>
                  {isOpen && <span style={{ color: '#00ff41', fontSize: 9, marginLeft: 'auto' }}>●</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop area */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {/* Hint panel */}
          {hintVisible && (
            <div style={{
              position: 'absolute',
              top: 16,
              right: 16,
              zIndex: 500,
              maxWidth: 300,
              background: 'rgba(0,20,0,0.95)',
              border: '1px solid rgba(0,255,65,0.5)',
              padding: 16,
              boxShadow: '0 0 20px rgba(0,255,65,0.2)',
              animation: 'windowOpen 0.3s ease-out',
            }}>
              <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 9, letterSpacing: 3, marginBottom: 8 }}>AI HINT ASSISTANT</div>
              <p style={{ color: '#00ff41', fontSize: 12, fontFamily: 'monospace', lineHeight: 1.6 }}>
                {currentLevel.hint}
              </p>
              <button
                className="cyber-btn"
                style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1, marginTop: 8 }}
                onClick={toggleHint}
              >
                CLOSE
              </button>
            </div>
          )}

          {/* Desktop message */}
          {openWindows.length === 0 && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              color: 'rgba(0,255,65,0.15)',
              fontFamily: 'monospace',
              pointerEvents: 'none',
            }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🖥️</div>
              <div style={{ fontSize: 16, letterSpacing: 4 }}>CYBER WORKSTATION</div>
              <div style={{ fontSize: 12, marginTop: 8, letterSpacing: 2 }}>Open tools from the sidebar →</div>
            </div>
          )}

          {/* Open tool windows */}
          {openWindows.map(toolId => {
            const Component = TOOL_COMPONENTS[toolId];
            if (!Component) return null;
            return <Component key={toolId} />;
          })}
        </div>
      </div>
    </div>
  );
}
