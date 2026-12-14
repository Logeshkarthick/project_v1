"use client";

import renderSection from "../utils/RenderSection";
import SaveButton from "@/shared/components/Buttons/SaveButton";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import TemplatePickerModal from "../utils/TemplatePickerModal";
import { PreviewAttachmentModal } from "../utils/PreviewAttachmentModal";
import { CreateTaskComponentProps } from "../types/taskType";

export default function CreateTaskComponent(props: CreateTaskComponentProps) {
  const { renderCtx, effectiveProjectId } = props;
  const {
    /* ---- loading ---- */
    loading,
    creatingNow,

    /* ---- template ---- */
    templateId,
    templateName,
    showTplPicker,
    onOpenTemplatePicker,
    onCloseTemplatePicker,
    onTemplatePicked,

    /* ---- issue name ---- */
    taskName,
    issueNameError,
    issueNameTouched,
    onTaskNameChange,
    onTaskNameBlur,

    issueNameField,
    setIssueNameError,

    /* ---- sections ---- */
    issueDetailsSec,
    otherSections,

    /* ---- child templates ---- */
    childTemplates,
    selectedChildTemplates,
    onToggleChildTemplate,

    /* ---- comment ---- */
    comment,
    onCommentChange,

    /* ---- attachments ---- */
    attachmentsOpen,
    newAttachments,
    onOpenAttachments,
    onCloseAttachments,
    onAddFiles,
    onRemoveFile,
    acceptAttr,
    attachmentHelperText,

    /* ---- confirm dialogs ---- */
    createWarnOpen,
    onConfirmCreateAnyway,
    onCancelCreateAnyway,
    cancelConfirmOpen,
    onConfirmCancel,
    onCancelCancel,
    onCancelClick,

    /* ---- actions ---- */
    onSubmit,
  } = props;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Create Task</h2>
        <div className="flex gap-2">
          <button
            type="button"
            // onClick={onConfirmCancel}
            onClick={onCancelClick}
            className="rounded-full px-4 py-1.5 text-sm ring-1 ring-slate-300 cursor-pointer"
          >
            Cancel
          </button>
          <SaveButton onSave={onSubmit} disableSave={loading || creatingNow} />
        </div>
      </div>

      <div className="mt-3 h-px w-full bg-slate-200" />

      {/* Template name + Issue Name */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          className="text-blue-600 font-semibold underline underline-offset-4"
          title={templateId}
          onClick={onOpenTemplatePicker}
        >
          {templateName || "Selected Type"}
        </button>

        <span className="text-slate-400">—</span>

        {/* <input
          value={taskName}
          onChange={(e) => onTaskNameChange(e.target.value)}
          onBlur={onTaskNameBlur}
          placeholder="Task Name"
          className={`w-[520px] rounded-md px-3 py-2 text-sm border ${
            issueNameTouched && issueNameError
              ? "border-red-500"
              : "border-slate-200"
          }`}
        /> */}
        <input
          value={taskName}
          onChange={(e) => {
            const val = e.target.value;

            // update value
            onTaskNameChange(val);

            // mark touched
            onTaskNameBlur();

            const cfg = issueNameField?.config || {};

            if (cfg.required && !val.trim()) {
              setIssueNameError("Task Name is required");
              return;
            }

            if (
              typeof cfg.minLength === "number" &&
              val.length < cfg.minLength
            ) {
              setIssueNameError(
                `Task Name must be at least ${cfg.minLength} characters`
              );
              return;
            }

            if (
              typeof cfg.maxLength === "number" &&
              val.length > cfg.maxLength
            ) {
              setIssueNameError(
                `Task Name must be at most ${cfg.maxLength} characters`
              );
              return;
            }

            // valid
            setIssueNameError(null);
          }}
          onBlur={() => {
            onTaskNameBlur();

            const cfg = issueNameField?.config || {};
            const val = taskName;

            if (cfg.required && !val.trim()) {
              setIssueNameError("Task Name is required");
              return;
            }

            if (
              typeof cfg.minLength === "number" &&
              val.length < cfg.minLength
            ) {
              setIssueNameError(
                `Task Name must be at least ${cfg.minLength} characters`
              );
              return;
            }

            if (
              typeof cfg.maxLength === "number" &&
              val.length > cfg.maxLength
            ) {
              setIssueNameError(
                `Task Name must be at most ${cfg.maxLength} characters`
              );
              return;
            }

            setIssueNameError(null);
          }}
          className={`w-[520px] rounded-md px-3 py-2 text-sm border ${
            issueNameTouched && issueNameError
              ? "border-red-500"
              : "border-slate-200"
          }`}
          placeholder="Task Name"
        />
      </div>

      {issueNameTouched && issueNameError && (
        <p className="mt-1 text-xs text-red-500">{issueNameError}</p>
      )}

      {/* Issue Details */}
      {issueDetailsSec && (
        <div className="mt-3">
          {renderSection(issueDetailsSec, renderCtx, true)}
        </div>
      )}

      {/* Other Sections */}
      <div className="mt-3 space-y-4">
        {otherSections.map((sec) => (
          <div key={sec.sectionId}>{renderSection(sec, renderCtx)}</div>
        ))}
      </div>

      {/* Sub Issues */}
      {childTemplates.length > 0 && (
        <div className="mt-3 rounded-xl border p-4">
          <div className="font-semibold mb-3">Sub Issue</div>
          <div className="flex flex-wrap gap-2">
            {childTemplates.map((t) => {
              const selected = selectedChildTemplates.some(
                (x) => x.templateId === t.templateId
              );
              return (
                <button
                  key={t.templateId}
                  onClick={() => onToggleChildTemplate(t)}
                  className={`px-4 py-1.5 rounded-full text-sm ${
                    selected
                      ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {selected ? "✓" : "+"} {t.templateName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Comment */}
      <div className="mt-3 rounded-xl border p-4">
        <div className="font-medium mb-2">Comment</div>
        <textarea
          value={comment}
          onChange={(e) => onCommentChange(e.target.value)}
          rows={4}
          className="w-full rounded-md border px-3 py-2 text-sm"
        />
      </div>

      {/* Confirm create dialog */}
      <ConfirmDialog
        open={createWarnOpen}
        title="Proceed with creation?"
        message="Sub-issues cannot be deleted once created. Continue?"
        confirmLabel="Yes, Continue"
        cancelLabel="Cancel"
        confirmVariant="danger"
        onConfirm={onConfirmCreateAnyway}
        onCancel={onCancelCreateAnyway}
      />

      {/* Cancel confirm dialog */}
      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Discard changes?"
        message="Your unsaved changes will be lost."
        confirmLabel="Yes, Discard"
        cancelLabel="Stay"
        confirmVariant="primary"
        onConfirm={onConfirmCancel}
        onCancel={onCancelCancel}
      />

      {/* Template picker */}
      <TemplatePickerModal
        open={showTplPicker}
        projectId={effectiveProjectId}
        onClose={onCloseTemplatePicker}
        onPicked={onTemplatePicked}
      />

      {/* Attachments */}
      <PreviewAttachmentModal
        open={attachmentsOpen}
        onClose={onCloseAttachments}
        files={newAttachments}
        onAddFiles={onAddFiles}
        onRemoveFile={onRemoveFile}
        accept={acceptAttr}
        helperText={attachmentHelperText}
      />
    </div>
  );
}
