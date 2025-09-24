import React, { useState, useEffect } from 'react';
import { StickyNote } from './components/StickyNote';
import { StickyNoteAPI } from './services/api/stickyNoteApi';
import { socketService } from './services/socket/socketService';

interface Note {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  text: string;
  zIndex: number;
  selectedBy?: string;
  selectedByName?: string;
  selectedByColor?: string;
  lastModified?: number;
}

const STICKY_COLORS = [
  { name: '노란색', value: '#FFFE99', image: '/images/sticky-note-yellow.png' },
  { name: '파란색', value: '#87CEEB', image: '/images/sticky-note-blue.png' },
  { name: '초록색', value: '#98FB98', image: '/images/sticky-note-green.png' },
];

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [selectedColor, setSelectedColor] = useState(STICKY_COLORS[0]);
  const [showTextInput, setShowTextInput] = useState(false);
  const [maxZIndex, setMaxZIndex] = useState(100);
  const [isConnected, setIsConnected] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(true);
  const [userName, setUserName] = useState('');
  const [inputUserName, setInputUserName] = useState('');
  const [currentUserId] = useState(() => 'user-' + Math.random().toString(36).substr(2, 9)); // 고유한 사용자 ID 생성

  // 앱 초기화 (로그인 후에만)
  useEffect(() => {
    if (userName) {
      initializeApp();
    }
    return () => {
      socketService.disconnect();
    };
  }, [userName]);

  const initializeApp = async () => {
    try {
      // 기존 포스트잇 로드
      const existingNotes = await StickyNoteAPI.getAll();
      setNotes(existingNotes);
      
      // 최대 zIndex 계산
      const maxZ = existingNotes.length > 0 
        ? Math.max(...existingNotes.map(note => note.zIndex))
        : 100;
      setMaxZIndex(maxZ);

      // WebSocket 연결 (MongoDB 연결 성공 후에만)
      try {
        await socketService.connect(currentUserId, userName, '#3B82F6');
        socketService.joinRoom(currentUserId, userName, '#3B82F6');
        setIsConnected(true);
        console.log('WebSocket 연결 완료:', { userId: currentUserId, userName });
      } catch (socketError) {
        console.error('WebSocket 연결 실패:', socketError);
        // WebSocket 실패해도 앱은 계속 사용 가능
      }

      // WebSocket 이벤트 리스너 설정
      setupSocketListeners();
    } catch (error) {
      console.error('앱 초기화 오류:', error);
    }
  };

  const setupSocketListeners = () => {
    // WebSocket 재연결 시 자동으로 다시 참가
    socketService.on('connect', () => {
      console.log('WebSocket 재연결됨');
      socketService.joinRoom(currentUserId, userName, '#3B82F6');
      setIsConnected(true);
    });

    socketService.on('disconnect', () => {
      console.log('WebSocket 연결 끊어짐');
      setIsConnected(false);
    });

    // 포스트잇 선택 이벤트
    socketService.on('note_selected', (data: any) => {
      setNotes(prev => prev.map(note => 
        note.id === data.noteId 
          ? { 
              ...note, 
              selectedBy: data.userId,
              selectedByName: data.userName,
              selectedByColor: data.userColor 
            }
          : note
      ));
    });

    // 포스트잇 선택 해제 이벤트
    socketService.on('note_deselected', (data: any) => {
      setNotes(prev => prev.map(note => 
        note.id === data.noteId 
          ? { 
              ...note, 
              selectedBy: undefined,
              selectedByName: undefined,
              selectedByColor: undefined 
            }
          : note
      ));
    });

    // 새 포스트잇 생성 알림
    socketService.on('note_created', (data: any) => {
      if (data.note) {
        setNotes(prev => [...prev, data.note]);
        setMaxZIndex(prev => Math.max(prev, data.note.zIndex));
      }
    });

    // 포스트잇 업데이트 알림
    socketService.on('note_updated', (data: any) => {
      setNotes(prev => prev.map(note => 
        note.id === data.noteId 
          ? { ...note, ...data.changes }
          : note
      ));
    });

    // 포스트잇 삭제 알림
    socketService.on('note_deleted', (data: any) => {
      setNotes(prev => prev.filter(note => note.id !== data.noteId));
    });

    // Z-index 변경 알림 (단일 노트)
    socketService.on('note_z_index_changed', (data: any) => {
      setNotes(prev => prev.map(note => 
        note.id === data.noteId 
          ? { ...note, zIndex: data.zIndex }
          : note
      ));
      // maxZIndex 업데이트
      if (data.action === 'bring_to_front') {
        setMaxZIndex(prev => Math.max(prev, data.zIndex));
      }
    });

    // Z-index 일괄 변경 알림 (여러 노트)
    socketService.on('note_z_index_batch_changed', (data: any) => {
      setNotes(prev => {
        const updatedNotes = [...prev];
        data.changes.forEach((change: any) => {
          const noteIndex = updatedNotes.findIndex(note => note.id === change.noteId);
          if (noteIndex !== -1) {
            updatedNotes[noteIndex] = { ...updatedNotes[noteIndex], zIndex: change.zIndex };
          }
        });
        return updatedNotes;
      });
    });
  };

  const handleAddNote = () => {
    setShowColorPicker(true);
  };

  const handleColorSelect = (color: typeof STICKY_COLORS[0]) => {
    setSelectedColor(color);
    setShowColorPicker(false);
    setShowTextInput(true);
  };

  const handleCreateNote = async () => {
    if (newNoteText.trim()) {
      try {
        const newZIndex = maxZIndex + 1;
        const noteData = {
          x: (window.innerWidth / 2) - 100,
          y: (window.innerHeight / 2) - 100,
          width: 200,
          height: 200,
          color: selectedColor.value,
          text: newNoteText,
          zIndex: newZIndex
        };
        
        const newNote = await StickyNoteAPI.create(noteData);
        setNotes([...notes, newNote]);
        setMaxZIndex(newZIndex);
        setNewNoteText('');
        setShowTextInput(false);
      } catch (error) {
        console.error('포스트잇 생성 실패:', error);
      }
    }
  };

  // 드래그 중에는 로컬 상태만 업데이트, 서버 저장은 하지 않음
  const handleNoteMove = (id: string, x: number, y: number) => {
    // 로컬 상태 즉시 업데이트 (UI 반응성)
    setNotes(notes.map(note => note.id === id ? { ...note, x, y } : note));
  };

  // 드래그 완료 후 서버에 저장
  const handleNoteMoveComplete = async (id: string, x: number, y: number) => {
    try {
      await StickyNoteAPI.update(id, { x, y });
      console.log('포스트잇 위치 저장 완료');
    } catch (error) {
      console.error('포스트잇 위치 저장 실패:', error);
    }
  };

  // 리사이즈 중에는 로컬 상태만 업데이트
  const handleNoteResize = (id: string, width: number, height: number) => {
    // 로컬 상태 즉시 업데이트
    setNotes(notes.map(note => note.id === id ? { ...note, width, height } : note));
  };

  // 리사이즈 완료 후 서버에 저장
  const handleNoteResizeComplete = async (id: string, width: number, height: number) => {
    try {
      await StickyNoteAPI.update(id, { width, height });
      console.log('포스트잇 크기 저장 완료');
    } catch (error) {
      console.error('포스트잇 크기 저장 실패:', error);
    }
  };

  const handleNoteTextChange = async (id: string, text: string) => {
    // 로컬 상태 즉시 업데이트
    setNotes(notes.map(note => note.id === id ? { ...note, text } : note));
    
    try {
      await StickyNoteAPI.update(id, { text });
    } catch (error) {
      console.error('포스트잇 텍스트 저장 실패:', error);
    }
  };

  const handleNoteDelete = async (id: string) => {
    try {
      await StickyNoteAPI.delete(id);
      setNotes(notes.filter(note => note.id !== id));
    } catch (error) {
      console.error('포스트잇 삭제 실패:', error);
    }
  };

  // Z-Index 관리 함수들 (실시간 동기화)
  const bringToFront = async (id: string) => {
    const newZIndex = maxZIndex + 1;
    
    // 로컬 상태 업데이트
    setNotes(notes.map(note => note.id === id ? { ...note, zIndex: newZIndex } : note));
    setMaxZIndex(newZIndex);
    
    try {
      // 서버에 저장
      await StickyNoteAPI.update(id, { zIndex: newZIndex });
      
      // WebSocket으로 다른 사용자들에게 실시간 전송
      if (socketService.getConnectionStatus()) {
        socketService.emit('note_z_index_changed', {
          noteId: id,
          zIndex: newZIndex,
          action: 'bring_to_front'
        });
      }
    } catch (error) {
      console.error('Z-Index 업데이트 실패:', error);
    }
  };

  const sendToBack = async (id: string) => {
    const minZIndex = Math.min(...notes.map(note => note.zIndex)) - 1;
    
    // 로컬 상태 업데이트
    setNotes(notes.map(note => note.id === id ? { ...note, zIndex: minZIndex } : note));
    
    try {
      // 서버에 저장
      await StickyNoteAPI.update(id, { zIndex: minZIndex });
      
      // WebSocket으로 다른 사용자들에게 실시간 전송
      if (socketService.getConnectionStatus()) {
        socketService.emit('note_z_index_changed', {
          noteId: id,
          zIndex: minZIndex,
          action: 'send_to_back'
        });
      }
    } catch (error) {
      console.error('Z-Index 업데이트 실패:', error);
    }
  };

  const bringForward = async (id: string) => {
    const currentNote = notes.find(note => note.id === id);
    if (!currentNote) return;
    
    const higherNotes = notes.filter(note => note.zIndex > currentNote.zIndex);
    if (higherNotes.length === 0) return;
    
    const nextZIndex = Math.min(...higherNotes.map(note => note.zIndex));
    const updatedNotes = notes.map(note => {
      if (note.id === id) return { ...note, zIndex: nextZIndex + 1 };
      if (note.zIndex === nextZIndex) return { ...note, zIndex: nextZIndex - 1 };
      return note;
    });
    
    // 로컬 상태 업데이트
    setNotes(updatedNotes);
    
    try {
      // 서버에 저장
      await StickyNoteAPI.bulkUpdate([
        { id, changes: { zIndex: nextZIndex + 1 } },
        { 
          id: higherNotes.find(note => note.zIndex === nextZIndex)?.id || '', 
          changes: { zIndex: nextZIndex - 1 } 
        }
      ]);
      
      // WebSocket으로 다른 사용자들에게 실시간 전송
      if (socketService.getConnectionStatus()) {
        socketService.emit('note_z_index_batch_changed', {
          changes: [
            { noteId: id, zIndex: nextZIndex + 1 },
            { 
              noteId: higherNotes.find(note => note.zIndex === nextZIndex)?.id || '', 
              zIndex: nextZIndex - 1 
            }
          ],
          action: 'bring_forward'
        });
      }
    } catch (error) {
      console.error('Z-Index 업데이트 실패:', error);
    }
  };

  const sendBackward = async (id: string) => {
    const currentNote = notes.find(note => note.id === id);
    if (!currentNote) return;
    
    const lowerNotes = notes.filter(note => note.zIndex < currentNote.zIndex);
    if (lowerNotes.length === 0) return;
    
    const prevZIndex = Math.max(...lowerNotes.map(note => note.zIndex));
    const updatedNotes = notes.map(note => {
      if (note.id === id) return { ...note, zIndex: prevZIndex - 1 };
      if (note.zIndex === prevZIndex) return { ...note, zIndex: prevZIndex + 1 };
      return note;
    });
    
    // 로컬 상태 업데이트
    setNotes(updatedNotes);
    
    try {
      // 서버에 저장
      await StickyNoteAPI.bulkUpdate([
        { id, changes: { zIndex: prevZIndex - 1 } },
        { 
          id: lowerNotes.find(note => note.zIndex === prevZIndex)?.id || '', 
          changes: { zIndex: prevZIndex + 1 } 
        }
      ]);
      
      // WebSocket으로 다른 사용자들에게 실시간 전송
      if (socketService.getConnectionStatus()) {
        socketService.emit('note_z_index_batch_changed', {
          changes: [
            { noteId: id, zIndex: prevZIndex - 1 },
            { 
              noteId: lowerNotes.find(note => note.zIndex === prevZIndex)?.id || '', 
              zIndex: prevZIndex + 1 
            }
          ],
          action: 'send_backward'
        });
      }
    } catch (error) {
      console.error('Z-Index 업데이트 실패:', error);
    }
  };

  // 로그인 핸들러
  const handleLogin = () => {
    if (inputUserName.trim()) {
      setUserName(inputUserName.trim());
      setShowLoginModal(false);
      console.log('사용자 로그인:', inputUserName.trim());
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, #87CEEB 0%, #B0E0E6 50%, #E0F6FF 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* 로그인 모달 */}
      {showLoginModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '30px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
            width: '400px',
            textAlign: 'center'
          }}>
            <h2 style={{ 
              marginBottom: '20px', 
              color: '#374151',
              fontSize: '24px',
              fontWeight: 'bold'
            }}>
              🎈 Hot Air Balloon 팀 회고
            </h2>
            <p style={{ 
              marginBottom: '25px', 
              color: '#6B7280',
              fontSize: '16px',
              lineHeight: '1.5'
            }}>
              협업을 위해 사용자 이름을 입력해주세요
            </p>
            <input
              type="text"
              value={inputUserName}
              onChange={(e) => setInputUserName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleLogin();
                }
              }}
              placeholder="이름을 입력하세요"
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #D1D5DB',
                borderRadius: '8px',
                fontSize: '16px',
                marginBottom: '20px',
                outline: 'none',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3B82F6'}
              onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
            />
            <button
              onClick={handleLogin}
              disabled={!inputUserName.trim()}
              style={{
                width: '100%',
                background: inputUserName.trim() ? '#3B82F6' : '#9CA3AF',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: inputUserName.trim() ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s'
              }}
            >
              시작하기
            </button>
          </div>
        </div>
      )}

      {/* 영역 배경들 */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '50%',
        height: '100%',
        background: 'rgba(255, 255, 255, 0.1)',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: '50%',
        height: '100%',
        background: 'rgba(255, 255, 255, 0.1)',
        zIndex: 0
      }} />

      {/* WebSocket 연결 상태 표시 */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: isConnected ? '#10B981' : '#EF4444',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        zIndex: 1001,
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
      }}>
        {isConnected ? '🟢 실시간 연결됨' : '🔴 연결 끊어짐'}
      </div>

      {/* 포스트잇 추가 버튼 */}
      <button
        onClick={handleAddNote}
        style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          background: '#3B82F6',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '60px',
          height: '60px',
          fontSize: '24px',
          cursor: 'pointer',
          fontWeight: '600',
          zIndex: 1000,
          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)'
        }}
      >
        +
      </button>

      {/* 중앙 벌룬 이미지 */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 1
      }}>
        <img 
          src="/images/balloon.png" 
          alt="열기구" 
          style={{
            width: '400px',
            height: '600px',
            animation: 'float 6s ease-in-out infinite'
          }}
        />
      </div>

      {/* 구름들 */}
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        style={{
          position: 'absolute',
          top: '100px',
          left: '10%',
          width: '120px',
          height: '80px',
          opacity: 0.7,
          animation: 'float 8s ease-in-out infinite',
          zIndex: 1
        }}
      />
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        style={{
          position: 'absolute',
          top: '200px',
          right: '15%',
          width: '100px',
          height: '60px',
          opacity: 0.6,
          animation: 'float 10s ease-in-out infinite',
          zIndex: 1
        }}
      />
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        style={{
          position: 'absolute',
          top: '150px',
          left: '60%',
          width: '140px',
          height: '90px',
          opacity: 0.8,
          animation: 'float 7s ease-in-out infinite',
          zIndex: 1
        }}
      />

      {/* 포스트잇들 */}
      {notes.map(note => (
        <StickyNote
          key={note.id}
          id={note.id}
          x={note.x}
          y={note.y}
          width={note.width}
          height={note.height}
          color={note.color}
          text={note.text}
          zIndex={note.zIndex}
          selectedBy={note.selectedBy}
          selectedByName={note.selectedByName}
          selectedByColor={note.selectedByColor}
          onMove={handleNoteMove}
          onMoveComplete={handleNoteMoveComplete}
          onResize={handleNoteResize}
          onResizeComplete={handleNoteResizeComplete}
          onTextChange={handleNoteTextChange}
          onDelete={handleNoteDelete}
          onBringToFront={bringToFront}
          onSendToBack={sendToBack}
          onBringForward={bringForward}
          onSendBackward={sendBackward}
        />
      ))}

      {/* 색상 선택 모달 */}
      {showColorPicker && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)'
          }}>
            <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#374151' }}>
              포스트잇 색상을 선택하세요
            </h3>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
              {STICKY_COLORS.map(color => (
                <button
                  key={color.name}
                  onClick={() => handleColorSelect(color)}
                  style={{
                    width: '80px',
                    height: '80px',
                    background: color.value,
                    border: '2px solid #D1D5DB',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    color: '#374151'
                  }}
                >
                  {color.name}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowColorPicker(false)}
              style={{
                width: '100%',
                background: '#6B7280',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '8px',
                cursor: 'pointer'
              }}
            >
              취소
            </button>
          </div>
        </div>
      )}

      {/* 텍스트 입력 모달 */}
      {showTextInput && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
            width: '400px'
          }}>
            <h3 style={{ textAlign: 'center', marginBottom: '20px', color: '#374151' }}>
              포스트잇 내용을 입력하세요
            </h3>
            <textarea
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              style={{
                width: '100%',
                height: '120px',
                border: '2px solid #D1D5DB',
                borderRadius: '8px',
                padding: '10px',
                fontSize: '14px',
                resize: 'none',
                marginBottom: '15px'
              }}
              placeholder="내용을 입력하세요..."
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleCreateNote}
                style={{
                  flex: 1,
                  background: '#3B82F6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '10px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                생성
              </button>
              <button
                onClick={() => {
                  setShowTextInput(false);
                  setNewNoteText('');
                }}
                style={{
                  flex: 1,
                  background: '#6B7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '10px',
                  cursor: 'pointer'
                }}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
