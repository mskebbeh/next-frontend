// components/footers/shared/FooterSkeleton.tsx
'use client';

import React from 'react';

interface FooterSkeletonProps {
  isDarkMode: boolean;
  siteColor: string;
  borderColor: string;
  isSmallMobile: boolean;
}

export const FooterSkeleton = ({
  isDarkMode,
  siteColor,
  borderColor,
  isSmallMobile,
}: FooterSkeletonProps) => (
  <footer
    suppressHydrationWarning
    style={{
      backgroundColor: isDarkMode ? "#0d1117" : siteColor,
      color: "#ffffff",
      padding: isSmallMobile ? "40px 0" : "60px 0",
      borderTop: `1px solid ${borderColor}`,
      fontFamily: "system-ui, -apple-system, sans-serif",
    }}
  >
    <div
      style={{
        maxWidth: "1400px",
        margin: "0 auto",
        padding: "0 24px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "inline-block",
          width: isSmallMobile ? "30px" : "40px",
          height: isSmallMobile ? "30px" : "40px",
          border: `3px solid ${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.2)"}`,
          borderTop: `3px solid ${isDarkMode ? "#ffffff" : "#ffffff"}`,
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  </footer>
);