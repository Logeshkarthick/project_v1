// import { ChevronLeft, Trash2 } from "lucide-react";
// import { TaskDetailsPageComponentProps } from "../types/taskType";
// import { BreadcrumbNav } from "../utils/BreadcrumbNav";
// import { hhmmFromMinutes, InteractiveProgress, minutesFromDisplay, pickStatusOption, statusRank } from "../utils/TaskDetailsPageUtil";
// import { showToast } from "@/utils/Toast/toast";
// import TaskDetails from "../utils/TaskDetails";
// import { HierarchyModal } from "../utils/HierarchyModal";
// import ManageAttachmentsModal from "../utils/ManageAttachmentModal";
// import ConfirmDialog from "@/shared/ConfirmDialog";
// import LogTimeModal from "../utils/LogTimeModal";
// import { decryptData } from "@/utils/Crypto/crypto";
// import { DeleteTaskModal } from "../utils/DeleteTaskModal";

// export default function TaskDetailsPageComponent(
//   props: TaskDetailsPageComponentProps
// ) {
//   const {
//     router,
//     projectId,
//     taskId,
//     project,
//     task,
//     templateName,
//     sectionsCfg,
//     sectionsData,
//     children,
//     comments,
//     activity,

//     loadingTask,
//     loadingSections,
//     loadingChildren,
//     loadingComments,
//     loadingActivity,
//     crumbs,
//     crumbsLoading,

//     editMode,
//     headerTitle,
//     headerDraft,
//     headerErr,
//     canEditProgress,
//     canEditStatus,

//     progress,
//     selectDisplayValue,
//     dropdownOptions,
//     hasChildren,
//     allChildrenFinal,

//     perms,

//     setHeaderDraft,
//     enterEditMode,
//     cancelEditMode,
//     updateAll,
//     requestStatusChange,
//     handleLogTime,

//     captureDraftField,

//     hierarchyOpen,
//     setHierarchyOpen,
//     attachmentsKeepIds,

//     attachmentMetaMap,
//     acceptAttr,
//     manageAttachHelperText,

//     logTimeOpen,
//     setLogTimeOpen,
//     existingLogEntries,
//     sprintData,
//     logTimeDateBounds,
//     onIncreaseProgress
//   } = props;

//   return (
//     <div className="space-y-1">
//       {/* Header */}
//       <div className="flex items-center gap-3">
//         <h1 className="flex items-center text-lg font-bold text-black">
//           <ChevronLeft
//             className="w-6 h-6 mr-2 text-xs cursor-pointer text-gray-700 hover:text-[#0077b6] transition"
//             onClick={() => {
//               try {
//                 sessionStorage.setItem("nextActiveTab", "Issues");
//               } catch {}
//               router.push(`/projects/${projectId}`);
//             }}
//           />
//           {project ? project.projectName + " / Issue" : "Loading..."}
//         </h1>

//         {/* <div className="text-xs text-slate-500">
//           {(projectName || projectId) + " / Issue"}
//         </div> */}

//         <div className="ml-auto flex items-center gap-4">
//           <button
//             onClick={() => setHierarchyOpen(true)}
//             className="text-sky-700 text-sm underline underline-offset-4 cursor-pointer"
//           >
//             Issue Hierarchy
//           </button>
//           {/* <button
//             onClick={openAttachments}
//             className="text-sky-700 text-sm underline underline-offset-4"
//           >
//             Attachments
//           </button> */}
//         </div>
//       </div>
//       {/* NEW: Breadcrumb */}
//       <div className="rounded-xl border border-slate-200 bg-white p-3">
//         {crumbsLoading ? (
//           <div className="text-sm text-slate-600">Loading path…</div>
//         ) : (
//           <BreadcrumbNav
//             projectName={project?.projectName || "Project"}
//             crumbs={crumbs}
//             onCrumbClick={(tid) =>
//               router.push(`/projects/${projectId}/tasks/${tid}`)
//             }
//           />
//         )}
//       </div>

//       {/* Title + Progress + Status */}
//       <div className="rounded-xl border border-slate-200 bg-white p-4">
//         <div className="flex items-center gap-2 flex-wrap">
//           <span className="text-sky-700 font-semibold">
//             {showTemplate} <span className="text-slate-400">#</span>
//             {taskId}
//           </span>
//           <span className="text-slate-400">—</span>

//           {/* ---- HEADER NAME ---- */}

//           <div className="flex-1 min-w-[240px] text-lg font-bold text-slate-900">
//             {loadingTask ? (
//               "Loading…"
//             ) : editMode ? (
//               <div className="flex items-center gap-2">
//                 <input
//                   className={`flex-1 rounded-md border px-2 py-1 text-base bg-white text-slate-900 border-slate-300
//           focus:outline-none focus:ring-2 ${
//             headerErr ? "ring-rose-200 border-rose-300" : "focus:ring-sky-200"
//           }`}
//                   value={headerDraft}
//                   onChange={(e) => {
//                     setHeaderDraft(e.target.value);
//                     if (headerErr) setHeaderErr(undefined);
//                   }}
//                   placeholder="(Untitled)"
//                   aria-invalid={!!headerErr}
//                 />
//                 {headerErr && (
//                   <div className="mt-1 text-xs text-rose-600">{headerErr}</div>
//                 )}
//               </div>
//             ) : (
//               headerTitle
//             )}
//           </div>

//           {/* ---- EDIT / UPDATE / CANCEL ---- */}
//           <div className="ml-auto flex items-center gap-4">
//             {/* progress */}

//             <div className="flex items-center gap-1">
//               {/* decrement by 1% */}
//               <button
//                 className={`rounded-full w-6 h-6 text-sm ring-1 ring-black bg-black text-white ${
//                   canEditProgress
//                     ? "hover:bg-gray-800 cursor-pointer"
//                     : "opacity-50 cursor-not-allowed"
//                 }`}
//                 onClick={() => canEditProgress && onIncreaseProgress}
//                 disabled={!canEditProgress}
//                 title={
//                   hasChildren
//                     ? "Progress auto from Sub Issues"
//                     : canEditProgress
//                     ? "Decrease progress"
//                     : "Edit to change progress"
//                 }
//               >
//                 −
//               </button>

