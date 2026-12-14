import React from 'react';
import { CalendarDayCardSmallProps } from '../types/myTeamEntries.types';

function CalendarDayCardSmall({ day, selected }: CalendarDayCardSmallProps) {
    return (
        <div className={`w-14 border rounded-md overflow-hidden bg-white transition-all ${selected ? 'ring-1 ring-blue-400 shadow-sm' : 'border-slate-200'}`}>
            <div className={`h-5 flex items-center justify-center text-[9px] font-medium ${selected ? 'bg-blue-500 text-white' : 'bg-slate-50 text-slate-600'}`}>
                {day.label}
            </div>
            <div className="text-center py-1 text-[9px] font-medium text-slate-500">
                {day.subLabel}
            </div>
        </div>
    );
}

export default CalendarDayCardSmall;









