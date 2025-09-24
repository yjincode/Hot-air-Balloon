import React from 'react';

export const BalloonBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* 하늘 그라데이션 배경 */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-200 to-blue-100" />
      
      {/* 구름들 */}
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        className="absolute top-10 left-20 w-24 h-16 opacity-70 animate-float"
      />
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        className="absolute top-32 right-32 w-20 h-12 opacity-50 animate-float-delayed"
      />
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        className="absolute top-64 left-1/2 w-28 h-18 opacity-60 animate-float"
      />
      <img 
        src="/images/cloud.png" 
        alt="구름" 
        className="absolute bottom-40 right-20 w-16 h-10 opacity-40 animate-float-delayed"
      />
      
      {/* 열기구 이미지들 */}
      <img 
        src="/images/balloon.png" 
        alt="열기구" 
        className="absolute top-16 right-16 w-24 h-32 animate-bounce opacity-80"
      />
      <img 
        src="/images/balloon.png" 
        alt="열기구" 
        className="absolute bottom-32 left-16 w-20 h-26 animate-pulse opacity-60"
      />
      <img 
        src="/images/balloon.png" 
        alt="열기구" 
        className="absolute top-48 left-1/4 w-18 h-24 animate-float opacity-70"
      />
      
    </div>
  );
};