//               {/* interactive bar */}
//               <InteractiveProgress
//                 value={progress}
//                 disabled={!canEditProgress}
//                 title={
//                   hasChildren
//                     ? "Progress auto from Sub Issues"
//                     : "Click/drag or use ←/→ to set progress"
//                 }
//                 onChange={(next) => {
//                   if (!canEditProgress) return;
//                   setLocalProgress(next);
//                 }}
//               />

//               {/* increment by 1% */}
//               <button
//                 className={`rounded-full w-6 h-6 text-sm ring-1 ring-black bg-black text-white ${
//                   canEditProgress
//                     ? "hover:bg-gray-800 cursor-pointer"
//                     : "opacity-50 cursor-not-allowed"
//                 }`}
//                 onClick={() => canEditProgress && onIncreaseProgress}
//                 disabled={!canEditProgress}
//                 title={
//                   hasChildren
//                     ? "Progress auto from Sub Issues"
//                     : canEditProgress
//                     ? "Increase progress"
//                     : "Edit to change progress"
//                 }
//               >
//                 +
//               </button>
//             </div>

//             {/* status */}
//             <div>
//               <select
//                 className="rounded-md border border-slate-300 px-2 py-1 text-sm bg-white text-slate-900"
//                 value={selectDisplayValue}
//                 onChange={(e) => {
//                   if (!editMode) return;

//                   const next = e.target.value;
//                   const nextCanonical = pickStatusOption(next, dropdownOptions);

//                   // Parent with children and not all final: block any manual change
//                   if (children.length > 0 && !allChildrenFinal) {
//                     showToast(
//                       "info",
//                       "Parent status is derived from its sub‑issues. Use Log Time or update sub‑issues."
//                     );
//                     return;
//                   }

//                   // At this point: leaf OR parent with all children final
//                   // Anti-backtracking (especially for parent)
//                   // From = currently displayed (rawDisplayStatus). For leaf, this is localStatus; for parent-final, rollup.
//                   const from = selectDisplayValue;
//                   const fromRank = statusRank(from);
//                   const toRank = statusRank(nextCanonical);

//                   if (fromRank >= 0 && toRank >= 0 && toRank < fromRank) {
//                     showToast(
//                       "info",
//                       "You cannot move the status to a previous stage."
//                     );
//                     return;
//                   }

//                   // Allowed forward change
//                   setLocalStatus(nextCanonical);
//                   requestStatusChange(nextCanonical);
//                 }}
//                 title={
//                   !editMode
//                     ? "Click Edit to change status"
//                     : children.length > 0
//                     ? allChildrenFinal
//                       ? "All sub‑issues are final; you can change the parent status."
//                       : "Derived from sub‑issues"
//                     : "Change status"
//                 }
//                 disabled={!editMode}
//               >
//                 {dropdownOptions.map((opt) => (
//                   <option key={opt} value={opt}>
//                     {opt}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* Action buttons */}
//             {!editMode
//               ? perms.edit && (
//                   <button
//                     className="rounded-md px-3 py-1.5 text-sm bg-slate-800 text-white hover:bg-slate-900 cursor-pointer"
//                     onClick={enterEditMode}
//                   >
//                     Edit
//                   </button>
//                 )
//               : perms.edit && (
//                   <div className="flex items-center gap-2">
//                     <button
//                       className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
//                       onClick={cancelEditMode}
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       className="rounded-md px-3 py-1.5 text-sm bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
//                       onClick={updateAll}
//                     >
//                       Update
//                     </button>
//                   </div>
//                 )}
//             <span className="inline-flex">
//               {perms.delete && (
//                 <DeleteTaskModal
//                   row={{ taskId: String(taskId), taskName: headerTitle }}
//                   projectId={projectId}
//                   onDeleted={async () => {
//                     try {
//                       if (projectId)
//                         sessionStorage.setItem("projectId", projectId);
//                     } catch {}
//                     sessionStorage.setItem("nextActiveTab", "Issues");
//                     router.push(`/projects/${getSafeProjectId()}`);
//                   }}
//                   renderTrigger={(open) => (
//                     <button
//                       type="button"
//                       onClick={open}
//                       className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50 cursor-pointer"
//                       title={headerTitle ? `Delete "${headerTitle}"` : "Delete"}
//                     >
//                       <Trash2 size={16} className="inline-block" />
//                       Delete
//                     </button>
//                   )}
//                 />
//               )}
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* Issue Detail */}

//       <TaskDetails
//         task={task}
//         templateName={templateName}
//         sectionsCfg={sectionsCfg}
//         sectionsData={editMode ? draftSections : sectionsData}
//         loadingSections={loadingSections}
//         onSaveField={editMode ? captureDraftField : async () => {}}
// metrics={{
//   totalEstimatedHours: metrics?.totalEstimatedHours ?? "00:00",
//   totalSpentHours: metrics?.totalSpentHours ?? "00:00",
// }}
//         onLogTime={handleLogTime}
//         editMode={editMode}
//         showEstimatedHours={showEstimatedHours}
//         showActualHours={showActualHours}
//         maxPerDayHHMM={maxPerDayHHMM}
//         // NEW for inline attachments
//         attachmentIds={attachmentsKeepIds}
//         onOpenAttachmentViewer={(fid) => openAttachmentViewer(fid)}
//         onAddAttachmentInline={() => {
//           setPreselectExistingId(undefined);
//           setAttachmentsOpen(true);
//         }}
//         onEditAttachmentsChange={(keep) => setAttachmentsKeepIds(keep)}
//         attachmentMetaMap={attachmentMetaMap}
//         canEditAttachments={perms.edit}
//         projectId={projectId}
//       />

