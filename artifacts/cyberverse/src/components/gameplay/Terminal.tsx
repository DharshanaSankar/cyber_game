import { useState, useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const COMMAND_RESPONSES: Record<string, (args: string[], state: ReturnType<typeof useGameStore.getState>) => { lines: string[]; stepId?: string; good?: boolean }> = {
  help: () => ({
    lines: [
      '╔══════════════════════════════════════╗',
      '║        CYBERVERSE TERMINAL v2.0      ║',
      '╚══════════════════════════════════════╝',
      '',
      'Available commands:',
      '  help              - Show this help',
      '  scan              - Scan for threats',
      '  scan [file]       - Scan specific file',
      '  delete [file]     - Delete a file',
      '  quarantine [file] - Quarantine a file',
      '  block [ip]        - Block an IP address',
      '  logs              - Show system logs',
      '  status            - System status',
      '  ps                - List running processes',
      '  netstat           - Network connections',
      '  secure            - Apply security hardening',
      '  clear             - Clear terminal',
    ],
  }),

  scan: (args, state) => {
    const level = state.currentLevel;
    const hasStep = level?.correctSteps.some(s => s.includes('scan') || s.includes('Scan'));
    return {
      lines: [
        '[SCANNER] Initializing scan engine...',
        '[SCANNER] Loading threat definitions v2024.12.1...',
        '[SCANNER] Scanning ' + (args[0] || 'system') + '...',
        '[SCANNER] ░░░░░░░░░░░░░░░░░░░░ 100%',
        '',
        hasStep
          ? '[SCANNER] ALERT: 3 threats detected'
          : '[SCANNER] No immediate threats in selected target',
        '[SCANNER] Scan complete. ' + (hasStep ? 'Action required.' : 'System clean.'),
      ],
      stepId: hasStep ? 'runScan' : undefined,
      good: hasStep,
    };
  },

  delete: (args) => ({
    lines: [
      `[DELETE] Attempting to delete: ${args[0] || '[no file specified]'}`,
      args[0]
        ? `[DELETE] WARNING: Deleting without quarantine loses forensic evidence`
        : '[DELETE] Usage: delete [filename]',
      args[0] ? `[DELETE] File removed from system.` : '',
    ],
    stepId: args[0] ? 'deleteFiles' : undefined,
    good: !!args[0],
  }),

  quarantine: (args) => ({
    lines: [
      `[QUARANTINE] Isolating: ${args[0] || '[no file specified]'}`,
      args[0]
        ? `[QUARANTINE] Moving to secure vault...`
        : '[QUARANTINE] Usage: quarantine [filename]',
      args[0] ? '[QUARANTINE] File quarantined successfully. Evidence preserved.' : '',
    ],
    stepId: args[0] ? 'quarantineFiles' : undefined,
    good: !!args[0],
  }),

  block: (args) => ({
    lines: [
      `[FIREWALL] Processing block request: ${args[0] || '[no IP specified]'}`,
      args[0]
        ? `[FIREWALL] Adding rule: DENY ALL FROM ${args[0]}`
        : '[FIREWALL] Usage: block [ip_address]',
      args[0] ? `[FIREWALL] IP ${args[0]} blocked successfully.` : '',
      args[0] ? '[FIREWALL] Rule added to persistent blocklist.' : '',
    ],
    stepId: args[0] ? 'blockIPs' : undefined,
    good: !!args[0],
  }),

  logs: () => ({
    lines: [
      '[LOG] ============ SYSTEM EVENT LOG ============',
      `[LOG] ${new Date().toISOString()} - System boot complete`,
      `[LOG] ${new Date(Date.now() - 3600000).toISOString()} - Failed login attempt from 192.168.1.105`,
      `[LOG] ${new Date(Date.now() - 7200000).toISOString()} - Unusual outbound connection detected`,
      `[LOG] ${new Date(Date.now() - 10800000).toISOString()} - File modified: C:\\Windows\\System32\\suspicious.dll`,
      `[LOG] ${new Date(Date.now() - 14400000).toISOString()} - Registry modification detected`,
      '[LOG] ==========================================',
    ],
    stepId: 'openLogs',
    good: true,
  }),

  status: () => ({
    lines: [
      '[STATUS] ========= SYSTEM STATUS =========',
      '[STATUS] CPU Usage:    23%',
      '[STATUS] Memory:       4.2GB / 16GB',
      '[STATUS] Disk:         234GB / 512GB',
      '[STATUS] Network:      ACTIVE',
      '[STATUS] Firewall:     ENABLED',
      '[STATUS] AV Engine:    RUNNING',
      '[STATUS] Last Scan:    3h 42m ago',
      '[STATUS] Threats:      PENDING REVIEW',
      '[STATUS] ===================================',
    ],
  }),

  ps: () => ({
    lines: [
      '[PROCESS] PID   NAME                    CPU   MEM',
      '[PROCESS] 1     System                  0.1%  12MB',
      '[PROCESS] 412   svchost.exe             0.3%  45MB',
      '[PROCESS] 892   chrome.exe              2.1%  312MB',
      '[PROCESS] 1204  suspicious.exe          8.4%  87MB  ← ALERT',
      '[PROCESS] 1337  totally_safe.exe        0.1%  22MB  ← ALERT',
      '[PROCESS] 2048  explorer.exe            0.2%  78MB',
    ],
    stepId: 'reviewProcesses',
    good: true,
  }),

  netstat: () => ({
    lines: [
      '[NETSTAT] Active Connections:',
      '[NETSTAT] Proto  Local Address     Foreign Address     State',
      '[NETSTAT] TCP    0.0.0.0:445       0.0.0.0:0           LISTENING',
      '[NETSTAT] TCP    10.0.0.15:52341   185.220.101.47:443  ESTABLISHED ← SUSPICIOUS',
      '[NETSTAT] TCP    10.0.0.15:52387   78.46.207.99:4444   ESTABLISHED ← C2 SERVER',
      '[NETSTAT] TCP    10.0.0.15:80      0.0.0.0:0           LISTENING',
    ],
    stepId: 'checkConnections',
    good: true,
  }),

  secure: (_, state) => {
    const level = state.currentLevel;
    const hasStep = level?.correctSteps.some(s => s.includes('secure') || s.includes('harden') || s.includes('enforce'));
    return {
      lines: [
        '[SECURE] Applying security hardening...',
        '[SECURE] Disabling unnecessary services...',
        '[SECURE] Enabling Windows Defender...',
        '[SECURE] Updating firewall rules...',
        '[SECURE] Enforcing password policies...',
        '[SECURE] Enabling audit logging...',
        hasStep ? '[SECURE] Security hardening complete.' : '[SECURE] Hardening applied (no pending requirements).',
      ],
      stepId: hasStep ? 'enforcePolicy' : undefined,
      good: hasStep,
    };
  },

  clear: () => ({ lines: [] }),
};

export function Terminal() {
  const { terminalHistory, addTerminalLine, clearTerminal, performStep, addFeedback, currentLevel } = useGameStore();
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    addTerminalLine(`analyst@cyberverse:~$ ${trimmed}`);
    setCommandHistory(prev => [trimmed, ...prev]);
    setHistoryIdx(-1);

    const [command, ...args] = trimmed.toLowerCase().split(' ');

    if (command === 'clear') {
      clearTerminal();
      setInput('');
      return;
    }

    const handler = COMMAND_RESPONSES[command];
    if (handler) {
      const state = useGameStore.getState();
      const result = handler(args, state);
      result.lines.forEach(line => addTerminalLine(line));

      if (result.stepId && currentLevel) {
        const step = currentLevel.correctSteps.find(s => s === result.stepId);
        if (step) {
          const obj = currentLevel.objectives.find(o => o.stepId === result.stepId);
          if (obj && !useGameStore.getState().completedObjectives.has(obj.id)) {
            performStep(result.stepId, true, obj.id);
            addFeedback(`Objective completed: ${obj.label}`, 'success');
          }
        }
      }
    } else {
      addTerminalLine(`bash: ${command}: command not found. Type 'help' for commands.`);
    }

    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIdx = Math.min(historyIdx + 1, commandHistory.length - 1);
        setHistoryIdx(newIdx);
        setInput(commandHistory[newIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIdx = Math.max(historyIdx - 1, -1);
      setHistoryIdx(newIdx);
      setInput(newIdx === -1 ? '' : commandHistory[newIdx]);
    }
  };

  return (
    <ToolWindow
      id="terminal"
      title="TERMINAL — analyst@cyberverse"
      icon="💻"
      defaultPosition={{ x: 120, y: 130 }}
      defaultWidth={580}
      defaultHeight={400}
    >
      <div
        className="terminal-window"
        style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '10px 12px' }}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Output */}
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 8 }}>
          {terminalHistory.map((line, i) => (
            <div
              key={i}
              style={{
                color: line.includes('analyst@') ? '#00ff41' : line.includes('ALERT') || line.includes('ERROR') ? '#ff6600' : 'rgba(0,255,65,0.7)',
                fontSize: 12,
                fontFamily: 'monospace',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              {line}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid rgba(0,255,65,0.2)', paddingTop: 8 }}>
          <span style={{ color: '#00ff41', fontSize: 12, fontFamily: 'monospace', flexShrink: 0 }}>
            analyst@cyberverse:~$
          </span>
          <input
            ref={inputRef}
            className="terminal-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            spellCheck={false}
            style={{ fontSize: 12 }}
            placeholder="type a command..."
          />
        </div>
      </div>
    </ToolWindow>
  );
}
