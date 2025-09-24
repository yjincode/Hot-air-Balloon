# 🎈 Hot Air Balloon - 실시간 협업 포스트잇 서비스

실시간 웹소켓 기반 협업 포스트잇 애플리케이션입니다. 여러 사용자가 동시에 포스트잇을 생성, 편집, 이동할 수 있으며, 다른 사용자의 활동을 실시간으로 확인할 수 있습니다.

## 🚀 주요 기능

### ✨ 실시간 협업
- **동시 편집**: 여러 사용자가 동시에 작업 가능
- **실시간 선택 표시**: 다른 사용자가 선택한 포스트잇에 색상 테두리 표시
- **사용자 정보 표시**: 누가 어떤 포스트잇을 편집하고 있는지 실시간 표시
- **실시간 드래그**: 다른 사용자의 드래그/리사이즈 동작을 실시간으로 확인

### 🔒 보안 강화
- **XSS 방지**: HTML 대신 구조화된 텍스트 블록 사용
- **입력 검증**: 서버에서 모든 입력 데이터 검증
- **Rate Limiting**: API 요청 제한으로 남용 방지
- **안전한 렌더링**: 사용자 입력을 안전하게 이스케이프

### 📝 포스트잇 기능
- **드래그 앤 드롭**: 마우스로 포스트잇 위치 변경
- **크기 조절**: 비율 유지하며 포스트잇 크기 조절
- **텍스트 편집**: 안전한 텍스트 편집 (볼드, 이탤릭, 색상 등)
- **Z-Index 관리**: 포스트잇 레이어 순서 변경
- **다양한 색상**: 노란색, 파란색, 초록색 포스트잇

## 🛠️ 기술 스택

### 백엔드
- **Node.js + Express**: REST API 서버
- **Socket.io**: 실시간 웹소켓 통신
- **MongoDB + Mongoose**: 데이터베이스
- **Joi**: 입력 검증
- **Helmet**: 보안 헤더

### 프론트엔드
- **React 19 + TypeScript**: 사용자 인터페이스
- **Vite**: 빌드 도구
- **Zustand**: 상태 관리
- **Socket.io-client**: 웹소켓 클라이언트
- **Tailwind CSS**: 스타일링

## 📦 설치 및 실행

### 1. 저장소 클론
\`\`\`bash
git clone <repository-url>
cd "hot-air Balloon"
\`\`\`

### 2. 백엔드 설정
\`\`\`bash
cd backend
npm install

# 환경변수 설정
cp .env.example .env
# .env 파일을 편집하여 MongoDB URI 등 설정

# 개발 서버 실행
npm run dev
\`\`\`

### 3. 프론트엔드 설정
\`\`\`bash
cd ../frontend
npm install

# 개발 서버 실행
npm run dev
\`\`\`

### 4. MongoDB 설정
MongoDB가 실행되고 있어야 합니다:
\`\`\`bash
# MongoDB 설치 (macOS)
brew install mongodb-community

# MongoDB 실행
brew services start mongodb-community
\`\`\`

## 🌐 접속 정보

- **프론트엔드**: http://localhost:5173
- **백엔드 API**: http://localhost:3001
- **웹소켓**: ws://localhost:3001

## 📋 환경변수 설정

### 백엔드 (.env)
\`\`\`env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/hot-air-balloon
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=24h
\`\`\`

## 🎯 사용법

### 1. 포스트잇 생성
- 우하단의 + 버튼 클릭
- 색상 선택
- 텍스트 입력

### 2. 포스트잇 편집
- **이동**: 포스트잇을 드래그
- **크기 조절**: 우하단 모서리를 드래그
- **텍스트 편집**: 더블클릭 또는 우클릭 → 편집
- **삭제**: 호버 시 나타나는 X 버튼 클릭

### 3. 실시간 협업
- 다른 사용자가 선택한 포스트잇은 **빨간 테두리**로 표시
- 편집 중인 사용자 이름이 포스트잇 위에 표시
- 다른 사용자가 선택한 포스트잇은 편집 불가

### 4. 레이어 관리
- 우클릭 → 앞으로/뒤로 보내기
- 맨 앞으로/맨 뒤로 보내기

## 🔧 개발 가이드

### API 엔드포인트

#### 포스트잇 관리
- \`GET /api/sticky-notes?workspaceId={id}\` - 포스트잇 목록 조회
- \`POST /api/sticky-notes\` - 새 포스트잇 생성
- \`PUT /api/sticky-notes/{id}\` - 포스트잇 업데이트
- \`DELETE /api/sticky-notes/{id}\` - 포스트잇 삭제

#### 사용자 관리
- \`GET /api/users/online\` - 온라인 사용자 조회
- \`POST /api/users\` - 사용자 생성/업데이트

#### 워크스페이스 관리
- \`GET /api/workspaces\` - 워크스페이스 목록
- \`POST /api/workspaces\` - 워크스페이스 생성

### 웹소켓 이벤트

#### 클라이언트 → 서버
- \`join_workspace\` - 워크스페이스 참가
- \`note_select\` - 포스트잇 선택
- \`note_deselect\` - 포스트잇 선택 해제
- \`note_drag\` - 실시간 드래그
- \`note_resize\` - 실시간 리사이즈
- \`cursor_move\` - 마우스 커서 위치

#### 서버 → 클라이언트
- \`user_joined\` - 사용자 참가
- \`user_left\` - 사용자 퇴장
- \`note_selected\` - 포스트잇 선택됨
- \`note_deselected\` - 포스트잇 선택 해제됨
- \`note_dragging\` - 실시간 드래그
- \`note_resizing\` - 실시간 리사이즈
- \`note_created\` - 포스트잇 생성
- \`note_updated\` - 포스트잇 업데이트
- \`note_deleted\` - 포스트잇 삭제

## 🛡️ 보안 고려사항

1. **XSS 방지**: HTML 직접 삽입 대신 구조화된 텍스트 사용
2. **입력 검증**: 서버에서 Joi를 통한 스키마 검증
3. **Rate Limiting**: API 요청 제한
4. **CORS 설정**: 허용된 도메인만 접근 가능
5. **크기 제한**: 포스트잇 개수, 텍스트 길이, 파일 크기 제한

## 🚧 향후 개선사항

- [ ] 사용자 인증 시스템
- [ ] 권한 관리 (읽기 전용, 편집 가능)
- [ ] 히스토리/버전 관리
- [ ] 댓글 기능
- [ ] 이미지 첨부
- [ ] 템플릿 기능
- [ ] 모바일 앱

## 📄 라이선스

MIT License

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit your Changes (\`git commit -m 'Add some AmazingFeature'\`)
4. Push to the Branch (\`git push origin feature/AmazingFeature\`)
5. Open a Pull Request