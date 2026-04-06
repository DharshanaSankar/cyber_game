import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const LOG_ENTRIES = [
  { time: '02:14:33', type: 'AUTH', level: 'WARNING', message: 'Failed login for admin from 185.220.101.47 (attempt 1/5)', suspicious: true },
  { time: '02:14:41', type: 'AUTH', level: 'WARNING', message: 'Failed login for admin from 185.220.101.47 (attempt 2/5)', suspicious: true },
  { time: '02:14:55', type: 'AUTH', level: 'SUCCESS', message: 'Successful login for svc_account from 185.220.101.47', suspicious: true },
  { time: '02:15:02', type: 'PRIV', level: 'CRITICAL', message: 'Privilege escalation detected — svc_account → SYSTEM', suspicious: true },
  { time: '02:15:18', type: 'FILE', level: 'WARNING', message: 'Sensitive file access: /data/customer_db.sql (svc_account)', suspicious: true },
  { time: '02:15:44', type: 'NET', level: 'WARNING', message: 'Large data transfer: 2.3GB outbound to 78.46.207.99:443', suspicious: true },
  { time: '02:16:01', type: 'SYS', level: 'CRITICAL', message: 'Application event log CLEARED by svc_account', suspicious: true },
  { time: '09:12:15', type: 'AUTH', level: 'INFO', message: 'Normal login for john.doe from 10.0.0.45', suspicious: false },
  { time: '09:23:44', type: 'NET', level: 'INFO', message: 'DNS query: google.com from 10.0.0.45', suspicious: false },
];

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
  const [timeline, setTimeline] = useState<number[]>([]);

  if (!currentLevel) return null;

  const filtered = LOG_ENTRIES.filter(e =>
    !filter || e.message.toLowerCase().includes(filter.toLowerCase()) ||
    e.type.toLowerCase().includes(filter.toLowerCase()) ||
    e.level.toLowerCase().includes(filter.toLowerCase())
  );

  const handleFilter = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'filterLogs');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('filterLogs', true, obj.id);
      addFeedback('Logs filtered. Look for suspicious patterns.', 'info');
    }
  };

  const handleSelectEntry = (idx: number, entry: typeof LOG_ENTRIES[0]) => {
    const newSel = new Set(selectedEntries);
    if (newSel.has(idx)) {
      newSel.delete(idx);
    } else {
      newSel.add(idx);
    }
    setSelectedEntries(newSel);

    if (entry.suspicious) {
      const stepIds = ['findAnomalies', 'identifyAnomalies', 'reviewAlerts', 'analyzePatterns'];
      for (const stepId of stepIds) {
        const obj = currentLevel.objectives.find(o => o.stepId === stepId);
        if (obj && !completedObjectives.has(obj.id)) {
          performStep(stepId, true, obj.id);
          addFeedback(`Anomaly detected at ${entry.time}: ${entry.level} - ${entry.type}`, 'warning');
          break;
        }
      }
    }
  };

  const handleCorrelate = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'correlateEvents');
    if (obj && !completedObjectives.has(obj.id)) {
      if (selectedEntries.size >= 2) {
        performStep('correlateEvents', true, obj.id);
        addFeedback('Events correlated: Login at 02:14 → Privilege escalation → Data exfiltration at 02:16', 'warning');
      } else {
        addFeedback('Select at least 2 suspicious log entries first.', 'error');
      }
    }
  };

  const handleBuildTimeline = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'buildTimeline');
    if (obj && !completedObjectives.has(obj.id)) {
      const suspiciousSelected = Array.from(selectedEntries).filter(i => LOG_ENTRIES[i]?.suspicious);
      if (suspiciousSelected.length >= 3) {
        setTimeline(suspiciousSelected);
        performStep('buildTimeline', true, obj.id);
        addFeedback('Attack timeline built! Initial access → Escalation → Exfiltration → Cover-up.', 'success');
      } else {
        addFeedback('Select at least 3 suspicious entries to build the timeline.', 'error');
      }
    }
  };

  const handleExport = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'exportFindings');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('exportFindings', true, obj.id);
      addFeedback('Findings exported to SIEM. Incident ticket created.', 'success');
    }
  };

  const handleReviewDB = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'reviewDBLogs' || o.stepId === 'reviewActivity');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep(obj.stepId, true, obj.id);
      addFeedback('Database access logs reviewed. Suspicious queries found.', 'warning');
    }
  };

  return (
    <ToolWindow
      id="logAnalyzer"
      title="LOG ANALYZER — Security Event Monitor"
      icon="📋"
      defaultPosition={{ x: 100, y: 100 }}
      defaultWidth={600}
      defaultHeight={440}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Filter bar */}
        <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(0,255,65,0.15)', display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            value={filter}
            onChange={e => { setFilter(e.target.value); handleFilter(); }}
            placeholder="Filter logs..."
            style={{
              background: 'transparent',
              border: '1px solid rgba(0,255,65,0.3)',
              color: '#00ff41',
              padding: '5px 10px',
              fontSize: 11,
              fontFamily: 'monospace',
              flex: 1,
              outline: 'none',
            }}
          />
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleReviewDB}>
            REVIEW DB LOGS
          </button>
        </div>

        {/* Log entries */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '6px 12px' }}>
          {filtered.map((entry, idx) => {
            const originalIdx = LOG_ENTRIES.indexOf(entry);
            const isSelected = selectedEntries.has(originalIdx);
            return (
              <div
                key={originalIdx}
                onClick={() => handleSelectEntry(originalIdx, entry)}
                style={{
                  display: 'flex',
                  gap: 8,
                  padding: '5px 6px',
                  marginBottom: 3,
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(0,255,65,0.08)' : entry.suspicious ? 'rgba(255,102,0,0.04)' : 'transparent',
                  border: `1px solid ${isSelected ? 'rgba(0,255,65,0.4)' : entry.suspicious ? 'rgba(255,102,0,0.2)' : 'transparent'}`,
                  transition: 'all 0.15s',
                }}
              >
                <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10, flexShrink: 0, width: 56 }}>{entry.time}</span>
                <span style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, flexShrink: 0, width: 36 }}>{entry.type}</span>
                <span style={{ color: LEVEL_COLORS[entry.level], fontSize: 10, flexShrink: 0, width: 60 }}>{entry.level}</span>
                <span style={{ color: entry.suspicious ? '#ffa500' : 'rgba(0,255,65,0.6)', fontSize: 11, flex: 1 }}>
                  {entry.suspicious && '⚠ '}{entry.message}
                </span>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(0,255,65,0.15)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleCorrelate}>
            CORRELATE EVENTS
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleBuildTimeline}>
            BUILD TIMELINE
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleExport}>
            EXPORT TO SIEM
          </button>
          {selectedEntries.size > 0 && (
            <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10, alignSelf: 'center' }}>
              {selectedEntries.size} selected
            </span>
          )}
        </div>
      </div>
    </ToolWindow>
  );
}
