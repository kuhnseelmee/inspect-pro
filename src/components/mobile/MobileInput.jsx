import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';

/**
 * Mobile-optimized input with larger touch targets and better keyboard handling
 */
export function MobileInput({ 
  label, 
  value, 
  onChange, 
  type = "text",
  placeholder = "",
  required = false,
  disabled = false,
  className = "",
  icon = null
}) {
  const { isMobile } = useMobileDetect();

  return (
    <div className={className}>
      {label && (
        <label className="text-gray-300 mb-2 block text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={`bg-[#1a2128] border-[#2d3748] text-white ${
            isMobile ? 'h-12 text-base' : ''
          } ${icon ? 'pl-10' : ''}`}
        />
      </div>
    </div>
  );
}

/**
 * Mobile-optimized textarea with larger touch targets
 */
export function MobileTextarea({ 
  label, 
  value, 
  onChange, 
  placeholder = "",
  required = false,
  disabled = false,
  rows = 4,
  className = ""
}) {
  const { isMobile } = useMobileDetect();

  return (
    <div className={className}>
      {label && (
        <label className="text-gray-300 mb-2 block text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        rows={isMobile ? Math.max(rows, 6) : rows}
        className={`bg-[#1a2128] border-[#2d3748] text-white resize-none ${
          isMobile ? 'text-base p-4' : ''
        }`}
      />
    </div>
  );
}