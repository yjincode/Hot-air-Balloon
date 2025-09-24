import React, { useState, useRef } from 'react';
import type { StickyNote as StickyNoteType } from '../../types/stickyNote';
import { useStickyNotesStore } from '../../store/stickyNotesStore';
import { useAuthStore } from '../../store/authStore';

interface StickyNoteProps {
  note: StickyNoteType;
  onMove: (x: number, y: number) => void;
}

export const StickyNote: React.FC<StickyNoteProps> = ({ note, onMove }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(note.content);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const noteRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const { currentUser } = useAuthStore();
  const { updateNote, deleteNote, lockNoteForEdit, unlockNote, isNoteLocked, getLockInfo } = useStickyNotesStore();
  
  const isLocked = currentUser ? isNoteLocked(note.id, currentUser.id) : false;
  const lockInfo = getLockInfo(note.id);

  const handleDoubleClick = () => {
    if (isLocked || !currentUser) return;
    
    const success = lockNoteForEdit(note.id, currentUser.id, currentUser.name);
    if (success) {
      setIsEditing(true);
      setTimeout(() => textareaRef.current?.focus(), 0);
    }
  };

  const handleSave = () => {
    if (content.trim() && currentUser) {
      updateNote(note.id, { content: content.trim() });
      unlockNote(note.id, currentUser.id);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    if (currentUser) {
      setContent(note.content);
      unlockNote(note.id, currentUser.id);
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    deleteNote(note.id);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing || isLocked) return;
    
    const rect = noteRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    onMove(newX, newY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={noteRef}
      className={`
        absolute w-48 h-48 cursor-move select-none
        ${isLocked ? 'cursor-not-allowed opacity-75' : ''}
        ${isDragging ? 'z-50' : 'z-10'}
      `}
      style={{
        left: note.x,
        top: note.y,
        backgroundImage: `url(${note.image})`,
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      {/* 포스트잇 내부 컨텐츠 영역 */}
      <div className={`
        w-full h-full p-4 relative
        ${isLocked ? 'border-2 border-red-500 rounded-lg' : ''}
        ${isEditing ? 'border-2 border-blue-500 rounded-lg' : ''}
      `}>
      {/* 편집 잠금 표시 */}
      {isLocked && lockInfo && (
        <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
          <div className="flex items-center gap-1">
            <span className="text-xs">✕</span>
            <span className="text-xs">{lockInfo.userName}</span>
          </div>
        </div>
      )}

      {/* 삭제 버튼 */}
      {!isLocked && !isEditing && (
        <button
          onClick={handleDelete}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600"
        >
          ×
        </button>
      )}

        {/* 내용 */}
        {isEditing ? (
          <div className="h-full flex flex-col">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 resize-none border-none outline-none bg-transparent text-sm text-gray-800 font-medium"
              maxLength={500}
              style={{ background: 'transparent' }}
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleSave}
                className="px-2 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
              >
                저장
              </button>
              <button
                onClick={handleCancel}
                className="px-2 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600"
              >
                취소
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-hidden flex items-start justify-start pt-2">
            <p className="text-sm text-gray-800 break-words font-medium leading-relaxed">{note.content}</p>
          </div>
        )}
      </div>
    </div>
  );
};