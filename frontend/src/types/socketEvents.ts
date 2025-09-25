export interface ConnectPayload {
  id: string;
  name: string;
  color: string;
}

export interface DisconnectPayload {
  reason: string;
}

export interface NoteSelectedPayload {
  noteId: string;
  userId: string;
  userName: string;
  userColor?: string;
  timestamp?: number;
}

export interface NoteDeselectedPayload {
  noteId: string;
  userId: string;
  timestamp?: number;
}

export interface NotePositionPayload {
  noteId: string;
  x: number;
  y: number;
  timestamp?: number;
  userId?: string;
}

export interface NoteResizePayload {
  noteId: string;
  width: number;
  height: number;
  timestamp?: number;
  userId?: string;
}

export interface NoteRecord {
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
  lastModified?: number;
}

export interface NoteCreatedPayload {
  note: NoteRecord;
  timestamp: number;
}

export interface NoteUpdatedPayload {
  noteId: string;
  changes: Partial<NoteRecord>;
  timestamp: number;
}

export interface NoteDeletedPayload {
  noteId: string;
  timestamp: number;
}

export type ZIndexSingleAction = 'bring_to_front' | 'send_to_back';
export type ZIndexBatchAction = 'bring_forward' | 'send_backward';

export interface NoteZIndexChangedPayload {
  noteId: string;
  zIndex: number;
  action: ZIndexSingleAction;
  timestamp: number;
}

export interface ZIndexChangeEntry {
  noteId: string;
  zIndex: number;
}

export interface NoteZIndexBatchChangedPayload {
  changes: ZIndexChangeEntry[];
  action: ZIndexBatchAction;
  timestamp: number;
}

export interface WorkspaceUserSummary {
  id: string;
  name: string;
  color?: string;
  cursorX?: number;
  cursorY?: number;
  isActive?: boolean;
}

export type SocketEventPayloads = {
  connect: ConnectPayload;
  disconnect: DisconnectPayload;
  note_selected: NoteSelectedPayload;
  note_deselected: NoteDeselectedPayload;
  note_created: NoteCreatedPayload;
  note_updated: NoteUpdatedPayload;
  note_deleted: NoteDeletedPayload;
  note_z_index_changed: NoteZIndexChangedPayload;
  note_z_index_batch_changed: NoteZIndexBatchChangedPayload;
  note_dragging: NotePositionPayload;
  note_resizing: NoteResizePayload;
  user_cursor: NotePositionPayload;
  user_joined: WorkspaceUserSummary;
  user_left: WorkspaceUserSummary;
  workspace_users: WorkspaceUserSummary[];
  error: unknown;
};

export type SocketEvent = keyof SocketEventPayloads;

export type SocketEventCallback<K extends SocketEvent> = (payload: SocketEventPayloads[K]) => void;

export type OutgoingSocketEventPayloads = {
  note_z_index_changed: {
    noteId: string;
    zIndex: number;
    action: ZIndexSingleAction;
  };
  note_z_index_batch_changed: {
    changes: ZIndexChangeEntry[];
    action: ZIndexBatchAction;
  };
};

export type OutgoingSocketEvent = keyof OutgoingSocketEventPayloads;
