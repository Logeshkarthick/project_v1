// import { HolidayEntry } from '@/services//my_entries/HolidayService';
// import { timesheetService } from '@/services/my_entries/TimesheetService';

// export function mapHolidayToRows(holidays: HolidayEntry[]) {
//   const rowsMap = new Map<string, any>();

//   for (const h of holidays) {
//     if (!rowsMap.has(h.projectId)) {
//       rowsMap.set(h.projectId, {
//         _key: `holiday-${h.projectId}`,
//         project: {
//           id: h.projectId,
//           key: 'HOLIDAY',
//           name: 'Holiday',
//         },
//         issue: {
//           id: h.issueId,
//           display: `${h.issueId} Holiday`,
//         },
//         dayCells: {},
//         readonly: true,
//       });
//     }

//     const row = rowsMap.get(h.projectId);
//     row.dayCells[h.date] = {
//       date: h.date,
//       disabled: true,
//       readonly: true,
//       entry: {
//         id: `HOLIDAY-${h.holidayId}`,
//         projectId: h.projectId,
//         issueId: h.issueId,
//         minutes: h.minutes,
//         status: 'APPROVED',
//         note: h.name,
//         source: 'NALAN',
//       },
//     };
//   }

//   return Array.from(rowsMap.values());
// }
