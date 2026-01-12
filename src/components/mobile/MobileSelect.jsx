import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';

/**
 * Mobile-optimized select dropdown with larger touch targets
 */
export default function MobileSelect({ 
  label, 
  value, 
  onChange, 
  options = [],
  placeholder = "Select...",
  disabled = false,
  className = ""
}) {
  const { isMobile } = useMobileDetect();

  return (
    <div className={className}>
      {label && (
        <label className="text-gray-300 mb-2 block text-sm font-medium">
          {label}
        </label>
      )}
      <Select value={value || ""} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className={`bg-[#1a2128] border-[#2d3748] text-white ${
          isMobile ? 'h-12 text-base' : ''
        }`}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className={`bg-[#1a2128] border-[#2d3748] text-white ${
          isMobile ? 'max-h-[60vh]' : ''
        }`}>
          {options.map((option) => (
            <SelectItem 
              key={option.value} 
              value={option.value}
              className={`text-white ${isMobile ? 'py-3 text-base' : ''}`}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}