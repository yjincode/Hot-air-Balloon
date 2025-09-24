import React from 'react';

interface ForcesDownZoneProps {
  children: React.ReactNode;
}

export const ForcesDownZone: React.FC<ForcesDownZoneProps> = ({ children }) => {
  return (
    <div className="h-1/2 w-full p-6 relative">
      <div className="bg-gradient-to-br from-blue-100 to-gray-100 rounded-lg h-full p-4 shadow-inner relative overflow-hidden">
        {/* 제목 */}
        <div className="absolute top-4 left-4 right-4 z-10">
          <h2 className="text-2xl font-bold text-blue-800 text-center mb-2">
            ⚓ 아래로 끌어당기는 힘
          </h2>
          <p className="text-blue-700 text-center text-sm">
            우리를 아래로 끌어당기는 힘들
          </p>
        </div>

        {/* 배경 장식 */}
        <div className="absolute top-16 right-8 text-4xl opacity-20">⚓</div>
        <div className="absolute bottom-16 left-8 text-3xl opacity-20">⬇️</div>
        <div className="absolute top-32 left-1/3 text-2xl opacity-20">⛓️</div>
        
        {/* 포스트잇 영역 */}
        <div className="pt-20 h-full">
          {children}
        </div>
      </div>
    </div>
  );
};