//       {/* Sub Issue + Tabs (unchanged) */}
//       {/* <SubTaskAndFeed
//         projectId={projectId}
//         taskId={taskId}
//         children={children}
//         loadingChildren={loadingChildren}
//         reloadChildren={async () => {
//           setLoadingChildren(true);
//           try {
//             setChildren(
//               (await taskService.getChildrenByParentShortId(taskId)) || []
//             );
//           } catch (e: any) {
//             // if (axios.isAxiosError(e) && e.response?.status === 404)
//             //   setChildren([]);
//             // else {
//             //   console.warn(e);
//             //   setChildren([]);

//             // }
//             setChildren([]);
//             // const err = e as ApiError;
//             // showToast("error", formatErrorForToast(err, "Update failed"));
//           } finally {
//             setLoadingChildren(false);
//           }
//         }}
//         goToTask={(tid) => {
//           try {
//             if (projectId) sessionStorage.setItem("projectId", projectId);
//           } catch {}
//           router.push(`/projects/${getSafeProjectId()}/tasks/${tid}`);
//         }}
//         addSubIssue={() => {
//           try {
//             sessionStorage.setItem("parentTaskId", taskId);
//             if (task?.taskTypeId)
//               sessionStorage.setItem("templateId", String(task.taskTypeId));
//             sessionStorage.setItem("parentTaskId", String(task.taskId));
//             // if (projectId) sessionStorage.setItem("projectId", projectId);
//           } catch {}
//           router.push(`/projects/${getSafeProjectId()}/createTask`);
//         }}
//         tab={tab}
//         setTab={setTab}
//         comments={comments}
//         loadingComments={loadingComments}
//         reloadComments={async () => {
//           setLoadingComments(true);
//           try {
//             setComments((await taskService.getCommentsByTaskId(taskId)) || []);
//           } catch (e: any) {
//             if (axios.isAxiosError(e) && e.response?.status === 404)
//               setComments([]);
//             else {
//               console.warn(e);
//               setComments([]);
//             }
//             // const err = e as ApiError;
//             // showToast("error", formatErrorForToast(err, "Update failed"));
//           } finally {
//             setLoadingComments(false);
//           }
//         }}
//         activity={activity}
//         loadingActivity={loadingActivity}
//         reloadActivity={async () => {
//           setLoadingActivity(true);
//           try {
//             const act = await taskService.getActivityLogsByTaskId(taskId);
//             const sorted = (act || []).sort(
//               (a: any, b: any) =>
//                 new Date(b.occurredAt).getTime() -
//                 new Date(a.occurredAt).getTime()
//             );
//             setActivity(sorted);
//           } catch (e: any) {
//             if (axios.isAxiosError(e) && e.response?.status === 404)
//               setActivity([]);
//             else {
//               console.warn(e);
//               setActivity([]);
//             }
//           } finally {
//             setLoadingActivity(false);
//           }
//         }}
//         reloadBreadcrumbs={reloadBreadcrumbs}
//       /> */}

//       {/* Hierarchy (VIEW ONLY) */}
//       {hierarchyOpen && (
//         <HierarchyModal
//           onClose={() => setHierarchyOpen(false)}
//           currentTemplateName={templateName}
//           parentTaskId={task?.parentTaskId}
//           current={{ taskId, name: headerTitle, taskTypeId: task?.taskTypeId }}
//           childrenList={children}
//           go={(tid: string) =>
//             router.push(`/projects/${getSafeProjectId()}/tasks/${tid}`)
//           }
//         />
//       )}

//       {attachmentsOpen && task && (
//         <ManageAttachmentsModal
//           open={attachmentsOpen}
//           onClose={async () => {
//             setAttachmentsOpen(false);
//             setPreselectExistingId(undefined);
//             try {
//               const updated = await taskService.getTaskEntityByShortId(taskId);
//               setTask(updated || task);
//               if (editMode) {
//                 const ids = Array.isArray(updated?.attachmentFileIds)
//                   ? [...updated.attachmentFileIds]
//                   : [];
//                 setAttachmentsKeepIds(ids);
//               }
//             } catch (e) {
//               const err = e as ApiError;
//               showToast("error", formatErrorForToast(err, "Update failed"));
//             }
//           }}
//           task={task}
//           preselectExistingId={preselectExistingId}
//           canEdit={perms.edit}
//           onChanged={async () => {
//             try {
//               const updated = await taskService.getTaskEntityByShortId(taskId);
//               setTask(updated || task);
//               if (editMode) {
//                 const ids = Array.isArray(updated?.attachmentFileIds)
//                   ? [...updated.attachmentFileIds]
//                   : [];
//                 setAttachmentsKeepIds(ids);
//               }
//             } catch (e) {
//               const err = e as ApiError;
//               showToast("error", formatErrorForToast(err, "Update failed"));
//             }
//           }}
//           // NEW: same UX as PreviewAttachmentModal
//           accept={acceptAttr}
//           helperText={manageAttachHelperText}
//           attachmentCfg={attachmentCfg}
//           existingMeta={attachmentMetaMap}
//         />
//       )}
//       {/* Status change confirmation */}

//       <ConfirmDialog
//         open={confirmOpen}
//         title={confirmCfg?.title || "Confirm"}
//         message={
//           <div className="space-y-2">
//             {confirmWarnBlockingChild && (
//               <>
//                 <div>
//                   Some sub-issues are not in (Closed / Carried and Closed / On
//                   Hold / Deferred / Completed). Do you still want to close the
//                   parent?
//                 </div>
//                 <br />
//               </>
//             )}
//             <div>
//               Log time entries and edit will not be allowed for this status. Do
//               you wish to confirm?
//             </div>

