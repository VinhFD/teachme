'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X, Calendar } from 'lucide-react';
import { useTranslations } from '@/contexts/locale-context';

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

const DAY_KEYS = [
  { value: 'Monday', key: 'monday' },
  { value: 'Tuesday', key: 'tuesday' },
  { value: 'Wednesday', key: 'wednesday' },
  { value: 'Thursday', key: 'thursday' },
  { value: 'Friday', key: 'friday' },
  { value: 'Saturday', key: 'saturday' },
  { value: 'Sunday', key: 'sunday' },
] as const;

const VN_DAY_TO_VALUE: Record<string, string> = {
  'Thứ 2': 'Monday',
  'Thứ 3': 'Tuesday',
  'Thứ 4': 'Wednesday',
  'Thứ 5': 'Thursday',
  'Thứ 6': 'Friday',
  'Thứ 7': 'Saturday',
  'Chủ nhật': 'Sunday',
};

const TIME_SLOTS = [
  '6:00', '6:30', '7:00', '7:30', '8:00', '8:30', '9:00', '9:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'
];

export function TimeSlotPicker({ value = [], onChange, label }: TimeSlotPickerProps) {
  const t = useTranslations();
  const resolvedLabel = label ?? t('timeSlot.defaultLabel');
  const daysOfWeek = useMemo(
    () =>
      DAY_KEYS.map((d) => ({
        value: d.value,
        label: t(`timeSlot.days.${d.key}`),
      })),
    [t]
  );
  const dayLabelByValue = useCallback(
    (dayValue: string) => daysOfWeek.find((d) => d.value === dayValue)?.label || dayValue,
    [daysOfWeek]
  );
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
        return {
          day: VN_DAY_TO_VALUE[vnMatch[1]] || '',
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
        const dayLabel = dayLabelByValue(s.day);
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
          return {
            day: VN_DAY_TO_VALUE[vnMatch[1]] || '',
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
        const dayLabel = dayLabelByValue(slot.day);
        return `${dayLabel} ${slot.startTime}-${slot.endTime}`;
      });
    isInternalUpdate.current = true;
    onChange(formattedSlots);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-blue-700 mb-2">
        {resolvedLabel}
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
              <option value="">{t('timeSlot.selectDay')}</option>
              {daysOfWeek.map((day) => (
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
              <option value="">{t('timeSlot.from')}</option>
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
              <option value="">{t('timeSlot.to')}</option>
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
        {t('timeSlot.addSlot')}
      </Button>

      {/* Preview */}
      {value.length > 0 && (
        <div className="mt-2 p-2 bg-white rounded text-sm text-blue-600 border border-gray-200">
          <div className="flex items-center mb-1">
            <Calendar className="w-4 h-4 mr-2" />
            <span className="font-medium">{t('timeSlot.selected')}</span>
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
