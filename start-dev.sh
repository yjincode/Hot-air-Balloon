#!/bin/bash

echo "🎈 Hot Air Balloon 개발 서버를 시작합니다..."

# MongoDB가 실행중인지 확인
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB가 실행되지 않았습니다. MongoDB를 먼저 시작해주세요."
    echo "   brew services start mongodb-community"
    echo "   또는 mongod 명령어로 직접 실행"
    exit 1
fi

# 백엔드 서버 시작 (백그라운드)
echo "🚀 백엔드 서버를 시작하는 중... (포트 3001)"
cd backend && npm run dev &
BACKEND_PID=$!

# 잠시 대기
sleep 3

# 프론트엔드 개발 서버 시작
echo "🎨 프론트엔드 개발 서버를 시작하는 중... (포트 5173)"
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ 개발 서버가 시작되었습니다!"
echo ""
echo "📍 접속 주소:"
echo "   - 프론트엔드: http://localhost:5173"  
echo "   - 백엔드 API: http://localhost:3001"
echo ""
echo "🛑 서버 중지하기: Ctrl+C"
echo ""

# 종료 신호 처리
trap 'echo "서버를 중지합니다..."; kill $BACKEND_PID $FRONTEND_PID; exit' INT

# 프로세스가 살아있는 동안 대기
wait