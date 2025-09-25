# 🎈 Hot Air Balloon - 팀 회고 협업 도구

실시간 협업이 가능한 웹 기반 팀 회고 도구입니다. Hot Air Balloon 회고 방식을 활용하여 포스트잇으로 팀의 의견을 시각적으로 정리하고 공유할 수 있습니다.

## ✨ 핵심 기능

### 📝 실시간 포스트잇 관리
- **포스트잇 생성**: 3가지 색상(노란색, 파란색, 초록색) 선택 가능
- **실시간 편집**: 텍스트 내용을 즉시 수정하고 모든 사용자에게 동기화
- **드래그 & 드롭**: 부드러운 드래그로 포스트잇 위치 이동 (디바운싱 적용)
- **크기 조절**: 비율을 유지한 리사이즈 기능
- **레이어 관리**: 우클릭 메뉴를 통한 Z-index 조절 (맨 앞으로, 앞으로, 뒤로, 맨 뒤로)

### 🔄 실시간 협업 기능
- **사용자 로그인**: 간편한 사용자 이름 입력으로 협업 시작
- **실시간 동기화**: WebSocket 기반 즉각적인 변경사항 공유
- **동시 편집 제어**: 다른 사용자가 편집 중인 포스트잇 보호 (테두리 표시)
- **사용자 상태 표시**: 누가 어떤 포스트잇을 편집 중인지 실시간 시각화
- **연결 상태 모니터링**: 네트워크 연결 상태 실시간 표시 및 자동 재연결

### 🎯 팀 회고 전용 구성
4개 영역으로 구성된 Hot Air Balloon 회고 방식:
- **위쪽**: Fire & Hot Air (Push Forward) - 팀을 앞으로 나아가게 하는 긍정적 동력
- **아래쪽**: Forces Pulling Down (Hindrance) - 팀을 방해하는 요소들
- **왼쪽**: 스터디에 기대하는 점
- **오른쪽**: 스터디에서 우려되는 점

### ⚡ 성능 최적화
- **디바운싱**: 드래그 중에는 로컬 상태만 업데이트하고 완료 시에만 서버 저장
- **WebSocket 재연결**: 네트워크 끊김 시 자동 재연결 시도 (최대 5회)
- **효율적 상태 관리**: Zustand 기반 경량 상태 관리로 불필요한 리렌더링 방지
- **Rate Limiting**: API 호출 제한으로 서버 부하 방지 (1분당 1000회)

## 🛠 기술 스택

### Frontend
- **React 18** + **TypeScript**: 현대적인 프론트엔드 프레임워크
- **Vite**: 빠른 개발 서버 및 빌드 도구
- **Socket.io Client**: 실시간 통신
- **Zustand**: 경량 상태 관리
- **CSS3**: 반응형 디자인 및 애니메이션

### Backend
- **Node.js** + **Express**: 서버 프레임워크
- **Socket.io**: 실시간 WebSocket 통신
- **MongoDB**: NoSQL 데이터베이스
- **Mongoose**: MongoDB ODM
- **Helmet**: 보안 헤더 설정
- **Rate Limiting**: API 호출 제한

### DevOps & Deployment
- **Docker**: 컨테이너화
- **Docker Compose**: 멀티 컨테이너 오케스트레이션
- **Nginx**: 리버스 프록시 및 정적 파일 서빙

## 📁 프로젝트 구조

```
hot-air-balloon/
├── frontend/                 # React 프론트엔드
│   ├── src/
│   │   ├── components/      # 재사용 가능한 컴포넌트
│   │   │   └── StickyNote.tsx
│   │   ├── services/        # API 및 WebSocket 서비스
│   │   │   ├── api/
│   │   │   └── socket/
│   │   ├── store/           # 상태 관리
│   │   ├── types/           # TypeScript 타입 정의
│   │   └── App.tsx          # 메인 애플리케이션
│   ├── public/              # 정적 파일 (이미지)
│   └── Dockerfile
├── backend/                  # Node.js 백엔드
│   ├── src/
│   │   ├── models/          # MongoDB 스키마
│   │   ├── routes/          # API 라우트
│   │   └── index.js         # 서버 엔트리포인트
│   └── Dockerfile
└── deployment/              # 배포 설정
    ├── docker-compose.yml
    └── nginx/
```

## 🚀 실행 방법

### 개발 환경

1. **저장소 클론**
```bash
git clone <repository-url>
cd "hot-air Balloon"
```

2. **백엔드 실행**
```bash
cd backend
npm install
npm start  # 포트 3001에서 실행
```

3. **프론트엔드 실행**
```bash
cd frontend
npm install
npm run dev  # 포트 5173에서 실행
```

4. **MongoDB 실행** (로컬 개발용)
```bash
# MongoDB 도커 컨테이너 실행
docker run -d -p 27017:27017 --name mongodb mongo:7.0
```

