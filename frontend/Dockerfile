# 멀티 스테이지 빌드
# Stage 1: Build stage
FROM node:18-alpine as build

WORKDIR /app

# 패키지 파일들 복사
COPY package*.json ./

# 의존성 설치
RUN npm ci

# 소스 코드 복사
COPY . .

# 환경변수 설정 (빌드 시점)
ARG VITE_API_URL=http://localhost:3001
ARG VITE_SOCKET_URL=http://localhost:3001
ARG VITE_APP_PASSWORD=study2025!

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SOCKET_URL=$VITE_SOCKET_URL
ENV VITE_APP_PASSWORD=$VITE_APP_PASSWORD

# 프로덕션 빌드
RUN npm run build

# Stage 2: Production stage
FROM nginx:alpine

# 빌드된 파일들을 nginx로 복사
COPY --from=build /app/dist /usr/share/nginx/html

# 커스텀 nginx 설정 복사
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 포트 노출
EXPOSE 80

# nginx 실행
CMD ["nginx", "-g", "daemon off;"]
