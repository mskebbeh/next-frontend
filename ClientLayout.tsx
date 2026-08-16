// app/ClientLayout.tsx
'use client';

import { ReactNode, Suspense, useEffect, useState } from 'react';
import { ThemeProvider } from '@/context/ThemeContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const queryClient = new QueryClient();

// Loading fallback component - always uses light mode to prevent hydration mismatch
function LoadingFallback() {
  return (
    <div
      suppressHydrationWarning
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
        width: '100%',
        backgroundColor: '#f8fafc',
      }}
    >
      <div
        suppressHydrationWarning
        style={{
          width: '40px',
          height: '40px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #0562d2',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }}
      />
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// Header fallback
function HeaderFallback() {
  return (
    <div
      suppressHydrationWarning
      style={{ 
        height: '60px', 
        backgroundColor: '#ffffff',
        borderBottom: '1px solid rgba(0,0,0,0.08)',
      }} 
    />
  );
}

export default function ClientLayout({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <div 
          suppressHydrationWarning 
          className="app-container"
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
          }}
        >
          <Suspense fallback={<HeaderFallback />}>
            <Header />
          </Suspense>
          <main 
            suppressHydrationWarning 
            className="main-content"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Suspense fallback={<LoadingFallback />}>
              {children}
            </Suspense>
          </main>
          <Footer />
        </div>
      </ThemeProvider>
    </QueryClientProvider>
  );
}