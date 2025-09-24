# Node.js 18 Alpine 이미지 사용 (가벼움)
FROM node:18-alpine

# 보안을 위한 non-root 사용자 생성
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# 작업 디렉토리 설정
WORKDIR /app

# 패키지 파일들 복사
COPY package*.json ./

# 의존성 설치
RUN npm install --only=production && npm cache clean --force

# 소스 코드 복사
COPY --chown=nodejs:nodejs . .

# 사용자 변경
USER nodejs

# 포트 노출
EXPOSE 3001

# 헬스체크 추가
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# 애플리케이션 실행
CMD ["node", "src/index.js"]
