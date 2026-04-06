import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ToolWindow } from './ToolWindow';

const FILES = [
  { name: 'invoice_2024.pdf.exe', type: 'exe', size: '2.3MB', modified: '2h ago', suspicious: true, path: 'C:\\Downloads\\' },
  { name: 'totally_safe.exe', type: 'exe', size: '892KB', modified: '5h ago', suspicious: true, path: 'C:\\Windows\\Temp\\' },
  { name: 'update_helper.dll', type: 'dll', size: '234KB', modified: '5h ago', suspicious: true, path: 'C:\\AppData\\Roaming\\' },
  { name: 'README.txt', type: 'txt', size: '1KB', modified: '1d ago', suspicious: false, path: 'C:\\Users\\user\\Desktop\\' },
  { name: 'report_q4.xlsx', type: 'xlsx', size: '156KB', modified: '3d ago', suspicious: false, path: 'C:\\Documents\\' },
  { name: 'DECRYPT_FILES.txt', type: 'txt', size: '2KB', modified: 'just now', suspicious: true, path: 'C:\\' },
  { name: 'svchost_real.exe', type: 'exe', size: '88KB', modified: '2w ago', suspicious: false, path: 'C:\\Windows\\System32\\' },
];

const ICON_MAP: Record<string, string> = {
  exe: '⚙️',
  dll: '📦',
  txt: '📄',
  xlsx: '📊',
  pdf: '📕',
};

