import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import weekday from 'dayjs/plugin/weekday';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import MobileDialog from '@/components/mobile/MobileDialog';

dayjs.extend(isBetween);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
dayjs.extend(weekday);

const PRESETS = [
  { label: 'Today', getValue: () => ({ start: dayjs().startOf('day'), end: dayjs().endOf('day') }) },
  { label: 'Yesterday', getValue: () => ({ start: dayjs().subtract(1, 'day').startOf('day'), end: dayjs().subtract(1, 'day').endOf('day') }) },
  { label: 'Last 7 days', getValue: () => ({ start: dayjs().subtract(6, 'day').startOf('day'), end: dayjs().endOf('day') }) },
  { label: 'Last 30 days', getValue: () => ({ start: dayjs().subtract(29, 'day').startOf('day'), end: dayjs().endOf('day') }) },
  { label: 'Last 90 days', getValue: () => ({ start: dayjs().subtract(89, 'day').startOf('day'), end: dayjs().endOf('day') }) },
  { label: 'This month', getValue: () => ({ start: dayjs().startOf('month'), end: dayjs().endOf('month') }) },
  { label: 'Last month', getValue: () => ({ start: dayjs().subtract(1, 'month').startOf('month'), end: dayjs().subtract(1, 'month').endOf('month') }) },
  { label: 'This year', getValue: () => ({ start: dayjs().startOf('year'), end: dayjs().endOf('year') }) },
  { label: 'Last year', getValue: () => ({ start: dayjs().subtract(1, 'year').startOf('year'), end: dayjs().subtract(1, 'year').endOf('year') }) },
];

