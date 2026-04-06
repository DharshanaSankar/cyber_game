import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';
import { levelContent, FileEntry } from '../../data/levelContent';

const ICON_MAP: Record<string, string> = {
  exe: '⚙️', dll: '📦', txt: '📄', xlsx: '📊', pdf: '📕',
  zip: '🗜️', sql: '🗃️', bat: '📜', ps1: '📜', docx: '📝',
  csv: '📊', LOCKED: '🔒',
};

export function FileExplorer() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [selectedFile, setSelectedFile] = useState<FileEntry | null>(null);
  const [quarantinedFiles, setQuarantinedFiles] = useState<Set<string>>(new Set());
  const [deletedFiles, setDeletedFiles] = useState<Set<string>>(new Set());
  const [preserved, setPreserved] = useState<Set<string>>(new Set());

  if (!currentLevel) return null;
  const content = levelContent[currentLevel.id];

  const files: FileEntry[] = content?.files ?? [
    { name: 'system_logs.txt', type: 'txt', size: '12KB', modified: '1d ago', path: 'C:\\Logs\\', suspicious: false },
    { name: 'user_data.xlsx', type: 'xlsx', size: '234KB', modified: '3d ago', path: 'C:\\Documents\\', suspicious: false },
  ];

  const visibleFiles = files.filter(f => !deletedFiles.has(f.name));
  const riskColor = (f: FileEntry) => {
    if (f.threat?.toLowerCase().includes('critical') || f.threat?.toLowerCase().includes('ransomware')) return '#ff0000';
    if (f.suspicious) return '#ff6600';
    return 'rgba(0,255,65,0.7)';
  };

  const tryStep = (stepIds: string[], msg: string, type: 'success' | 'warning' | 'error' | 'info' = 'success') => {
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

  const handleSelectFile = (file: FileEntry) => {
    setSelectedFile(file);
    if (file.suspicious) {
      tryStep(
        ['reviewFiles', 'identifyPayload', 'identifyScope', 'inspectProcess', 'findEvidence', 'identifyThreat'],
        `Suspicious file identified: ${file.name} — ${file.threat ?? 'threat detected'}`,
        'warning'
      );
    }
  };

  const handleQuarantine = (file: FileEntry) => {
    const newQ = new Set(quarantinedFiles);
    newQ.add(file.name);
    setQuarantinedFiles(newQ);
    tryStep(
      ['quarantineFiles', 'quarantineMachines', 'removeSpyware', 'identifyPayload', 'isolateFile'],
      `${file.name} quarantined — isolated in secure vault. Evidence preserved.`,
      'success'
    );
  };

  const handleDelete = (file: FileEntry) => {
    if (file.suspicious && !quarantinedFiles.has(file.name) && !preserved.has(file.name)) {
      addFeedback('⚠ Quarantine or preserve the file first to protect forensic evidence!', 'warning');
      return;
    }
    const newDel = new Set(deletedFiles);
    newDel.add(file.name);
    setDeletedFiles(newDel);
    if (selectedFile?.name === file.name) setSelectedFile(null);
    const done = tryStep(
      ['deleteFiles', 'cleanMalware', 'removeFile'],
      `${file.name} permanently removed from system.`,
      'success'
    );
    if (!done) addFeedback(`${file.name} deleted.`, 'success');
  };

  const handlePreserve = (file: FileEntry) => {
    const newP = new Set(preserved);
    newP.add(file.name);
    setPreserved(newP);
    tryStep(
      ['preserveFiles', 'preserveEvidence', 'documentEvidence'],
      `${file.name} preserved as forensic evidence — hash computed and logged.`,
      'success'
    );
  };

  const handleRestoreBackup = () => {
    tryStep(
      ['recoverSystems', 'restoreBackup', 'restoreClean', 'restore'],
      'System restoration from clean backup initiated. Estimated: 45–90 minutes.',
      'success'
    );
  };

  const suspiciousCount = visibleFiles.filter(f => f.suspicious && !quarantinedFiles.has(f.name)).length;

  return (
    <ToolWindow
      id="fileExplorer"
      title="FILE EXPLORER — Forensic Browser v3"
      icon="📁"
      defaultPosition={{ x: 180, y: 100 }}
      defaultWidth={580}
      defaultHeight={450}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Stats + path */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 12px', borderBottom: '1px solid rgba(0,255,65,0.2)', background: 'rgba(0,255,65,0.02)' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>FILES: <span style={{ color: '#00ff41' }}>{visibleFiles.length}</span></span>
            {suspiciousCount > 0 && (
              <span style={{ color: 'rgba(255,102,0,0.7)', fontSize: 10 }}>THREATS: <span style={{ color: '#ff6600', fontWeight: 700 }}>{suspiciousCount}</span></span>
            )}
            <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>QUARANTINED: <span style={{ color: '#ffa500' }}>{quarantinedFiles.size}</span></span>
          </div>
          <span style={{ color: 'rgba(0,255,65,0.3)', fontSize: 10 }}>C:\\ (full system)</span>
        </div>

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* File list */}
          <div style={{ flex: 1, overflowY: 'auto', borderRight: '1px solid rgba(0,255,65,0.12)' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '20px 1fr 70px 70px 80px',
              gap: 4,
              padding: '4px 10px',
              fontSize: 8,
              color: 'rgba(0,255,65,0.35)',
              letterSpacing: 2,
              background: 'rgba(0,255,65,0.02)',
              borderBottom: '1px solid rgba(0,255,65,0.06)',
            }}>
              <span></span>
              <span>FILENAME</span>
              <span>SIZE</span>
              <span>MODIFIED</span>
              <span>STATUS</span>
            </div>
            {visibleFiles.map(file => {
              const isQ = quarantinedFiles.has(file.name);
              const isP = preserved.has(file.name);
              return (
                <div
                  key={file.name}
                  onClick={() => handleSelectFile(file)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '20px 1fr 70px 70px 80px',
                    gap: 4,
                    padding: '7px 10px',
                    cursor: 'pointer',
                    background: selectedFile?.name === file.name
                      ? 'rgba(0,255,65,0.08)'
                      : isQ ? 'rgba(255,165,0,0.04)'
                        : file.suspicious ? 'rgba(255,102,0,0.05)' : 'transparent',
                    borderLeft: `2px solid ${selectedFile?.name === file.name ? '#00ff41' : file.suspicious && !isQ ? 'rgba(255,102,0,0.5)' : 'transparent'}`,
                    borderBottom: '1px solid rgba(0,255,65,0.04)',
                    opacity: isQ ? 0.55 : 1,
                    transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontSize: 12 }}>{ICON_MAP[file.type] || '📄'}</span>
                  <span style={{
                    color: isQ ? 'rgba(0,255,65,0.4)' : riskColor(file),
                    fontSize: 11,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  }}>
                    {file.suspicious && !isQ && <span style={{ color: '#ff6600' }}>⚠ </span>}
                    {file.name}
                  </span>
                  <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>{file.size}</span>
                  <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>{file.modified}</span>
                  <span style={{
                    fontSize: 9,
                    color: isQ ? '#ffa500' : isP ? '#00ff41' : file.suspicious ? '#ff6600' : 'rgba(0,255,65,0.4)',
                  }}>
                    {isQ ? 'QUARANTINED' : isP ? 'PRESERVED' : file.suspicious ? 'SUSPICIOUS' : 'CLEAN'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Details pane */}
          {selectedFile && (
            <div style={{ width: 185, padding: '10px 12px', flexShrink: 0, overflowY: 'auto' }}>
              <div style={{ color: 'rgba(0,255,65,0.35)', fontSize: 9, letterSpacing: 2, marginBottom: 8 }}>FILE DETAILS</div>
              <div style={{ textAlign: 'center', fontSize: 28, marginBottom: 8 }}>{ICON_MAP[selectedFile.type] || '📄'}</div>
              <div style={{ color: '#00ff41', fontSize: 11, fontWeight: 700, marginBottom: 6, wordBreak: 'break-all', lineHeight: 1.3 }}>
                {selectedFile.name}
              </div>
              {[
                ['Path', selectedFile.path],
                ['Type', selectedFile.type.toUpperCase()],
                ['Size', selectedFile.size],
                ['Modified', selectedFile.modified],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', gap: 4, marginBottom: 3 }}>
                  <span style={{ color: 'rgba(0,255,65,0.35)', fontSize: 9, width: 48, flexShrink: 0 }}>{label}:</span>
                  <span style={{ color: 'rgba(0,255,65,0.6)', fontSize: 9, wordBreak: 'break-all' }}>{val}</span>
                </div>
              ))}
              {selectedFile.threat && (
                <div style={{ border: '1px solid rgba(255,0,0,0.4)', padding: '5px 7px', marginTop: 6, marginBottom: 8 }}>
                  <div style={{ color: '#ff6600', fontSize: 9, letterSpacing: 1, marginBottom: 3 }}>THREAT DETECTED</div>
                  <div style={{ color: '#ff4444', fontSize: 10 }}>{selectedFile.threat}</div>
                  {selectedFile.notes && (
                    <div style={{ color: 'rgba(255,165,0,0.7)', fontSize: 9, marginTop: 4, lineHeight: 1.3 }}>{selectedFile.notes}</div>
                  )}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>
                {!quarantinedFiles.has(selectedFile.name) && selectedFile.suspicious && (
                  <button className="cyber-btn" style={{ fontSize: 9, padding: '4px 8px', letterSpacing: 1 }} onClick={() => handleQuarantine(selectedFile)}>
                    QUARANTINE
                  </button>
                )}
                {!preserved.has(selectedFile.name) && !quarantinedFiles.has(selectedFile.name) && (
                  <button className="cyber-btn" style={{ fontSize: 9, padding: '4px 8px', letterSpacing: 1 }} onClick={() => handlePreserve(selectedFile)}>
                    PRESERVE
                  </button>
                )}
                <button
                  className="cyber-btn cyber-btn-red"
                  style={{ fontSize: 9, padding: '4px 8px', letterSpacing: 1 }}
                  onClick={() => handleDelete(selectedFile)}
                >
                  DELETE
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom actions */}
        <div style={{ padding: '6px 12px', borderTop: '1px solid rgba(0,255,65,0.15)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleRestoreBackup}>
            RESTORE FROM BACKUP
          </button>
        </div>
      </div>
    </ToolWindow>
  );
}
