import { useState, useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent } from '../../data/levelContent';

type CommandFn = (args: string[], state: ReturnType<typeof useGameStore.getState>) => { lines: string[]; stepId?: string; good?: boolean };

function getNetstatLines(levelId: number): string[] {
  const content = levelContent[levelId];
  const conns = content?.connections?.slice(0, 5) ?? [];
  if (conns.length === 0) {
    return [
      '[NETSTAT] Active Connections:',
      '[NETSTAT] Proto  Local Address          Foreign Address          State',
      '[NETSTAT] TCP    10.0.0.5:53342        8.8.8.8:53               ESTABLISHED',
      '[NETSTAT] TCP    10.0.0.5:443          172.217.1.1:443          ESTABLISHED',
    ];
  }
  return [
    '[NETSTAT] Active Connections:',
    '[NETSTAT] Proto  Local Address          Foreign Address          State',
    ...conns.map(c =>
      `[NETSTAT] ${c.proto.padEnd(6)} ${c.src.padEnd(22)} ${c.dst}:${c.port}`.padEnd(55) +
      ` ${c.status}${c.suspicious ? ' ← ⚠ SUSPICIOUS' : ''}`
    ),
  ];
}

function getPsLines(levelId: number): string[] {
  const content = levelContent[levelId];
  const threats = content?.threats ?? [];
  const baseProcs = [
    '[PROC] PID    NAME                     CPU    MEM',
    '[PROC] 4      System                   0.1%   12MB',
    '[PROC] 412    svchost.exe              0.3%   45MB',
    '[PROC] 892    chrome.exe               2.1%   312MB',
    '[PROC] 2048   explorer.exe             0.2%   78MB',
  ];
  const threatProcs = threats.slice(0, 3).map((t, i) =>
    `[PROC] ${(1337 + i).toString().padEnd(6)} ${t.name.padEnd(24)} ${(8 + i * 4.2).toFixed(1)}%   ${(t.threat.length * 2 + 50)}MB  ← ⚠ ${t.risk}`
  );
  return [...baseProcs, ...threatProcs];
}

function getScanLines(levelId: number, target: string): string[] {
  const content = levelContent[levelId];
  const threats = content?.threats ?? [];
  const lines = [
    '[SCANNER] Initializing threat detection engine...',
    '[SCANNER] Loading signature database v2024.12.01...',
    `[SCANNER] Target: ${target || 'full system'}`,
    '[SCANNER] Scanning ░░░░░░░░░░░░░░░░░░░░ 100%',
    `[SCANNER] Files scanned: ${Math.floor(Math.random() * 50000 + 30000).toLocaleString()}`,
    '',
  ];
  if (threats.length > 0) {
    lines.push(`[SCANNER] ⚠ THREATS DETECTED: ${threats.length}`);
    threats.forEach(t => {
      lines.push(`[SCANNER]   → ${t.risk} | ${t.threat}`);
      lines.push(`[SCANNER]     Path: ${t.path}${t.name}`);
    });
    lines.push('[SCANNER] Immediate action required.');
  } else {
    lines.push('[SCANNER] No threats found in target area.');
    lines.push('[SCANNER] System appears clean for this scan target.');
  }
  return lines;
}

function getLogsLines(levelId: number): string[] {
  const content = levelContent[levelId];
  const logs = content?.logs ?? [];
  if (logs.length === 0) {
    return [
      '[LOG] ============ SYSTEM EVENT LOG ============',
      `[LOG] ${new Date().toISOString()} — System operational`,
      `[LOG] ${new Date(Date.now() - 3600000).toISOString()} — Routine monitoring check`,
      '[LOG] ==========================================',
    ];
  }
  return [
    '[LOG] ============ SECURITY EVENT LOG ============',
    ...logs.map(e => `[LOG] ${e.time.padEnd(12)} [${e.level}] ${e.type}: ${e.message}`),
    '[LOG] =============================================',
  ];
}

