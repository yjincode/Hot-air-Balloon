const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Allow long running API requests/websocket upgrades before timeout.
server.setTimeout(5 * 60 * 1000); // 5 minutes
server.keepAliveTimeout = 65 * 1000; // keep-alive window slightly above default
server.headersTimeout = 70 * 1000;
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || ["http://localhost:5173", "http://localhost:3000", "http://localhost:80"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// 미들웨어
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || ["http://localhost:5173", "http://localhost:3000", "http://localhost:80"],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Rate Limiting (완화)
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1분
  max: 1000 // 최대 1000 요청 (개발용으로 증가)
});
app.use('/api/', limiter);

// MongoDB 연결 
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hot-air-balloon';
console.log('MongoDB URI:', mongoUri);

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB 연결 성공'))
.catch(err => console.error('MongoDB 연결 실패:', err));

// 모델 임포트
const StickyNote = require('./models/StickyNote');

// API 라우트
const stickyNotesRouter = require('./routes/stickyNotes');

// io 객체를 라우터에서 사용할 수 있도록 설정
app.set('io', io);

app.use('/api/sticky-notes', stickyNotesRouter);

// 헬스체크 엔드포인트
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// 웹소켓 연결 관리
const activeConnections = new Map(); // userId -> socketId 매핑
const connectedUsers = new Map(); // userId -> { id, name, color }

io.on('connection', (socket) => {
  console.log('새 사용자 연결:', socket.id);

  // 사용자 참가 (단순화)
  socket.on('join_room', ({ userId, userName, userColor }) => {
    try {
      // 이전 연결 정리
      if (activeConnections.has(userId)) {
        const oldSocketId = activeConnections.get(userId);
        const oldSocket = io.sockets.sockets.get(oldSocketId);
        if (oldSocket) {
          oldSocket.disconnect();
        }
      }

      // 새 연결 등록
      activeConnections.set(userId, socket.id);
      socket.userId = userId;
      socket.userName = userName;
      socket.userColor = userColor;

      connectedUsers.set(userId, {
        id: userId,
        name: userName,
        color: userColor
      });

      // 현재 사용자에게 전체 참여자 목록 전달
      socket.emit('workspace_users', Array.from(connectedUsers.values()));

      // 다른 사용자들에게 새 사용자 알림
      socket.broadcast.emit('user_joined', {
        id: userId,
        name: userName,
        color: userColor
      });

      console.log(`사용자 ${userName} (${userId}) 연결`);
    } catch (error) {
      console.error('사용자 연결 오류:', error);
      socket.emit('error', { message: '연결에 실패했습니다.' });
    }
  });

  // 포스트잇 선택
  socket.on('note_select', async ({ noteId }) => {
    try {
      const { userId, userName, userColor } = socket;
      
      console.log('포스트잇 선택 요청:', { noteId, userId, userName, userColor });
      
      // 사용자 정보가 없으면 에러 처리
      if (!userId || !userName) {
        console.error('사용자 정보가 없습니다:', { userId, userName });
        return;
      }
      
      // DB에서 선택 상태 업데이트
      await StickyNote.findOneAndUpdate(
        { id: noteId },
        { 
          selectedBy: userId,
          selectedByName: userName,
          selectedByColor: userColor
        }
      );

      // 다른 사용자들에게 선택 알림
      socket.broadcast.emit('note_selected', {
        noteId,
        userId,
        userName,
        userColor,
        timestamp: Date.now()
      });

      console.log(`사용자 ${userName}이 포스트잇 ${noteId}를 선택`);
    } catch (error) {
      console.error('포스트잇 선택 오류:', error);
    }
  });

  // 포스트잇 선택 해제
  socket.on('note_deselect', async ({ noteId }) => {
    try {
      const { userId } = socket;
      
      // DB에서 선택 해제
      await StickyNote.findOneAndUpdate(
        { id: noteId },
        { 
          $unset: { 
            selectedBy: "",
            selectedByName: "",
            selectedByColor: ""
          } 
        }
      );

      // 다른 사용자들에게 선택 해제 알림
      socket.broadcast.emit('note_deselected', {
        noteId,
        userId,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('포스트잇 선택 해제 오류:', error);
    }
  });

  // 실시간 드래그
  socket.on('note_drag', ({ noteId, x, y }) => {
    const { userId } = socket;
    
    // 다른 사용자들에게 실시간 드래그 위치 전송
    socket.broadcast.emit('note_dragging', {
      noteId,
      x,
      y,
      userId,
      timestamp: Date.now()
    });
  });

  // 실시간 리사이즈
  socket.on('note_resize', ({ noteId, width, height }) => {
    const { userId } = socket;
    
    socket.broadcast.emit('note_resizing', {
      noteId,
      width,
      height,
      userId,
      timestamp: Date.now()
    });
  });

  // 마우스 커서 위치
  socket.on('cursor_move', ({ x, y }) => {
    const { userId } = socket;
    
    socket.broadcast.emit('user_cursor', {
      userId,
      x,
      y,
      timestamp: Date.now()
    });
  });

  // Z-index 변경 (단일 포스트잇)
  socket.on('note_z_index_changed', (data) => {
    console.log('Z-index 변경 요청:', data);
    
    // 다른 사용자들에게 Z-index 변경 알림
    socket.broadcast.emit('note_z_index_changed', {
      noteId: data.noteId,
      zIndex: data.zIndex,
      action: data.action,
      timestamp: Date.now()
    });
  });

  // Z-index 일괄 변경 (여러 포스트잇)
  socket.on('note_z_index_batch_changed', (data) => {
    console.log('Z-index 일괄 변경 요청:', data);
    
    // 다른 사용자들에게 Z-index 일괄 변경 알림
    socket.broadcast.emit('note_z_index_batch_changed', {
      changes: data.changes,
      action: data.action,
      timestamp: Date.now()
    });
  });

  // 연결 해제
  socket.on('disconnect', async () => {
    try {
      const { userId } = socket;

      if (userId) {
        const activeSocketId = activeConnections.get(userId);
        if (activeSocketId && activeSocketId !== socket.id) {
          // 새 세션으로 대체된 이전 소켓 정리 무시
          return;
        }

        const userInfo = connectedUsers.get(userId);

        // 활성 연결에서 제거
        activeConnections.delete(userId);
        connectedUsers.delete(userId);

        // 사용자가 선택한 모든 포스트잇 선택 해제
        await StickyNote.updateMany(
          { selectedBy: userId },
          { 
            $unset: { 
              selectedBy: "",
              selectedByName: "",
              selectedByColor: ""
            } 
          }
        );

        // 다른 사용자들에게 사용자 퇴장 알림
        socket.broadcast.emit('user_left', {
          id: userId,
          name: userInfo?.name,
          color: userInfo?.color
        });

        const displayName = userInfo?.name ? `${userInfo.name} (${userId})` : userId;
        console.log(`사용자 ${displayName} 연결 해제`);
      }
    } catch (error) {
      console.error('연결 해제 처리 오류:', error);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
});
