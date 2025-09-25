import socketClient from 'socket.io-client';
import type {
  DisconnectPayload,
  OutgoingSocketEvent,
  OutgoingSocketEventPayloads,
  SocketEvent,
  SocketEventCallback,
  SocketEventPayloads,
} from '../../types/socketEvents';

type AnySocketCallback = (payload: SocketEventPayloads[SocketEvent]) => void;

export class SocketService {
  private socket: ReturnType<typeof socketClient> | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 1000;
  private currentUser: { id: string; name: string; color: string } | null = null;
  private readonly serverUrl: string;

  // 이벤트 콜백들
  private callbacks: Map<SocketEvent, Set<AnySocketCallback>> = new Map();

  constructor(serverUrl: string = 'http://localhost:3001') {
    this.serverUrl = serverUrl;
  }

  // 재연결 시도 메소드
  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      console.log(`재연결 시도 중... (${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
      setTimeout(() => {
        if (!this.isConnected && this.socket) {
          this.socket.connect();
        }
      }, this.reconnectDelay * (this.reconnectAttempts + 1));
      this.reconnectAttempts++;
    } else {
      console.error('최대 재연결 시도 횟수 초과');
    }
  }

  // 웹소켓 연결
  connect(userId: string, userName: string, userColor: string): Promise<void> {
    this.currentUser = { id: userId, name: userName, color: userColor };
    return new Promise((resolve, reject) => {
      try {
        this.socket = socketClient(this.serverUrl, {
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay
        });

        this.socket.on('connect', () => {
          console.log('웹소켓 연결 성공');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          if (this.currentUser) {
            this.joinRoom(this.currentUser.id, this.currentUser.name, this.currentUser.color);
            this.emitToCallbacks('connect', { ...this.currentUser });
          }
          resolve();
        });

        this.socket.on('disconnect', (reason: string) => {
          console.log('웹소켓 연결 해제:', reason);
          this.isConnected = false;
          const payload: DisconnectPayload = { reason };
          this.emitToCallbacks('disconnect', payload);
          
          // 자동 재연결 시도 (서버에 의한 연결 해제가 아닌 경우)
          if (reason === 'io server disconnect') {
            // 서버가 연결을 끊은 경우 수동 재연결 필요
            console.log('서버에 의해 연결이 끊어졌습니다. 재연결을 시도합니다.');
            this.attemptReconnect();
          }
        });

        this.socket.on('connect_error', (error: Error) => {
          console.error('웹소켓 연결 오류:', error);
          this.isConnected = false;
          
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            reject(new Error('웹소켓 연결에 실패했습니다.'));
          }
          this.reconnectAttempts++;
        });

        // 이벤트 리스너 설정
        this.setupEventListeners();

      } catch (error) {
        console.error('웹소켓 초기화 오류:', error);
        reject(error);
      }
    });
  }

  // 방 참가 (단순화)
  joinRoom(userId: string, userName: string, userColor: string): void {
    if (!this.socket || !this.isConnected) {
      console.error('웹소켓이 연결되지 않았습니다.');
      return;
    }

    this.currentUser = { id: userId, name: userName, color: userColor };
    this.socket.emit('join_room', {
      userId,
      userName,
      userColor
    });
  }

  // 포스트잇 선택
  selectNote(noteId: string): void {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('note_select', { noteId });
  }

  // 포스트잇 선택 해제
  deselectNote(noteId: string): void {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('note_deselect', { noteId });
  }

  // 실시간 드래그
  sendNoteDrag(noteId: string, x: number, y: number): void {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('note_drag', { noteId, x, y });
  }

  // 실시간 리사이즈
  sendNoteResize(noteId: string, width: number, height: number): void {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('note_resize', { noteId, width, height });
  }

  // 마우스 커서 위치 전송
  sendCursorMove(x: number, y: number): void {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit('cursor_move', { x, y });
  }

  // 일반적인 이벤트 전송 메서드
  emit<K extends OutgoingSocketEvent>(event: K, data: OutgoingSocketEventPayloads[K]): void {
    if (!this.socket || !this.isConnected) return;
    
    this.socket.emit(event, data);
  }

  // 이벤트 리스너 등록
  on<K extends SocketEvent>(event: K, callback: SocketEventCallback<K>): void {
    const handlers = this.callbacks.get(event) ?? new Set<AnySocketCallback>();
    handlers.add(callback as AnySocketCallback);
    this.callbacks.set(event, handlers);
  }

  // 이벤트 리스너 제거
  off<K extends SocketEvent>(event: K, callback?: SocketEventCallback<K>): void {
    const handlers = this.callbacks.get(event);
    if (!handlers) return;

    if (callback) {
      handlers.delete(callback as AnySocketCallback);
      if (handlers.size === 0) {
        this.callbacks.delete(event);
      }
    } else {
      this.callbacks.delete(event);
    }
  }

  // 연결 해제
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
    this.currentUser = null;
    this.callbacks.clear();
  }

  // 연결 상태 확인
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  // 내부 이벤트 리스너 설정
  private setupEventListeners(): void {
    if (!this.socket) return;

    // 사용자 참가/퇴장
    this.socket.on('user_joined', (data: SocketEventPayloads['user_joined']) => {
      this.emitToCallbacks('user_joined', data);
    });

    this.socket.on('user_left', (data: SocketEventPayloads['user_left']) => {
      this.emitToCallbacks('user_left', data);
    });

    // 포스트잇 선택 관련
    this.socket.on('note_selected', (data: SocketEventPayloads['note_selected']) => {
      this.emitToCallbacks('note_selected', data);
    });

    this.socket.on('note_deselected', (data: SocketEventPayloads['note_deselected']) => {
      this.emitToCallbacks('note_deselected', data);
    });

    // 실시간 드래그/리사이즈
    this.socket.on('note_dragging', (data: SocketEventPayloads['note_dragging']) => {
      this.emitToCallbacks('note_dragging', data);
    });

    this.socket.on('note_resizing', (data: SocketEventPayloads['note_resizing']) => {
      this.emitToCallbacks('note_resizing', data);
    });

    // 마우스 커서
    this.socket.on('user_cursor', (data: SocketEventPayloads['user_cursor']) => {
      this.emitToCallbacks('user_cursor', data);
    });

    // 포스트잇 CRUD
    this.socket.on('note_created', (data: SocketEventPayloads['note_created']) => {
      this.emitToCallbacks('note_created', data);
    });

    this.socket.on('note_updated', (data: SocketEventPayloads['note_updated']) => {
      this.emitToCallbacks('note_updated', data);
    });

    this.socket.on('note_deleted', (data: SocketEventPayloads['note_deleted']) => {
      this.emitToCallbacks('note_deleted', data);
    });

    // 워크스페이스 사용자 목록
    this.socket.on('workspace_users', (users: SocketEventPayloads['workspace_users']) => {
      this.emitToCallbacks('workspace_users', users);
    });

    // 오류 처리
    this.socket.on('error', (error: SocketEventPayloads['error']) => {
      console.error('웹소켓 오류:', error);
      this.emitToCallbacks('error', error);
    });
  }

  // 콜백 함수들에게 이벤트 전달
  private emitToCallbacks<K extends SocketEvent>(event: K, data: SocketEventPayloads[K]): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      callbacks.forEach(handler => {
        try {
          (handler as SocketEventCallback<K>)(data);
        } catch (error) {
          console.error(`이벤트 ${event} 콜백 실행 오류:`, error);
        }
      });
    }
  }
}

// 싱글톤 인스턴스
const resolveDefaultSocketUrl = (): string => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return import.meta.env.DEV ? 'http://localhost:3001' : 'http://backend:3001';
};

export const socketService = new SocketService(resolveDefaultSocketUrl());