//             {/* Offer progress=100 only for leaf tasks (no children) */}
//             {!hasChildren ? (
//               <label className="mt-2 inline-flex items-center gap-2 text-sm text-slate-800">
//                 <input
//                   type="checkbox"
//                   className="accent-sky-600"
//                   checked={confirmSetProgress100} // always bound to current state
//                   onChange={(e) => setConfirmSetProgress100(e.target.checked)}
//                 />
//                 <span>
//                   Also set progress to <strong>100%</strong>
//                 </span>
//               </label>
//             ) : (
//               <div className="mt-2 text-xs text-slate-600">
//                 Progress is computed from sub-issues and cannot be set manually.
//               </div>
//             )}
//           </div>
//         }
//         confirmLabel="Yes, Confirm"
//         cancelLabel="Cancel"
//         confirmVariant="danger"
//         onConfirm={async () => {
//           if (confirmCfg?.nextStatus) {
//             await applyStatusChange(
//               confirmCfg.nextStatus,
//               confirmSetProgress100 && !hasChildren
//             );
//           }
//           setConfirmOpen(false);
//           setConfirmCfg(null);
//         }}
//         onCancel={() => {
//           setConfirmOpen(false);
//           setConfirmCfg(null);
//           showToast("info", "Discarded changes");
//         }}
//       />
//       {/* Log Time Modal */}
//       <LogTimeModal
//         open={logTimeOpen}
//         onClose={() => setLogTimeOpen(false)}
//         issuePath={issuePath}
//         initial={existingLogEntries}
//         sprintData={sprintData}
//         // ─────────────────────────────────────────────────
//         // NEW: pass sprint/release date bounds so the modal
//         // restricts date inputs to the allowed window
//         // ─────────────────────────────────────────────────
//         dateMin={logTimeDateBounds?.minDate}
//         dateMax={logTimeDateBounds?.maxDate}
//         onSave={async (entries) => {
//           try {
//             // Use the session employeeId for "who" logged the time
//             let currentEmployeeId = "";
//             let currentProjectId = "";
//             try {
//               // currentEmployeeId = sessionStorage.getItem("employeeId") || "";
//               const encryptedEmployeeId =
//                 sessionStorage.getItem("employeeId") || "";
//               currentEmployeeId = encryptedEmployeeId
//                 ? await decryptData(encryptedEmployeeId)
//                 : "unknown";

//               currentProjectId = sessionStorage.getItem("projectId") || "";
//             } catch {}

//             const payloads = entries.map((e) => {
//               const minutes = minutesFromDisplay(e.time); // int > 0
//               const logTime = hhmmFromMinutes(minutes); // "HH:MM" string

//               return {
//                 taskId: taskId,
//                 employeeId: currentEmployeeId || undefined,
//                 projectId: currentProjectId || undefined,
//                 logDate: e.date, // "YYYY-MM-DD" (backend will store Zoned)
//                 minutes,
//                 logTime,
//                 note: e.note,
//                 // occurredAt: omit -> backend defaults
//                 // projectId: null -> backend ignores
//               };
//             });

//             // Guard
//             const invalid = payloads.find((p) => !p.minutes || p.minutes <= 0);
//             if (invalid)
//               throw new Error("Each log must be greater than 0 minutes.");

//             // Save all
//             console.log("Payloads:", payloads);
//             // await Promise.all(payloads.map((p) => taskService.saveLogTime(p)));
//             const results = await Promise.all(
//               payloads.map((p, idx) => {
//                 const original = entries[idx];
//                 if (original?.id) {
//                   // Update existing
//                   return taskService.updateLogTime(original.id, {
//                     logDate: p.logDate,
//                     logTime: p.logTime,
//                     note: original.note || "",
//                   });
//                 } else {
//                   // Save new
//                   return taskService.saveLogTime({
//                     ...p,
//                     note: original.note || "",
//                   });
//                 }
//               })
//             );

//             console.log("Save results:", results);

//             showToast("success", "Time saved");

//             // ✅ NOW change status (AFTER actual log)
//             if (
//               String(task?.taskStatus || "New")
//                 .trim()
//                 .toLowerCase() === "new"
//             ) {
//               await applyStatusChange("In Progress");
//             }
//             setLogTimeOpen(false);

//             // Optional refresh of activity timeline
//             try {
//               setLoadingActivity(true);
//               const act = await taskService.getActivityLogsByTaskId(taskId);
//               const sorted = (act || []).sort(
//                 (a: any, b: any) =>
//                   new Date(b.occurredAt).getTime() -
//                   new Date(a.occurredAt).getTime()
//               );
//               setActivity(sorted);
//             } finally {
//               setLoadingActivity(false);
//             }
//           } catch (e: any) {
//             // const msg =
//             //   e?.response?.data?.message ||
//             //   e?.response?.statusText ||
//             //   e?.message ||
//             //   "Failed to save time logs";
//             // showToast("error", msg);
//             // throw e; // rethrow -> modal shows an inline error
//             const err = e as ApiError;
//             showToast("error", formatErrorForToast(err, "Update failed"));
//           }
//         }}
//       />
//     </div>
//   );
// }

// import { ChevronLeft, Trash2 } from "lucide-react";
// import { TaskDetailsPageComponentProps } from "../types/taskType";
// import { BreadcrumbNav } from "../utils/BreadcrumbNav";
// import {
//   hhmmFromMinutes,
//   InteractiveProgress,
//   minutesFromDisplay,
//   pickStatusOption,
//   statusRank,
// } from "../utils/TaskDetailsPageUtil";
// import { showToast } from "@/utils/Toast/toast";
// import TaskDetails from "../utils/TaskDetails";
// import { HierarchyModal } from "../utils/HierarchyModal";
// import ManageAttachmentsModal from "../utils/ManageAttachmentModal";
// import ConfirmDialog from "@/shared/ConfirmDialog";
// import LogTimeModal from "../utils/LogTimeModal";
// import { decryptData } from "@/utils/Crypto/crypto";
// import { DeleteTaskModal } from "../utils/DeleteTaskModal";

// export default function TaskDetailsPageComponent(
//   props: TaskDetailsPageComponentProps
// ) {
//   const {
//     router,
//     projectId,
//     taskId,
//     project,
//     task,
//     templateName,
//     sectionsCfg,
//     sectionsData,
//     draftSections,
//     children,
//     comments,
//     activity,

//     loadingTask,
//     loadingSections,
//     loadingChildren,
//     loadingComments,
//     loadingActivity,
//     crumbs,
//     crumbsLoading,

//     editMode,
//     headerTitle,
//     headerDraft,
//     headerErr,
//     setHeaderErr,

