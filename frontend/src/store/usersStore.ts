import { create } from 'zustand';
import type { User } from '../types/user';

interface UsersState {
  currentUser: User | null;
  otherUsers: User[];
  
  setCurrentUser: (user: Partial<User>) => void;
  updateCursor: (userId: string, x: number, y: number) => void;
  addUser: (user: User) => void;
  removeUser: (userId: string) => void;
  setUsers: (users: User[]) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
}

export const useUsersStore = create<UsersState>((set, get) => ({
  currentUser: null,
  otherUsers: [],

  setCurrentUser: (user) => {
    set((state) => ({
      currentUser: state.currentUser ? { ...state.currentUser, ...user } : user as User
    }));
  },

  updateCursor: (userId, x, y) => {
    const { currentUser } = get();
    
    if (currentUser && currentUser.id === userId) {
      set((state) => ({
        currentUser: state.currentUser ? { ...state.currentUser, cursorX: x, cursorY: y } : null
      }));
    } else {
      set((state) => ({
        otherUsers: state.otherUsers.map(user =>
          user.id === userId ? { ...user, cursorX: x, cursorY: y } : user
        )
      }));
    }
  },

  addUser: (user) => {
    set((state) => {
      const exists = state.otherUsers.some(u => u.id === user.id);
      if (exists) return state;
      
      return {
        otherUsers: [...state.otherUsers, user]
      };
    });
  },

  removeUser: (userId) => {
    set((state) => ({
      otherUsers: state.otherUsers.filter(user => user.id !== userId)
    }));
  },

  setUsers: (users) => {
    const { currentUser } = get();
    const otherUsers = users.filter(user => user.id !== currentUser?.id);
    set({ otherUsers });
  },

  updateUser: (userId, updates) => {
    const { currentUser } = get();
    
    if (currentUser && currentUser.id === userId) {
      set((state) => ({
        currentUser: state.currentUser ? { ...state.currentUser, ...updates } : null
      }));
    } else {
      set((state) => ({
        otherUsers: state.otherUsers.map(user =>
          user.id === userId ? { ...user, ...updates } : user
        )
      }));
    }
  }
}));