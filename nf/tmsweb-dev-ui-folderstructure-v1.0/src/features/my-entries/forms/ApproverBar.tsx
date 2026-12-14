'use client';

import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import type { ApproverBarItem } from '@/features/my-entries/services/ApproverService';
import { getApproversForEmployee } from '@/features/my-entries/services/ApproverService';

export default function ApproverBar({
  approvers: initialApprovers = [],
  employeeId,
  onSave,
  disableSave = false,
}: {
  approvers?: ApproverBarItem[];
  employeeId?: string;
  onSave?: () => void;
  disableSave?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [approvers, setApprovers] = useState<ApproverBarItem[]>(initialApprovers);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Fetch approvers from API when employeeId is provided
  const fetchApprovers = useCallback(async () => {
    if (!employeeId) {
      if (initialApprovers.length) setApprovers(initialApprovers);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await getApproversForEmployee(employeeId);
      setApprovers(data);
    } catch (err) {
      console.error('Failed to fetch approvers:', err);
      setError('Failed to load approvers');
    } finally {
      setIsLoading(false);
    }
  }, [employeeId, initialApprovers]);

  // Fetch on mount if needed
  useEffect(() => {
    if (employeeId && !initialApprovers.length) {
      fetchApprovers();
    } else if (initialApprovers.length) {
      setApprovers(initialApprovers);
    }
  }, [employeeId, initialApprovers, fetchApprovers]);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isOpen &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node) &&
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const sortedApprovers = useMemo(
    () => [...approvers].sort((a, b) => a.level - b.level),
    [approvers]
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const visibleApprovers = sortedApprovers.slice(0, 2);
  const approverCount = sortedApprovers.length;

  const togglePopover = () => {
    if (!isOpen && employeeId) fetchApprovers();
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative flex items-center justify-between">
      {/* Approver button with avatars - click to open popover above */}
      <button
        ref={buttonRef}
        type="button"
        onClick={togglePopover}
        className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-full pr-2"
        aria-label="View approvers"
      >
        <span className="text-sm font-semibold text-gray-700">
          Approver
        </span>
        <div className="flex -space-x-2">
          {visibleApprovers.length > 0 ? (
            visibleApprovers.map((approver, idx) => {
              const displayName = approver.primary || '?';
              const initials = getInitials(displayName);
              return (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-[#7B9FD4] to-[#4A6FA5] flex items-center justify-center shadow-sm overflow-hidden text-white text-xs font-medium"
                >
                  {initials || (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  )}
                </div>
              );
            })
          ) : (
            <>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-[#7B9FD4] to-[#4A6FA5] flex items-center justify-center shadow-sm overflow-hidden">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-[#A8C4E8] to-[#6B94C8] flex items-center justify-center shadow-sm overflow-hidden">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            </>
          )}
          {approverCount > 2 && (
            <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-300 flex items-center justify-center text-xs font-medium text-gray-700">
              +{approverCount - 2}
            </div>
          )}
        </div>
      </button>

      {onSave && (
        <button
          onClick={onSave}
          disabled={disableSave}
          className="px-8 py-2.5 rounded-full text-sm font-semibold text-white disabled:opacity-60 transition-opacity hover:opacity-90 active:opacity-80"
          style={{
            background: 'linear-gradient(135deg, #4A7BD4 0%, #2D5BB0 50%, #1E4A9C 100%)',
            boxShadow: '0 4px 14px rgba(45, 91, 176, 0.35)',
            minWidth: '100px',
          }}
        >
          Save
        </button>
      )}

      {/* Popover - opens ABOVE the button, shows only primary approver name */}
      {isOpen && (
        <div
          ref={popoverRef}
          className="absolute z-50 mb-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden"
          style={{ bottom: '100%', left: '0' }}
        >
          {/* Header with count */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h3 className="font-medium text-gray-900">
              Approver {approverCount > 0 && `(${approverCount})`}
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-gray-200 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content - only profile icon + primary name */}
          <div className="max-h-80 overflow-y-auto p-2">
            {isLoading ? (
              <div className="flex justify-center py-6">
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : error ? (
              <div className="text-center py-6 text-red-500 text-sm">
                <p>{error}</p>
                <button onClick={fetchApprovers} className="mt-2 text-blue-500 underline">
                  Retry
                </button>
              </div>
            ) : sortedApprovers.length === 0 ? (
              <div className="text-center py-6 text-gray-500 text-sm">No approvers assigned</div>
            ) : (
              <div className="space-y-2">
                {sortedApprovers.map((approver) => (
                  <div key={approver.level} className="p-2 rounded-md hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7B9FD4] to-[#4A6FA5] flex items-center justify-center text-white text-xs font-medium shadow-sm">
                        {approver.primary ? getInitials(approver.primary) : '?'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          {/* <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded-full">
                            L{approver.level}
                          </span> */}
                          <span className="text-sm font-medium text-gray-900">
                            {approver.primary || '—'}
                          </span>
                        </div>
                        {/* Secondary name removed as requested */}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}