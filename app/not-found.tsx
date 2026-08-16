// app/not-found.tsx
import { Suspense } from 'react';
import NotFoundClient from './NotFoundClient';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function NotFound() {
  return (
    <Suspense 
      fallback={
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '70vh'
        }}>
          <LoadingSpinner 
            message="Loading..." 
            fullScreen={false}
            size="medium"
          />
        </div>
      }
    >
      <NotFoundClient />
    </Suspense>
  );
}