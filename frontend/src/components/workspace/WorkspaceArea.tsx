import React, { useState } from 'react';
import { FireAndHotAirZone } from './FireAndHotAirZone';
import { ForcesDownZone } from './ForcesDownZone';
import { BalloonBackground } from './BalloonBackground';
import { StickyNote } from '../sticky-note/StickyNote';
import { useStickyNotesStore } from '../../store/stickyNotesStore';
import { useAuthStore } from '../../store/authStore';

export const WorkspaceArea: React.FC = () => {
  const [newNoteContent, setNewNoteContent] = useState('');
  const [selectedZone, setSelectedZone] = useState<'fire' | 'forces' | null>(null);
  
  const { notes, addNote, moveNote } = useStickyNotesStore();
  const { currentUser } = useAuthStore();

  const handleAddNote = (zone: 'fire' | 'forces', e: React.MouseEvent) => {
    if (!currentUser || !newNoteContent.trim()) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - 96; // 포스트잇 크기의 절반
    const y = e.clientY - rect.top - 96;
    
    addNote(newNoteContent.trim(), zone, x, y, currentUser.id);
    setNewNoteContent('');
    setSelectedZone(null);
  };

  const handleZoneClick = (zone: 'fire' | 'forces') => (e: React.MouseEvent) => {
    if (selectedZone === zone && newNoteContent.trim()) {
      handleAddNote(zone, e);
    } else {
      setSelectedZone(zone);
    }
  };

  const fireNotes = notes.filter(note => note.zone === 'fire');
  const forcesNotes = notes.filter(note => note.zone === 'forces');

  return (
    <div className="h-screen w-full relative overflow-hidden">
      <BalloonBackground />
      
      {/* 상단 헤더 */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-white/90 backdrop-blur-sm p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">🎈 Hot-air Balloon 팀 회고</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              사용자: {currentUser?.name}
            </span>
            {selectedZone && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="포스트잇 내용을 입력하세요..."
                  className="px-3 py-1 border rounded-md text-sm"
                  maxLength={500}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && newNoteContent.trim()) {
                      // 가상의 마우스 이벤트 생성 (중앙에 배치)
                      const mockEvent = {
                        currentTarget: document.querySelector(`.${selectedZone}-zone`),
                        clientX: window.innerWidth / 2,
                        clientY: selectedZone === 'fire' ? window.innerHeight / 4 : (window.innerHeight * 3) / 4
                      } as React.MouseEvent;
                      handleAddNote(selectedZone, mockEvent);
                    }
                  }}
                />
                <button
                  onClick={() => setSelectedZone(null)}
                  className="px-2 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600"
                >
                  취소
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 메인 작업 영역 */}
      <div className="pt-20 h-full">
        {/* 불과 뜨거운 공기 영역 */}
        <div 
          className={`fire-zone ${selectedZone === 'fire' ? 'ring-4 ring-orange-400' : ''}`}
          onClick={handleZoneClick('fire')}
        >
          <FireAndHotAirZone>
            {fireNotes.map(note => (
              <StickyNote
                key={note.id}
                note={note}
                onMove={(x, y) => moveNote(note.id, x, y)}
              />
            ))}
          </FireAndHotAirZone>
        </div>

        {/* 아래로 끌어당기는 힘 영역 */}
        <div 
          className={`forces-zone ${selectedZone === 'forces' ? 'ring-4 ring-blue-400' : ''}`}
          onClick={handleZoneClick('forces')}
        >
          <ForcesDownZone>
            {forcesNotes.map(note => (
              <StickyNote
                key={note.id}
                note={note}
                onMove={(x, y) => moveNote(note.id, x, y)}
              />
            ))}
          </ForcesDownZone>
        </div>
      </div>

      {/* 사용법 안내 */}
      {notes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-white/90 p-6 rounded-lg shadow-lg text-center">
            <h3 className="text-lg font-semibold mb-2">사용법</h3>
            <p className="text-sm text-gray-600 mb-2">1. 영역을 클릭하여 선택하세요</p>
            <p className="text-sm text-gray-600 mb-2">2. 상단에서 내용을 입력하세요</p>
            <p className="text-sm text-gray-600 mb-2">3. 영역을 다시 클릭하여 포스트잇을 추가하세요</p>
            <p className="text-sm text-gray-600">4. 포스트잇을 더블클릭하여 편집하세요</p>
          </div>
        </div>
      )}
    </div>
  );
};