//     progress,
//     canEditProgress,
//     canEditStatus,
//     onIncreaseProgress,
//     onDecreaseProgress,
//     onProgressChange,

//     selectDisplayValue,
//     dropdownOptions,
//     hasChildren,
//     allChildrenFinal,

//     perms,

//     setHeaderDraft,
//     enterEditMode,
//     cancelEditMode,
//     updateAll,
//     requestStatusChange,
//     applyStatusChange,

//     captureDraftField,

//     hierarchyOpen,
//     setHierarchyOpen,

//     attachmentsKeepIds,
//     attachmentMetaMap,
//     acceptAttr,
//     manageAttachHelperText,
//     attachmentCfg,
//     attachmentsOpen,
//     setAttachmentsOpen,
//     setPreselectExistingId,
//     openAttachmentViewer,

//     confirmOpen,
//     confirmCfg,
//     confirmWarnBlockingChild,
//     confirmSetProgress100,
//     setConfirmSetProgress100,
//     setConfirmOpen,
//     setConfirmCfg,

//     logTimeOpen,
//     handleLogTime,
//     setLogTimeOpen,
//     existingLogEntries,
//     sprintData,
//     logTimeDateBounds,
//     issuePath,

//     showEstimatedHours,
//     showActualHours,
//     maxPerDayHHMM,
//     metrics,

//     setLoadingActivity,
//     setActivity,
//     getSafeProjectId,
//   } = props;

//   const showTemplate =
//     templateName && templateName.trim() ? templateName : "Issue";

//   return (
//     <div className="space-y-1">
//       {/* Header */}
//       <div className="flex items-center gap-3">
//         <h1 className="flex items-center text-lg font-bold">
//           <ChevronLeft
//             className="w-6 h-6 cursor-pointer"
//             onClick={() => router.push(`/projects/${projectId}`)}
//           />
//           {project?.projectName} / Issue
//         </h1>
//         <button
//           className="ml-auto text-sky-700 underline"
//           onClick={() => setHierarchyOpen(true)}
//         >
//           Issue Hierarchy
//         </button>
//       </div>

//       {/* Breadcrumb */}
//       <div className="border p-3 bg-white rounded">
//         {crumbsLoading ? (
//           "Loading path…"
//         ) : (
//           <BreadcrumbNav
//             projectName={project?.projectName || "Project"}
//             crumbs={crumbs}
//             onCrumbClick={(tid) =>
//               router.push(`/projects/${projectId}/tasks/${tid}`)
//             }
//           />
//         )}
//       </div>

//       {/* Title + Progress + Status */}
//       <div className="border p-4 bg-white rounded">
//         <span className="text-sky-700 font-semibold">
//           {showTemplate} #{taskId}
//         </span>

//         <div className="mt-2">
//           {editMode ? (
//             <input
//               value={headerDraft}
//               className="border px-2 py-1 w-full"
//               onChange={(e) => {
//                 setHeaderDraft(e.target.value);
//                 if (headerErr) setHeaderErr(undefined);
//               }}
//             />
//           ) : (
//             <h2 className="text-lg font-bold">{headerTitle}</h2>
//           )}
//         </div>

//         {/* Progress */}
//         <div className="flex items-center gap-2 mt-3">
//           <button
//             disabled={!canEditProgress}
//             onClick={() => canEditProgress && onDecreaseProgress()}
//           >
//             −
//           </button>

//           <InteractiveProgress
//             value={progress}
//             disabled={!canEditProgress}
//             onChange={onProgressChange}
//           />

//           <button
//             disabled={!canEditProgress}
//             onClick={() => canEditProgress && onIncreaseProgress()}
//           >
//             +
//           </button>
//         </div>

//         {/* Status */}
//         <select
//           className="mt-2 border px-2 py-1"
//           disabled={!editMode}
//           value={selectDisplayValue}
//           onChange={(e) => {
//             const next = pickStatusOption(e.target.value, dropdownOptions);
//             requestStatusChange(next);
//           }}
//         >
//           {dropdownOptions.map((o) => (
//             <option key={o}>{o}</option>
//           ))}
//         </select>

//         {/* Actions */}
//         <div className="mt-3">
//           {!editMode && perms.edit && (
//             <button onClick={enterEditMode}>Edit</button>
//           )}
//           {editMode && perms.edit && (
//             <>
//               <button onClick={cancelEditMode}>Cancel</button>
//               <button onClick={updateAll}>Update</button>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Details */}

//       {/* <TaskDetails
//         task={task}
//         templateName={templateName}
//         sectionsCfg={sectionsCfg}
//         sectionsData={editMode ? draftSections : sectionsData}
//         loadingSections={loadingSections}
//         onSaveField={
//           editMode
//             ? captureDraftField
//             : async (_section: string, _field: string, _value: any) => {}
//         }
//         metrics={{
//           totalEstimatedHours: metrics?.totalEstimatedHours ?? "00:00",
//           totalSpentHours: metrics?.totalSpentHours ?? "00:00",
//         }}
//         editMode={editMode}
//         onLogTime={handleLogTime}
//         showEstimatedHours={showEstimatedHours}
//         showActualHours={showActualHours}
//         maxPerDayHHMM={maxPerDayHHMM}
//         attachmentIds={attachmentsKeepIds}
//         attachmentMetaMap={attachmentMetaMap}
//         canEditAttachments={perms.edit}
//         projectId={projectId}
//         onOpenAttachmentViewer={openAttachmentViewer}
//         onAddAttachmentInline={() => {
//           setPreselectExistingId(undefined);
//           setAttachmentsOpen(true);
//         }}
//       /> */}
//       <TaskDetails
//         task={task}
//         templateName={templateName}
//         sectionsCfg={sectionsCfg}
//         sectionsData={editMode ? draftSections : sectionsData}
//         loadingSections={loadingSections}
//         onSaveField={
//           editMode
//             ? captureDraftField
//             : async (
//                 _sectionName: string,
//                 _fieldLabel: string,
//                 _newValue: any
//               ) => {}
//         }
//         metrics={{
//           totalEstimatedHours: metrics?.totalEstimatedHours ?? "00:00",
//           totalSpentHours: metrics?.totalSpentHours ?? "00:00",
//         }}
//         editMode={editMode}
//         onLogTime={handleLogTime}
//         showEstimatedHours={showEstimatedHours}
//         showActualHours={showActualHours}
//         maxPerDayHHMM={maxPerDayHHMM}
//         attachmentIds={attachmentsKeepIds}
//         attachmentMetaMap={attachmentMetaMap}
//         canEditAttachments={perms.edit}
//         projectId={projectId}
//         onOpenAttachmentViewer={openAttachmentViewer}
//         onAddAttachmentInline={() => {
//           setPreselectExistingId(undefined);
//           setAttachmentsOpen(true);
//         }}
//       />

