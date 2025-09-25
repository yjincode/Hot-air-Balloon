import React, { useState, useRef, useEffect } from 'react';

const STICKY_IMAGES = {
  '#FFFE99': '/images/sticky-note-yellow.png',
  '#87CEEB': '/images/sticky-note-blue.png', 
  '#98FB98': '/images/sticky-note-green.png',
};

interface StickyNoteProps {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  text: string;
  zIndex: number;
  selectedBy?: string | null;
  selectedByName?: string | null;
  selectedByColor?: string | null;
  currentUserId?: string; // 추가: 현재 사용자 ID
  onMove: (id: string, x: number, y: number) => void;
  onMoveComplete?: (id: string, x: number, y: number) => void;
  onResize: (id: string, width: number, height: number) => void;
  onResizeComplete?: (id: string, width: number, height: number) => void;
  onTextChange: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
  onBringForward: (id: string) => void;
  onSendBackward: (id: string) => void;
  onSelect: (id: string) => void;
  onDeselect: (id: string) => void;
}

export const StickyNote: React.FC<StickyNoteProps> = ({
  id,
  x,
  y,
  width,
  height,
  color,
  text,
  zIndex,
  selectedBy,
  selectedByName,
  selectedByColor,
  currentUserId,
  onMove,
  onMoveComplete,
  onResize,
  onResizeComplete,
  onTextChange,
  onDelete,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  onSelect,
  onDeselect
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [editingText, setEditingText] = useState('');
  
  // 다른 사용자가 선택했는지 확인
  const isSelectedByOther = Boolean(selectedBy && selectedBy !== currentUserId);
  // 현재 사용자가 선택했는지 확인  
  const isSelectedByMe = selectedBy != null && selectedBy === currentUserId;
  
  const noteRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 드래그 시작
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    
    // 다른 사용자가 선택한 포스트잇은 상호작용 불가
    if (isSelectedByOther) {
      e.preventDefault();
      return;
    }

    // 편집 모드일 때는 드래그 비활성화 (텍스트 선택 허용)
    if (isEditing) return;
    
    // 포스트잇 선택
    if (!isSelectedByMe) {
      onSelect(id);
    }
    
    // 텍스트 영역, 삭제 버튼, 리사이즈 핸들이 아닌 경우에만 드래그
    if (!target.closest('.delete-btn') && 
        !target.closest('.resize-handle') && 
        !target.closest('.editable-content')) {
      e.preventDefault();
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - x,
        y: e.clientY - y
      });
    }
  };

  // 리사이즈 시작 (비율 유지)
  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width,
      height
    });
  };

  // 우클릭 메뉴
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // 다른 사용자가 선택한 포스트잇은 컨텍스트 메뉴 비활성화
    if (isSelectedByOther) return;
    
    setContextMenuPos({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  // 더블클릭으로 편집 모드
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = e.target as HTMLElement;
    
    // 다른 사용자가 선택한 포스트잇은 편집 불가
    if (isSelectedByOther) return;
    
    if (!target.closest('.delete-btn') && !target.closest('.resize-handle')) {
      // 편집 모드 진입 시 선택
      if (!isSelectedByMe) {
        onSelect(id);
      }
      
      setIsEditing(true);
      setEditingText(text); // 현재 텍스트를 편집용 상태로 복사
      setTimeout(() => {
        const textarea = textareaRef.current;
        if (textarea) {
          textarea.focus();
        }
      }, 0);
    }
  };

  // 편집 완료
  const handleTextBlur = () => {
    onTextChange(id, editingText); // 편집된 텍스트를 저장
    setIsEditing(false);
    // 편집 완료 시 선택 해제
    if (isSelectedByMe) {
      onDeselect(id);
    }
  };

  // 텍스트 변경
  const handleEditingTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditingText(e.target.value);
  };



  // 마우스 이동 처리
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = Math.max(0, e.clientX - dragOffset.x);
        const newY = Math.max(0, e.clientY - dragOffset.y);
        onMove(id, newX, newY);
      } else if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        
        // 비율 유지 (가로세로 동시에 변경)
        const delta = Math.max(deltaX, deltaY);
        const newWidth = Math.max(150, resizeStart.width + delta);
        const newHeight = Math.max(150, resizeStart.height + delta);
        onResize(id, newWidth, newHeight);
      }
    };

    const handleMouseUp = () => {
      if (isDragging) {
        // 드래그 완료 시 서버에 저장
        onMoveComplete?.(id, x, y);
        
        // 선택 해제
        setTimeout(() => {
          if (isSelectedByMe) {
            onDeselect(id);
          }
        }, 100);
      }
      
      if (isResizing) {
        // 리사이즈 완료 시 서버에 저장
        onResizeComplete?.(id, width, height);
        
        // 선택 해제
        setTimeout(() => {
          if (isSelectedByMe) {
            onDeselect(id);
          }
        }, 100);
      }
      
      setIsDragging(false);
      setIsResizing(false);
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (showContextMenu && !(e.target as Element).closest('.context-menu')) {
        setShowContextMenu(false);
      }
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }

    if (showContextMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => {
        document.removeEventListener('click', handleClickOutside);
      };
    }
  }, [
    dragOffset,
    id,
    isDragging,
    isResizing,
    isSelectedByMe,
    onMove,
    onMoveComplete,
    onResize,
    onResizeComplete,
    onDeselect,
    resizeStart,
    showContextMenu,
    width,
    height,
    x,
    y
  ]);

  useEffect(() => {
    if (!isSelectedByMe) {
      return;
    }

    const handleGlobalMouseDown = (event: MouseEvent) => {
      if (isDragging || isResizing || isEditing) {
        return;
      }
      const node = noteRef.current;
      if (!node) {
        return;
      }
      if (node.contains(event.target as Node)) {
        return;
      }
      onDeselect(id);
    };

    document.addEventListener('mousedown', handleGlobalMouseDown);
    return () => {
      document.removeEventListener('mousedown', handleGlobalMouseDown);
    };
  }, [id, isSelectedByMe, isDragging, isResizing, isEditing, onDeselect]);

  const backgroundImage = STICKY_IMAGES[color as keyof typeof STICKY_IMAGES];

  return (
    <>
      <div
        ref={noteRef}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width,
          height,
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          cursor: isSelectedByOther ? 'not-allowed' : (isEditing ? 'text' : (isDragging ? 'grabbing' : 'grab')),
          userSelect: isEditing ? 'text' : 'none',
          zIndex: isDragging || isResizing ? 1000 : zIndex,
          // 다른 사용자가 선택한 경우 빨간 테두리
          border: isSelectedByOther ? `3px solid ${selectedByColor || '#EF4444'}` : (isSelectedByMe ? '2px solid #3B82F6' : 'none'),
          borderRadius: isSelectedByOther || isSelectedByMe ? '8px' : '0',
          opacity: isSelectedByOther ? 0.7 : 1,
        }}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
      {/* 다른 사용자가 선택한 경우 사용자 정보 표시 */}
      {isSelectedByOther && selectedByName && (
        <div
          style={{
            position: 'absolute',
            top: '-30px',
            left: '0',
            background: selectedByColor || '#EF4444',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            zIndex: 1002,
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
        >
          {selectedByName}님이 편집 중
        </div>
      )}

      {/* 삭제 버튼 */}
      {isHovered && !isSelectedByOther && (
        <div
          className="delete-btn"
          style={{
            position: 'absolute',
            top: `${height * 0.08}px`,
            right: `${width * 0.08}px`,
            width: '20px',
            height: '20px',
            background: '#EF4444',
            color: 'white',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: 'pointer',
            zIndex: 1001,
            border: '2px solid white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
          onMouseEnter={() => setIsHovered(true)}
        >
          ×
        </div>
      )}

        {/* 텍스트 영역 - 포스트잇 이미지 여백을 고려한 중앙 배치 */}
        <div style={{
          position: 'absolute',
          top: `${height * 0.18}px`,
          left: `${width * 0.15}px`,
          width: `${width * 0.7}px`,
          height: `${height * 0.64}px`,
          padding: '15px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box'
        }}
        data-note-id={id}
        >
          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={editingText}
              onChange={handleEditingTextChange}
              onBlur={handleTextBlur}
              onKeyDown={(e) => {
                e.stopPropagation();
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
              }}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '14px',
                color: '#374151',
                fontFamily: 'inherit',
                lineHeight: '1.4',
                overflow: 'auto',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
                resize: 'none'
              }}
              placeholder="포스트잇 내용을 입력하세요..."
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                overflow: 'auto',
                lineHeight: '1.4',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
                fontSize: '14px',
                color: '#374151'
              }}
            >
              {text}
            </div>
          )}
        </div>

      {/* 리사이즈 핸들 */}
      {isHovered && !isSelectedByOther && (
        <div
          className="resize-handle"
          style={{
            position: 'absolute',
            bottom: `${height * 0.18}px`,
            right: `${width * 0.15}px`,
            width: '28px',
            height: '28px',
            cursor: 'se-resize',
            background: 'transparent'
          }}
          onMouseDown={handleResizeStart}
          onMouseEnter={() => setIsHovered(true)}
        >
          <div style={{
            position: 'absolute',
            bottom: '2px',
            right: '2px',
            width: '0',
            height: '0',
            borderLeft: '12px solid transparent',
            borderBottom: '12px solid #EF4444',
            opacity: 0.95
          }} />
        </div>
      )}
      </div>

      {/* 우클릭 컨텍스트 메뉴 */}
      {showContextMenu && (
        <div
          className="context-menu"
          style={{
            position: 'fixed',
            left: contextMenuPos.x,
            top: contextMenuPos.y,
            background: 'white',
            border: '1px solid #E5E7EB',
            borderRadius: '6px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            zIndex: 10000,
            padding: '2px 0',
            minWidth: '120px',
            maxWidth: '140px'
          }}
        >
          <button
            onClick={() => {
              // 편집 모드 진입 시 선택
              if (!isSelectedByMe) {
                onSelect(id);
              }
              
              setIsEditing(true);
              setEditingText(text); // 현재 텍스트를 편집용 상태로 복사
              setShowContextMenu(false);
              setTimeout(() => {
                const textarea = textareaRef.current;
                if (textarea) {
                  textarea.focus();
                }
              }, 0);
            }}
            style={{
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#374151'
            }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#F3F4F6'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'none'}
          >
            ✏️ 편집
          </button>
          <hr style={{ margin: '2px 0', border: 'none', borderTop: '1px solid #E5E7EB' }} />
          <button
            onClick={() => {
              onBringToFront(id);
              setShowContextMenu(false);
            }}
            style={{
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#374151'
            }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#F3F4F6'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'none'}
          >
            ⬆️ 맨 앞으로
          </button>
          <button
            onClick={() => {
              onBringForward(id);
              setShowContextMenu(false);
            }}
            style={{
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#374151'
            }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#F3F4F6'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'none'}
          >
            ↗️ 앞으로
          </button>
          <button
            onClick={() => {
              onSendBackward(id);
              setShowContextMenu(false);
            }}
            style={{
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#374151'
            }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#F3F4F6'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'none'}
          >
            ↙️ 뒤로
          </button>
          <button
            onClick={() => {
              onSendToBack(id);
              setShowContextMenu(false);
            }}
            style={{
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#374151'
            }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#F3F4F6'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'none'}
          >
            ⬇️ 맨 뒤로
          </button>
          <hr style={{ margin: '2px 0', border: 'none', borderTop: '1px solid #E5E7EB' }} />
          <button
            onClick={() => {
              onDelete(id);
              setShowContextMenu(false);
            }}
            style={{
              width: '100%',
              padding: '6px 10px',
              border: 'none',
              background: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#DC2626'
            }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.background = '#FEF2F2'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'none'}
          >
            🗑️ 삭제
          </button>
        </div>
      )}

    </>
  );
};
