"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import { templateService } from "@/features/templates/services/templateService";
import { showToast } from "@/shared/Toast/toast";
import { PendingUpdate, TemplateMapping } from "../types/viewAllCustomFieldTemplates.types";
import ViewAllCustomFieldTemplatesComponent from "../components/ViewAllCustomFieldTemplatesComponent";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { SERVICE_NAME } from "../constants/constants";

const ViewAllCustomFieldTemplatesContainer = () => {
  
  const router = useRouter();

  const [customFieldOptions, setCustomFieldOptions] = useState<any[]>([]);
  const [templateOptions, setTemplateOptions] = useState<any[]>([]);
  const [selectedCustomFields, setSelectedCustomFields] = useState<string[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [templateMapping, setTemplateMapping] = useState<TemplateMapping>({});
  const [initialTemplateMapping, setInitialTemplateMapping] = useState<TemplateMapping>({});
  const [canViewAudit, setCanViewAudit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [preConfirmOpen, setPreConfirmOpen] = useState(false);
  const [pendingUpdates, setPendingUpdates] = useState<PendingUpdate[]>([]);
  const [auditRefreshKey, setAuditRefreshKey] = useState(0);

  const employeeId = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeId;
    if (!raw) return null;
    if (typeof raw === "object" && raw.employeeId) return raw.employeeId as string;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return (parsed?.employeeId as string) || null;
      } catch {
        return raw || null;
      }
    }
    return null;
  });

  const employeeNumber = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeNumber;
    if (!raw) return null;
    if (typeof raw === "object" && raw.employeeNumber) return raw.employeeNumber as string;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return (parsed?.employeeNumber as string) || null;
      } catch {
        return raw || null;
      }
    }
    return null;
  });

  useEffect(() => {
    const load = async () => {
      const res = await customFieldService.getAll();
      const data = await res.json();

      setCustomFieldOptions(
        data.map((cf: any) => ({ id: cf.id, label: cf.customFieldName }))
      );
      setSelectedCustomFields(data.map((cf: any) => cf.id));

      const mapping: TemplateMapping = {};
      data.forEach((cf: any) => {
        mapping[cf.id] = cf.templateIds ?? [];
      });

      setTemplateMapping(mapping);
      setInitialTemplateMapping(mapping);
    };
    load();
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await templateService.getAllTemplates();
      const data = await res.json();
      setTemplateOptions(
        data.map((t: any) => ({ id: t.id, label: t.templateName }))
      );
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    setSelectedTemplates(templateOptions.map(t => t.id));
  }, [templateOptions]);

  useEffect(() => {
    const check = async () => {
      if (!employeeId) return;
      const allowed =
        await customFieldService.getCustomFieldAuditPermission(employeeId);
      setCanViewAudit(allowed);
    };
    check();
  }, []);

  const toggleTemplate = (cfId: string, tId: string) => {
    setTemplateMapping(prev => ({
      ...prev,
      [cfId]: prev[cfId]?.includes(tId)
        ? prev[cfId].filter(id => id !== tId)
        : [...(prev[cfId] ?? []), tId],
    }));
  };

  const toggleAllTemplates = (cfId: string, checked: boolean) => {
    setTemplateMapping(prev => ({
      ...prev,
      [cfId]: checked ? [...selectedTemplates] : [],
    }));
  };

  const buildDiffPayload = (): PendingUpdate[] => {
    return Object.keys(templateMapping)
      .map(cfId => {
        const initial = new Set(initialTemplateMapping[cfId] || []);
        const current = new Set(templateMapping[cfId] || []);

        const addedTemplateIds = [...current].filter(x => !initial.has(x));
        const removedTemplateIds = [...initial].filter(x => !current.has(x));

        if (!addedTemplateIds.length && !removedTemplateIds.length) return null;

        return {
          customFieldId: cfId,
          addedTemplateIds,
          removedTemplateIds,
          employeeNumber,
        };
      })
      .filter(Boolean) as PendingUpdate[];
  };

  const handleSave = () => {
    const updates = buildDiffPayload();

    if (!updates.length) {
      showToast("info", "No changes detected");
      return;
    }

    setPendingUpdates(updates);
    setPreConfirmOpen(true);
  };

  const buildSummary = () => {
    let hasAdditions = false;
    let hasRemovals = false;

    const summary = pendingUpdates.map((u) => {
      if (u.addedTemplateIds.length) hasAdditions = true;
      if (u.removedTemplateIds.length) hasRemovals = true;
      const cfLabel =
        customFieldOptions.find((c) => c.id === u.customFieldId)?.label ||
        u.customFieldId;
      return {
        cfLabel,
        added: u.addedTemplateIds,
        removed: u.removedTemplateIds,
      };
    });
    return { summary, hasAdditions, hasRemovals };
  };

  const getTemplateLabels = (ids: string[]) =>
    ids.map(
      (id) => templateOptions.find((t) => t.id === id)?.label || id
    );

  const confirmAndSave = async () => {
    try {
      setLoading(true);
      await customFieldService.updateTemplateMappings({
        updates: pendingUpdates,
      });

      showToast("success", "Template mappings updated successfully");
      setInitialTemplateMapping(templateMapping);
      setPendingUpdates([]);
      setPreConfirmOpen(false);
      setAuditRefreshKey(prev => prev + 1);
    } catch (err) {
      showToast("error", "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ViewAllCustomFieldTemplatesComponent
        customFieldOptions={customFieldOptions}
        templateOptions={templateOptions}
        selectedCustomFields={selectedCustomFields}
        selectedTemplates={selectedTemplates}
        templateMapping={templateMapping}
        canViewAudit={canViewAudit}
        loading={loading}
        serviceName={SERVICE_NAME}
        onBack={() => router.back()}
        onSave={handleSave}
        onToggleTemplate={toggleTemplate}
        onToggleAllTemplates={toggleAllTemplates}
        onCustomFieldChange={setSelectedCustomFields}
        onTemplateChange={setSelectedTemplates}
        auditRefreshKey={auditRefreshKey}
      />

      {preConfirmOpen && (() => {
        const { summary, hasAdditions, hasRemovals } = buildSummary();
        const isOnlyRemoval = hasRemovals && !hasAdditions;
        return (
          <ConfirmDialog
            open
            title={isOnlyRemoval ? "Confirm Template Removal" : "Confirm Template Mapping"}
            confirmVariant={isOnlyRemoval ? "danger" : "primary"}
            confirmLabel={isOnlyRemoval ? "Yes, Remove" : "Yes, Save Changes"}
            message={
              <div className="space-y-3">
                <p className="text-sm text-gray-700">
                  {isOnlyRemoval
                    ? "You are about to remove template mappings. This may affect existing configurations."
                    : "You are about to update template mappings with the following changes:"}
                </p>
                <div className="max-h-60 overflow-y-auto space-y-4 text-sm">
                  {summary.map((s) => (
                    <div
                      key={s.cfLabel}
                      className="border rounded-md p-3 bg-white space-y-3"
                    >

                      <div className="font-semibold text-black">
                        <span className="text-gray-600">Custom Field:</span>{" "}
                        {s.cfLabel}
                      </div>

                      {s.added.length > 0 && (
                        <div className="flex items-start gap-2 text-green-700">
                          <PlusCircle size={20} />
                          <div>
                            <div className="font-medium">Added Templates</div>
                            <div className="text-gray-800 space-y-1">
                              {getTemplateLabels(s.added).map((label) => (
                                <div key={label}>{label}</div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {s.removed.length > 0 && (
                        <div className="flex items-start gap-2 text-red-700">
                          <MinusCircle size={20} className="mt-0.5" />
                          <div>
                            <div className="font-medium">Removed Templates</div>
                            <div className="text-gray-800 space-y-1">
                              {getTemplateLabels(s.removed).map((label) => (
                                <div key={label}>{label}</div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            }
            onConfirm={confirmAndSave}
            onCancel={() => {
              setPreConfirmOpen(false);
              setPendingUpdates([]);
              setTemplateMapping(initialTemplateMapping);
            }}
          />
        );
      })()}
    </>
  );
};

export default ViewAllCustomFieldTemplatesContainer;
