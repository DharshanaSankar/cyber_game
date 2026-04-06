import { useRef, useState, type ReactNode } from 'react';
import { useGameStore } from '../../store/gameStore';

interface ToolWindowProps {
  id: string;
  title: string;
  icon: string;
  children: ReactNode;
  defaultPosition?: { x: number; y: number };
  defaultWidth?: number;
  defaultHeight?: number;
}

export function ToolWindow({
  id,
  title,
  icon,
  children,
  defaultPosition = { x: 100, y: 100 },
  defaultWidth = 500,
  defaultHeight = 380,
}: ToolWindowProps) {
  const closeWindow = useGameStore(s => s.closeWindow);
  const [position, setPosition] = useState(defaultPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, px: 0, py: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input, textarea, select, [data-no-drag]')) return;
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      px: position.x,
      py: position.y,
    };
    const onMove = (me: MouseEvent) => {
      setPosition({
        x: dragStart.current.px + (me.clientX - dragStart.current.x),
        y: dragStart.current.py + (me.clientY - dragStart.current.y),
      });
    };
    const onUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    e.preventDefault();
  };

  return (
    <div
      className="tool-window window-open"
      style={{
        position: 'fixed',
        left: Math.max(0, Math.min(position.x, window.innerWidth - defaultWidth)),
        top: Math.max(60, Math.min(position.y, window.innerHeight - 60)),
        width: defaultWidth,
        maxHeight: isMinimized ? 'auto' : defaultHeight,
        zIndex: 1000,
        userSelect: 'none',
        borderRadius: 4,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Window header */}
      <div
        className="tool-window-header"
        onMouseDown={handleMouseDown}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <span style={{ fontSize: 14 }}>{icon}</span>
        <span style={{ color: '#00ff41', fontSize: 12, fontFamily: 'monospace', letterSpacing: 1, flex: 1 }}>
          {title}
        </span>
        {/* Controls */}
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            data-no-drag
            onClick={() => setIsMinimized(m => !m)}
            style={{
              width: 12, height: 12, borderRadius: '50%',
              background: '#ffa500', border: 'none', cursor: 'pointer',
            }}
          />
          <button
            data-no-drag
            onClick={() => closeWindow(id)}
            style={{
              width: 12, height: 12, borderRadius: '50%',
              background: '#ff0000', border: 'none', cursor: 'pointer',
            }}
          />
        </div>
      </div>

      {/* Content */}
      {!isMinimized && (
        <div style={{ flex: 1, overflow: 'auto', padding: 0 }}>
          {children}
        </div>
      )}
    </div>
  );
}