export function FileExplorer() {
  const { currentLevel, performStep, addFeedback, completedObjectives } = useGameStore();
  const [selectedFile, setSelectedFile] = useState<typeof FILES[0] | null>(null);
  const [deletedFiles, setDeletedFiles] = useState<Set<string>>(new Set());
  const [path, setPath] = useState('C:\\');

  if (!currentLevel) return null;

  const handleSelectFile = (file: typeof FILES[0]) => {
    setSelectedFile(file);

    const stepIds = ['reviewFiles', 'inspectProcess', 'identifyPayload', 'identifyScope'];
    for (const stepId of stepIds) {
      const obj = currentLevel.objectives.find(o => o.stepId === stepId);
      if (obj && !completedObjectives.has(obj.id)) {
        performStep(stepId, true, obj.id);
        addFeedback(
          file.suspicious
            ? `Suspicious file detected: ${file.name} — appears malicious!`
            : `File inspected: ${file.name}`,
          file.suspicious ? 'warning' : 'info'
        );
        break;
      }
    }
  };

  const handleDelete = (file: typeof FILES[0]) => {
    const newDeleted = new Set(deletedFiles);
    newDeleted.add(file.name);
    setDeletedFiles(newDeleted);

    const obj = currentLevel.objectives.find(o => o.stepId === 'deleteFiles');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('deleteFiles', true, obj.id);
      addFeedback(`${file.name} deleted from system.`, 'success');
    } else {
      addFeedback(`${file.name} deleted.`, 'success');
    }
    if (selectedFile?.name === file.name) setSelectedFile(null);
  };

  const handleRecoverSystems = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'recoverSystems' || o.stepId === 'restoreBackup' || o.stepId === 'restoreClean');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep(obj.stepId, true, obj.id);
      addFeedback('System restoration from clean backup initiated. Estimated time: 45 minutes.', 'success');
    }
  };

  const handlePreserveFiles = () => {
    const obj = currentLevel.objectives.find(o => o.stepId === 'preserveFiles');
    if (obj && !completedObjectives.has(obj.id)) {
      performStep('preserveFiles', true, obj.id);
      addFeedback('Encrypted files preserved for forensic analysis.', 'success');
    }
  };

  return (
    <ToolWindow
      id="fileExplorer"
      title="FILE EXPLORER — System Browser"
      icon="📁"
      defaultPosition={{ x: 180, y: 100 }}
      defaultWidth={540}
      defaultHeight={420}
    >
      <div style={{ fontFamily: 'monospace', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Path bar */}
        <div style={{ padding: '6px 10px', borderBottom: '1px solid rgba(0,255,65,0.2)', background: 'rgba(0,255,65,0.03)' }}>
          <span style={{ color: 'rgba(0,255,65,0.5)', fontSize: 11 }}>📁 </span>
          <span style={{ color: '#00ff41', fontSize: 11 }}>{path}</span>
        </div>

        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* File list */}
          <div style={{ flex: 1, overflowY: 'auto', borderRight: '1px solid rgba(0,255,65,0.15)' }}>
            <div style={{ padding: '4px 10px', fontSize: 9, color: 'rgba(0,255,65,0.4)', letterSpacing: 2, display: 'grid', gridTemplateColumns: '24px 1fr 60px 60px 70px', gap: 4 }}>
              <span></span>
              <span>NAME</span>
              <span>SIZE</span>
              <span>MODIFIED</span>
              <span>STATUS</span>
            </div>
            {FILES.filter(f => !deletedFiles.has(f.name)).map(file => (
              <div
                key={file.name}
                onClick={() => handleSelectFile(file)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '24px 1fr 60px 60px 70px',
                  gap: 4,
                  padding: '6px 10px',
                  cursor: 'pointer',
                  background: selectedFile?.name === file.name
                    ? 'rgba(0,255,65,0.1)'
                    : file.suspicious
                      ? 'rgba(255,102,0,0.04)'
                      : 'transparent',
                  borderLeft: selectedFile?.name === file.name ? '2px solid #00ff41' : '2px solid transparent',
                  transition: 'all 0.15s',
                }}
              >
                <span style={{ fontSize: 12 }}>{ICON_MAP[file.type] || '📄'}</span>
                <span style={{ color: file.suspicious ? '#ff6600' : 'rgba(0,255,65,0.8)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {file.suspicious && '⚠ '}{file.name}
                </span>
                <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>{file.size}</span>
                <span style={{ color: 'rgba(0,255,65,0.4)', fontSize: 10 }}>{file.modified}</span>
                <span style={{ fontSize: 9, color: file.suspicious ? '#ff6600' : 'rgba(0,255,65,0.4)' }}>
                  {file.suspicious ? 'SUSPICIOUS' : 'OK'}
                </span>
              </div>
            ))}
          </div>

          {/* Details pane */}
          {selectedFile && (
            <div style={{ width: 180, padding: 10, flexShrink: 0 }}>
              <div style={{ color: 'rgba(0,255,65,0.4)', fontSize: 9, letterSpacing: 2, marginBottom: 8 }}>DETAILS</div>
              <div style={{ fontSize: 22, textAlign: 'center', marginBottom: 8 }}>{ICON_MAP[selectedFile.type] || '📄'}</div>
              <div style={{ color: '#00ff41', fontSize: 11, fontWeight: 700, marginBottom: 4, wordBreak: 'break-all' }}>{selectedFile.name}</div>
              <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, marginBottom: 2 }}>Path: {selectedFile.path}</div>
              <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, marginBottom: 2 }}>Size: {selectedFile.size}</div>
              <div style={{ color: 'rgba(0,255,65,0.5)', fontSize: 10, marginBottom: 10 }}>Modified: {selectedFile.modified}</div>
              {selectedFile.suspicious && (
                <div style={{ color: '#ff6600', fontSize: 10, border: '1px solid rgba(255,102,0,0.4)', padding: '4px 6px', marginBottom: 8 }}>
                  ⚠ SUSPICIOUS
                </div>
              )}
              <button
                className="cyber-btn cyber-btn-red"
                style={{ fontSize: 10, padding: '4px 8px', letterSpacing: 1, width: '100%', marginBottom: 6 }}
                onClick={() => handleDelete(selectedFile)}
              >
                DELETE
              </button>
            </div>
          )}
        </div>

        {/* Bottom actions */}
        <div style={{ padding: '6px 10px', borderTop: '1px solid rgba(0,255,65,0.2)', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handlePreserveFiles}>
            PRESERVE EVIDENCE
          </button>
          <button className="cyber-btn" style={{ fontSize: 10, padding: '4px 10px', letterSpacing: 1 }} onClick={handleRecoverSystems}>
            RESTORE FROM BACKUP
          </button>
        </div>
      </div>
    </ToolWindow>
  );
}