### 프로덕션 배포 (Docker Compose)

```bash
cd deployment
docker-compose up -d
```

- 애플리케이션: http://localhost:8080
- MongoDB Express: http://localhost:8081

## 📋 데이터베이스 스키마

### StickyNote Collection
```javascript
{
  id: String,              // 고유 식별자
  x: Number,               // X 좌표 (0-20000)
  y: Number,               // Y 좌표 (0-20000)
  width: Number,           // 너비 (100-2000)
  height: Number,          // 높이 (100-2000)
  color: String,           // 색상 (#FFFE99, #87CEEB, #98FB98)
  text: String,            // 텍스트 내용 (최대 5000자)
  zIndex: Number,          // 레이어 순서 (0-10000)
  selectedBy: String,      // 선택한 사용자 ID
  selectedByName: String,  // 선택한 사용자 이름
  selectedByColor: String, // 선택한 사용자 색상
  lastModified: Date       // 최종 수정 시간
}
```

## 🔧 환경 변수

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
```

### Backend (.env)
```env
MONGODB_URI=mongodb://localhost:27017/hot-air-balloon
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

## 🎮 사용법

1. **사용자 로그인**: 애플리케이션 시작 시 사용자 이름 입력
2. **포스트잇 생성**: 우하단 + 버튼 클릭 → 색상 선택 → 내용 입력
3. **포스트잇 편집**:
   - 더블클릭으로 텍스트 편집
   - 드래그로 위치 이동
   - 우하단 핸들로 크기 조절
   - 우클릭으로 레이어 순서 변경
4. **실시간 협업**: 다른 사용자의 편집 상황을 실시간으로 확인

## 🔄 WebSocket 이벤트

### 클라이언트 → 서버
- `join_room`: 사용자 방 참가
- `note_select`/`note_deselect`: 포스트잇 선택/해제
- `note_drag`/`note_resize`: 실시간 드래그/리사이즈
- `note_z_index_changed`: 단일 포스트잇 Z-index 변경
- `note_z_index_batch_changed`: 복수 포스트잇 Z-index 일괄 변경
- `cursor_move`: 마우스 커서 위치

### 서버 → 클라이언트
- `user_joined`/`user_left`: 사용자 참가/퇴장
- `note_selected`/`note_deselected`: 포스트잇 선택 상태 변경
- `note_created`/`note_updated`/`note_deleted`: CRUD 작업 알림
- `note_dragging`/`note_resizing`: 실시간 변경사항
- `note_z_index_changed`/`note_z_index_batch_changed`: Z-index 동기화

## 🛡 보안 및 성능

- **Rate Limiting**: API 호출 제한 (1분당 1000회)
- **CORS 설정**: 안전한 도메인 간 통신
- **Helmet**: 보안 헤더 설정
- **MongoDB 인증**: 사용자별 접근 제어
- **WebSocket 재연결**: 네트워크 안정성 보장 (최대 5회 재시도)
- **디바운싱**: DB 부하 최소화로 부드러운 UX 제공

## 📝 주요 구현 특징

1. **실시간 협업**: 여러 사용자가 동시에 포스트잇을 편집할 때 충돌 방지
2. **성능 최적화**: 드래그 중 DB 저장 최소화로 부드러운 UX 제공
3. **타입 안정성**: TypeScript 활용한 엄격한 타입 검사
4. **컨테이너화**: Docker 기반 일관된 배포 환경
5. **확장성**: MongoDB와 Socket.io 기반 확장 가능한 아키텍처

## 🔍 개발자 가이드

### API 엔드포인트

#### 포스트잇 관리
- `GET /api/sticky-notes` - 모든 포스트잇 조회
- `POST /api/sticky-notes` - 새 포스트잇 생성
- `PUT /api/sticky-notes/:id` - 포스트잇 업데이트
- `DELETE /api/sticky-notes/:id` - 포스트잇 삭제
- `PUT /api/sticky-notes/bulk-update` - 포스트잇 일괄 업데이트

#### 상태 확인
- `GET /health` - 서버 상태 및 DB 연결 확인

### 로컬 개발 시작하기
```bash
# 백엔드 개발 모드
cd backend && npm run dev

# 프론트엔드 개발 모드
cd frontend && npm run dev
```

## 🤝 기여 방법

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 라이선스

This project is licensed under the MIT License.

---

## 📊 프로젝트 현황

- ✅ 사용자 로그인 시스템 구현
- ✅ 실시간 포스트잇 생성/편집/삭제
- ✅ WebSocket 기반 실시간 협업
- ✅ 드래그 & 드롭으로 위치 이동
- ✅ 크기 조절 및 Z-index 관리
- ✅ 디바운싱을 통한 성능 최적화
- ✅ Docker 컨테이너화
- ✅ 동시 편집 제어 및 사용자 상태 표시
- ✅ 네트워크 재연결 기능