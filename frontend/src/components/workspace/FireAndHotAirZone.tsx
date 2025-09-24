import React from 'react';

interface FireAndHotAirZoneProps {
  children: React.ReactNode;
}

export const FireAndHotAirZone: React.FC<FireAndHotAirZoneProps> = ({ children }) => {
  return (
    <div className="h-1/2 w-full p-6 border-b-2 border-dashed border-gray-400 relative">
      <div className="bg-gradient-to-br from-orange-100 to-red-100 rounded-lg h-full p-4 shadow-inner relative overflow-hidden">
        {/* 제목 */}
        <div className="absolute top-4 left-4 right-4 z-10">
          <h2 className="text-2xl font-bold text-orange-800 text-center mb-2">
            🔥 불과 뜨거운 공기
          </h2>
          <p className="text-orange-700 text-center text-sm">
            우리를 더 높이 올려주는 것들, 우리를 앞으로 밀어주는 것들
          </p>
        </div>

        {/* 배경 장식 */}
        <div className="absolute top-16 right-8 text-4xl opacity-20">🔥</div>
        <div className="absolute bottom-16 left-8 text-3xl opacity-20">⬆️</div>
        <div className="absolute top-32 left-1/3 text-2xl opacity-20">✨</div>
        
        {/* 포스트잇 영역 */}
        <div className="pt-20 h-full">
          {children}
        </div>
      </div>
    </div>
  );
};