import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

const BINARY_CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ';
const BOOT_MESSAGES = [
  'Initializing System...',
  'Loading Security Protocols...',
  'Establishing Secure Connection...',
  'Accessing CyberVerse...',
  'Loading Secure Environment...',
  'Verifying Identity...',
  'System Ready.',
];

interface BinaryColumn {
  id: number;
  x: number;
  chars: string[];
  speed: number;
  opacity: number;
}

export function IntroScreen() {
  const setPhase = useGameStore(s => s.setPhase);
  const [columns, setColumns] = useState<BinaryColumn[]>([]);
  const [bootIndex, setBootIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [showTitle, setShowTitle] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const bootDone = useRef(false);

  // Generate matrix rain columns
  useEffect(() => {
    const cols: BinaryColumn[] = [];
    const numCols = Math.floor(window.innerWidth / 20);
    for (let i = 0; i < numCols; i++) {
      cols.push({
        id: i,
        x: i * 20,
        chars: Array.from({ length: Math.floor(Math.random() * 15) + 5 }, () =>
          BINARY_CHARS[Math.floor(Math.random() * BINARY_CHARS.length)]
        ),
        speed: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }
    setColumns(cols);
  }, []);

  // Boot sequence typing effect
  useEffect(() => {
    if (bootDone.current) return;
    if (bootIndex >= BOOT_MESSAGES.length) {
      bootDone.current = true;
      setTimeout(() => {
        setGlitching(true);
        setTimeout(() => {
          setGlitching(false);
          setShowTitle(true);
          setTimeout(() => setShowButton(true), 1500);
        }, 600);
      }, 400);
      return;
    }

    const msg = BOOT_MESSAGES[bootIndex];
    let charIdx = 0;
    setDisplayedText('');

    const typeInterval = setInterval(() => {
      charIdx++;
      setDisplayedText(msg.substring(0, charIdx));
      if (charIdx >= msg.length) {
        clearInterval(typeInterval);
        setTimeout(() => setBootIndex(prev => prev + 1), 300);
      }
    }, 40);

    return () => clearInterval(typeInterval);
  }, [bootIndex]);

  return (
    <div className="intro-overlay scanlines cyber-grid" style={{ background: '#000' }}>
      {/* Matrix rain */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {columns.map(col => (
          <div
            key={col.id}
            style={{
              position: 'absolute',
              left: col.x,
              top: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              animation: `matrixRain ${col.speed * 4}s linear infinite`,
              opacity: col.opacity,
              color: '#00ff41',
              fontSize: 14,
              fontFamily: 'monospace',
              animationDelay: `${Math.random() * 3}s`,
            }}
          >
            {col.chars.map((char, i) => (
              <span key={i} style={{ opacity: 1 - (i / col.chars.length) * 0.8 }}>{char}</span>
            ))}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-8 px-4 text-center">
        {!showTitle ? (
          <div className="space-y-3" style={{ minHeight: 200 }}>
            {BOOT_MESSAGES.slice(0, bootIndex).map((msg, i) => (
              <div
                key={i}
                className="text-sm"
                style={{ color: '#00ff41', opacity: 0.6, fontFamily: 'monospace' }}
              >
                <span style={{ color: '#00ff41', marginRight: 8 }}>{'>'}</span>
                {msg}
                <span style={{ color: '#00ff41', marginLeft: 4 }}>✓</span>
              </div>
            ))}
            {bootIndex < BOOT_MESSAGES.length && (
              <div
                className="text-sm cursor-blink"
                style={{ color: '#00ff41', fontFamily: 'monospace' }}
              >
                <span style={{ marginRight: 8 }}>{'>'}</span>
                {displayedText}
              </div>
            )}
          </div>
        ) : (
          <div className={`space-y-6 fade-in ${glitching ? 'glitch-text' : ''}`}>
            {/* Scanning line */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: 2,
              background: 'linear-gradient(90deg, transparent, #00ff41, transparent)',
              animation: 'scanline 2s ease-in-out infinite',
              opacity: 0.6,
            }} />

            <div>
              <h1
                className="neon-pulse"
                style={{
                  fontSize: 'clamp(48px, 10vw, 100px)',
                  fontWeight: 900,
                  color: '#00ff41',
                  letterSpacing: 12,
                  fontFamily: 'monospace',
                  lineHeight: 1,
                  textShadow: '0 0 30px #00ff41, 0 0 60px #00ff41, 0 0 100px #00ff41',
                }}
              >
                CYBERVERSE
              </h1>
              <div
                style={{
                  width: '100%',
                  height: 1,
                  background: '#00ff41',
                  boxShadow: '0 0 10px #00ff41',
                  marginTop: 8,
                  marginBottom: 8,
                  animation: 'neon-pulse 2s ease-in-out infinite',
                }}
              />
              <p
                style={{
                  color: '#00ff41',
                  fontSize: 'clamp(12px, 2vw, 18px)',
                  letterSpacing: 4,
                  opacity: 0.9,
                  fontFamily: 'monospace',
                }}
              >
                "Enter the world where security decides survival."
              </p>
            </div>

            {showButton && (
              <div className="fade-in">
                <button
                  className="cyber-btn"
                  style={{
                    padding: '14px 48px',
                    fontSize: '1.1rem',
                    letterSpacing: 6,
                    fontWeight: 700,
                  }}
                  onClick={() => setPhase('story')}
                >
                  START GAME
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Corner decorations */}
      <div style={{ position: 'absolute', top: 20, left: 20, color: '#00ff41', opacity: 0.3, fontSize: 10, fontFamily: 'monospace' }}>
        SYS://CYBERVERSE_v2.0{'\n'}
        CLASSIFIED
      </div>
      <div style={{ position: 'absolute', top: 20, right: 20, color: '#00ff41', opacity: 0.3, fontSize: 10, fontFamily: 'monospace', textAlign: 'right' }}>
        STATUS: ONLINE{'\n'}
        THREAT_LVL: HIGH
      </div>
      <div style={{ position: 'absolute', bottom: 20, left: 20, color: '#00ff41', opacity: 0.2, fontSize: 10, fontFamily: 'monospace' }}>
        © CYBERVERSE SECURITY DIVISION
      </div>
    </div>
  );
}
