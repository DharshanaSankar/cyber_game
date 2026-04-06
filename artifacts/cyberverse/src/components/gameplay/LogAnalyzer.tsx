import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

const LEVEL_COLORS: Record<string, string> = {
  CRITICAL: '#ff0000',
  WARNING: '#ffa500',
  SUCCESS: '#00ff41',
  INFO: 'rgba(0,255,65,0.5)',
};

export function LogAnalyzer() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [filter, setFilter] = useState('');
  const [selectedEntries, setSelectedEntries] = useState<Set<number>>(new Set());
  const [timelineBuilt, setTimelineBuilt] = useState(false);
  const [exported, setExported] = useState(false);

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];

  const logEntries = content?.logs ?? [
    { time: '09:00:00', type: 'SYS', level: 'INFO' as const, message: 'System operational — monitoring active', suspicious: false },
    { time: '09:00:11', type: 'AUTH', level: 'INFO' as const, message: 'Normal user login from authorized workstation', suspicious: false },
  ];

  const filtered = logEntries.filter(e =>
    !filter ||
    e.message.toLowerCase().includes(filter.toLowerCase()) ||
    e.type.toLowerCase().includes(filter.toLowerCase()) ||
    e.level.toLowerCase().includes(filter.toLowerCase())
  );

  const suspiciousCount = logEntries.filter(e => e.suspicious).length;

  const tryStep = (stepIds: string[], msg: string, type: 'success' | 'warning' | 'info' | 'error' = 'warning') => {
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback(msg, type);
        return true;
      }
    }
    return false;
  };

  const handleSelectEntry = (idx: number, entry: typeof logEntries[0]) => {
    const newSel = new Set(selectedEntries);
    if (newSel.has(idx)) {
      newSel.delete(idx);
    } else {
      newSel.add(idx);
    }
    setSelectedEntries(newSel);

    if (entry.suspicious) {
      tryStep(
        ['findAnomalies', 'identifyAnomalies', 'reviewAlerts', 'analyzePatterns', 'reviewLogs',
         'reviewActivity', 'identifyIncident', 'findEvidence', 'reviewDBLogs'],
        `Anomaly flagged: [${entry.time}] ${entry.level} — ${entry.message.substring(0, 60)}...`,
        'warning'
      );
    }
  };

  const handleFilter = () => {
    tryStep(['filterLogs', 'searchLogs'], 'Logs filtered by pattern — look for suspicious sequences.', 'info');
  };

  const handleCorrelate = () => {
    const suspiciousSel = Array.from(selectedEntries).filter(i => logEntries[i]?.suspicious);
    if (suspiciousSel.length >= 2) {
      const done = tryStep(
        ['correlateEvents', 'correlate', 'buildTimeline'],
        `Events correlated: ${suspiciousSel.length} suspicious events form a coherent attack chain.`,
        'warning'
      );
      if (!done) addFeedback(`${suspiciousSel.length} events correlated.`, 'info');
    } else {
      addFeedback('Select at least 2 suspicious log entries (orange rows) to correlate.', 'error');
    }
  };

  const handleBuildTimeline = () => {
    const suspiciousSel = Array.from(selectedEntries).filter(i => logEntries[i]?.suspicious);
    if (suspiciousSel.length >= 3) {
      setTimelineBuilt(true);
      tryStep(
        ['buildTimeline', 'createTimeline', 'reconstructTimeline'],
        'Attack timeline reconstructed: Initial access → Escalation → Exfiltration → Cover-up.',
        'success'
      );
    } else {
      addFeedback('Select at least 3 suspicious entries to build the attack timeline.', 'error');
    }
  };

  const handleExport = () => {
    setExported(true);
    tryStep(
      ['exportFindings', 'fileReport', 'escalate', 'notifyTeam'],
      'Evidence exported to SIEM. Forensic report created. Security team notified.',
      'success'
    );
  };

  const handleReviewDB = () => {
    tryStep(
      ['reviewDBLogs', 'reviewActivity', 'reviewConnections', 'auditLogs'],
      'Database/connection audit logs reviewed — suspicious queries identified.',
      'warning'
    );
  };

  return (
    <ToolWindow
      id="logAnalyzer"
      title="LOG ANALYZER — Splunk SIEM Enterprise"
      icon="📋"
      defaultPosition={{ x: 100, y: 100 }}
      defaultWidth={620}
      defaultHeight={460}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Stats + filter row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderBottom: '1px solid rgba(0,255,65,0.15)' }}>
          <input
            value={filter}
            onChange={e => { setFilter(e.target.value); if (e.target.value) handleFilter(); }}
            placeholder="Search logs (type, level, message)..."
            style={{
              background: 'transparent', border: '1px solid rgba(0,255,65,0.3)',
              color: '#00ff41', padding: '5px 10px', fontSize: 11, fontFamily: 'monospace',
              flex: 1, outline: 'none',
            }}
          />
          <div style={{ border: '1px solid rgba(0,255,65,0.15)', padding: '4px 10px', fontSize: 10, color: '#ffa500', flexShrink: 0 }}>
            {suspiciousCount} ALERTS
          </div>
          <div style={{ border: '1px solid rgba(0,255,65,0.15)', padding: '4px 10px', fontSize: 10, color: '#00ff41', flexShrink: 0 }}>
            {logEntries.length} EVENTS
          </div>
        </div>

        {/* Column headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '80px 46px 70px 1fr',
          gap: 8,
          padding: '5px 12px',
          fontSize: 9,
          color: 'rgba(0,255,65,0.35)',
          letterSpacing: 2,
          background: 'rgba(0,255,65,0.02)',
          borderBottom: '1px solid rgba(0,255,65,0.06)',
        }}>
          <span>TIMESTAMP</span>
          <span>TYPE</span>
          <span>SEVERITY</span>
          <span>MESSAGE</span>
        </div>

        {/* Log entries */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filtered.map((entry, idx) => {
            const originalIdx = logEntries.indexOf(entry);
            const isSelected = selectedEntries.has(originalIdx);
            return (
              <div
                key={originalIdx}
                onClick={() => handleSelectEntry(originalIdx, entry)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 46px 70px 1fr',
                  gap: 8,
                  padding: '6px 12px',
                  cursor: 'pointer',
                  background: isSelected
                    ? 'rgba(0,255,65,0.1)'
                    : entry.suspicious
                      ? 'rgba(255,102,0,0.05)'
                      : 'transparent',
                  borderLeft: `2px solid ${isSelected ? '#00ff41' : entry.suspicious ? 'rgba(255,102,0,0.4)' : 'transparent'}`,
                  borderBottom: '1px solid rgba(0,255,65,0.04)',
                  transition: 'all 0.15s',
                }}
              >
                <span style={{ color: 'rgba(0,255,65,0.45)', fontSize: 10, fontFamily: 'monospace' }}>{entry.time}</span>
                <span style={{ color: 'rgba(0,255,65,0.55)', fontSize: 10, fontWeight: 700 }}>{entry.type}</span>
                <span style={{ color: LEVEL_COLORS[entry.level], fontSize: 10, fontWeight: entry.level === 'CRITICAL' ? 700 : 400 }}>
                  {entry.level}
                </span>
                <span style={{ color: entry.suspicious ? '#ffa500' : 'rgba(0,255,65,0.65)', fontSize: 11, lineHeight: 1.35 }}>
                  {entry.suspicious && <span style={{ color: '#ff6600' }}>⚠ </span>}
                  {entry.message}
                </span>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', color: 'rgba(0,255,65,0.3)', fontSize: 12, marginTop: 24 }}>
              No log entries match filter.
            </div>
          )}
        </div>

        {/* Timeline indicator */}
        {timelineBuilt && (
          <div style={{
            padding: '6px 12px',
            background: 'rgba(0,255,65,0.06)',
            borderTop: '1px solid rgba(0,255,65,0.2)',
            fontSize: 11,
            color: '#00ff41',
          }}>
            ✓ ATTACK TIMELINE: Initial Access → Privilege Escalation → Exfiltration → Anti-forensics
          </div>
        )}

        {/* Actions */}
        <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(0,255,65,0.15)', display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleReviewDB}>
            AUDIT LOGS
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleCorrelate}>
            CORRELATE
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleBuildTimeline}>
            BUILD TIMELINE
          </button>
          <button
            className="cyber-btn"
            style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1, opacity: exported ? 0.5 : 1 }}
            onClick={handleExport}
            disabled={exported}
          >
            {exported ? '✓ EXPORTED' : 'EXPORT TO SIEM'}
          </button>
          {selectedEntries.size > 0 && (
            <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>
              {selectedEntries.size} selected
            </span>
          )}
        </div>
      </div>
    </ToolWindow>
  );
}
