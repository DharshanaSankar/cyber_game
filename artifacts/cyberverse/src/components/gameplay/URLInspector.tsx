import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

interface AnalysisResult {
  safe: boolean;
  verdict: string;
  checks: { label: string; result: string; pass: boolean }[];
}

function analyzeUrl(rawUrl: string): AnalysisResult {
  const u = rawUrl.trim().toLowerCase();

  const phishingIndicators = [
    { match: /\.(ru|cn|tk|ml|ga|cf|pw|xyz|top)\b/, label: 'TLD Risk', bad: 'High-risk TLD — rarely used by legitimate businesses' },
    { match: /secure.*verify|verify.*secure|login.*secure\.ru|secure-\w+\.ru/, label: 'Phishing Pattern', bad: '"secure" + suspicious domain — classic phishing combo' },
    { match: /c0mpany|cornpany|c0rp|micros0ft|paypa1|app1e/, label: 'Typosquat', bad: 'Typosquatting detected — domain mimics a known brand' },
    { match: /^http:\/\//, label: 'HTTPS', bad: 'No TLS encryption — credentials sent in plaintext!' },
    { match: /login-secure|verify-now|confirm-account|account-verify/, label: 'Urgency Pattern', bad: 'Urgency keywords in URL — social engineering tactic' },
    { match: /remote-fix|amydesk|anydesk-\w+|teamview-/, label: 'Remote Access', bad: 'Suspicious remote access tool download URL' },
    { match: /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/, label: 'IP-based URL', bad: 'IP address instead of domain — unusual for legitimate sites' },
    { match: /token=|auth=|session=|confirm=/, label: 'Token Parameter', bad: 'URL contains auth token parameter — verify source' },
  ];

  const checks: AnalysisResult['checks'] = [];
  let threats = 0;

  // HTTPS check
  const hasHTTPS = u.startsWith('https://');
  checks.push({ label: 'Encryption', result: hasHTTPS ? 'HTTPS — encrypted' : '⚠ HTTP — NOT encrypted', pass: hasHTTPS });
  if (!hasHTTPS) threats++;

  // Domain age (heuristic)
  const knownDomains = ['google', 'microsoft', 'company.com', 'github', 'cloudflare', 'amazon', 'apple'];
  const isKnown = knownDomains.some(d => u.includes(d));
  checks.push({ label: 'Domain Age', result: isKnown ? '✓ Established domain (>1yr)' : '⚠ Domain age unknown — may be new', pass: isKnown });
  if (!isKnown) threats++;

  // Check each indicator
  for (const ind of phishingIndicators) {
    if (ind.match.test(u)) {
      checks.push({ label: ind.label, result: `⚠ ${ind.bad}`, pass: false });
      threats++;
    }
  }

  // Whitelist check
  checks.push({ label: 'Allowlist', result: isKnown ? '✓ Domain in company whitelist' : '✗ Not in company whitelist', pass: isKnown });
  if (!isKnown) threats++;

  // SSL cert (simulated)
  if (hasHTTPS && isKnown) {
    checks.push({ label: 'SSL Cert', result: '✓ Certificate valid — trusted CA, expires 89 days', pass: true });
  } else if (hasHTTPS && !isKnown) {
    checks.push({ label: 'SSL Cert', result: '⚠ Self-signed or untrusted certificate', pass: false });
    threats++;
  }

  const safe = threats === 0;
  const verdict = safe
    ? 'URL APPEARS SAFE'
    : threats >= 3
      ? `HIGHLY MALICIOUS — ${threats} indicators confirmed`
      : `SUSPICIOUS — ${threats} risk indicator${threats > 1 ? 's' : ''} detected`;

  return { safe, verdict, checks };
}

export function URLInspector() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];

  const levelDefaultUrl = content?.email?.phishingUrl ?? content?.browserUrl ?? '';
  const presets = [
    levelDefaultUrl,
    'https://company.com/login',
  ].filter(Boolean);

  const analyze = (targetUrl?: string) => {
    const u = targetUrl ?? url;
    if (!u.trim()) return;
    const analysis = analyzeUrl(u);
    setResult(analysis);

    const stepIds = ['inspectLink', 'checkDomain', 'analyzeURL', 'inspectURL'];
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback(
          analysis.safe
            ? 'URL analysis complete — no threats detected.'
            : `🚨 URL analysis: MALICIOUS — ${analysis.checks.filter(c => !c.pass).length} indicators confirmed!`,
          analysis.safe ? 'success' : 'error'
        );
        break;
      }
    }
  };

  return (
    <ToolWindow
      id="urlInspector"
      title="URL INSPECTOR — PhishGuard Analyzer"
      icon="🔍"
      defaultPosition={{ x: 300, y: 120 }}
      defaultWidth={470}
      defaultHeight={390}
    >
      <div style={{ padding: 14, fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Input */}
        <div style={{ marginBottom: 10 }}>
          <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 9, letterSpacing: 3, marginBottom: 6 }}>URL THREAT ANALYSIS</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && analyze()}
              placeholder="Paste URL to analyze..."
              style={{
                background: 'transparent', border: '1px solid rgba(0,255,65,0.3)',
                color: '#00ff41', padding: '7px 10px', fontSize: 12, fontFamily: 'monospace',
                flex: 1, outline: 'none',
              }}
            />
            <button className="cyber-btn" style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }} onClick={() => analyze()}>
              ANALYZE
            </button>
          </div>
          {presets.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {presets.map((u, i) => (
                <button
                  key={i}
                  style={{
                    background: 'none', border: '1px solid rgba(0,255,65,0.2)', color: 'rgba(0,255,65,0.4)',
                    padding: '2px 8px', fontSize: 10, cursor: 'pointer', fontFamily: 'monospace',
                    maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}
                  onClick={() => { setUrl(u); analyze(u); }}
                >
                  {u.replace('https://', '').replace('http://', '').substring(0, 30)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Result */}
        {result && (
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {/* Verdict banner */}
            <div style={{
              padding: '10px 14px',
              marginBottom: 10,
              border: `1px solid ${result.safe ? 'rgba(0,255,65,0.5)' : 'rgba(255,0,0,0.5)'}`,
              background: result.safe ? 'rgba(0,255,65,0.05)' : 'rgba(255,0,0,0.07)',
            }}>
              <div style={{ color: result.safe ? '#00ff41' : '#ff0000', fontSize: 16, fontWeight: 700, letterSpacing: 1 }}>
                {result.safe ? '✓ ' : '✗ '}{result.verdict}
              </div>
            </div>

            {/* Checks list */}
            <div style={{ fontSize: 9, color: 'rgba(0,255,65,0.35)', letterSpacing: 2, marginBottom: 8 }}>INDICATOR ANALYSIS</div>
            {result.checks.map((check, i) => (
              <div key={i} style={{
                display: 'grid',
                gridTemplateColumns: '100px 1fr',
                gap: 8,
                padding: '6px 10px',
                marginBottom: 3,
                background: check.pass ? 'rgba(0,255,65,0.02)' : 'rgba(255,0,0,0.05)',
                border: `1px solid ${check.pass ? 'rgba(0,255,65,0.12)' : 'rgba(255,102,0,0.25)'}`,
              }}>
                <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>{check.label}</span>
                <span style={{ color: check.pass ? '#00ff41' : '#ffa500', fontSize: 11 }}>{check.result}</span>
              </div>
            ))}

            {/* Risk score */}
            <div style={{ marginTop: 10, padding: '8px 10px', border: '1px solid rgba(0,255,65,0.12)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>RISK SCORE</span>
              <span style={{
                color: result.safe ? '#00ff41' : result.checks.filter(c => !c.pass).length >= 3 ? '#ff0000' : '#ffa500',
                fontSize: 12, fontWeight: 700,
              }}>
                {result.safe ? 'LOW (0%)' : `${Math.min(100, result.checks.filter(c => !c.pass).length * 22)}% THREAT`}
              </span>
            </div>
          </div>
        )}

        {!result && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(0,255,65,0.25)', fontSize: 12, textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: 28, marginBottom: 10 }}>🔍</div>
              Enter a URL above or click a preset<br />to run threat analysis
            </div>
          </div>
        )}
      </div>
    </ToolWindow>
  );
}
