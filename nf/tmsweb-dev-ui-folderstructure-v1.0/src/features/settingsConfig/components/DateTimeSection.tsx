'use client';
import React from 'react';
import { ConfigCreateRequestDTO, DateFormatDTO, TimeFormatDTO } from '../types/config';

interface DateTimeSectionProps {
  formData: ConfigCreateRequestDTO;
  setFormData: React.Dispatch<React.SetStateAction<ConfigCreateRequestDTO>>;
  dateFormats: DateFormatDTO[];
  timeFormats: TimeFormatDTO[];
  isLoadingFormats: boolean;
  isReadOnly: boolean;
}

export default function DateTimeSection({
  formData,
  setFormData,
  dateFormats,
  timeFormats,
  isLoadingFormats,
  isReadOnly,
}: DateTimeSectionProps) {
  const rowCls = "grid grid-cols-[170px_1fr] items-start gap-3";
  const selectCls = "border rounded-lg px-2 py-1 w-full bg-white focus:ring-2 focus:ring-blue-500 text-xs h-7 disabled:bg-gray-100";

  return (
    <div className="bg-gray-100 rounded-lg p-3 space-y-2">
      <div className={rowCls}>
        <label className="font-semibold text-gray-700 text-xs leading-7">
          Default Date Format *
        </label>
        <select
          value={formData.dateTimeConfig.dateFormatId}
          onChange={(e) =>
            setFormData({
              ...formData,
              dateTimeConfig: {
                ...formData.dateTimeConfig,
                dateFormatId: e.target.value,
              },
            })
          }
          disabled={isReadOnly || isLoadingFormats || dateFormats.length === 0}
          className={selectCls}
        >
          <option value="" disabled>Select Date Format</option>
          {dateFormats.map((fmt) => (
            <option key={fmt.id} value={fmt.id}>
              {fmt.dateFormat}
            </option>
          ))}
        </select>
      </div>

      <div className={rowCls}>
        <label className="font-semibold text-gray-700 text-xs leading-7">
          Default Time Format *
        </label>
        <select
          value={formData.dateTimeConfig.timeFormat}
          onChange={(e) =>
            setFormData({
              ...formData,
              dateTimeConfig: {
                ...formData.dateTimeConfig,
                timeFormat: e.target.value,
              },
            })
          }
          disabled={isReadOnly || isLoadingFormats || timeFormats.length === 0}
          className={selectCls}
        >
          <option value="" disabled>Select Time Format</option>
          {timeFormats.map((fmt) => (
            <option key={fmt.id} value={fmt.id}>
              {fmt.timeFormat}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}