const express = require('express');
const User = require('../models/User');
const router = express.Router();

// 온라인 사용자 목록 조회
router.get('/online', async (req, res) => {
  try {
    const { workspaceId } = req.query;
    
    const query = { isOnline: true };
    if (workspaceId) {
      query.currentWorkspace = workspaceId;
    }

    const users = await User.find(query).select('id name color cursor lastSeen');
    res.json(users);
  } catch (error) {
    console.error('온라인 사용자 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 정보 조회
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ id: req.params.id }).select('-__v');
    
    if (!user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    res.json(user);
  } catch (error) {
    console.error('사용자 조회 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

// 사용자 생성/업데이트
router.post('/', async (req, res) => {
  try {
    const { id, name, email, color } = req.body;
    
    const userData = {
      id,
      name,
      email,
      color: color || '#3B82F6'
    };

    const user = await User.findOneAndUpdate(
      { id },
      userData,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(user);
  } catch (error) {
    console.error('사용자 생성/업데이트 오류:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
});

module.exports = router;