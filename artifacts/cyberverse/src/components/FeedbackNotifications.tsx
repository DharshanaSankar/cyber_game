import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export function FeedbackNotifications() {
  const feedbackMessages = useGameStore(s => s.feedbackMessages);

  return (
    <div style={{
      position: 'fixed',
      top: 80,
      right: 20,
      zIndex: 50000,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      pointerEvents: 'none',
      maxWidth: 320,
    }}>
      {feedbackMessages.map(msg => (
        <div
          key={msg.id}
          className={`feedback-popup feedback-${msg.type}`}
          style={{ pointerEvents: 'all' }}
        >
          <div style={{ fontSize: 12, fontFamily: 'monospace' }}>
            {msg.type === 'success' && '✓ '}
            {msg.type === 'error' && '✗ '}
            {msg.type === 'warning' && '⚠ '}
            {msg.type === 'info' && 'ℹ '}
            {msg.message}
          </div>
        </div>
      ))}
    </div>
  );
}