//       {/* Hierarchy */}
//       {/* {hierarchyOpen && (
//         <HierarchyModal
//           onClose={() => setHierarchyOpen(false)}
//           current={{ taskId, name: headerTitle }}
//           childrenList={children}
//           go={(tid) =>
//             router.push(`/projects/${getSafeProjectId()}/tasks/${tid}`)
//           }
//         />
//       )} */}
//       {hierarchyOpen && (
//         <HierarchyModal
//           onClose={() => setHierarchyOpen(false)}
//           currentTemplateName={showTemplate}
//           parentTaskId={task?.parentTaskId}
//           current={{
//             taskId,
//             name: headerTitle,
//             taskTypeId: task?.taskTypeId,
//           }}
//           childrenList={children}
//           go={(tid) =>
//             router.push(`/projects/${getSafeProjectId()}/tasks/${tid}`)
//           }
//         />
//       )}

//       {/* Confirm Dialog */}
//       <ConfirmDialog
//         open={confirmOpen}
//         title={confirmCfg?.title || "Confirm"}
//         message={confirmCfg?.message}
//         onConfirm={() => {
//           if (confirmCfg?.nextStatus) {
//             applyStatusChange(confirmCfg.nextStatus, confirmSetProgress100);
//           }
//           setConfirmOpen(false);
//           setConfirmCfg(null);
//         }}
//         onCancel={() => setConfirmOpen(false)}
//       />

//       {/* Log Time */}
//       <LogTimeModal
//         open={logTimeOpen}
//         onClose={() => setLogTimeOpen(false)}
//         issuePath={issuePath}
//         initial={existingLogEntries}
//         sprintData={sprintData}
//         dateMin={logTimeDateBounds?.minDate}
//         dateMax={logTimeDateBounds?.maxDate}
//         onSave={async () => {}}
//       />
//     </div>
//   );
// }

// TaskDetailsPageComponent.tsx
"use client";

import { ChevronLeft, Trash2 } from "lucide-react";
import TaskDetails from "../utils/TaskDetails";
import { BreadcrumbNav } from "../utils/BreadcrumbNav";
import { HierarchyModal } from "../utils/HierarchyModal";
import ManageAttachmentsModal from "../utils/ManageAttachmentModal";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import LogTimeModal from "../utils/LogTimeModal";
import SubTaskAndFeed from "../utils/SubTaskAndFeed";
import { InteractiveProgress, statusRank } from "../utils/TaskDetailsPageUtil";
import { TaskDetailsPageComponentProps } from "../types/taskType";
import { showToast } from "@/shared/Toast/toast";
import { taskService } from "../services/taskService";
import { DeleteTaskModal } from "../utils/DeleteTaskModal";
import { ApiError, formatErrorForToast } from "../services/ApiError";

