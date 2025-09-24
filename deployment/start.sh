#!/bin/bash

echo "🎈 Hot Air Balloon 애플리케이션을 시작합니다..."

# Docker Compose 실행
echo "📦 Docker 컨테이너들을 빌드하고 시작하는 중..."
docker-compose up --build -d

echo ""
echo "✅ 서비스가 시작되었습니다!"
echo ""
echo "📍 접속 가능한 주소:"
echo "   - 메인 애플리케이션: http://localhost:8080"
echo "   - 프론트엔드 (직접): http://localhost:80"
echo "   - 백엔드 API: http://localhost:3001"
echo "   - MongoDB Express: http://localhost:8081 (admin/admin123)"
echo "   - MongoDB: localhost:27017"
echo ""
echo "🔍 로그 확인하기:"
echo "   docker-compose logs -f [서비스명]"
echo ""
echo "🛑 서비스 중지하기:"
echo "   docker-compose down"
echo ""