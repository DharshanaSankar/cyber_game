import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

export function EmailClient() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [opened, setOpened] = useState(false);
  const [reported, setReported] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [showHeaders, setShowHeaders] = useState(false);

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];
  const email = content?.email;

  if (!email) {
    return (
      <ToolWindow id="email" title="EMAIL CLIENT — Secure Mail v3.1" icon="📧" defaultPosition={{ x: 80, y: 90 }} defaultWidth={560} defaultHeight={480}>
        <div style={{ padding: 20, textAlign: 'center', color: 'rgba(0,255,65,0.4)', fontFamily: 'monospace', fontSize: 13, marginTop: 40 }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📭</div>
          No suspicious emails in this scenario.<br/>
          Use other tools to investigate.
        </div>
      </ToolWindow>
    );
  }

  const isSpoofed = email.spoofed;

  const handleOpen = () => {
    setOpened(true);
    const obj = currentLevel.objectives.find(o => o.stepId === 'openEmail');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('openEmail', true, obj.id);
      addFeedback('Email opened. Analyze the sender and content carefully!', 'info');
    }
  };

  const handleCheckDomain = () => {
    const obj = currentLevel.objectives.find(o =>
      o.stepId === 'checkDomain' || o.stepId === 'verifyIdentity'
    );
    if (obj && !completedObjectives.has(obj.id)) {
      performStep(obj.stepId, true, obj.id);
      addFeedback(
        isSpoofed
          ? `⚠ SUSPICIOUS: Domain "${email.from.split('@')[1]}" does NOT match official company domain!`
          : 'Sender domain appears legitimate.',
        isSpoofed ? 'error' : 'success'
      );
    } else {
      addFeedback('Tip: Always verify the exact sender domain — attackers use similar-looking domains.', 'info');
    }
  };

  const handleCheckHeaders = () => {
    setShowHeaders(h => !h);
    const obj = currentLevel.objectives.find(o => o.stepId === 'checkHeaders');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('checkHeaders', true, obj.id);
      addFeedback(
        isSpoofed
          ? '🚨 SPF: FAIL | DKIM: FAIL | DMARC: REJECT — This email is SPOOFED!'
          : 'SPF: PASS | DKIM: PASS — headers look legitimate.',
        isSpoofed ? 'error' : 'success'
      );
    }
  };

  const handleReport = () => {
    const stepId = currentLevel.objectives.find(o =>
      o.stepId === 'reportEmail' || o.stepId === 'blockSender'
    );
    if (stepId && !completedObjectives.has(stepId.id)) {
      setReported(true);
      performStep(stepId.stepId, true, stepId.id);
      addFeedback('Email reported to security team, sender blocked, and incident created!', 'success');
    } else {
      setReported(true);
      addFeedback('Email quarantined and sender blocked.', 'success');
    }
  };

  const handleFileReport = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'fileReport');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('fileReport', true, obj.id);
      addFeedback('Incident report #INC-2024-0887 filed. Security team notified.', 'success');
    }
  };

  const domainColor = isSpoofed ? '#ff6600' : '#00ff41';

  return (
    <ToolWindow id="email" title="EMAIL CLIENT — Secure Mail v3.1" icon="📧" defaultPosition={{ x: 80, y: 90 }} defaultWidth={580} defaultHeight={510}>
      <div style={{ display: 'flex', height: '100%', fontFamily: 'monospace' }}>
        {/* Sidebar */}
        <div style={{ width: 160, borderRight: '1px solid rgba(0,255,65,0.2)', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(0,255,65,0.1)' }}>
            <div style={{ fontSize: 9, color: 'rgba(0,255,65,0.4)', letterSpacing: 3, marginBottom: 6 }}>INBOX (1 UNREAD)</div>
          </div>
          <div
            onClick={handleOpen}
            style={{
              padding: '10px 12px',
              cursor: 'pointer',
              background: opened ? 'rgba(0,255,65,0.06)' : 'rgba(255,165,0,0.08)',
              borderLeft: `3px solid ${opened ? 'rgba(0,255,65,0.4)' : '#ffa500'}`,
              margin: '6px 0 0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              {!opened && <span style={{ color: '#ffa500', fontSize: 8 }}>●</span>}
              <span style={{ color: opened ? 'rgba(0,255,65,0.6)' : '#ffa500', fontSize: 11, fontWeight: 700 }}>
                {email.fromDisplay}
              </span>
            </div>
            <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 9, lineHeight: 1.4 }}>
              {email.subject.substring(0, 22)}...
            </div>
            <div style={{ color: 'rgba(0,255,65,0.3)', fontSize: 9, marginTop: 4 }}>{email.date}</div>
          </div>
        </div>

        {/* Email content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {!opened ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(0,255,65,0.3)', fontSize: 12 }}>
              ← Select email to read
            </div>
          ) : (
            <>
              {/* Email header */}
              <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(0,255,65,0.15)', background: 'rgba(0,255,65,0.02)' }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#00ff41', marginBottom: 10, lineHeight: 1.3 }}>
                  {email.subject}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: '4px 8px', fontSize: 11 }}>
                  <span style={{ color: 'rgba(0,255,65,0.4)' }}>FROM:</span>
                  <span style={{ color: domainColor, fontWeight: isSpoofed ? 700 : 400 }}>
                    {isSpoofed && '⚠ '}{email.from}
                    {isSpoofed && <span style={{ color: '#ff6600', fontSize: 9, marginLeft: 8, border: '1px solid #ff6600', padding: '0 4px' }}>SPOOFED?</span>}
                  </span>
                  <span style={{ color: 'rgba(0,255,65,0.4)' }}>TO:</span>
                  <span style={{ color: 'rgba(0,255,65,0.7)' }}>{email.to}</span>
                  <span style={{ color: 'rgba(0,255,65,0.4)' }}>DATE:</span>
                  <span style={{ color: 'rgba(0,255,65,0.7)' }}>{email.date}</span>
                </div>
              </div>

              {/* Headers view */}
              {showHeaders && (
                <div style={{
                  background: '#0a0a0a',
                  padding: '10px 14px',
                  borderBottom: '1px solid rgba(0,255,65,0.15)',
                  fontSize: 10,
                  fontFamily: 'monospace',
                  maxHeight: 120,
                  overflowY: 'auto',
                }}>
                  <div style={{ color: 'rgba(0,255,65,0.4)', letterSpacing: 2, marginBottom: 6, fontSize: 9 }}>RAW EMAIL HEADERS</div>
                  {isSpoofed ? (
                    <>
                      <div style={{ color: '#ff0000' }}>❌ SPF: FAIL (sender not authorized for domain)</div>
                      <div style={{ color: '#ff0000' }}>❌ DKIM: FAIL (signature invalid)</div>
                      <div style={{ color: '#ff0000' }}>❌ DMARC: REJECT (policy violation)</div>
                      <div style={{ color: '#ff6600', marginTop: 4 }}>X-Originating-IP: 91.108.4.179 (RU)</div>
                      <div style={{ color: '#ff6600' }}>X-Mailer: Suspicious SMTP relay</div>
                      <div style={{ color: '#ffa500', marginTop: 4 }}>Received: from spoofed.server.ru → company mail gateway</div>
                    </>
                  ) : (
                    <>
                      <div style={{ color: '#00ff41' }}>✓ SPF: PASS</div>
                      <div style={{ color: '#00ff41' }}>✓ DKIM: PASS</div>
                      <div style={{ color: '#00ff41' }}>✓ DMARC: PASS</div>
                    </>
                  )}
                </div>
              )}

              {/* Email body */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
                {reported ? (
                  <div style={{ textAlign: 'center', padding: 20 }}>
                    <div style={{ fontSize: 32, marginBottom: 10 }}>🚫</div>
                    <div style={{ color: '#00ff41', fontSize: 14, fontWeight: 700 }}>EMAIL QUARANTINED</div>
                    <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11, marginTop: 8 }}>
                      Sender blocked. Security team notified.<br />
                      Incident ticket #INC-2024-0887 created.
                    </div>
                  </div>
                ) : (
                  <>
                    {email.phishingUrl && (
                      <div style={{
                        background: 'rgba(255,165,0,0.08)',
                        border: '1px solid rgba(255,165,0,0.3)',
                        padding: '8px 12px',
                        marginBottom: 10,
                        fontSize: 11,
                        color: '#ffa500',
                      }}>
                        ⚠ SUSPICIOUS LINK DETECTED: <span style={{ wordBreak: 'break-all' }}>{email.phishingUrl}</span>
                      </div>
                    )}
                    <pre style={{
                      color: 'rgba(0,255,65,0.82)',
                      fontSize: 12,
                      fontFamily: 'monospace',
                      whiteSpace: 'pre-wrap',
                      lineHeight: 1.7,
                      margin: 0,
                    }}>
                      {email.body}
                    </pre>
                  </>
                )}
              </div>

              {/* Actions */}
              {!reported && (
                <div style={{
                  padding: '8px 14px',
                  borderTop: '1px solid rgba(0,255,65,0.15)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                }}>
                  <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleCheckDomain}>
                    VERIFY SENDER
                  </button>
                  <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleCheckHeaders}>
                    {showHeaders ? 'HIDE HEADERS' : 'CHECK HEADERS'}
                  </button>
                  {email.phishingUrl && (
                    <button
                      className="cyber-btn"
                      style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }}
                      onClick={() => {
                        const obj = currentLevel.objectives.find(o => o.stepId === 'inspectLink');
                        if (obj && !completedObjectives.has(obj.id)) {
                          performStep('inspectLink', true, obj.id);
                          addFeedback(`Link analysis: "${email.phishingUrl}" — MALICIOUS domain confirmed!`, 'error');
                        }
                      }}
                    >
                      INSPECT LINK
                    </button>
                  )}
                  <button className="cyber-btn cyber-btn-red" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleReport}>
                    🚫 REPORT & QUARANTINE
                  </button>
                  {currentLevel.id === 2 && (
                    <button className="cyber-btn" style={{ fontSize: 10, padding: '5px 12px', letterSpacing: 1 }} onClick={handleFileReport}>
                      FILE INCIDENT REPORT
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ToolWindow>
  );
}
