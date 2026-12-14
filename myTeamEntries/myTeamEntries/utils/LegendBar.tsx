import React from 'react';

function LegendBar() {
    return (
        <div className="mt-3 flex items-center text-xs text-slate-600 gap-4 flex-wrap">
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Approved</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Rejected</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" /> Pending</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> Less Time (1-7h)</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> Today</div>
        </div>
    );
}

export default LegendBar;