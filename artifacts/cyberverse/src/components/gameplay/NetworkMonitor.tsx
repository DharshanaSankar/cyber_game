import { useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const CONNECTIONS = [
  { src: '10.0.0.15', dst: '185.220.101.47', port: 4444, proto: 'TCP', bytes: '2.3MB', status: 'ESTABLISHED', suspicious: true, label: 'C2 Server' },
  { src: '10.0.0.23', dst: '78.46.207.99', port: 443, proto: 'TCP', bytes: '156KB', status: 'ESTABLISHED', suspicious: true, label: 'Tor Exit' },
  { src: '192.168.100.105', dst: '10.0.0.1', port: 80, proto: 'TCP', bytes: '34KB', status: 'ESTABLISHED', suspicious: true, label: 'Unknown Device' },
  { src: '10.0.0.10', dst: '8.8.8.8', port: 53, proto: 'UDP', bytes: '4KB', status: 'ESTABLISHED', suspicious: false, label: 'DNS' },
  { src: '10.0.0.15', dst: '172.217.1.1', port: 443, proto: 'TCP', bytes: '890KB', status: 'ESTABLISHED', suspicious: false, label: 'Normal' },
];

export function NetworkMonitor() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [identified, setIdentified] = useState<Set<number>>(new Set());
  const [traffic, setTraffic] = useState(Math.floor(Math.random() * 200 + 100));

  useEffect(() => {
    const interval = setInterval(() => {
      setTraffic(t => Math.floor(t + (Math.random() - 0.3) * 30));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  if (!currentLevel) return null;

  const handleOpenMonitor = () => {
    const stepIds = ['monitorNetwork', 'openNetworkMonitor', 'monitorConnections'];
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback('Network monitor active. Analyzing traffic patterns...', 'info');
        break;
      }
    }
  };

  const handleIdentify = (idx: number, connection: typeof CONNECTIONS[0]) => {
    const newId = new Set(identified);
    newId.add(idx);
    setIdentified(newId);

    if (connection.suspicious) {
      const stepIds = ['identifyIPs', 'identifyDevice', 'identifyHosts', 'identifyVariant'];
      for (const stepId of stepIds) {
        const obj = currentLevel.objectives.find(o => o.stepId === stepId);
        if (obj && !completedObjectives.has(obj.id)) {
          performStep(stepId, true, obj.id);
          addFeedback(`Suspicious connection identified: ${connection.dst} (${connection.label})`, 'warning');
          break;
        }
      }
    }
  };

  const handleTracePath = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'tracePath');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('tracePath', true, obj.id);
      addFeedback('Lateral movement traced: 10.0.0.15 → 10.0.0.23 → 10.0.0.1 (gateway)', 'warning');
    }
  };

  const handleNetworkSweep = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'networkSweep');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('networkSweep', true, obj.id);
      addFeedback('Full network sweep initiated. 247 hosts scanned. 12 anomalies detected.', 'warning');
    }
  };

  return (
    <ToolWindow
      id="networkMonitor"
      title="NETWORK MONITOR — Traffic Analysis"
      icon="📡"
      defaultPosition={{ x: 160, y: 110 }}
      defaultWidth={580}
      defaultHeight={420}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Live stats */}
        <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(0,255,65,0.15)', display: 'flex', gap: 16 }}>
          <div>
            <span style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10 }}>TRAFFIC: </span>
            <span style={{ color: '#00ff41', fontSize: 12 }}>{traffic} Mbps</span>
          </div>
          <div>
            <span style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10 }}>CONNECTIONS: </span>
            <span style={{ color: '#00ff41', fontSize: 12 }}>{CONNECTIONS.length}</span>
          </div>
          <div>
            <span style={{ color: '#ff6600', fontSize: 10 }}>SUSPICIOUS: </span>
            <span style={{ color: '#ff6600', fontSize: 12 }}>{CONNECTIONS.filter(c => c.suspicious).length}</span>
          </div>
        </div>

        {/* Connections table */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }}>
          <div style={{ display: 'flex', gap: 4, marginBottom: 6, fontSize: 9, color: 'rgba(0,255,65,0.4)', letterSpacing: 2 }}>
            <span style={{ width: 110 }}>SOURCE</span>
            <span style={{ width: 130 }}>DESTINATION</span>
            <span style={{ width: 50 }}>PORT</span>
            <span style={{ width: 80 }}>BYTES</span>
            <span style={{ flex: 1 }}>TYPE</span>
          </div>
          {CONNECTIONS.map((conn, idx) => (
            <div
              key={idx}
              onClick={() => handleIdentify(idx, conn)}
              style={{
                display: 'flex',
                gap: 4,
                padding: '6px 4px',
                marginBottom: 4,
                cursor: 'pointer',
                background: identified.has(idx) && conn.suspicious
                  ? 'rgba(255,102,0,0.08)'
                  : conn.suspicious
                    ? 'rgba(255,102,0,0.04)'
                    : 'transparent',
                border: `1px solid ${identified.has(idx) && conn.suspicious ? 'rgba(255,102,0,0.4)' : conn.suspicious ? 'rgba(255,102,0,0.15)' : 'transparent'}`,
                transition: 'all 0.2s',
              }}
            >
              <span style={{ width: 110, color: conn.suspicious ? '#ff6600' : 'rgba(0,255,65,0.7)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {conn.src}
              </span>
              <span style={{ width: 130, color: conn.suspicious ? '#ff0000' : 'rgba(0,255,65,0.7)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {conn.dst}
              </span>
              <span style={{ width: 50, color: 'rgba(0,255,65,0.6)', fontSize: 11 }}>{conn.port}</span>
              <span style={{ width: 80, color: 'rgba(0,255,65,0.6)', fontSize: 11 }}>{conn.bytes}</span>
              <span style={{ flex: 1, fontSize: 10 }}>
                <span style={{
                  color: conn.suspicious ? '#ff6600' : 'rgba(0,255,65,0.5)',
                  border: `1px solid ${conn.suspicious ? 'rgba(255,102,0,0.4)' : 'transparent'}`,
                  padding: '1px 4px',
                }}>
                  {conn.suspicious ? `⚠ ${conn.label}` : conn.label}
                </span>
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(0,255,65,0.15)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleOpenMonitor}>
            START MONITOR
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleTracePath}>
            TRACE LATERAL MOVEMENT
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleNetworkSweep}>
            FULL NETWORK SWEEP
          </button>
        </div>
      </div>
    </ToolWindow>
  );
}
