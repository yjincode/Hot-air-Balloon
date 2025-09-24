# 🎈 Hot-air Balloon 팀 회고 사이트 - 완전 Docker 배포 가이드

## 🚀 빠른 시작 (원클릭 배포)

### 1. 자동 배포 스크립트 실행
```bash
cd deployment
./deploy.sh
```

### 2. 접속 확인
- **메인 애플리케이션**: http://localhost:8080
- **백엔드 API**: http://localhost:3001
- **MongoDB 관리도구**: http://localhost:8081 (admin/admin123)

## 🌐 팀원 접근 설정

### 1. 내 IP 주소 확인
```bash
# macOS/Linux
ifconfig | grep 'inet ' | grep -v 127.0.0.1

# Windows
ipconfig | findstr "IPv4"
```

### 2. 방화벽 포트 열기
```bash
# macOS (필요시)
sudo pfctl -f /etc/pf.conf

# Ubuntu/Linux
sudo ufw allow 8080
sudo ufw allow 3001

# Windows
# 제어판 > 시스템 및 보안 > Windows Defender 방화벽 > 고급 설정
# 인바운드 규칙에서 8080, 3001 포트 허용
```

### 3. 팀원 접속 주소
```
http://[당신의_IP_주소]:8080
예: http://192.168.1.100:8080
```

## 📋 전체 서비스 구성

### 서비스 목록
- **nginx**: 리버스 프록시 (포트 8080)
- **frontend**: React 앱 (내부 포트 80)
- **backend**: Node.js API + Socket.io (포트 3001)
- **mongodb**: MongoDB 데이터베이스 (포트 27017)
- **mongo-express**: DB 관리도구 (포트 8081)

### 포트 매핑
```
8080 → nginx → frontend/backend (메인 접근점)
3001 → backend (직접 API 접근)
8081 → mongo-express (DB 관리)
27017 → mongodb (DB 직접 접근)
```

## 📊 MongoDB 설정 정보

### 기본 설정
- **포트**: 27017
- **데이터베이스**: hot-air-balloon
- **관리자 계정**: admin / password123
- **앱 계정**: app_user / app_password123

### MongoDB Express (웹 관리도구)
- **URL**: http://localhost:8081
- **사용자명**: admin
- **비밀번호**: admin123

### 데이터 볼륨
- **볼륨명**: mongodb_data
- **경로**: /data/db (컨테이너 내부)

## 🔧 트러블슈팅

### 포트 충돌 시
```bash
# 다른 포트로 변경 (docker-compose.yml 수정)
ports:
  - "27018:27017"  # 27018 포트로 변경
```

### 데이터 초기화
```bash
# 볼륨 삭제 후 재시작
docker-compose down -v
docker-compose up -d
```

### 연결 테스트
```bash
# MongoDB 컨테이너 내부 접속
docker exec -it hot-air-balloon-mongodb mongosh

# 데이터베이스 확인
use hot-air-balloon
show collections
```

## 📝 주요 컬렉션 및 인덱스 (단순화된 스키마)

### StickyNotes 컬렉션 (유일한 컬렉션)
- `id` 유니크 인덱스 (포스트잇 고유 ID)
- `lastModified` 인덱스 (내림차순, 성능 최적화)
- `selectedBy` 인덱스 (실시간 협업용)

### 포스트잇 데이터 구조
```javascript
{
  id: "unique-id",           // 고유 ID
  x: 200,                    // X 좌표
  y: 150,                    // Y 좌표  
  width: 200,                // 너비
  height: 200,               // 높이
  color: "#FFFE99",          // 색상 (노란색/파란색/초록색)
  text: "포스트잇 내용",      // 텍스트 내용
  zIndex: 100,               // 레이어 순서
  selectedBy: "user-id",     // 선택한 사용자 (실시간 협업)
  selectedByName: "사용자명", // 선택한 사용자 이름
  selectedByColor: "#3B82F6", // 선택한 사용자 색상
  lastModified: Date         // 최종 수정 시간
}
```

## 🔐 보안 고려사항

1. **프로덕션 환경에서는 반드시 비밀번호 변경**
2. **네트워크 접근 제한 설정**
3. **정기적인 백업 설정**
4. **SSL/TLS 연결 사용 권장**
