import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

export function URLInspector() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<null | { safe: boolean; details: string[] }>(null);

  if (!currentLevel) return null;

  const analyze = () => {
    const u = url.trim().toLowerCase();
    const isSuspicious =
      u.includes('secure-verify.ru') ||
      u.includes('c0mpany') ||
      u.includes('.ru') ||
      u.includes('login-secure') ||
      u.includes('verify-now');

    const details: string[] = [];
    if (isSuspicious) {
      if (u.includes('.ru')) details.push('⚠ Top-level domain .ru — unusual for company communications');
      if (u.includes('secure') && u.includes('verify')) details.push('⚠ "secure" and "verify" in URL — common phishing tactic');
      details.push('✗ Domain NOT in company whitelist');
      details.push('⚠ HTTP (no HTTPS) — connection not encrypted');
      details.push('✗ Domain registered 3 days ago — very new');
    } else {
      details.push('✓ HTTPS encrypted connection');
      details.push('✓ Domain in company approved list');
      details.push('✓ SSL certificate valid (expires in 89 days)');
      details.push('✓ Domain age: 12 years — established');
    }

    setResult({ safe: !isSuspicious, details });

    const obj = currentLevel.objectives.find(o => o.stepId === 'inspectLink' || o.stepId === 'checkDomain');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep(obj.stepId, true, obj.id);
      addFeedback(
        isSuspicious ? 'URL Analysis: MALICIOUS — phishing URL confirmed!' : 'URL appears safe.',
        isSuspicious ? 'error' : 'success'
      );
    }
  };

  return (
    <ToolWindow
      id="urlInspector"
      title="URL INSPECTOR — Link Analyzer"
      icon="🔍"
      defaultPosition={{ x: 300, y: 120 }}
      defaultWidth={440}
      defaultHeight={300}
    >
      <div style={{ padding: 14, fontFamily: 'monospace', height: '100%', overflowY: 'auto' }}>
        <div style={{ marginBottom: 12 }}>
          <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>ANALYZE URL</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && analyze()}
              placeholder="Paste suspicious URL..."
              style={{
                background: 'transparent',
                border: '1px solid rgba(0,255,65,0.3)',
                color: '#00ff41',
                padding: '7px 10px',
                fontSize: 12,
                fontFamily: 'monospace',
                flex: 1,
                outline: 'none',
              }}
            />
            <button
              className="cyber-btn"
              style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }}
              onClick={analyze}
            >
              ANALYZE
            </button>
          </div>
          <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['http://company-login.secure-verify.ru/auth', 'https://company.com/login'].map(u => (
              <button
                key={u}
                style={{ background: 'none', border: '1px solid rgba(0,255,65,0.2)', color: 'rgba(0,255,65,0.4)', padding: '2px 8px', fontSize: 10, cursor: 'pointer', fontFamily: 'monospace' }}
                onClick={() => setUrl(u)}
              >
                {u.length > 30 ? u.substring(0, 30) + '...' : u}
              </button>
            ))}
          </div>
        </div>

        {result && (
          <div style={{
            border: `1px solid ${result.safe ? 'rgba(0,255,65,0.4)' : 'rgba(255,0,0,0.4)'}`,
            padding: 12,
            background: result.safe ? 'rgba(0,255,65,0.03)' : 'rgba(255,0,0,0.05)',
          }}>
            <div style={{
              color: result.safe ? '#00ff41' : '#ff0000',
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 10,
            }}>
              {result.safe ? '✓ URL APPEARS SAFE' : '✗ MALICIOUS URL DETECTED'}
            </div>
            {result.details.map((d, i) => (
              <div key={i} style={{
                color: d.startsWith('✓') ? '#00ff41' : d.startsWith('✗') ? '#ff0000' : '#ffa500',
                fontSize: 12,
                marginBottom: 4,
              }}>
                {d}
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolWindow>
  );
}
