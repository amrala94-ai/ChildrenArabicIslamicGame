import { Outlet } from 'react-router-dom';
import { Suspense } from 'react';

export function GameLayout() {
  return (
    <div className="min-h-screen bg-cream">
      <Suspense fallback={<div className="flex items-center justify-center h-screen">⏳</div>}>
        <Outlet />
      </Suspense>
    </div>
  );
}
