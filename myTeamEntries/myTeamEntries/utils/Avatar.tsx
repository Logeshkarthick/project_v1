import React from 'react';
import { AvatarProps } from '../types/myTeamEntries.types';

function Avatar({ name }: AvatarProps) {
    const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'U';
    return <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-[10px] font-medium shadow-sm">{initials}</div>;
}

export default Avatar;









