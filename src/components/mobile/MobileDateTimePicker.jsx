import React from 'react';
import { Input } from '@/components/ui/input';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';

/**
 * Mobile-optimized date/time picker that uses native inputs on mobile
 * Provides better UX with native date/time selection on mobile devices
 */
export function MobileDatePicker({ label, value, onChange, className = "", required = false }) {
  const { isMobile } = useMobileDetect();

  const handleChange = (e) => {
    const newValue = e.target.value;
    // Convert empty string to null for database compatibility
    onChange(newValue === '' ? null : newValue);
  };

  return (
    <div className={className}>
      {label && (
        <label className="text-gray-300 mb-2 block text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        <Input
          type="date"
          value={value || ''}
          onChange={handleChange}
          required={required}
          className={`bg-[#1a2128] border-[#2d3748] text-white pl-10 ${isMobile ? 'h-12 text-base' : ''}`}
        />
      </div>
    </div>
  );
}

export function MobileDateTimePicker({ label, value, onChange, className = "", required = false }) {
  const { isMobile } = useMobileDetect();

  const handleChange = (e) => {
    const newValue = e.target.value;
    // Convert empty string to null for database compatibility
    onChange(newValue === '' ? null : newValue);
  };

  return (
    <div className={className}>
      {label && (
        <label className="text-gray-300 mb-2 block text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        <Input
          type="datetime-local"
          value={value || ''}
          onChange={handleChange}
          required={required}
          className={`bg-[#1a2128] border-[#2d3748] text-white pl-10 ${isMobile ? 'h-12 text-base' : ''}`}
        />
      </div>
    </div>
  );
}

export function MobileTimePicker({ label, value, onChange, className = "", required = false }) {
  const { isMobile } = useMobileDetect();

  const handleChange = (e) => {
    const newValue = e.target.value;
    // Convert empty string to null for database compatibility
    onChange(newValue === '' ? null : newValue);
  };

  return (
    <div className={className}>
      {label && (
        <label className="text-gray-300 mb-2 block text-sm font-medium">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        <Input
          type="time"
          value={value || ''}
          onChange={handleChange}
          required={required}
          className={`bg-[#1a2128] border-[#2d3748] text-white pl-10 ${isMobile ? 'h-12 text-base' : ''}`}
        />
      </div>
    </div>
  );
}