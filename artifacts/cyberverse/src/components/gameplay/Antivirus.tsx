import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const THREAT_FILES = [
  { name: 'invoice_2024.pdf.exe', threat: 'Trojan.Agent.BX', path: 'C:\\Users\\user\\Downloads\\', risk: 'HIGH' },
  { name: 'totally_safe.exe', threat: 'Backdoor.RAT.v2', path: 'C:\\Windows\\Temp\\', risk: 'CRITICAL' },
  { name: 'update_helper.dll', threat: 'Spyware.Keylogger', path: 'C:\\AppData\\Roaming\\', risk: 'HIGH' },
];

export function Antivirus() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [threats, setThreats] = useState<typeof THREAT_FILES>([]);
  const [quarantined, setQuarantined] = useState<Set<string>>(new Set());

  if (!currentLevel) return null;

  const handleScan = () => {
    if (scanState === 'scanning') return;
    setScanState('scanning');
    setProgress(0);
    setThreats([]);

    const obj = currentLevel.objectives.find(o =>
      o.stepId === 'runScan' || o.stepId === 'spywareScan' || o.stepId === 'scanWorkstations'
    );

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanState('done');
          setThreats(THREAT_FILES);
          if (obj && !completedObjectives.has(obj.id)) {
            performStep(obj.stepId, true, obj.id);
            addFeedback(`Scan complete! ${THREAT_FILES.length} threats detected!`, 'warning');
          }
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const handleQuarantine = (fileName: string) => {
    const newQ = new Set(quarantined);
    newQ.add(fileName);
    setQuarantined(newQ);

    const obj = currentLevel.objectives.find(o =>
      o.stepId === 'quarantineFiles' || o.stepId === 'quarantineMachines' || o.stepId === 'removeSpyware'
    );
    if (obj && !completedObjectives.has(obj.id)) {
      performStep(obj.stepId, true, obj.id);
      addFeedback(`${fileName} quarantined successfully.`, 'success');
    } else {
      addFeedback(`${fileName} moved to quarantine vault.`, 'success');
    }
  };

  const handleDelete = (fileName: string) => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'deleteFiles');
    if (obj && !completedObjectives.has(obj.id) && quarantined.has(fileName)) {
      performStep('deleteFiles', true, obj.id);
      addFeedback(`${fileName} permanently deleted.`, 'success');
    } else if (!quarantined.has(fileName)) {
      addFeedback('Quarantine the file first before deleting.', 'warning');
    }
  };

  const progressBarColor = progress < 50 ? '#00ff41' : progress < 80 ? '#ffa500' : '#ff6600';

  return (
    <ToolWindow
      id="antivirus"
      title="CYBERDEFEND AV — Real-Time Protection"
      icon="🛡️"
      defaultPosition={{ x: 200, y: 120 }}
      defaultWidth={520}
      defaultHeight={400}
    >
      <div style={{ padding: 16, fontFamily: 'monospace', height: '100%', overflowY: 'auto' }}>
        {/* Status bar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 8,
          marginBottom: 16,
        }}>
          {[
            { label: 'PROTECTION', value: 'ACTIVE', color: '#00ff41' },
            { label: 'THREATS', value: threats.length.toString(), color: threats.length ? '#ff6600' : '#00ff41' },
            { label: 'QUARANTINED', value: quarantined.size.toString(), color: '#00ff41' },
          ].map(item => (
            <div key={item.label} style={{ border: '1px solid rgba(0,255,65,0.2)', padding: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: 9, color: 'rgba(0,255,65,0.5)', letterSpacing: 2 }}>{item.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: item.color, marginTop: 4 }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Scan button */}
        <button
          className="cyber-btn"
          style={{ width: '100%', marginBottom: 12, letterSpacing: 2 }}
          onClick={handleScan}
          disabled={scanState === 'scanning'}
        >
          {scanState === 'idle' ? 'RUN FULL SCAN' : scanState === 'scanning' ? 'SCANNING...' : 'SCAN COMPLETE'}
        </button>

        {/* Progress bar */}
        {scanState !== 'idle' && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, color: 'rgba(0,255,65,0.6)' }}>
              <span>Scan progress</span>
              <span>{progress}%</span>
            </div>
            <div className="risk-bar">
              <div
                className="risk-fill"
                style={{ width: `${progress}%`, backgroundColor: progressBarColor, boxShadow: `0 0 4px ${progressBarColor}` }}
              />
            </div>
          </div>
        )}

        {/* Threats list */}
        {threats.length > 0 && (
          <div>
            <div style={{ color: '#ff6600', fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>
              ⚠ THREATS DETECTED
            </div>
            {threats.map(threat => (
              <div
                key={threat.name}
                style={{
                  border: `1px solid ${quarantined.has(threat.name) ? 'rgba(0,255,65,0.3)' : 'rgba(255,102,0,0.4)'}`,
                  padding: '10px',
                  marginBottom: 8,
                  background: quarantined.has(threat.name) ? 'rgba(0,255,65,0.03)' : 'rgba(255,102,0,0.05)',
                  opacity: quarantined.has(threat.name) ? 0.6 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <div>
                    <div style={{ color: quarantined.has(threat.name) ? 'rgba(0,255,65,0.5)' : '#ff6600', fontSize: 12, fontWeight: 700 }}>
                      {threat.name}
                    </div>
                    <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10 }}>{threat.path}</div>
                    <div style={{ color: '#ff6600', fontSize: 10, marginTop: 2 }}>{threat.threat}</div>
                  </div>
                  <div style={{
                    border: `1px solid ${threat.risk === 'CRITICAL' ? '#ff0000' : '#ff6600'}`,
                    color: threat.risk === 'CRITICAL' ? '#ff0000' : '#ff6600',
                    fontSize: 9,
                    padding: '2px 6px',
                    letterSpacing: 1,
                    flexShrink: 0,
                  }}>
                    {quarantined.has(threat.name) ? 'QUARANTINED' : threat.risk}
                  </div>
                </div>
                {!quarantined.has(threat.name) && (
                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                    <button
                      className="cyber-btn"
                      style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }}
                      onClick={() => handleQuarantine(threat.name)}
                    >
                      QUARANTINE
                    </button>
                    <button
                      className="cyber-btn cyber-btn-red"
                      style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }}
                      onClick={() => handleDelete(threat.name)}
                    >
                      DELETE
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWindow>
  );
}