export default function TaskDetailsPageComponent({
  router,
  projectId,
  taskId,
  project,
  task,
  templateName,

  sectionsCfg,
  sectionsData,
  draftSections,

  children,
  comments,
  activity,

  loadingTask,
  loadingSections,
  loadingChildren,
  loadingComments,
  loadingActivity,

  crumbs,
  crumbsLoading,

  editMode,
  headerTitle,
  headerDraft,
  headerErr,
  setHeaderErr,

  progress,
  canEditProgress,
  canEditStatus,
  onIncreaseProgress,
  onDecreaseProgress,
  onProgressChange,

  selectDisplayValue,
  dropdownOptions,
  hasChildren,
  allChildrenFinal,

  perms,

  setHeaderDraft,
  enterEditMode,
  cancelEditMode,
  updateAll,
  requestStatusChange,

  captureDraftField,

  hierarchyOpen,
  setHierarchyOpen,

  attachmentsKeepIds,
  attachmentMetaMap,
  setAttachmentMetaMap,
  acceptAttr,
  manageAttachHelperText,
  attachmentCfg,
  attachmentsOpen,
  setAttachmentsOpen,
  setPreselectExistingId,
  preselectExistingId,
  openAttachmentViewer,
  setAttachmentsKeepIds,

  confirmOpen,
  confirmCfg,
  confirmWarnBlockingChild,
  confirmSetProgress100,
  setConfirmSetProgress100,
  setConfirmOpen,
  setConfirmCfg,
  applyStatusChange,

  logTimeOpen,
  handleLogTime,
  setLogTimeOpen,
  existingLogEntries,
  sprintData,
  logTimeDateBounds,
  issuePath,

  showEstimatedHours,
  showActualHours,
  maxPerDayHHMM,
  metrics,

  getSafeProjectId,
  reloadChildren,
  reloadComments,
  reloadActivity,
  reloadBreadcrumbs,

  tab,
  setTab,
}: TaskDetailsPageComponentProps) {
  const showTemplate =
    templateName && templateName.trim() ? templateName : "Issue";

  return (
    <div className="space-y-1">
      {/* ================= HEADER ================= */}
      <div className="flex items-center gap-3">
        <h1 className="flex items-center text-lg font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-sky-600"
            onClick={() => {
              try {
                sessionStorage.setItem("nextActiveTab", "Issues");
              } catch {}
              router.push(`/projects/${projectId}`);
            }}
          />
          {project ? project.projectName + " / Issue" : "Loading..."}
        </h1>

        <div className="ml-auto flex items-center gap-4">
          <button
            onClick={() => setHierarchyOpen(true)}
            className="text-sky-700 text-sm underline underline-offset-4"
          >
            Issue Hierarchy
          </button>
        </div>
      </div>

      {/* ================= BREADCRUMB ================= */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        {crumbsLoading ? (
          <div className="text-sm text-slate-600">Loading path…</div>
        ) : (
          <BreadcrumbNav
            projectName={project?.projectName || "Project"}
            crumbs={crumbs}
            onCrumbClick={(tid) =>
              router.push(`/projects/${projectId}/tasks/${tid}`)
            }
          />
        )}
      </div>

      {/* ================= TITLE + PROGRESS + STATUS ================= */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sky-700 font-semibold">
            {showTemplate} <span className="text-slate-400">#</span>
            {taskId}
          </span>
          <span className="text-slate-400">—</span>

          {/* -------- HEADER NAME -------- */}
          <div className="flex-1 min-w-[240px] text-lg font-bold text-slate-900">
            {loadingTask ? (
              "Loading…"
            ) : editMode ? (
              <input
                className={`w-full rounded-md border px-2 py-1 ${
                  headerErr
                    ? "border-rose-300 ring-2 ring-rose-200"
                    : "border-slate-300 focus:ring-2 focus:ring-sky-200"
                }`}
                value={headerDraft}
                onChange={(e) => {
                  setHeaderDraft(e.target.value);
                  if (headerErr) setHeaderErr(undefined);
                }}
              />
            ) : (
              headerTitle
            )}
          </div>

          {/* ================= RIGHT SIDE ================= */}
          <div className="ml-auto flex items-center gap-4">
            {/* ---------- PROGRESS ---------- */}
            <div className="flex items-center gap-1">
              <button
                className={`w-6 h-6 rounded-full text-sm ring-1 ring-black bg-black text-white ${
                  canEditProgress
                    ? "hover:bg-gray-800 cursor-pointer"
                    : "opacity-50 cursor-not-allowed"
                }`}
                disabled={!canEditProgress}
                onClick={() =>
                  canEditProgress && onProgressChange(Math.max(0, progress - 1))
                }
              >
                −
              </button>

              <InteractiveProgress
                value={progress}
                disabled={!canEditProgress}
                title={
                  hasChildren
                    ? "Progress auto from Sub Issues"
                    : "Click/drag to change progress"
                }
                onChange={(next) => {
                  if (!canEditProgress) return;
                  onProgressChange(next);
                }}
              />

              <button
                className={`w-6 h-6 rounded-full text-sm ring-1 ring-black bg-black text-white ${
                  canEditProgress
                    ? "hover:bg-gray-800 cursor-pointer"
                    : "opacity-50 cursor-not-allowed"
                }`}
                disabled={!canEditProgress}
                onClick={() =>
                  canEditProgress &&
                  onProgressChange(Math.min(100, progress + 1))
                }
              >
                +
              </button>
            </div>

            {/* ---------- STATUS ---------- */}
            <select
              className="rounded-md border border-slate-300 px-2 py-1 text-sm bg-white"
              value={selectDisplayValue}
              disabled={!editMode}
              onChange={(e) => {
                if (!editMode) return;

                const next = e.target.value;

                // anti‑backtracking
                const fromRank = statusRank(selectDisplayValue);
                const toRank = statusRank(next);
                if (fromRank >= 0 && toRank >= 0 && toRank < fromRank) {
                  showToast(
                    "info",
                    "You cannot move the status to a previous stage."
                  );
                  return;
                }

                // confirm logic handled here
                requestStatusChange(next);
              }}
            >
              {dropdownOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {/* ---------- ACTIONS ---------- */}
            {!editMode && perms.edit && (
              <button
                className="rounded-md px-3 py-1.5 text-sm bg-slate-800 text-white hover:bg-slate-900"
                onClick={enterEditMode}
              >
                Edit
              </button>
            )}

            {editMode && perms.edit && (
              <div className="flex items-center gap-2">
                <button
                  className="rounded-md px-3 py-1.5 text-sm ring-1 ring-slate-300"
                  onClick={cancelEditMode}
                >
                  Cancel
                </button>
                <button
                  className="rounded-md px-3 py-1.5 text-sm bg-sky-600 text-white hover:bg-sky-700"
                  onClick={updateAll}
                >
                  Update
                </button>
              </div>
            )}

            {/* ---------- DELETE ---------- */}
            {perms.delete && (
              <DeleteTaskModal
                row={{ taskId: String(taskId), taskName: headerTitle }}
                projectId={projectId}
                onDeleted={async () => {
                  try {
                    if (projectId)
                      sessionStorage.setItem("projectId", projectId);
                  } catch {}
                  sessionStorage.setItem("nextActiveTab", "Issues");
                  router.push(`/projects/${getSafeProjectId()}`);
                }}
                renderTrigger={(open) => (
                  <button
                    onClick={open}
                    className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm
                             ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                )}
              />
            )}
          </div>
        </div>
      </div>

      {/* ================= DETAILS ================= */}
      <TaskDetails
        task={task}
        templateName={templateName}
        sectionsCfg={sectionsCfg}
        sectionsData={editMode ? draftSections : sectionsData}
        loadingSections={loadingSections}
        onSaveField={editMode ? captureDraftField : async () => {}}
        metrics={{
          totalEstimatedHours: metrics?.totalEstimatedHours ?? "00:00",
          totalSpentHours: metrics?.totalSpentHours ?? "00:00",
        }}
        onLogTime={handleLogTime}
        editMode={editMode}
        showEstimatedHours={showEstimatedHours}
        showActualHours={showActualHours}
        maxPerDayHHMM={maxPerDayHHMM}
        attachmentIds={attachmentsKeepIds}
        attachmentMetaMap={attachmentMetaMap}
        canEditAttachments={perms.edit}
        projectId={projectId}
        onOpenAttachmentViewer={openAttachmentViewer}
        onAddAttachmentInline={() => {
          setPreselectExistingId(undefined);
          setAttachmentsOpen(true);
        }}
        onEditAttachmentsChange={setAttachmentsKeepIds}
      />

      {/* ================= SUBTASK + FEED ================= */}
      <SubTaskAndFeed
        projectId={projectId}
        taskId={taskId}
        parentTaskTypeId={task?.taskTypeId}
        children={children}
        loadingChildren={loadingChildren}
        reloadChildren={reloadChildren}
        goToTask={(tid) =>
          router.push(`/projects/${getSafeProjectId()}/tasks/${tid}`)
        }
        // addSubIssue={() =>
        //   router.push(`/projects/${getSafeProjectId()}/createTask`)
        // }
        addSubIssue={() => {
          try {
            sessionStorage.setItem("parentTaskId", taskId);
            if (task?.taskTypeId)
              sessionStorage.setItem("templateId", String(task.taskTypeId));
            sessionStorage.setItem("parentTaskId", String(task.taskId));
            // if (projectId) sessionStorage.setItem("projectId", projectId);
          } catch {}
          router.push(`/projects/${getSafeProjectId()}/createTask`);
        }}
        tab={tab}
        setTab={setTab}
        comments={comments}
        loadingComments={loadingComments}
        reloadComments={reloadComments}
        activity={activity}
        loadingActivity={loadingActivity}
        reloadActivity={reloadActivity}
        reloadBreadcrumbs={reloadBreadcrumbs}
      />

      {/* ================= MODALS ================= */}
      {hierarchyOpen && (
        <HierarchyModal
          onClose={() => setHierarchyOpen(false)}
          currentTemplateName={showTemplate}
          parentTaskId={task?.parentTaskId}
          current={{ taskId, name: headerTitle }}
          childrenList={children}
          go={(tid) =>
            router.push(`/projects/${getSafeProjectId()}/tasks/${tid}`)
          }
        />
      )}

      {attachmentsOpen && task && (
        <ManageAttachmentsModal
          open={attachmentsOpen}
          task={task}
          preselectExistingId={preselectExistingId} // SAFE
          canEdit={perms.edit}
          accept={acceptAttr}
          helperText={manageAttachHelperText}
          attachmentCfg={attachmentCfg}
          existingMeta={attachmentMetaMap}
          onClose={() => {
            setAttachmentsOpen(false);
            setPreselectExistingId(undefined);
          }}
          //   onChanged={async () => {
          //     try {
          //       const updated = await taskService.getTaskEntityByShortId(taskId);

          //       if (updated) {
          //         const ids = Array.isArray(updated.attachmentFileIds)
          //           ? [...updated.attachmentFileIds]
          //           : [];

          //         // update ids
          //         setAttachmentsKeepIds(ids);

          //         //CLEAR metadata cache so useEffect refetches names/sizes
          //         setTimeout(() => {
          //           ids.forEach((id) => {
          //             if (!attachmentMetaMap[id]) {
          //               // trigger refetch via dependency change
          //             }
          //           });
          //         }, 0);
          //       }
          //     } catch (e) {
          //       const err = e as ApiError;
          //       showToast("error", formatErrorForToast(err, "Update failed"));
          //     }
          //   }
          onChanged={async () => {
            try {
              const updated = await taskService.getTaskEntityByShortId(taskId);

              if (updated) {
                const ids = Array.isArray(updated.attachmentFileIds)
                  ? [...updated.attachmentFileIds]
                  : [];

                setAttachmentsKeepIds(ids);

                setAttachmentMetaMap({});
              }
            } catch (e) {
              // const err = e as ApiError;
              // showToast("error", formatErrorForToast(err, "Update failed"));
              throw e;
            }
          }}
        />
      )}

      {/* <ConfirmDialog
        open={confirmOpen}
        title={confirmCfg?.title || "Confirm"}
        message={confirmCfg?.message}
        confirmLabel="Yes, Confirm"
        cancelLabel="Cancel"
        confirmVariant="danger"
        onConfirm={async () => {
          if (confirmCfg?.nextStatus) {
            await applyStatusChange(
              confirmCfg.nextStatus,
              confirmSetProgress100 && !hasChildren
            );
          }
        //   setConfirmOpen(false);
          setConfirmCfg(null);
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmCfg(null);
          showToast("info", "Discarded changes");
        }}
      /> */}
      <ConfirmDialog
        open={confirmOpen}
        title={confirmCfg?.title || "Confirm"}
        message={
          <div className="space-y-2">
            {confirmWarnBlockingChild && (
              <>
                <div>
                  Some sub-issues are not in (Closed / Carried and Closed / On
                  Hold / Deferred / Completed). Do you still want to close the
                  parent?
                </div>
                <br />
              </>
            )}

            <div>
              Log time entries and edit will not be allowed for this status. Do
              you wish to confirm?
            </div>

            {!hasChildren ? (
              <label className="mt-2 inline-flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  className="accent-sky-600"
                  checked={confirmSetProgress100}
                  onChange={(e) => setConfirmSetProgress100(e.target.checked)}
                />
                <span>
                  Also set progress to <strong>100%</strong>
                </span>
              </label>
            ) : (
              <div className="mt-2 text-xs text-slate-600">
                Progress is computed from sub-issues and cannot be set manually.
              </div>
            )}
          </div>
        }
        confirmLabel="Yes, Confirm"
        cancelLabel="Cancel"
        confirmVariant="danger"
        onConfirm={async () => {
          if (confirmCfg?.nextStatus) {
            await applyStatusChange(
              confirmCfg.nextStatus,
              confirmSetProgress100 && !hasChildren
            );
          }
          setConfirmOpen(false);
          setConfirmCfg(null);
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmCfg(null);
          showToast("info", "Discarded changes");
        }}
      />

      <LogTimeModal
        open={logTimeOpen}
        onClose={() => setLogTimeOpen(false)}
        issuePath={issuePath}
        initial={existingLogEntries}
        sprintData={sprintData}
        dateMin={logTimeDateBounds?.minDate}
        dateMax={logTimeDateBounds?.maxDate}
        onSave={() => {}}
      />
    </div>
  );
}
