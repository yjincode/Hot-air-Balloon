const express = require('express');
const Joi = require('joi');
const StickyNote = require('../models/StickyNote');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// 기존 프론트엔드 구조에 맞춘 단순한 검증 스키마
const stickyNoteSchema = Joi.object({
  x: Joi.number().min(0).max(20000).required(),
  y: Joi.number().min(0).max(20000).required(),
  width: Joi.number().min(100).max(2000).required(),
  height: Joi.number().min(100).max(2000).required(),
  color: Joi.string().valid('#FFFE99', '#87CEEB', '#98FB98').required(),
  text: Joi.string().max(5000).allow('').optional(),
  zIndex: Joi.number().min(0).max(10000).optional()
});

// 모든 포스트잇 조회 (단순하게)
router.get('/', async (req, res) => {
  try {
    const notes = await StickyNote.find().sort({ lastModified: -1 });
    res.json(notes);
  } catch (error) {
    console.error('포스트잇 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 특정 포스트잇 조회
router.get('/:id', async (req, res) => {
  try {
    const note = await StickyNote.findOne({ id: req.params.id });
    
    if (!note) {
      return res.status(404).json({ error: '포스트잇을 찾을 수 없습니다.' });
    }

    res.json(note);
  } catch (error) {
    console.error('포스트잇 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 새 포스트잇 생성
router.post('/', async (req, res) => {
  try {
    // 입력 검증
    const { error, value } = stickyNoteSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // 총 포스트잇 개수 제한 (단순화)
    const noteCount = await StickyNote.countDocuments();
    if (noteCount >= 100) {
      return res.status(400).json({ error: '최대 100개의 포스트잇만 생성할 수 있습니다.' });
    }

    const noteData = {
      ...value,
      id: uuidv4(),
      lastModified: Date.now()
    };

    const note = new StickyNote(noteData);
    await note.save();

    // WebSocket으로 실시간 알림
    req.app.get('io').emit('note_created', {
      note: noteData,
      timestamp: Date.now()
    });

    res.status(201).json(note);
  } catch (error) {
    console.error('포스트잇 생성 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 포스트잇 업데이트
router.put('/:id', async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = ['text', 'x', 'y', 'width', 'height', 'zIndex'];
    const actualUpdates = {};

    // 허용된 필드만 업데이트
    for (const key of allowedUpdates) {
      if (updates[key] !== undefined) {
        actualUpdates[key] = updates[key];
      }
    }

    actualUpdates.lastModified = Date.now();

    const note = await StickyNote.findOneAndUpdate(
      { id: req.params.id },
      actualUpdates,
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ error: '포스트잇을 찾을 수 없습니다.' });
    }

    // WebSocket으로 실시간 알림
    req.app.get('io').emit('note_updated', {
      noteId: req.params.id,
      changes: actualUpdates,
      timestamp: Date.now()
    });

    res.json(note);
  } catch (error) {
    console.error('포스트잇 업데이트 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 포스트잇 삭제
router.delete('/:id', async (req, res) => {
  try {
    const note = await StickyNote.findOneAndDelete({ id: req.params.id });
    
    if (!note) {
      return res.status(404).json({ error: '포스트잇을 찾을 수 없습니다.' });
    }

    // WebSocket으로 실시간 알림
    req.app.get('io').emit('note_deleted', {
      noteId: req.params.id,
      timestamp: Date.now()
    });

    res.json({ message: '포스트잇이 삭제되었습니다.' });
  } catch (error) {
    console.error('포스트잇 삭제 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 포스트잇 일괄 업데이트 (z-index 정렬 등)
router.patch('/bulk', async (req, res) => {
  try {
    const { updates } = req.body; // [{ id, changes }, ...]
    
    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({ error: '업데이트할 데이터가 없습니다.' });
    }

    const results = [];
    
    for (const update of updates) {
      const { id, changes } = update;
      const allowedChanges = {};
      
      // 허용된 필드만 업데이트
      ['x', 'y', 'width', 'height', 'zIndex'].forEach(field => {
        if (changes[field] !== undefined) {
          allowedChanges[field] = changes[field];
        }
      });

      if (Object.keys(allowedChanges).length > 0) {
        allowedChanges.lastModified = Date.now();
        
        const note = await StickyNote.findOneAndUpdate(
          { id },
          allowedChanges,
          { new: true }
        );
        
        if (note) {
          results.push(note);
          
          // 실시간 알림
          req.app.get('io').emit('note_updated', {
            noteId: id,
            changes: allowedChanges,
            timestamp: Date.now()
          });
        }
      }
    }

    res.json({ updated: results.length, notes: results });
  } catch (error) {
    console.error('일괄 업데이트 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;