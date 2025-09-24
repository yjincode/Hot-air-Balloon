const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Workspace = require('../models/Workspace');
const router = express.Router();

// 워크스페이스 목록 조회
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    
    if (!userId) {
      return res.status(400).json({ error: 'userId가 필요합니다.' });
    }

    const workspaces = await Workspace.find({
      $or: [
        { ownerId: userId },
        { 'allowedUsers.userId': userId },
        { isPublic: true }
      ]
    }).select('id name description ownerId isPublic createdAt');

    res.json(workspaces);
  } catch (error) {
    console.error('워크스페이스 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 특정 워크스페이스 조회
router.get('/:id', async (req, res) => {
  try {
    const workspace = await Workspace.findOne({ id: req.params.id });
    
    if (!workspace) {
      return res.status(404).json({ error: '워크스페이스를 찾을 수 없습니다.' });
    }

    res.json(workspace);
  } catch (error) {
    console.error('워크스페이스 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 워크스페이스 생성
router.post('/', async (req, res) => {
  try {
    const { name, description, ownerId, isPublic } = req.body;
    
    const workspaceData = {
      id: uuidv4(),
      name,
      description: description || '',
      ownerId,
      isPublic: isPublic || false,
      allowedUsers: [
        {
          userId: ownerId,
          role: 'owner'
        }
      ]
    };

    const workspace = new Workspace(workspaceData);
    await workspace.save();

    res.status(201).json(workspace);
  } catch (error) {
    console.error('워크스페이스 생성 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 워크스페이스 활성 사용자 조회
router.get('/:id/users', async (req, res) => {
  try {
    const workspace = await Workspace.findOne({ id: req.params.id });
    
    if (!workspace) {
      return res.status(404).json({ error: '워크스페이스를 찾을 수 없습니다.' });
    }

    res.json(workspace.activeUsers);
  } catch (error) {
    console.error('워크스페이스 사용자 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;