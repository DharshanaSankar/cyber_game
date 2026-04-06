import { useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

export function NetworkMonitor() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [identified, setIdentified] = useState<Set<number>>(new Set());
  const [traffic, setTraffic] = useState(Math.floor(Math.random() * 180 + 80));
  const [captureActive, setCaptureActive] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTraffic(t => Math.max(10, Math.floor(t + (Math.random() - 0.3) * 40)));
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];

  const connections = content?.connections ?? [
    { src: '10.0.0.5', dst: '8.8.8.8', port: 53, proto: 'UDP', bytes: '2KB', status: 'NORMAL', suspicious: false, label: 'DNS Query' },
    { src: '10.0.0.10', dst: '172.217.1.1', port: 443, proto: 'TCP', bytes: '890KB', status: 'ESTABLISHED', suspicious: false, label: 'Normal Traffic' },
  ];

  const suspiciousCount = connections.filter(c => c.suspicious).length;
  const statusColor = (s: string) => {
    if (s === 'FLOOD' || s === 'DDOS') return '#ff0000';
    if (s === 'SUSPICIOUS' || s === 'EXFIL' || s === 'BRUTE' || s === 'PROBING') return '#ff6600';
    if (s === 'SPREAD' || s === 'SCANNING' || s === 'ADMIN' || s === 'ESTABLISHED') return '#ffa500';
    return 'rgba(0,255,65,0.5)';
  };

  const tryStep = (stepIds: string[], msg: string, type: 'warning' | 'success' | 'info' = 'warning') => {
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback(msg, type);
        return;
      }
    }
  };

  const handleStartCapture = () => {
    setCaptureActive(true);
    tryStep(
      ['monitorNetwork', 'openNetworkMonitor', 'monitorConnections', 'captureTraffic', 'analyzeTraffic'],
      'Packet capture active — analyzing all network flows in real time.',
      'info'
    );
  };

  const handleClickConnection = (idx: number, conn: typeof connections[0]) => {
    const newId = new Set(identified);
    newId.add(idx);
    setIdentified(newId);

    if (conn.suspicious) {
      tryStep(
        ['identifyIPs', 'identifyDevice', 'identifyHosts', 'identifyC2', 'identifyExfil', 'findC2', 'detectLateral', 'identifyBackdoors'],
        `Suspicious connection flagged: ${conn.src} → ${conn.dst}:${conn.port} — ${conn.label}`,
        'warning'
      );
    } else {
      addFeedback(`Connection ${conn.src} → ${conn.dst} appears normal.`, 'info');
    }
  };

  const handleTraceLateral = () => {
    tryStep(
      ['tracePath', 'traceLateral', 'traceMovement'],
      'Lateral movement traced: compromised host pivoting through internal network.',
      'warning'
    );
  };

  const handleNetworkSweep = () => {
    tryStep(
      ['networkSweep', 'sweepNetwork', 'fullScan'],
      `Full network sweep: ${247 + currentLevel.id * 3} hosts scanned — ${suspiciousCount + 2} anomalies detected.`,
      'warning'
    );
  };

  const handleIsolate = () => {
    tryStep(
      ['isolateHosts', 'isolateHost', 'segmentNetwork', 'containThreat'],
      'Network segmentation applied — compromised hosts isolated from critical infrastructure.',
      'success'
    );
  };

  return (
    <ToolWindow
      id="networkMonitor"
      title="NETWORK MONITOR — Wireshark Enterprise v4"
      icon="📡"
      defaultPosition={{ x: 160, y: 110 }}
      defaultWidth={600}
      defaultHeight={450}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Live stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, padding: '10px 12px', borderBottom: '1px solid rgba(0,255,65,0.15)' }}>
          {[
            { label: 'BANDWIDTH', value: `${traffic} Mbps`, color: traffic > 400 ? '#ff0000' : '#00ff41' },
            { label: 'CONNECTIONS', value: connections.length.toString(), color: '#00ff41' },
            { label: 'SUSPICIOUS', value: suspiciousCount.toString(), color: suspiciousCount ? '#ff6600' : '#00ff41' },
            { label: 'CAPTURE', value: captureActive ? 'LIVE' : 'OFF', color: captureActive ? '#00ff41' : 'rgba(0,255,65,0.3)' },
          ].map(s => (
            <div key={s.label} style={{ border: '1px solid rgba(0,255,65,0.15)', padding: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: 8, color: 'rgba(0,255,65,0.4)', letterSpacing: 1, marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Connection table header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 48px 70px 70px 1fr',
          gap: 4,
          padding: '6px 12px',
          fontSize: 9,
          color: 'rgba(0,255,65,0.35)',
          letterSpacing: 2,
          borderBottom: '1px solid rgba(0,255,65,0.08)',
          background: 'rgba(0,255,65,0.02)',
        }}>
          <span>SOURCE</span>
          <span>DESTINATION</span>
          <span>PORT</span>
          <span>PROTO</span>
          <span>DATA</span>
          <span>LABEL</span>
        </div>

        {/* Connections */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {connections.map((conn, idx) => {
            const isId = identified.has(idx);
            return (
              <div
                key={idx}
                onClick={() => handleClickConnection(idx, conn)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 48px 70px 70px 1fr',
                  gap: 4,
                  padding: '7px 12px',
                  cursor: 'pointer',
                  background: isId && conn.suspicious ? 'rgba(255,102,0,0.1)' : conn.suspicious ? 'rgba(255,102,0,0.04)' : 'transparent',
                  borderLeft: `2px solid ${conn.suspicious ? (isId ? '#ff6600' : 'rgba(255,102,0,0.3)') : 'transparent'}`,
                  borderBottom: '1px solid rgba(0,255,65,0.05)',
                  transition: 'all 0.15s',
                }}
              >
                <span style={{ color: conn.suspicious ? '#ff6600' : 'rgba(0,255,65,0.7)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {conn.src}
                </span>
                <span style={{ color: conn.suspicious ? '#ff4444' : 'rgba(0,255,65,0.7)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {conn.dst}
                </span>
                <span style={{ color: 'rgba(0,255,65,0.55)', fontSize: 11 }}>{conn.port}</span>
                <span style={{ color: 'rgba(0,255,65,0.55)', fontSize: 11 }}>{conn.proto}</span>
                <span style={{ color: 'rgba(0,255,65,0.55)', fontSize: 11 }}>{conn.bytes}</span>
                <span style={{ fontSize: 10 }}>
                  <span style={{
                    color: conn.suspicious ? statusColor(conn.status) : 'rgba(0,255,65,0.4)',
                    border: conn.suspicious ? `1px solid ${statusColor(conn.status)}44` : 'none',
                    padding: conn.suspicious ? '1px 5px' : '0',
                  }}>
                    {conn.label}
                  </span>
                </span>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(0,255,65,0.15)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleStartCapture}>
            {captureActive ? '● CAPTURING' : '▶ START CAPTURE'}
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleTraceLateral}>
            TRACE LATERAL MOVEMENT
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleNetworkSweep}>
            FULL NETWORK SWEEP
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleIsolate}>
            ISOLATE HOSTS
          </button>
        </div>
      </div>
    </ToolWindow>
  );
}
