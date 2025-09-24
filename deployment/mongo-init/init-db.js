// MongoDB 초기화 스크립트 (단순화된 스키마)
// hot-air-balloon 데이터베이스와 사용자 생성

// hot-air-balloon 데이터베이스로 전환
db = db.getSiblingDB('hot-air-balloon');

// 애플리케이션용 사용자 생성
db.createUser({
  user: 'app_user',
  pwd: '12341234c',
  roles: [
    {
      role: 'readWrite',
      db: 'hot-air-balloon'
    }
  ]
});

// StickyNotes 컬렉션만 생성 (단순화)
db.createCollection('stickynotes');

// StickyNotes 컬렉션 인덱스 설정
db.stickynotes.createIndex({ "id": 1 }, { unique: true });
db.stickynotes.createIndex({ "lastModified": -1 });
db.stickynotes.createIndex({ "selectedBy": 1 });

// 샘플 데이터 삽입 (테스트용)
db.stickynotes.insertMany([
  {
    id: "sample-1",
    x: 200,
    y: 150,
    width: 200,
    height: 200,
    color: "#FFFE99",
    text: "환영합니다! 🎈\n이것은 샘플 포스트잇입니다.",
    zIndex: 100,
    lastModified: new Date()
  },
  {
    id: "sample-2", 
    x: 450,
    y: 300,
    width: 200,
    height: 200,
    color: "#87CEEB",
    text: "드래그해서 이동하거나\n더블클릭해서 편집하세요!",
    zIndex: 101,
    lastModified: new Date()
  }
]);

print('MongoDB 초기화 완료: 단순화된 스키마로 hot-air-balloon 데이터베이스 생성됨');
print('샘플 포스트잇 2개가 생성되었습니다.');
