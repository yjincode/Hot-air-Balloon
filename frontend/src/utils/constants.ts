export const APP_CONFIG = {
  PASSWORD_KEY: 'balloon-app-auth',
  USER_KEY: 'balloon-app-user',
  SOCKET_EVENTS: {
    // 포스트잇 관련
    NOTE_CREATED: 'note-created',
    NOTE_UPDATED: 'note-updated',
    NOTE_DELETED: 'note-deleted',
    NOTE_MOVED: 'note-moved',
    
    // 편집 잠금 관련
    NOTE_LOCK_REQUEST: 'note-lock-request',
    NOTE_UNLOCK: 'note-unlock',
    NOTE_LOCKED: 'note-locked',
    NOTE_UNLOCKED: 'note-unlocked',
    NOTE_LOCK_FAILED: 'note-lock-failed',
    
    // 마우스 커서 관련
    CURSOR_MOVE: 'cursor-move',
    CURSOR_MOVED: 'cursor-moved',
    USER_JOIN: 'user-join',
    USER_JOINED: 'user-joined',
    USER_LEAVE: 'user-leave',
    USER_LEFT: 'user-left',
    USERS_LIST: 'users-list'
  }
};

export const ZONES = {
  FIRE: 'fire' as const,
  FORCES: 'forces' as const
};

export const COLORS = [
  { color: '#FFD700', image: '/images/sticky-note-yellow.png' }, // 황색
  { color: '#87CEEB', image: '/images/sticky-note-blue.png' }, // 하늘색
  { color: '#98FB98', image: '/images/sticky-note-green.png' }, // 연두색
  { color: '#FFD700', image: '/images/sticky-note-yellow.png' }, // 황색 (추가)
  { color: '#87CEEB', image: '/images/sticky-note-blue.png' }, // 하늘색 (추가)
  { color: '#98FB98', image: '/images/sticky-note-green.png' }, // 연두색 (추가)
];