// components/common/PageContainer.tsx
'use client';

import { ReactNode, CSSProperties } from 'react';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useResponsive } from '@/hooks/useResponsive';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  fullWidth?: boolean;
  noPadding?: boolean;
  maxWidth?: string | number;
}

export function PageContainer({ 
  children, 
  className = '', 
  style,
  fullWidth = false,
  noPadding = false,
  maxWidth = '1200px',
}: PageContainerProps) {
  const { bodyBg, isDarkMode } = useAppTheme();
  const { isMobile, isSmallMobile } = useResponsive();

  // Responsive padding
  const getPadding = () => {
    if (noPadding) return '0';
    if (isSmallMobile) return '0 12px 40px';
    if (isMobile) return '0 16px 60px';
    return '0 20px 80px';
  };

  return (
    <div
      className={className}
      style={{
        backgroundColor: bodyBg,
        minHeight: '100vh',
        width: '100%',
        transition: 'background-color 0.3s ease',
        ...style,
      } as CSSProperties}
    >
      {fullWidth ? (
        children
      ) : (
        <div style={{ 
          maxWidth: maxWidth, 
          margin: '0 auto', 
          padding: getPadding(),
        } as CSSProperties}>
          {children}
        </div>
      )}
    </div>
  );
}

// Also export as default for backward compatibility
export default PageContainer;