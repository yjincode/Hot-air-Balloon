// 안전한 텍스트 블록 구조
export interface TextBlock {
  id: string;
  text: string;
  styles: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    fontSize?: number;
    color?: string;
  };
}

export interface StickyNote {
  id: string;
  content: TextBlock[]; // HTML 대신 구조화된 텍스트
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  zIndex: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  lastModified: number;
  
  // 실시간 협업 관련
  isBeingEdited: boolean;
  editingUserId?: string;
  editingUserName?: string;
  selectedBy?: string; // 현재 선택한 사용자 ID
}

export interface EditLock {
  noteId: string;
  userId: string;
  userName: string;
  timestamp: Date;
}

// 웹소켓 메시지 타입
export interface WebSocketMessage {
  type: 'note_updated' | 'note_created' | 'note_deleted' | 'note_selected' | 'note_deselected' | 'user_cursor' | 'user_joined' | 'user_left';
  data: any;
  userId: string;
  timestamp: number;
}

// 실시간 이벤트 타입
export interface NoteSelectEvent {
  noteId: string;
  userId: string;
  userName: string;
  userColor: string;
}

export interface NoteDragEvent {
  noteId: string;
  x: number;
  y: number;
  userId: string;
}

export interface NoteResizeEvent {
  noteId: string;
  width: number;
  height: number;
  userId: string;
}