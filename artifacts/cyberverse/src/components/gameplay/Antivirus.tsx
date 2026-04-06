import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

export function Antivirus() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [scannedFiles, setScannedFiles] = useState(0);
  const [quarantined, setQuarantined] = useState<Set<string>>(new Set());
  const [deleted, setDeleted] = useState<Set<string>>(new Set());

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];
  const threats = content?.threats ?? [];

  const progressBarColor = progress < 50 ? '#00ff41' : progress < 80 ? '#ffa500' : '#ff0000';

  const handleScan = () => {
    if (scanState === 'scanning') return;
    setScanState('scanning');
    setProgress(0);
    setScannedFiles(0);

    const stepIds = ['runScan', 'spywareScan', 'scanWorkstations', 'scanFile'];
    let stepped = false;

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev + Math.random() * 3 + 1;
        setScannedFiles(Math.floor((next / 100) * 48291));
        if (next >= 100) {
          clearInterval(interval);
          setScanState('done');
          if (!stepped) {
            stepped = true;
            for (const stepId of stepIds) {
              const obj = currentLevel.objectives.find(o => o.stepId === stepId);
              if (obj && !completedObjectives.has(obj.id)) {
                performStep(stepId, true, obj.id);
                addFeedback(
                  threats.length > 0
                    ? `⚠ Scan complete — ${threats.length} threat(s) detected! Take action immediately.`
                    : 'Scan complete — No threats found in this area.',
                  threats.length > 0 ? 'warning' : 'success'
                );
                break;
              }
            }
          }
          return 100;
        }
        return next;
      });
    }, 80);
  };

  const handleQuarantine = (name: string) => {
    const newQ = new Set(quarantined);
    newQ.add(name);
    setQuarantined(newQ);
    const stepIds = ['quarantineFiles', 'quarantineMachines', 'removeSpyware', 'identifyPayload'];
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback(`${name} moved to secure quarantine vault. Evidence preserved.`, 'success');
        return;
      }
    }
    addFeedback(`${name} quarantined.`, 'success');
  };

  const handleDelete = (name: string) => {
    if (!quarantined.has(name)) {
      addFeedback('⚠ Quarantine the file first to preserve forensic evidence!', 'warning');
      return;
    }
    const newD = new Set(deleted);
    newD.add(name);
    setDeleted(newD);
    const obj = currentLevel.objectives.find(o => o.stepId === 'deleteFiles');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('deleteFiles', true, obj.id);
      addFeedback(`${name} permanently removed from system.`, 'success');
    } else {
      addFeedback(`${name} deleted.`, 'success');
    }
  };

  const handleRestoreSettings = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'restoreSettings');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('restoreSettings', true, obj.id);
      addFeedback('Security settings restored — Windows Defender re-enabled, policies updated.', 'success');
    }
  };

  const visibleThreats = threats.filter(t => !deleted.has(t.name));
  const riskColors: Record<string, string> = { CRITICAL: '#ff0000', HIGH: '#ff6600', MEDIUM: '#ffa500' };

  return (
    <ToolWindow
      id="antivirus"
      title="CYBERDEFEND AV — Real-Time Protection v8.2"
      icon="🛡️"
      defaultPosition={{ x: 200, y: 100 }}
      defaultWidth={540}
      defaultHeight={460}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Status row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6, padding: '10px 12px', borderBottom: '1px solid rgba(0,255,65,0.15)' }}>
          {[
            { label: 'PROTECTION', value: 'ACTIVE', color: '#00ff41' },
            { label: 'THREATS', value: visibleThreats.length.toString(), color: visibleThreats.length ? '#ff0000' : '#00ff41' },
            { label: 'QUARANTINED', value: quarantined.size.toString(), color: '#ffa500' },
            { label: 'DELETED', value: deleted.size.toString(), color: '#00ff41' },
          ].map(s => (
            <div key={s.label} style={{ border: '1px solid rgba(0,255,65,0.15)', padding: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: 8, color: 'rgba(0,255,65,0.4)', letterSpacing: 1, marginBottom: 3 }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Scan button + progress */}
        <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(0,255,65,0.1)' }}>
          <button
            className="cyber-btn"
            style={{ width: '100%', marginBottom: 8, letterSpacing: 2, fontWeight: 700 }}
            onClick={handleScan}
            disabled={scanState === 'scanning'}
          >
            {scanState === 'idle' ? '▶ RUN FULL SYSTEM SCAN' : scanState === 'scanning' ? '⟳ SCANNING...' : '✓ SCAN COMPLETE'}
          </button>
          {scanState !== 'idle' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'rgba(0,255,65,0.5)', marginBottom: 4 }}>
                <span>Files scanned: {scannedFiles.toLocaleString()}</span>
                <span>{Math.min(100, Math.floor(progress))}%</span>
              </div>
              <div style={{ height: 6, background: '#111', border: '1px solid #222', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.min(100, progress)}%`,
                  background: progressBarColor,
                  boxShadow: `0 0 6px ${progressBarColor}`,
                  transition: 'width 0.1s linear, background-color 0.5s',
                }} />
              </div>
            </>
          )}
        </div>

        {/* Threats list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }}>
          {scanState === 'done' && visibleThreats.length === 0 && (
            <div style={{ textAlign: 'center', color: '#00ff41', fontSize: 13, marginTop: 24 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>✓</div>
              All threats resolved. System clean.
            </div>
          )}
          {scanState === 'done' && visibleThreats.length > 0 && (
            <div style={{ color: '#ff6600', fontSize: 10, letterSpacing: 2, marginBottom: 8 }}>
              ⚠ {visibleThreats.length} THREAT(S) DETECTED — ACTION REQUIRED
            </div>
          )}
          {scanState === 'done' && visibleThreats.map(threat => {
            const isQ = quarantined.has(threat.name);
            return (
              <div
                key={threat.name}
                style={{
                  border: `1px solid ${isQ ? 'rgba(0,255,65,0.2)' : `${riskColors[threat.risk]}55`}`,
                  background: isQ ? 'rgba(0,255,65,0.02)' : `${riskColors[threat.risk]}08`,
                  padding: '10px 12px',
                  marginBottom: 8,
                  borderRadius: 2,
                  opacity: isQ ? 0.55 : 1,
                  transition: 'all 0.3s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: isQ ? 'rgba(0,255,65,0.5)' : riskColors[threat.risk], fontSize: 12, fontWeight: 700, marginBottom: 2 }}>
                      {threat.name}
                    </div>
                    <div style={{ color: 'rgba(0,255,65,0.45)', fontSize: 10, marginBottom: 1 }}>{threat.path}</div>
                    <div style={{ color: riskColors[threat.risk], fontSize: 10 }}>{threat.threat}</div>
                  </div>
                  <div style={{
                    border: `1px solid ${riskColors[threat.risk]}`,
                    color: riskColors[threat.risk],
                    fontSize: 9, letterSpacing: 1, padding: '2px 7px', flexShrink: 0, marginLeft: 8,
                  }}>
                    {isQ ? 'QUARANTINED' : threat.risk}
                  </div>
                </div>
                {!isQ && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={() => handleQuarantine(threat.name)}>
                      QUARANTINE
                    </button>
                    <button className="cyber-btn cyber-btn-red" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={() => handleDelete(threat.name)}>
                      DELETE
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Extra actions */}
        <div style={{ padding: '6px 12px', borderTop: '1px solid rgba(0,255,65,0.1)', display: 'flex', gap: 6 }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleRestoreSettings}>
            RESTORE SECURITY SETTINGS
          </button>
        </div>
      </div>
    </ToolWindow>
  );
}