const COMMANDS: Record<string, CommandFn> = {
  help: () => ({
    lines: [
      '╔══════════════════════════════════════╗',
      '║    CYBERVERSE ANALYST TERMINAL v3    ║',
      '╚══════════════════════════════════════╝',
      '',
      'Core Commands:',
      '  scan [target]     — Scan system or file for threats',
      '  ps                — List running processes',
      '  netstat           — Show network connections',
      '  logs              — Show security event log',
      '  status            — Full system health report',
      '',
      'Action Commands:',
      '  quarantine [file] — Quarantine a suspicious file',
      '  delete [file]     — Delete a file (quarantine first!)',
      '  block [ip]        — Block an IP at firewall',
      '  isolate [host]    — Network-isolate a compromised host',
      '  secure            — Apply security hardening',
      '  clear             — Clear terminal output',
      '',
      'Tip: Always quarantine before deleting to preserve evidence.',
    ],
  }),

  scan: (args, state) => ({
    lines: getScanLines(state.currentLevel?.id ?? 1, args[0] ?? ''),
    stepId: 'runScan',
    good: (state.currentLevel ? levelContent[state.currentLevel.id]?.threats?.length ?? 0 : 0) > 0,
  }),

  ps: (_, state) => ({
    lines: getPsLines(state.currentLevel?.id ?? 1),
    stepId: 'reviewProcesses',
    good: true,
  }),

  netstat: (_, state) => ({
    lines: getNetstatLines(state.currentLevel?.id ?? 1),
    stepId: 'checkConnections',
    good: true,
  }),

  logs: (_, state) => ({
    lines: getLogsLines(state.currentLevel?.id ?? 1),
    stepId: 'openLogs',
    good: true,
  }),

  status: () => ({
    lines: [
      '[STATUS] ═══════════ SYSTEM STATUS ═══════════',
      `[STATUS] CPU Usage:    ${(Math.random() * 40 + 20).toFixed(1)}%`,
      `[STATUS] Memory:       ${(Math.random() * 4 + 8).toFixed(1)}GB / 32GB`,
      '[STATUS] Disk:         847GB / 2TB',
      '[STATUS] Network:      ACTIVE',
      '[STATUS] Firewall:     ENABLED',
      '[STATUS] AV Engine:    RUNNING',
      '[STATUS] Last Scan:    3h 42m ago',
      '[STATUS] Threats:      ⚠ PENDING REVIEW',
      '[STATUS] ═════════════════════════════════════',
    ],
  }),

  quarantine: (args) => ({
    lines: [
      `[QUARANTINE] Isolating: ${args[0] || '[no file specified]'}`,
      args[0] ? '[QUARANTINE] Computing SHA256 hash for evidence integrity...' : '[QUARANTINE] Usage: quarantine [filename]',
      args[0] ? '[QUARANTINE] Moving to encrypted vault at C:\\Quarantine\\' : '',
      args[0] ? '[QUARANTINE] ✓ File quarantined. Evidence preserved.' : '',
    ].filter(Boolean),
    stepId: args[0] ? 'quarantineFiles' : undefined,
    good: !!args[0],
  }),

  delete: (args) => ({
    lines: [
      `[DELETE] Target: ${args[0] || '[no file specified]'}`,
      args[0] ? '[DELETE] ⚠ Deleting without quarantine loses forensic evidence!' : '[DELETE] Usage: delete [filename]',
      args[0] ? '[DELETE] Removing file from filesystem...' : '',
      args[0] ? '[DELETE] ✓ File deleted.' : '',
    ].filter(Boolean),
    stepId: args[0] ? 'deleteFiles' : undefined,
    good: !!args[0],
  }),

  block: (args) => ({
    lines: [
      `[FIREWALL] Block request: ${args[0] || '[no IP specified]'}`,
      args[0] ? `[FIREWALL] Adding rule: DENY ALL from ${args[0]}` : '[FIREWALL] Usage: block [ip_address]',
      args[0] ? '[FIREWALL] Updating iptables / pf ruleset...' : '',
      args[0] ? `[FIREWALL] ✓ ${args[0]} blocked. Rule added to persistent blocklist.` : '',
    ].filter(Boolean),
    stepId: args[0] ? 'blockIPs' : undefined,
    good: !!args[0],
  }),

  isolate: (args) => ({
    lines: [
      `[ISOLATE] Target host: ${args[0] || '[no host specified]'}`,
      args[0] ? '[ISOLATE] Applying VLAN isolation policy...' : '[ISOLATE] Usage: isolate [hostname/ip]',
      args[0] ? '[ISOLATE] Cutting inbound/outbound connections...' : '',
      args[0] ? `[ISOLATE] ✓ ${args[0]} isolated from main network. Contained.` : '',
    ].filter(Boolean),
    stepId: args[0] ? 'isolateHost' : undefined,
    good: !!args[0],
  }),

  secure: (_, state) => {
    const has = state.currentLevel?.correctSteps.some(s => s.includes('secure') || s.includes('harden') || s.includes('enforce'));
    return {
      lines: [
        '[SECURE] Applying security hardening profile...',
        '[SECURE] ✓ Disabling unnecessary services (FTP, Telnet, SNMP)',
        '[SECURE] ✓ Enforcing strong password policy (min 16 chars, MFA)',
        '[SECURE] ✓ Enabling Windows Defender / ClamAV',
        '[SECURE] ✓ Configuring firewall — deny-all default policy',
        '[SECURE] ✓ Enabling full audit logging (Windows Event / auditd)',
        '[SECURE] ✓ Applying CIS Level 2 benchmark',
        has ? '[SECURE] ✓ Security hardening complete!' : '[SECURE] Hardening applied (no pending requirements).',
      ],
      stepId: has ? 'enforcePolicy' : undefined,
      good: !!has,
    };
  },

  clear: () => ({ lines: [] }),
};

