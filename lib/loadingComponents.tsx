// lib/loadingComponents.tsx
'use client';

import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export function PageLoadingFallback({ message = 'Loading page...' }: { message?: string }) {
  return (
    <div 
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        width: '100%',
        flexDirection: 'column',
        gap: '20px',
      }}
    >
      <LoadingSpinner 
        message={message} 
        fullScreen={false} 
        size="medium" 
      />
    </div>
  );
}

export function PostLoadingFallback({ message = 'Loading article...' }: { message?: string }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      width: '100%',
    }}>
      <LoadingSpinner message={message} fullScreen={false} size="medium" />
    </div>
  );
}