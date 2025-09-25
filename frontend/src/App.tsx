import { useState, useEffect } from 'react';
import './App.css';
import { StickyNote } from './components/StickyNote';
import { StickyNoteAPI } from './services/api/stickyNoteApi';
import { socketService } from './services/socket/socketService';
import { useAuthStore } from './store/authStore';
import type {
  ConnectPayload,
  DisconnectPayload,
  NoteCreatedPayload,
  NoteDeletedPayload,
  NoteDeselectedPayload,
  NoteRecord,
  NoteSelectedPayload,
  NoteUpdatedPayload,
  NoteZIndexBatchChangedPayload,
  NoteZIndexChangedPayload,
  WorkspaceUserSummary,
} from './types/socketEvents';

const STICKY_COLORS = [
  { name: '노란색', value: '#FFFE99', image: '/images/sticky-note-yellow.png' },
  { name: '파란색', value: '#87CEEB', image: '/images/sticky-note-blue.png' },
  { name: '초록색', value: '#98FB98', image: '/images/sticky-note-green.png' },
];

const DEFAULT_USER_COLOR = '#3B82F6';

function App() {
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [selectedColor, setSelectedColor] = useState(STICKY_COLORS[0]);
  const [showTextInput, setShowTextInput] = useState(false);
  const [maxZIndex, setMaxZIndex] = useState(100);
  const [isConnected, setIsConnected] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showConnectionsPanel, setShowConnectionsPanel] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState<WorkspaceUserSummary[]>([]);
  const currentUser = useAuthStore((state) => state.currentUser);
  const currentUserId = currentUser?.id;
  const currentUserName = currentUser?.name;

  useEffect(() => {
    if (!currentUserId || !currentUserName) {
      return;
    }

    let isActive = true;

    const handleConnect = (payload: ConnectPayload) => {
      console.log('WebSocket 연결 성공', payload);
      setIsConnected(true);
      console.log('WebSocket 연결 완료:', { userId: currentUserId, userName: currentUserName });
      if (currentUserId && currentUserName) {
        setConnectedUsers(prev => {
          if (prev.some(user => user.id === currentUserId)) {
            return prev;
          }
          return [...prev, { id: currentUserId, name: currentUserName, color: DEFAULT_USER_COLOR }];
        });
      }
    };

    const handleDisconnect = (payload: DisconnectPayload) => {
      console.log('WebSocket 연결 끊어짐', payload.reason);
      setIsConnected(false);
      setShowConnectionsPanel(false);
      setConnectedUsers([]);
    };

    const handleWorkspaceUsers = (users: WorkspaceUserSummary[]) => {
      setConnectedUsers(() => {
        const list = [...users];
        if (currentUserId && currentUserName && !list.some(user => user.id === currentUserId)) {
          list.push({ id: currentUserId, name: currentUserName, color: DEFAULT_USER_COLOR });
        }
        return list;
      });
    };

    const handleUserJoined = (user: WorkspaceUserSummary) => {
      setConnectedUsers(prev => {
        const existingIndex = prev.findIndex(item => item.id === user.id);
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = { ...next[existingIndex], ...user };
          return next;
        }
        return [...prev, user];
      });
    };

    const handleUserLeft = (user: WorkspaceUserSummary) => {
      setConnectedUsers(prev => prev.filter(item => item.id !== user.id));
    };

    const handleNoteSelected = (data: NoteSelectedPayload) => {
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
    };

    const handleNoteDeselected = (data: NoteDeselectedPayload) => {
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
    };

    const handleNoteCreated = (data: NoteCreatedPayload) => {
      if (!data.note) return;
      setNotes(prev => {
        const filtered = prev.filter(note => note.id !== data.note.id);
        return [...filtered, data.note];
      });
      if (typeof data.note.zIndex === 'number') {
        setMaxZIndex(prev => Math.max(prev, data.note.zIndex));
      }
    };

    const handleNoteUpdated = (data: NoteUpdatedPayload) => {
      setNotes(prev => prev.map(note =>
        note.id === data.noteId
          ? { ...note, ...data.changes }
          : note
      ));
    };

    const handleNoteDeleted = (data: NoteDeletedPayload) => {
      setNotes(prev => prev.filter(note => note.id !== data.noteId));
    };

    const handleNoteZIndexChanged = (data: NoteZIndexChangedPayload) => {
      setNotes(prev => prev.map(note =>
        note.id === data.noteId
          ? { ...note, zIndex: data.zIndex }
          : note
      ));
      if (data.action === 'bring_to_front') {
        setMaxZIndex(prev => Math.max(prev, data.zIndex));
      }
    };

    const handleNoteZIndexBatchChanged = (data: NoteZIndexBatchChangedPayload) => {
      setNotes(prev => {
        return prev.map(note => {
          const change = data.changes.find((item) => item.noteId === note.id);
          if (!change) {
            return note;
          }
          return { ...note, zIndex: change.zIndex };
        });
      });
    };

    socketService.on('connect', handleConnect);
    socketService.on('disconnect', handleDisconnect);
    socketService.on('workspace_users', handleWorkspaceUsers);
    socketService.on('user_joined', handleUserJoined);
    socketService.on('user_left', handleUserLeft);
    socketService.on('note_selected', handleNoteSelected);
    socketService.on('note_deselected', handleNoteDeselected);
    socketService.on('note_created', handleNoteCreated);
    socketService.on('note_updated', handleNoteUpdated);
    socketService.on('note_deleted', handleNoteDeleted);
    socketService.on('note_z_index_changed', handleNoteZIndexChanged);
    socketService.on('note_z_index_batch_changed', handleNoteZIndexBatchChanged);
    const initializeApp = async () => {
      try {
        const existingNotes = await StickyNoteAPI.getAll();
        if (!isActive) return;
        setNotes(existingNotes);
        const maxZ = existingNotes.length > 0
          ? Math.max(...existingNotes.map(note => note.zIndex))
          : 100;
        setMaxZIndex(maxZ);

        await socketService.connect(currentUserId, currentUserName, DEFAULT_USER_COLOR);
      } catch (error) {
        console.error('앱 초기화 오류:', error);
      }
    };

    initializeApp();

    return () => {
      isActive = false;
      socketService.off('connect', handleConnect);
      socketService.off('disconnect', handleDisconnect);
      socketService.off('workspace_users', handleWorkspaceUsers);
      socketService.off('user_joined', handleUserJoined);
      socketService.off('user_left', handleUserLeft);
      socketService.off('note_selected', handleNoteSelected);
      socketService.off('note_deselected', handleNoteDeselected);
      socketService.off('note_created', handleNoteCreated);
      socketService.off('note_updated', handleNoteUpdated);
      socketService.off('note_deleted', handleNoteDeleted);
      socketService.off('note_z_index_changed', handleNoteZIndexChanged);
      socketService.off('note_z_index_batch_changed', handleNoteZIndexBatchChanged);
      socketService.disconnect();
      setIsConnected(false);
    };
  }, [currentUserId, currentUserName]);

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
        
        await StickyNoteAPI.create(noteData);
        setMaxZIndex(newZIndex);
        setNewNoteText('');
        setShowTextInput(false);
      } catch (error) {
        console.error('포스트잇 생성 실패:', error);
      }
    }
  };

  const handleNoteSelect = (id: string) => {
    if (!currentUserId || !currentUserName) {
      return;
    }

    let shouldNotify = false;
    setNotes(prev => prev.map(note => {
      if (note.id !== id) {
        return note;
      }
      if (note.selectedBy && note.selectedBy !== currentUserId) {
        return note;
      }
      if (note.selectedBy === currentUserId) {
        return note;
      }
      shouldNotify = true;
      return {
        ...note,
        selectedBy: currentUserId,
        selectedByName: currentUserName,
        selectedByColor: DEFAULT_USER_COLOR
      };
    }));

    if (shouldNotify) {
      socketService.selectNote(id);
    }
  };

  const handleNoteDeselect = (id: string) => {
    if (!currentUserId) {
      return;
    }

    let shouldNotify = false;
    setNotes(prev => prev.map(note => {
      if (note.id !== id) {
        return note;
      }
      if (note.selectedBy !== currentUserId) {
        return note;
      }
      shouldNotify = true;
      return {
        ...note,
        selectedBy: undefined,
        selectedByName: undefined,
        selectedByColor: undefined
      };
    }));

    if (shouldNotify) {
      socketService.deselectNote(id);
    }
  };

  // 드래그 중에는 로컬 상태만 업데이트, 서버 저장은 하지 않음
  const handleNoteMove = (id: string, x: number, y: number) => {
    // 로컬 상태 즉시 업데이트 (UI 반응성)
    setNotes(prev => prev.map(note => note.id === id ? { ...note, x, y } : note));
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
    setNotes(prev => prev.map(note => note.id === id ? { ...note, width, height } : note));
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
    setNotes(prev => prev.map(note => note.id === id ? { ...note, text } : note));
    
    try {
      await StickyNoteAPI.update(id, { text });
    } catch (error) {
      console.error('포스트잇 텍스트 저장 실패:', error);
    }
  };

  const handleNoteDelete = async (id: string) => {
    try {
      await StickyNoteAPI.delete(id);
      setNotes(prev => prev.filter(note => note.id !== id));
    } catch (error) {
      console.error('포스트잇 삭제 실패:', error);
    }
  };

  // Z-Index 관리 함수들 (실시간 동기화)
  const bringToFront = async (id: string) => {
    const newZIndex = maxZIndex + 1;
    
    // 로컬 상태 업데이트
    setNotes(prev => prev.map(note => note.id === id ? { ...note, zIndex: newZIndex } : note));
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
    if (notes.length === 0) return;
    const minZIndex = Math.min(...notes.map(note => note.zIndex)) - 1;
    
    // 로컬 상태 업데이트
    setNotes(prev => prev.map(note => note.id === id ? { ...note, zIndex: minZIndex } : note));
    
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
    const targetNote = higherNotes.find(note => note.zIndex === nextZIndex);

    setNotes(prev => prev.map(note => {
      if (note.id === id) return { ...note, zIndex: nextZIndex + 1 };
      if (targetNote && note.id === targetNote.id) return { ...note, zIndex: nextZIndex - 1 };
      return note;
    }));

    try {
      // 서버에 저장
      const updates = [
        { id, changes: { zIndex: nextZIndex + 1 } }
      ];
      if (targetNote) {
        updates.push({ id: targetNote.id, changes: { zIndex: nextZIndex - 1 } });
      }
      await StickyNoteAPI.bulkUpdate(updates);
      
      // WebSocket으로 다른 사용자들에게 실시간 전송
      if (socketService.getConnectionStatus()) {
        const changes = [{ noteId: id, zIndex: nextZIndex + 1 }];
        if (targetNote) {
          changes.push({ noteId: targetNote.id, zIndex: nextZIndex - 1 });
        }
        socketService.emit('note_z_index_batch_changed', {
          changes,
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
    const targetNote = lowerNotes.find(note => note.zIndex === prevZIndex);

    setNotes(prev => prev.map(note => {
      if (note.id === id) return { ...note, zIndex: prevZIndex - 1 };
      if (targetNote && note.id === targetNote.id) return { ...note, zIndex: prevZIndex + 1 };
      return note;
    }));

    try {
      // 서버에 저장
      const updates = [
        { id, changes: { zIndex: prevZIndex - 1 } }
      ];
      if (targetNote) {
        updates.push({ id: targetNote.id, changes: { zIndex: prevZIndex + 1 } });
      }
      await StickyNoteAPI.bulkUpdate(updates);
      
      // WebSocket으로 다른 사용자들에게 실시간 전송
      if (socketService.getConnectionStatus()) {
        const changes = [{ noteId: id, zIndex: prevZIndex - 1 }];
        if (targetNote) {
          changes.push({ noteId: targetNote.id, zIndex: prevZIndex + 1 });
        }
        socketService.emit('note_z_index_batch_changed', {
          changes,
          action: 'send_backward'
        });
      }
    } catch (error) {
      console.error('Z-Index 업데이트 실패:', error);
    }
  };

  return (
    <div className="app-shell">
      <div className="zone-guides" aria-hidden="true">
        <span className="zone-line zone-line--v-left" />
        <span className="zone-line zone-line--v-right" />
        <span className="zone-line zone-line--h-middle" />
      </div>

      <button
        type="button"
        className="help-toggle"
        onClick={() => setShowHelp((prev) => !prev)}
        aria-pressed={showHelp}
      >
        <span className="help-toggle__icon">{showHelp ? '×' : '?'}</span>
        <span className="sr-only">{showHelp ? '도움말 닫기' : '도움말 보기'}</span>
      </button>

      <div className="connection-indicator-wrapper">
        <button
          type="button"
          className={`connection-indicator ${isConnected ? 'is-online' : 'is-offline'}${showConnectionsPanel ? ' is-open' : ''}`}
          onClick={() => {
            if (!isConnected) {
              return;
            }
            setShowConnectionsPanel((prev) => !prev);
          }}
          aria-expanded={isConnected ? showConnectionsPanel : false}
          aria-haspopup="true"
          disabled={!isConnected}
        >
          {isConnected ? '🟢 실시간 연결됨' : '🔴 연결 끊어짐'}
        </button>
        {isConnected && showConnectionsPanel && (
          <div className="connection-indicator__panel" role="region" aria-label="실시간 연결된 사용자">
            {connectedUsers.length === 0 ? (
              <p className="connection-indicator__empty">현재 접속한 사용자가 없습니다.</p>
            ) : (
              <ul className="connection-indicator__list">
                {connectedUsers
                  .slice()
                  .sort((a, b) => {
                    const nameA = a.name ?? '';
                    const nameB = b.name ?? '';
                    return nameA.localeCompare(nameB, 'ko');
                  })
                  .map((user) => (
                    <li key={user.id} className="connection-indicator__item">
                      <span
                        className="connection-indicator__dot"
                        style={{ backgroundColor: user.color ?? DEFAULT_USER_COLOR }}
                        aria-hidden="true"
                      />
                      <span>
                        {user.name ?? '이름 없음'}
                        {user.id === currentUserId ? ' (나)' : ''}
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        className="add-note-button"
        onClick={handleAddNote}
      >
        +
      </button>

      <div className="balloon-illustration">
        <img
          src="/images/balloon.png"
          alt="열기구"
        />
      </div>

      <img src="/images/cloud.png" alt="구름" className="cloud cloud--left" />
      <img src="/images/cloud.png" alt="구름" className="cloud cloud--right" />
      <img src="/images/cloud.png" alt="구름" className="cloud cloud--mid" />
      <img src="/images/cloud.png" alt="구름" className="cloud cloud--low" />

      {showHelp && (
        <div className="help-overlay" role="dialog" aria-modal="true">
          <div className="help-overlay__header">
            <h2>🗂️ 네 영역 구성</h2>
            <p>각 영역에 맞춰 포스트잇을 배치하고, 팀의 생각을 시각적으로 정리해 보세요.</p>
          </div>

          <div className="help-zone help-zone--left">
            <h3>왼쪽 – 스터디에 기대하는 점</h3>
            <p>이번 스터디에서 얻고 싶은 것, 기대하는 변화를 적어주세요.</p>
            <ul>
              <li>실전 코드 리뷰 경험 쌓기</li>
              <li>발표 역량 강화</li>
              <li>심화 기술 학습 기회</li>
            </ul>
          </div>

          <div className="help-zone help-zone--right">
            <h3>오른쪽 – 스터디에서 우려되는 점</h3>
            <p>진행하며 걱정되는 부분이나 미리 조율하고 싶은 사항을 적어주세요.</p>
            <ul>
              <li>일정 조율의 어려움</li>
              <li>참여도 저하에 대한 우려</li>
              <li>과도한 과제 부담</li>
            </ul>
          </div>

          <div className="help-zone help-zone--center-top">
            <h3>위쪽 – Fire &amp; Hot Air (Push Forward)</h3>
            <p>팀을 앞으로 나아가게 하는 긍정적 동력을 적어주세요.</p>
            <ul>
              <li>서로 적극적으로 질문하는 분위기</li>
              <li>시간 약속을 잘 지킴</li>
              <li>자료 공유가 활발함</li>
            </ul>
          </div>

          <div className="help-zone help-zone--center-bottom">
            <h3>아래쪽 – Forces Pulling Down (Hindrance)</h3>
            <p>팀을 방해하거나 발목 잡는 요소를 적어 개선점을 찾습니다.</p>
            <ul>
              <li>일정 충돌</li>
              <li>참여율 편차</li>
              <li>준비 부족으로 인한 발표 지연</li>
            </ul>
          </div>
        </div>
      )}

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
          currentUserId={currentUser?.id}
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
          onSelect={handleNoteSelect}
          onDeselect={handleNoteDeselect}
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