export function Terminal() {
  const { terminalHistory, addTerminalLine, clearTerminal, performStep, addFeedback, currentLevel, completedObjectives } = useGameStore();
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    addTerminalLine(`analyst@cyberverse:~$ ${trimmed}`);
    setCmdHistory(prev => [trimmed, ...prev]);
    setHistIdx(-1);

    const [command, ...args] = trimmed.toLowerCase().split(' ');

    if (command === 'clear') {
      clearTerminal();
      setInput('');
      return;
    }

    const handler = COMMANDS[command];
    if (handler) {
      const state = useGameStore.getState();
      const result = handler(args, state);
      result.lines.forEach(line => addTerminalLine(line));

      if (result.stepId && currentLevel) {
        const obj = currentLevel.objectives.find(o => o.stepId === result.stepId);
        if (obj && !completedObjectives.has(obj.id)) {
          performStep(result.stepId, true, obj.id);
          addFeedback(`✓ Objective: ${obj.label}`, 'success');
        }
      }
    } else {
      addTerminalLine(`bash: ${command}: command not found. Type 'help' for available commands.`);
    }

    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = Math.min(histIdx + 1, cmdHistory.length - 1);
      setHistIdx(idx);
      if (cmdHistory[idx]) setInput(cmdHistory[idx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const idx = Math.max(histIdx - 1, -1);
      setHistIdx(idx);
      setInput(idx === -1 ? '' : cmdHistory[idx]);
    }
  };

  const lineColor = (line: string) => {
    if (line.startsWith('analyst@')) return '#00ff41';
    if (line.includes('CRITICAL') || line.includes('✗') || line.includes('RANSOMWARE') || line.includes('🚨')) return '#ff4444';
    if (line.includes('ALERT') || line.includes('⚠') || line.includes('SUSPICIOUS') || line.includes('WARNING')) return '#ffa500';
    if (line.includes('✓') || line.includes('SUCCESS')) return '#00ff41';
    if (line.includes('[SCANNER]') || line.includes('[FIREWALL]') || line.includes('[QUARANTINE]') || line.includes('[NETSTAT]')) return 'rgba(0,255,65,0.75)';
    return 'rgba(0,255,65,0.65)';
  };

  return (
    <ToolWindow
      id="terminal"
      title="TERMINAL — analyst@cyberverse:~"
      icon="💻"
      defaultPosition={{ x: 120, y: 130 }}
      defaultWidth={600}
      defaultHeight={420}
    >
      <div
        className="terminal-window"
        style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '10px 12px' }}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Output */}
        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 8 }}>
          {terminalHistory.length === 0 && (
            <div style={{ color: 'rgba(0,255,65,0.35)', fontSize: 11, marginBottom: 8 }}>
              CyberVerse Security Terminal v3.0 — Type 'help' for commands
            </div>
          )}
          {terminalHistory.map((line, i) => (
            <div
              key={i}
              style={{
                color: lineColor(line),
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
