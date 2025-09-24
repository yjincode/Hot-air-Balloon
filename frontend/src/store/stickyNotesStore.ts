import { create } from 'zustand';
import type { StickyNote, EditLock } from '../types/stickyNote';
import { generateId, getRandomColor } from '../utils/helpers';

interface StickyNotesState {
  notes: StickyNote[];
  editLocks: EditLock[];
  
  // 포스트잇 CRUD
  addNote: (content: string, zone: 'fire' | 'forces', x: number, y: number, userId: string) => void;
  updateNote: (id: string, updates: Partial<StickyNote>) => void;
  deleteNote: (id: string) => void;
  moveNote: (id: string, x: number, y: number) => void;
  
  // 편집 잠금 관리
  lockNoteForEdit: (noteId: string, userId: string, userName: string) => boolean;
  unlockNote: (noteId: string, userId: string) => void;
  isNoteLocked: (noteId: string, currentUserId: string) => boolean;
  getLockInfo: (noteId: string) => EditLock | undefined;
  
  // 초기화
  setNotes: (notes: StickyNote[]) => void;
}

export const useStickyNotesStore = create<StickyNotesState>((set, get) => ({
  notes: [],
  editLocks: [],

  addNote: (content, zone, x, y, userId) => {
    const randomColorData = getRandomColor();
    const newNote: StickyNote = {
      id: generateId(),
      content,
      zone,
      x,
      y,
      color: randomColorData.color,
      image: randomColorData.image,
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      isBeingEdited: false,
    };
    
    set((state) => ({
      notes: [...state.notes, newNote]
    }));
  },

  updateNote: (id, updates) => {
    set((state) => ({
      notes: state.notes.map(note =>
        note.id === id
          ? { ...note, ...updates, updatedAt: new Date() }
          : note
      )
    }));
  },

  deleteNote: (id) => {
    set((state) => ({
      notes: state.notes.filter(note => note.id !== id),
      editLocks: state.editLocks.filter(lock => lock.noteId !== id)
    }));
  },

  moveNote: (id, x, y) => {
    set((state) => ({
      notes: state.notes.map(note =>
        note.id === id
          ? { ...note, x, y, updatedAt: new Date() }
          : note
      )
    }));
  },

  lockNoteForEdit: (noteId, userId, userName) => {
    const { editLocks } = get();
    const existingLock = editLocks.find(lock => lock.noteId === noteId);
    
    if (existingLock && existingLock.userId !== userId) {
      return false; // 이미 다른 사용자가 편집 중
    }
    
    const newLock: EditLock = {
      noteId,
      userId,
      userName,
      timestamp: new Date()
    };
    
    set((state) => ({
      editLocks: [...state.editLocks.filter(lock => lock.noteId !== noteId), newLock],
      notes: state.notes.map(note =>
        note.id === noteId
          ? { ...note, isBeingEdited: true, editingUserId: userId, editingUserName: userName }
          : note
      )
    }));
    
    return true;
  },

  unlockNote: (noteId, userId) => {
    const { editLocks } = get();
    const lock = editLocks.find(lock => lock.noteId === noteId && lock.userId === userId);
    
    if (!lock) return;
    
    set((state) => ({
      editLocks: state.editLocks.filter(lock => lock.noteId !== noteId),
      notes: state.notes.map(note =>
        note.id === noteId
          ? { ...note, isBeingEdited: false, editingUserId: undefined, editingUserName: undefined }
          : note
      )
    }));
  },

  isNoteLocked: (noteId, currentUserId) => {
    const { editLocks } = get();
    const lock = editLocks.find(lock => lock.noteId === noteId);
    return lock ? lock.userId !== currentUserId : false;
  },

  getLockInfo: (noteId) => {
    const { editLocks } = get();
    return editLocks.find(lock => lock.noteId === noteId);
  },

  setNotes: (notes) => {
    set({ notes });
  }
}));