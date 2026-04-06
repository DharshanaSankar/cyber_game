import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

export function Firewall() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [blockedIPs, setBlockedIPs] = useState<Set<string>>(new Set());
  const [manualIP, setManualIP] = useState('');
  const [rateLimitEnabled, setRateLimitEnabled] = useState(false);
  const [wafDeployed, setWafDeployed] = useState(false);
  const [geoBlocked, setGeoBlocked] = useState(false);

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];
  const ips = content?.ips ?? [];
  const riskColors: Record<string, string> = { CRITICAL: '#ff0000', HIGH: '#ff6600', MEDIUM: '#ffa500' };

  const tryStep = (stepIds: string[], msg: string, type: 'success' | 'warning' = 'success') => {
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

  const handleBlockIP = (ip: string) => {
    const newBlocked = new Set(blockedIPs);
    newBlocked.add(ip);
    setBlockedIPs(newBlocked);
    const done = tryStep(
      ['blockIPs', 'blockIntruder', 'blockC2', 'createRules', 'blockDDoS', 'blockAttacker', 'blockIP', 'isolateHost'],
      `✓ IP ${ip} blocked — all traffic from this address is now dropped at the perimeter.`
    );
    if (!done) addFeedback(`Rule created: DROP ALL from ${ip}`, 'success');
  };

  const handleManualBlock = () => {
    if (!manualIP.trim()) return;
    handleBlockIP(manualIP.trim());
    setManualIP('');
  };

  const handleRateLimit = () => {
    setRateLimitEnabled(true);
    const done = tryStep(
      ['rateLimit', 'enableRateLimit', 'limitConnections', 'mitigateDDoS'],
      'Rate limiting active — max 50 connections/min per IP enforced on all interfaces.'
    );
    if (!done) addFeedback('Rate limiting already applied.', 'info');
  };

  const handleWAF = () => {
    setWafDeployed(true);
    const done = tryStep(
      ['deployWAF', 'waf', 'sqlRule', 'xssRule', 'enableWAF'],
      'WAF rules deployed — SQLi, XSS, CSRF, and command injection patterns now blocked.'
    );
    if (!done) addFeedback('WAF rules applied.', 'success');
  };

  const handleGeoBlock = () => {
    setGeoBlocked(true);
    const done = tryStep(
      ['geoBlock', 'enableGeoBlock', 'blockCountry'],
      'Geo-block active — traffic from high-risk regions filtered at border.'
    );
    if (!done) addFeedback('Geo-blocking applied.', 'success');
  };

  const handleVerifyBlocks = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'verifyBlocks');
    if (obj && !completedObjectives.has(obj.id)) {
      if (blockedIPs.size > 0) {
        performStep('verifyBlocks', true, obj.id);
        addFeedback(`All ${blockedIPs.size} block rules verified and active in rule engine.`, 'success');
      } else {
        addFeedback('No rules to verify — block some IPs first.', 'error');
      }
    } else {
      addFeedback(`Verified: ${blockedIPs.size} active block rules.`, 'info');
    }
  };

  return (
    <ToolWindow
      id="firewall"
      title="FIREWALL CONTROL — FortiGate NG v7.4"
      icon="🔥"
      defaultPosition={{ x: 240, y: 100 }}
      defaultWidth={560}
      defaultHeight={480}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 6, padding: '10px 12px', borderBottom: '1px solid rgba(0,255,65,0.15)' }}>
          {[
            { label: 'STATUS', value: 'ACTIVE', color: '#00ff41' },
            { label: 'IPS BLOCKED', value: blockedIPs.size.toString(), color: blockedIPs.size ? '#ffa500' : '#00ff41' },
            { label: 'RATE LIMIT', value: rateLimitEnabled ? 'ON' : 'OFF', color: rateLimitEnabled ? '#00ff41' : 'rgba(0,255,65,0.3)' },
            { label: 'WAF', value: wafDeployed ? 'ON' : 'OFF', color: wafDeployed ? '#00ff41' : 'rgba(0,255,65,0.3)' },
          ].map(s => (
            <div key={s.label} style={{ border: '1px solid rgba(0,255,65,0.15)', padding: '6px', textAlign: 'center' }}>
              <div style={{ fontSize: 8, color: 'rgba(0,255,65,0.4)', letterSpacing: 1, marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 12px', borderBottom: '1px solid rgba(0,255,65,0.1)' }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 10px' }} onClick={handleRateLimit} disabled={rateLimitEnabled}>
            {rateLimitEnabled ? '✓ RATE LIMIT' : '⚡ RATE LIMIT'}
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 10px' }} onClick={handleGeoBlock} disabled={geoBlocked}>
            {geoBlocked ? '✓ GEO BLOCK' : '🌐 GEO BLOCK'}
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 10px' }} onClick={handleWAF} disabled={wafDeployed}>
            {wafDeployed ? '✓ WAF ACTIVE' : '🛡 DEPLOY WAF'}
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 10px' }} onClick={handleVerifyBlocks}>
            ✓ VERIFY RULES
          </button>
        </div>

        {/* Threat feed */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }}>
          <div style={{ fontSize: 9, color: 'rgba(0,255,65,0.4)', letterSpacing: 3, marginBottom: 8 }}>
            THREAT INTELLIGENCE — ACTIVE IOC FEED ({ips.length} INDICATORS)
          </div>
          {ips.length === 0 && (
            <div style={{ color: 'rgba(0,255,65,0.3)', fontSize: 12, textAlign: 'center', marginTop: 24 }}>
              No threat IPs identified for this scenario.<br />Use other tools to find suspicious addresses.
            </div>
          )}
          {ips.map(entry => {
            const isBlocked = blockedIPs.has(entry.ip);
            return (
              <div
                key={entry.ip}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto auto',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  marginBottom: 6,
                  border: `1px solid ${isBlocked ? 'rgba(0,255,65,0.12)' : riskColors[entry.risk] + '44'}`,
                  background: isBlocked ? 'rgba(0,0,0,0.3)' : `${riskColors[entry.risk]}07`,
                  opacity: isBlocked ? 0.45 : 1,
                  transition: 'all 0.3s',
                }}
              >
                <div>
                  <div style={{ color: isBlocked ? 'rgba(0,255,65,0.3)' : riskColors[entry.risk], fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
                    {isBlocked ? '🚫 ' : '⚠ '}{entry.ip}
                  </div>
                  <div style={{ color: 'rgba(0,255,65,0.45)', fontSize: 10 }}>
                    {entry.type} — {entry.country}
                    {entry.attempts ? ` — ${entry.attempts.toLocaleString()} attempts` : ''}
                  </div>
                </div>
                <div style={{ border: `1px solid ${riskColors[entry.risk]}`, color: riskColors[entry.risk], fontSize: 9, padding: '2px 7px', letterSpacing: 1, flexShrink: 0 }}>
                  {isBlocked ? 'BLOCKED' : entry.risk}
                </div>
                {!isBlocked && (
                  <button
                    className="cyber-btn cyber-btn-red"
                    style={{ fontSize: 10, padding: '4px 12px', letterSpacing: 1, flexShrink: 0 }}
                    onClick={() => handleBlockIP(entry.ip)}
                  >
                    BLOCK
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Manual block */}
        <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(0,255,65,0.1)' }}>
          <div style={{ fontSize: 9, color: 'rgba(0,255,65,0.4)', letterSpacing: 2, marginBottom: 5 }}>CUSTOM BLOCK RULE</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              value={manualIP}
              onChange={e => setManualIP(e.target.value)}
              placeholder="Enter IP or CIDR range to block..."
              style={{
                background: 'transparent', border: '1px solid rgba(0,255,65,0.3)',
                color: '#00ff41', padding: '5px 8px', fontSize: 12, fontFamily: 'monospace', flex: 1, outline: 'none',
              }}
              onKeyDown={e => e.key === 'Enter' && handleManualBlock()}
            />
            <button className="cyber-btn cyber-btn-red" style={{ fontSize: 10, padding: '5px 12px' }} onClick={handleManualBlock}>
              BLOCK
            </button>
          </div>
        </div>
      </div>
    </ToolWindow>
  );
}
