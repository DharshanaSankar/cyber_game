import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const SUSPICIOUS_IPS = [
  { ip: '185.220.101.47', country: 'RU', type: 'Known C2 Server', risk: 'CRITICAL', blocked: false },
  { ip: '78.46.207.99', country: 'DE', type: 'Tor Exit Node', risk: 'HIGH', blocked: false },
  { ip: '192.168.100.105', country: 'LOCAL', type: 'Unauthorized Device', risk: 'HIGH', blocked: false },
  { ip: '45.33.32.156', country: 'US', type: 'Port Scanner', risk: 'MEDIUM', blocked: false },
  { ip: '198.51.100.23', country: 'CN', type: 'Brute Force Source', risk: 'HIGH', blocked: false },
];

type RuleType = { ip: string; action: 'BLOCK' | 'ALLOW'; created: string };

export function Firewall() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [blockedIPs, setBlockedIPs] = useState<Set<string>>(new Set());
  const [rules, setRules] = useState<RuleType[]>([]);
  const [manualIP, setManualIP] = useState('');
  const [rateLimitEnabled, setRateLimitEnabled] = useState(false);

  if (!currentLevel) return null;

  const handleBlockIP = (ip: string) => {
    const newBlocked = new Set(blockedIPs);
    newBlocked.add(ip);
    setBlockedIPs(newBlocked);
    setRules(prev => [...prev, { ip, action: 'BLOCK', created: new Date().toLocaleTimeString() }]);

    const stepIds = ['blockIPs', 'blockIntruder', 'blockC2', 'createRules', 'blockDDoS'];
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback(`IP ${ip} blocked at firewall level.`, 'success');
        break;
      }
    }
  };

  const handleManualBlock = () => {
    if (!manualIP.trim()) return;
    handleBlockIP(manualIP.trim());
    setManualIP('');
  };

  const handleRateLimit = () => {
    setRateLimitEnabled(true);
    const obj = currentLevel.objectives.find(o => o.stepId === 'rateLimit');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('rateLimit', true, obj.id);
      addFeedback('Rate limiting enabled — max 10 requests/minute per IP.', 'success');
    } else {
      addFeedback('Rate limiting rules applied to all interfaces.', 'success');
    }
  };

  const handleDeployWAF = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'deployWAF');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('deployWAF', true, obj.id);
      addFeedback('WAF rules deployed — SQL injection and XSS patterns blocked.', 'success');
    }
  };

  const handleVerifyBlocks = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'verifyBlocks');
    if (obj && !completedObjectives.has(obj.id)) {
      if (blockedIPs.size > 0) {
        performStep('verifyBlocks', true, obj.id);
        addFeedback(`All ${blockedIPs.size} block rules verified and active.`, 'success');
      } else {
        addFeedback('No rules to verify. Block some IPs first.', 'error');
      }
    }
  };

  return (
    <ToolWindow
      id="firewall"
      title="FIREWALL CONSOLE — CyberGuard v4.2"
      icon="🔥"
      defaultPosition={{ x: 240, y: 100 }}
      defaultWidth={540}
      defaultHeight={430}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', overflowY: 'auto' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '12px 12px 0' }}>
          {[
            { label: 'RULES', value: rules.length.toString() },
            { label: 'BLOCKED', value: blockedIPs.size.toString() },
            { label: 'RATE LIMIT', value: rateLimitEnabled ? 'ON' : 'OFF', color: rateLimitEnabled ? '#00ff41' : '#666' },
          ].map(s => (
            <div key={s.label} style={{ border: '1px solid rgba(0,255,65,0.2)', padding: '6px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: 9, color: 'rgba(0,255,65,0.4)', letterSpacing: 2 }}>{s.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color || '#00ff41', marginTop: 2 }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ padding: '12px' }}>
          {/* Suspicious IPs */}
          <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, letterSpacing: 2, marginBottom: 8 }}>SUSPICIOUS CONNECTIONS</div>
          {SUSPICIOUS_IPS.map(entry => (
            <div
              key={entry.ip}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '7px 10px',
                marginBottom: 6,
                border: `1px solid ${blockedIPs.has(entry.ip) ? 'rgba(0,255,65,0.2)' : 'rgba(255,102,0,0.3)'}`,
                background: blockedIPs.has(entry.ip) ? 'rgba(0,255,65,0.02)' : 'rgba(255,102,0,0.03)',
                opacity: blockedIPs.has(entry.ip) ? 0.5 : 1,
              }}
            >
              <div>
                <div style={{ color: '#00ff41', fontSize: 12 }}>{entry.ip}</div>
                <div style={{ fontSize: 10, color: 'rgba(0,255,65,0.5)' }}>{entry.country} • {entry.type}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  color: entry.risk === 'CRITICAL' ? '#ff0000' : entry.risk === 'HIGH' ? '#ff6600' : '#ffa500',
                  fontSize: 9, letterSpacing: 1,
                  border: `1px solid currentColor`,
                  padding: '1px 5px',
                }}>
                  {blockedIPs.has(entry.ip) ? 'BLOCKED' : entry.risk}
                </span>
                {!blockedIPs.has(entry.ip) && (
                  <button
                    className="cyber-btn cyber-btn-red"
                    style={{ fontSize: 10, padding: '3px 8px', letterSpacing: 1 }}
                    onClick={() => handleBlockIP(entry.ip)}
                  >
                    BLOCK
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Manual IP block */}
          <div style={{ marginTop: 12 }}>
            <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>MANUAL BLOCK</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={manualIP}
                onChange={e => setManualIP(e.target.value)}
                placeholder="Enter IP address..."
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(0,255,65,0.3)',
                  color: '#00ff41',
                  padding: '6px 10px',
                  fontSize: 12,
                  fontFamily: 'monospace',
                  flex: 1,
                  outline: 'none',
                }}
                onKeyDown={e => e.key === 'Enter' && handleManualBlock()}
              />
              <button
                className="cyber-btn cyber-btn-red"
                style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }}
                onClick={handleManualBlock}
              >
                BLOCK
              </button>
            </div>
          </div>

          {/* Extra actions */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleRateLimit}>
              {rateLimitEnabled ? 'RATE LIMIT: ON' : 'ENABLE RATE LIMIT'}
            </button>
            <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleDeployWAF}>
              DEPLOY WAF RULES
            </button>
            <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleVerifyBlocks}>
              VERIFY BLOCKS
            </button>
          </div>
        </div>
      </div>
    </ToolWindow>
  );
}