export default function DateRangePicker({ 
  value, 
  onChange, 
  placeholder = "Select date range",
  minDate = null,
  maxDate = null,
  className = ""
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [startDate, setStartDate] = useState(value?.start ? dayjs(value.start) : null);
  const [endDate, setEndDate] = useState(value?.end ? dayjs(value.end) : null);
  const [hoverDate, setHoverDate] = useState(null);
  const [selectedPreset, setSelectedPreset] = useState(null);

  useEffect(() => {
    if (value?.start && value?.end) {
      setStartDate(dayjs(value.start));
      setEndDate(dayjs(value.end));
    }
  }, [value]);

  const getDaysInMonth = (date) => {
    const start = date.startOf('month').weekday(0); // Start from Sunday
    const end = date.endOf('month').weekday(6); // End on Saturday
    const days = [];
    let day = start;

    while (day.isSameOrBefore(end)) {
      days.push(day);
      day = day.add(1, 'day');
    }

    return days;
  };

  const days = getDaysInMonth(currentMonth);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handleDayClick = (day) => {
    if (minDate && day.isBefore(dayjs(minDate), 'day')) return;
    if (maxDate && day.isAfter(dayjs(maxDate), 'day')) return;

    if (!startDate || (startDate && endDate)) {
      // Start new selection
      setStartDate(day);
      setEndDate(null);
      setSelectedPreset(null);
    } else if (startDate && !endDate) {
      // Complete selection
      if (day.isBefore(startDate)) {
        setEndDate(startDate);
        setStartDate(day);
      } else {
        setEndDate(day);
      }
    }
  };

  const handlePresetClick = (preset) => {
    const { start, end } = preset.getValue();
    setStartDate(start);
    setEndDate(end);
    setSelectedPreset(preset.label);
    setCurrentMonth(start);
  };

  const handleApply = () => {
    if (startDate && endDate) {
      onChange({
        start: startDate.toISOString(),
        end: endDate.toISOString()
      });
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedPreset(null);
    onChange(null);
  };

  const isInRange = (day) => {
    if (!startDate || !endDate) {
      if (startDate && hoverDate) {
        const min = startDate.isBefore(hoverDate) ? startDate : hoverDate;
        const max = startDate.isAfter(hoverDate) ? startDate : hoverDate;
        return day.isBetween(min, max, 'day', '[]');
      }
      return false;
    }
    return day.isBetween(startDate, endDate, 'day', '[]');
  };

  const isDisabled = (day) => {
    if (minDate && day.isBefore(dayjs(minDate), 'day')) return true;
    if (maxDate && day.isAfter(dayjs(maxDate), 'day')) return true;
    return false;
  };

  const formatDisplayValue = () => {
    if (selectedPreset) return selectedPreset;
    if (startDate && endDate) {
      return `${startDate.format('MMM D, YYYY')} - ${endDate.format('MMM D, YYYY')}`;
    }
    if (startDate) {
      return `${startDate.format('MMM D, YYYY')} - ...`;
    }
    return placeholder;
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setIsOpen(true)}
        className={`justify-between bg-[#1a2128] border-[#2d3748] text-white hover:bg-[#1f2730] ${className}`}
      >
        <span className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="truncate">{formatDisplayValue()}</span>
        </span>
        {(startDate || endDate) && (
          <X 
            className="w-4 h-4 ml-2 hover:text-red-400 shrink-0" 
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
          />
        )}
      </Button>

      <MobileDialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Select Date Range">
        <div className="space-y-4">
          {/* Presets */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Quick Select</p>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  size="sm"
                  variant={selectedPreset === preset.label ? "default" : "outline"}
                  onClick={() => handlePresetClick(preset)}
                  className={selectedPreset === preset.label 
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
                    : "border-[#2d3748] text-gray-300 hover:bg-[#1a2128]"
                  }
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Selected Range Display */}
          {startDate && (
            <div className="p-3 bg-[#1a2128] border border-emerald-500/30 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Selected Range</p>
              <p className="text-sm text-white font-medium">
                {startDate.format('MMM D, YYYY')}
                {endDate && ` → ${endDate.format('MMM D, YYYY')}`}
              </p>
              {startDate && endDate && (
                <p className="text-xs text-emerald-400 mt-1">
                  {endDate.diff(startDate, 'day') + 1} days
                </p>
              )}
            </div>
          )}

          {/* Calendar */}
          <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentMonth(currentMonth.subtract(1, 'month'))}
                className="text-gray-400 hover:text-white"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h3 className="font-semibold text-white">
                {currentMonth.format('MMMM YYYY')}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentMonth(currentMonth.add(1, 'month'))}
                className="text-gray-400 hover:text-white"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Week Days */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, index) => {
                const isCurrentMonth = day.month() === currentMonth.month();
                const isToday = day.isSame(dayjs(), 'day');
                const isStart = startDate && day.isSame(startDate, 'day');
                const isEnd = endDate && day.isSame(endDate, 'day');
                const inRange = isInRange(day);
                const disabled = isDisabled(day);

                return (
                  <button
                    key={index}
                    onClick={() => handleDayClick(day)}
                    onMouseEnter={() => setHoverDate(day)}
                    disabled={disabled}
                    className={`
                      relative p-2 text-sm rounded-lg transition-all
                      ${!isCurrentMonth ? 'text-gray-600' : 'text-gray-300'}
                      ${isToday && !isStart && !isEnd ? 'ring-1 ring-blue-500' : ''}
                      ${isStart || isEnd ? 'bg-emerald-600 text-white font-bold' : ''}
                      ${inRange && !isStart && !isEnd ? 'bg-emerald-500/20 text-emerald-400' : ''}
                      ${disabled ? 'opacity-30 cursor-not-allowed' : 'hover:bg-[#2d3748] cursor-pointer'}
                      ${isStart ? 'rounded-r-none' : ''}
                      ${isEnd ? 'rounded-l-none' : ''}
                    `}
                  >
                    {day.date()}
                    {isToday && (
                      <div className="absolute bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full bg-blue-500"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                handleClear();
                setIsOpen(false);
              }}
              className="flex-1 border-[#2d3748] text-gray-400"
            >
              Clear
            </Button>
            <Button
              onClick={handleApply}
              disabled={!startDate || !endDate}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
            >
              Apply
            </Button>
          </div>
        </div>
      </MobileDialog>
    </>
  );
}