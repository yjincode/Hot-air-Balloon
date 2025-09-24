#!/bin/bash

# Hot-air Balloon 프로젝트 배포 스크립트

echo "🎈 Hot-air Balloon 프로젝트 배포를 시작합니다..."

# 현재 디렉토리 확인
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ docker-compose.yml 파일을 찾을 수 없습니다. deployment 폴더에서 실행해주세요."
    exit 1
fi

# Docker 및 Docker Compose 설치 확인
if ! command -v docker &> /dev/null; then
    echo "❌ Docker가 설치되어 있지 않습니다. Docker를 먼저 설치해주세요."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose가 설치되어 있지 않습니다. Docker Compose를 먼저 설치해주세요."
    exit 1
fi

# 기존 컨테이너 정리
echo "🧹 기존 컨테이너를 정리합니다..."
docker-compose down

# 이미지 빌드 및 컨테이너 시작
echo "🔨 이미지를 빌드하고 컨테이너를 시작합니다..."
docker-compose up --build -d

# 컨테이너 상태 확인
echo "📊 컨테이너 상태를 확인합니다..."
sleep 10
docker-compose ps

# 헬스체크
echo "🏥 서비스 헬스체크를 진행합니다..."
sleep 5

# 백엔드 헬스체크
echo "백엔드 서버 확인 중..."
if curl -f http://localhost:3001/health > /dev/null 2>&1; then
    echo "✅ 백엔드 서버가 정상적으로 실행 중입니다."
else
    echo "⚠️  백엔드 서버 헬스체크 실패. 로그를 확인해주세요."
    docker-compose logs backend
fi

# 프론트엔드 확인
echo "프론트엔드 서버 확인 중..."
if curl -f http://localhost:8080 > /dev/null 2>&1; then
    echo "✅ 프론트엔드 서버가 정상적으로 실행 중입니다."
else
    echo "⚠️  프론트엔드 서버 확인 실패. 로그를 확인해주세요."
    docker-compose logs frontend nginx
fi

# MongoDB 확인
echo "MongoDB 확인 중..."
if docker exec hot-air-balloon-mongodb mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
    echo "✅ MongoDB가 정상적으로 실행 중입니다."
else
    echo "⚠️  MongoDB 확인 실패. 로그를 확인해주세요."
    docker-compose logs mongodb
fi

echo ""
echo "🎉 배포가 완료되었습니다!"
echo ""
echo "📍 접속 정보:"
echo "   메인 애플리케이션: http://localhost:8080"
echo "   백엔드 API: http://localhost:3001"
echo "   MongoDB Express: http://localhost:8081 (admin/admin123)"
echo ""
echo "🌐 외부 접근을 위해서는 다음 포트를 열어주세요:"
echo "   - 8080 (메인 애플리케이션)"
echo "   - 3001 (백엔드 API - 선택사항)"
echo ""
echo "📱 팀원들은 다음 주소로 접속할 수 있습니다:"
echo "   http://[당신의_IP_주소]:8080"
echo ""
echo "💡 IP 주소 확인: ifconfig | grep 'inet ' | grep -v 127.0.0.1"
echo ""
echo "🔧 문제가 발생하면 다음 명령어로 로그를 확인하세요:"
echo "   docker-compose logs [서비스명]"
