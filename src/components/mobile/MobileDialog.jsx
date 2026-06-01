import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Mobile-optimized dialog that becomes full-screen on mobile devices
 * Provides better UX with larger touch targets and improved keyboard handling
 */
export default function MobileDialog({
  isOpen,
  onClose,
  title,
  description,
  children,
  showCloseButton = true,
  className = ""
}) {
  const { isMobile } = useMobileDetect();

  if (isMobile) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className={`fixed inset-0 h-screen w-screen max-w-none m-0 p-0 rounded-none bg-[#0a0e14] border-none ${className}`}
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Mobile Header */}
          <div className="sticky top-0 z-50 bg-[#151b23] border-b border-[#2d3748] px-4 py-4 flex items-center justify-between safe-area-inset-top">
            <DialogTitle className="text-lg font-semibold text-white flex-1">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="sr-only">
                {description}
              </DialogDescription>
            )}
            {showCloseButton && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-gray-400 hover:text-white shrink-0"
              >
                <X className="w-6 h-6" />
              </Button>
            )}
          </div>

          {/* Mobile Content */}
          <div className="flex-1 overflow-y-auto px-4 py-6 pb-24 safe-area-inset-bottom">
            {children}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Desktop dialog
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={`bg-[#151b23] border-[#2d3748] max-w-2xl max-h-[90vh] overflow-y-auto ${className}`}>
        <DialogHeader>
          <DialogTitle className="text-white">{title}</DialogTitle>
          {description && (
            <DialogDescription className="sr-only">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="mt-4">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
}