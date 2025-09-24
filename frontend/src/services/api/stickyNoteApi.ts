const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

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

export class StickyNoteAPI {
  private static baseURL = `${API_BASE_URL}/api/sticky-notes`;

  // 모든 포스트잇 조회
  static async getAll(): Promise<Note[]> {
    try {
      const response = await fetch(this.baseURL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('포스트잇 조회 오류:', error);
      throw error;
    }
  }

  // 포스트잇 생성
  static async create(noteData: Omit<Note, 'id' | 'lastModified'>): Promise<Note> {
    try {
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(noteData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('포스트잇 생성 오류:', error);
      throw error;
    }
  }

  // 포스트잇 업데이트
  static async update(id: string, updates: Partial<Note>): Promise<Note> {
    try {
      const response = await fetch(`${this.baseURL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('포스트잇 업데이트 오류:', error);
      throw error;
    }
  }

  // 포스트잇 삭제
  static async delete(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseURL}/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('포스트잇 삭제 오류:', error);
      throw error;
    }
  }

  // 일괄 업데이트 (z-index 정렬 등)
  static async bulkUpdate(updates: Array<{ id: string; changes: Partial<Note> }>): Promise<Note[]> {
    try {
      const response = await fetch(`${this.baseURL}/bulk`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ updates }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      return result.notes;
    } catch (error) {
      console.error('일괄 업데이트 오류:', error);
      throw error;
    }
  }
}