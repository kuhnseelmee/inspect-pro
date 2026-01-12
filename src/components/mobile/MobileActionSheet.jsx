import React from 'react';
import { useMobileDetect } from './useMobileDetect';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

/**
 * Mobile action sheet for displaying options in a touch-friendly bottom sheet
 * Falls back to standard dialog on desktop
 */
export default function MobileActionSheet({ 
  isOpen, 
  onClose, 
  title,
  options = [],
  destructiveIndex = -1
}) {
  const { isMobile } = useMobileDetect();

  if (isMobile) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent 
          className="fixed bottom-0 left-0 right-0 top-auto max-w-none m-0 rounded-t-3xl border-t border-[#2d3748] bg-[#151b23] p-0 safe-area-inset-bottom"
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Handle bar */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1 bg-gray-600 rounded-full" />
          </div>

          {/* Title */}
          {title && (
            <div className="px-6 py-3 border-b border-[#2d3748]">
              <h3 className="text-lg font-semibold text-white text-center">{title}</h3>
            </div>
          )}

          {/* Options */}
          <div className="py-2">
            {options.map((option, index) => (
              <button
                key={index}
                onClick={() => {
                  option.onSelect();
                  onClose();
                }}
                disabled={option.disabled}
                className={`w-full px-6 py-4 text-left text-base font-medium transition-colors ${
                  index === destructiveIndex
                    ? 'text-red-500 hover:bg-red-500/10'
                    : 'text-white hover:bg-[#1a2128]'
                } ${option.disabled ? 'opacity-50 cursor-not-allowed' : ''} active:bg-[#1a2128]`}
              >
                <div className="flex items-center gap-3">
                  {option.icon && <span className="text-xl">{option.icon}</span>}
                  <span>{option.label}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Cancel */}
          <div className="p-4 border-t border-[#2d3748]">
            <Button
              onClick={onClose}
              variant="outline"
              className="w-full h-12 border-[#2d3748] text-white hover:bg-[#1a2128]"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Desktop fallback - simple menu
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] max-w-sm">
        {title && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          </div>
        )}
        <div className="space-y-2">
          {options.map((option, index) => (
            <Button
              key={index}
              onClick={() => {
                option.onSelect();
                onClose();
              }}
              disabled={option.disabled}
              variant="outline"
              className={`w-full justify-start ${
                index === destructiveIndex
                  ? 'border-red-500/30 text-red-500 hover:bg-red-500/10'
                  : 'border-[#2d3748] text-white hover:bg-[#1a2128]'
              }`}
            >
              {option.icon && <span className="mr-2">{option.icon}</span>}
              {option.label}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}