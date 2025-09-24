import React from 'react';
import { TextBlock } from '../../types/stickyNote';

interface SafeTextRendererProps {
  content: TextBlock[];
  className?: string;
  style?: React.CSSProperties;
}

export const SafeTextRenderer: React.FC<SafeTextRendererProps> = ({
  content,
  className,
  style
}) => {
  // HTML 이스케이프 함수
  const escapeHtml = (text: string): string => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  // 텍스트 블록을 안전하게 렌더링
  const renderTextBlocks = () => {
    if (!content || content.length === 0) {
      return <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>더블클릭하여 편집하세요</span>;
    }

    return content.map((block, index) => (
      <span
        key={block.id || index}
        style={{
          fontWeight: block.styles.bold ? 'bold' : 'normal',
          fontStyle: block.styles.italic ? 'italic' : 'normal',
          textDecoration: block.styles.underline ? 'underline' : 'none',
          fontSize: `${block.styles.fontSize || 14}px`,
          color: block.styles.color || '#374151'
        }}
      >
        {escapeHtml(block.text)}
      </span>
    ));
  };

  return (
    <div className={className} style={style}>
      {renderTextBlocks()}
    </div>
  );
};

// 텍스트 블록 유틸리티 함수들
export const textBlockUtils = {
  // 텍스트 블록 배열을 일반 텍스트로 변환
  toPlainText: (blocks: TextBlock[]): string => {
    return blocks.map(block => block.text).join('');
  },

  // 일반 텍스트를 텍스트 블록으로 변환
  fromPlainText: (text: string): TextBlock[] => {
    return [{
      id: Date.now().toString(),
      text,
      styles: {}
    }];
  },

  // 빈 텍스트 블록 생성
  createEmpty: (): TextBlock[] => {
    return [{
      id: Date.now().toString(),
      text: '',
      styles: {}
    }];
  },

  // 텍스트 블록에 스타일 적용
  applyStyle: (
    blocks: TextBlock[],
    startIndex: number,
    endIndex: number,
    style: Partial<TextBlock['styles']>
  ): TextBlock[] => {
    return blocks.map((block, index) => {
      if (index >= startIndex && index <= endIndex) {
        return {
          ...block,
          styles: { ...block.styles, ...style }
        };
      }
      return block;
    });
  },

  // 선택된 텍스트에 스타일 적용 (향후 구현용)
  applyStyleToSelection: (
    blocks: TextBlock[],
    selectionStart: number,
    selectionEnd: number,
    style: Partial<TextBlock['styles']>
  ): TextBlock[] => {
    // 복잡한 텍스트 선택 로직은 향후 구현
    return blocks;
  }
};