'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X, Calendar } from 'lucide-react';

interface TimeSlot {
  day: string;
  startTime: string;
  endTime: string;
}

interface TimeSlotPickerProps {
  value: string[]; // Array of time slot strings like "Monday 9:00-11:00"
  onChange: (slots: string[]) => void;
  label?: string;
}

const DAYS_OF_WEEK = [
  { value: 'Monday', label: 'Thứ 2' },
  { value: 'Tuesday', label: 'Thứ 3' },
  { value: 'Wednesday', label: 'Thứ 4' },
  { value: 'Thursday', label: 'Thứ 5' },
  { value: 'Friday', label: 'Thứ 6' },
  { value: 'Saturday', label: 'Thứ 7' },
  { value: 'Sunday', label: 'Chủ nhật' },
];

const TIME_SLOTS = [
  '6:00', '6:30', '7:00', '7:30', '8:00', '8:30', '9:00', '9:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'
];

export function TimeSlotPicker({ value = [], onChange, label = 'Thời gian có thể dạy' }: TimeSlotPickerProps) {
  const isInternalUpdate = useRef(false);
  const [slots, setSlots] = useState<TimeSlot[]>(() => {
    // Parse existing value strings to TimeSlot objects
    if (!value || value.length === 0) {
      return [{ day: '', startTime: '', endTime: '' }];
    }
    return value.map(slot => {
      // Parse "Thứ 2 9:00-11:00" or "Monday 9:00-11:00" format
      // Try Vietnamese format first
      const vnMatch = slot.match(/(Thứ \d+|Chủ nhật)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
      if (vnMatch) {
        const dayMap: Record<string, string> = {
          'Thứ 2': 'Monday',
          'Thứ 3': 'Tuesday',
          'Thứ 4': 'Wednesday',
          'Thứ 5': 'Thursday',
          'Thứ 6': 'Friday',
          'Thứ 7': 'Saturday',
          'Chủ nhật': 'Sunday',
        };
        return {
          day: dayMap[vnMatch[1]] || '',
          startTime: vnMatch[2],
          endTime: vnMatch[3],
        };
      }
      // Try English format
      const enMatch = slot.match(/(\w+)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
      if (enMatch) {
        return {
          day: enMatch[1],
          startTime: enMatch[2],
          endTime: enMatch[3],
        };
      }
      return { day: '', startTime: '', endTime: '' };
    });
  });

  // Sync slots when value prop changes from outside (only on mount or when value changes externally)
  useEffect(() => {
    // Skip sync if this is an internal update
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }

    // Only sync if value is different from what we currently have formatted
    const currentFormatted = slots
      .filter(s => s.day && s.startTime && s.endTime)
      .map(s => {
        const dayLabel = DAYS_OF_WEEK.find(d => d.value === s.day)?.label || s.day;
        return `${dayLabel} ${s.startTime}-${s.endTime}`;
      })
      .sort();

    const valueSorted = [...(value || [])].sort();
    
    // Only update if the formatted value is different (external change)
    if (JSON.stringify(currentFormatted) !== JSON.stringify(valueSorted)) {
      if (!value || value.length === 0) {
        // Only reset if we have slots with data
        const hasData = slots.some(s => s.day || s.startTime || s.endTime);
        if (hasData && slots.length > 1) {
          // Keep at least one empty slot
          setSlots([{ day: '', startTime: '', endTime: '' }]);
        }
        return;
      }

      const parsedSlots = value.map(slot => {
        const vnMatch = slot.match(/(Thứ \d+|Chủ nhật)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
        if (vnMatch) {
          const dayMap: Record<string, string> = {
            'Thứ 2': 'Monday',
            'Thứ 3': 'Tuesday',
            'Thứ 4': 'Wednesday',
            'Thứ 5': 'Thursday',
            'Thứ 6': 'Friday',
            'Thứ 7': 'Saturday',
            'Chủ nhật': 'Sunday',
          };
          return {
            day: dayMap[vnMatch[1]] || '',
            startTime: vnMatch[2],
            endTime: vnMatch[3],
          };
        }
        const enMatch = slot.match(/(\w+)\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})/);
        if (enMatch) {
          return {
            day: enMatch[1],
            startTime: enMatch[2],
            endTime: enMatch[3],
          };
        }
        return { day: '', startTime: '', endTime: '' };
      });

      setSlots(parsedSlots.length > 0 ? parsedSlots : [{ day: '', startTime: '', endTime: '' }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const updateSlot = (index: number, field: keyof TimeSlot, newValue: string) => {
    const newSlots = [...slots];
    newSlots[index] = { ...newSlots[index], [field]: newValue };
    setSlots(newSlots);
    updateValue(newSlots);
  };

  const addSlot = () => {
    const newSlots = [...slots, { day: '', startTime: '', endTime: '' }];
    setSlots(newSlots);
  };

  const removeSlot = (index: number) => {
    const newSlots = slots.filter((_, i) => i !== index);
    if (newSlots.length === 0) {
      newSlots.push({ day: '', startTime: '', endTime: '' });
    }
    setSlots(newSlots);
    updateValue(newSlots);
  };

  const updateValue = (slotsToUpdate: TimeSlot[]) => {
    const formattedSlots = slotsToUpdate
      .filter(slot => slot.day && slot.startTime && slot.endTime)
      .map(slot => {
        const dayLabel = DAYS_OF_WEEK.find(d => d.value === slot.day)?.label || slot.day;
        return `${dayLabel} ${slot.startTime}-${slot.endTime}`;
      });
    isInternalUpdate.current = true;
    onChange(formattedSlots);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-blue-700 mb-2">
        {label}
      </label>
      
      {slots.map((slot, index) => (
        <div key={index} className="flex items-center space-x-2 p-3 bg-white rounded-lg border border-blue-200">
          <div className="flex-1 grid grid-cols-3 gap-2">
            {/* Day Selection */}
            <select
              value={slot.day}
              onChange={(e) => updateSlot(index, 'day', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Chọn thứ</option>
              {DAYS_OF_WEEK.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>

            {/* Start Time */}
            <select
              value={slot.startTime}
              onChange={(e) => updateSlot(index, 'startTime', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Từ</option>
              {TIME_SLOTS.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>

            {/* End Time */}
            <select
              value={slot.endTime}
              onChange={(e) => updateSlot(index, 'endTime', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!slot.startTime}
            >
              <option value="">Đến</option>
              {TIME_SLOTS.filter(time => !slot.startTime || time > slot.startTime).map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            onClick={() => removeSlot(index)}
            variant="ghost"
            size="sm"
            className="text-red-500 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ))}

      <Button
        type="button"
        onClick={addSlot}
        variant="outline"
        size="sm"
        className="w-full"
      >
        <Plus className="w-4 h-4 mr-2" />
        Thêm khung giờ
      </Button>

      {/* Preview */}
      {value.length > 0 && (
        <div className="mt-2 p-2 bg-white rounded text-sm text-blue-600 border border-gray-200">
          <div className="flex items-center mb-1">
            <Calendar className="w-4 h-4 mr-2" />
            <span className="font-medium">Đã chọn:</span>
          </div>
          <div className="space-y-1">
            {value.map((slot, index) => (
              <div key={index} className="text-blue-700">• {slot}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
