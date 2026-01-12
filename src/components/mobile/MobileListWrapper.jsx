import React, { useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MobileListWrapper({ children, onRefresh, isRefreshing }) {
  const [pullDistance, setPullDistance] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [isPulling, setIsPulling] = useState(false);

  const handleTouchStart = useCallback((e) => {
    if (window.scrollY === 0) {
      setTouchStart(e.touches[0].clientY);
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!touchStart || window.scrollY > 0) return;

    const currentTouch = e.touches[0].clientY;
    const distance = currentTouch - touchStart;

    if (distance > 0) {
      setPullDistance(Math.min(distance, 100));
      setIsPulling(distance > 60);
    }
  }, [touchStart]);

  const handleTouchEnd = useCallback(() => {
    if (isPulling && onRefresh) {
      onRefresh();
    }
    setPullDistance(0);
    setTouchStart(null);
    setIsPulling(false);
  }, [isPulling, onRefresh]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      {pullDistance > 0 && (
        <div 
          className="absolute top-0 left-0 right-0 flex items-center justify-center transition-all duration-200"
          style={{ 
            height: `${pullDistance}px`,
            opacity: pullDistance / 80 
          }}
        >
          <RefreshCw 
            className={cn(
              "text-emerald-500 transition-transform",
              isRefreshing && "animate-spin",
              isPulling && !isRefreshing && "scale-110"
            )}
            style={{ 
              transform: `rotate(${pullDistance * 3.6}deg)` 
            }}
          />
        </div>
      )}
      <div style={{ paddingTop: pullDistance > 0 ? `${pullDistance}px` : 0 }}>
        {children}
      </div>
    </div>
  );
}