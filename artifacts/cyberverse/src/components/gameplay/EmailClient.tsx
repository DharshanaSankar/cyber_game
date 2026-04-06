import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const phishingEmail = {
  from: 'it-support@c0mpany-secure.net',
  to: 'employee@company.com',
  subject: 'URGENT: Account Security Verification Required',
  date: 'Today, 9:14 AM',
  body: `Dear Valued Employee,

Our security systems have detected suspicious activity on your account. 
To prevent unauthorized access, you MUST verify your credentials immediately.

⚠️ CLICK HERE TO VERIFY: http://company-login.secure-verify.ru/auth

Failure to verify within 2 hours will result in account suspension.

This is an automated security alert. Do not reply to this email.

Best regards,
IT Security Team
Company IT Support`,
};

const spearPhishEmail = {
  from: 'james.morrison@boarrd-member.com',
  to: 'ceo@company.com',
  subject: 'RE: Q4 Board Meeting - Urgent Wire Transfer',
  date: 'Today, 11:47 AM',
  body: `Hi Sarah,

Following up on our discussion at last week's board meeting regarding the 
Meridian acquisition. Legal has finalized the terms and we need to move 
the initial deposit of $340,000 today to secure the deal.

Please wire to:
Bank: First International Bank
Account: 7749-2831-0056
Routing: 082736451

This needs to happen before 3PM EST. Please confirm when done.

Best,
James Morrison
Board Member`,
};

function getEmailForLevel(levelId: number) {
  if (levelId === 1) return phishingEmail;
  if (levelId === 2) return spearPhishEmail;
  return phishingEmail;
}

export function EmailClient() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [opened, setOpened] = useState(false);
  const [reported, setReported] = useState(false);
  const [blocked, setBlocked] = useState(false);

  if (!currentLevel) return null;
  const email = getEmailForLevel(currentLevel.id);

  const handleOpen = () => {
    setOpened(true);
    const obj = currentLevel.objectives.find(o => o.stepId === 'openEmail');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('openEmail', true, obj.id);
      addFeedback('Email opened. Analyze the sender carefully!', 'info');
    }
  };

  const handleCheckDomain = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'checkDomain' || o.stepId === 'verifyIdentity');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep(obj.stepId, true, obj.id);
      addFeedback(`SUSPICIOUS: Sender domain "${email.from.split('@')[1]}" does not match official company domain!`, 'warning');
    } else if (!obj) {
      addFeedback('Always verify sender domains for suspicious characters or typos.', 'info');
    }
  };

  const handleCheckHeaders = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'checkHeaders');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('checkHeaders', true, obj.id);
      addFeedback('Email headers reveal SPF failure — this email is spoofed!', 'warning');
    }
  };

  const handleReport = () => {
    const stepId = currentLevel.objectives.find(o => o.stepId === 'reportEmail' || o.stepId === 'blockSender');
    if (stepId && !completedObjectives.has(stepId.id)) {
      setReported(true);
      performStep(stepId.stepId, true, stepId.id);
      addFeedback('Email reported to security team and quarantined!', 'success');
    }
  };

  const handleFileReport = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'fileReport');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('fileReport', true, obj.id);
      addFeedback('Incident report filed. Security team notified.', 'success');
    }
  };

  return (
    <ToolWindow
      id="email"
      title="EMAIL CLIENT — Secure Mail v3.1"
      icon="📧"
      defaultPosition={{ x: 80, y: 90 }}
      defaultWidth={560}
      defaultHeight={480}
    >
      <div style={{ display: 'flex', height: '100%', fontFamily: 'monospace' }}>
        {/* Sidebar */}
        <div style={{ width: 150, borderRight: '1px solid rgba(0,255,65,0.2)', padding: '10px 0', flexShrink: 0 }}>
          <div style={{ padding: '6px 12px', fontSize: 11, color: 'rgba(0,255,65,0.4)', letterSpacing: 2 }}>INBOX</div>
          <div
            onClick={handleOpen}
            style={{
              padding: '8px 12px',
              cursor: 'pointer',
              background: opened ? 'rgba(0,255,65,0.08)' : 'rgba(255,165,0,0.08)',
              borderLeft: opened ? '2px solid rgba(0,255,65,0.4)' : '2px solid #ffa500',
              marginBottom: 4,
            }}
          >
            <div style={{ color: opened ? 'rgba(0,255,65,0.6)' : '#ffa500', fontSize: 11, fontWeight: 700 }}>
              {!opened && '● '}{email.from.split('@')[0]}
            </div>
            <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10, marginTop: 2 }}>
              {email.subject.substring(0, 20)}...
            </div>
          </div>
        </div>

        {/* Email content */}
        <div style={{ flex: 1, padding: '14px', overflowY: 'auto' }}>
          {!opened ? (
            <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 13, textAlign: 'center', marginTop: 40 }}>
              Select an email to view
            </div>
          ) : (
            <>
              <div style={{ borderBottom: '1px solid rgba(0,255,65,0.2)', paddingBottom: 12, marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#00ff41', marginBottom: 8 }}>{email.subject}</div>
                <div style={{ fontSize: 11, color: 'rgba(0,255,65,0.6)' }}>
                  <span style={{ color: email.from.includes('secure') || email.from.includes('boarrd') ? '#ffa500' : 'rgba(0,255,65,0.6)' }}>
                    FROM: {email.from}
                  </span>
                  <br />
                  TO: {email.to}
                  <br />
                  DATE: {email.date}
                </div>
              </div>

              <pre style={{
                color: 'rgba(0,255,65,0.8)',
                fontSize: 12,
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.6,
                marginBottom: 16,
              }}>
                {reported ? '[THIS EMAIL HAS BEEN QUARANTINED]' : email.body}
              </pre>

              {/* Action buttons */}
              {!reported && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, borderTop: '1px solid rgba(0,255,65,0.2)', paddingTop: 12 }}>
                  <button
                    className="cyber-btn"
                    style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }}
                    onClick={handleCheckDomain}
                  >
                    VERIFY SENDER
                  </button>
                  <button
                    className="cyber-btn"
                    style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }}
                    onClick={handleCheckHeaders}
                  >
                    CHECK HEADERS
                  </button>
                  <button
                    className="cyber-btn cyber-btn-red"
                    style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }}
                    onClick={handleReport}
                  >
                    REPORT PHISHING
                  </button>
                  {currentLevel.id === 2 && (
                    <button
                      className="cyber-btn"
                      style={{ fontSize: 11, padding: '6px 14px', letterSpacing: 1 }}
                      onClick={handleFileReport}
                    >
                      FILE REPORT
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
