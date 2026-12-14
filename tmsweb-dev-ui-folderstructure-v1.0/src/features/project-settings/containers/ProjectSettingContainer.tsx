"use client";

import { useState, useEffect, useCallback, useRef } from "react";

import { useParams } from "next/navigation";

import ProjectSettingsUI from "@/features/project-settings/components/ProjectSettings"



import {toast} from "react-toastify";

import {

    getProjectRoles,

    getAvailableTemplatesForProject,

    saveProjectSettings,

    updateProjectSettings,

    getProjectSettingsById,

} from "@/features/project-settings/services/ProjectSettingsService";

import {

    Tag,

    YesNo,

    DurationOption,

    FormErrors,

} from "@/features/project-settings/types/ProjectSettings"

let _settingsId: string | null = null;

export default function ProjectSettingsContainer() {

    const params = useParams();

    const projectId =

        (params?.projectId as string) ?? (params?.id as string);

    // ─── STATE ─────────────────────────────────────

    const [timeRestriction, setTimeRestriction] = useState<YesNo>("no");

    const [maxHours, setMaxHours] = useState("00:00");

    const [templateRestriction, setTemplateRestriction] =

        useState<YesNo>("no");

    const [templates, setTemplates] = useState<Tag[]>([]);

    const [periodDuration, setPeriodDuration] =

        useState<DurationOption>("Sprint");

    const [issueCreation, setIssueCreation] = useState<YesNo>("no");

    const [roles, setRoles] = useState<Tag[]>([]);

    const [errors, setErrors] = useState<FormErrors>({});

    const [isSaving, setIsSaving] = useState(false);

    const [settingsExist, setSettingsExist] = useState(false);

    const [roleOptions, setRoleOptions] = useState<any[]>([]);

    const [templateOptions, setTemplateOptions] = useState<any[]>([]);

    const [rolesLoading, setRolesLoading] = useState(false);

    const [templatesLoading, setTemplatesLoading] = useState(false);

    const [showTimePicker, setShowTimePicker] = useState(false);

    const initialLoadDone = useRef(false);

    // ─── FETCHERS ──────────────────────────────────

    const fetchRoles = useCallback(async () => {

        setRolesLoading(true);

        try {

            const data = await getProjectRoles(projectId);

            setRoleOptions(

                data.map((r) => ({

                    id: String(r.id),

                    label: r.roleName,

                }))

            );

        } catch {

            toast.error
            ( "Failed to load roles");

        } finally {

            setRolesLoading(false);

        }

    }, [projectId]);

    const fetchTemplates = useCallback(async () => {

        setTemplatesLoading(true);

        try {

            const data = await getAvailableTemplatesForProject(projectId);

            setTemplateOptions(

                data.map((t) => ({

                    id: String(t.id),

                    label: t.name,

                }))

            );

        } catch {

          toast.error( "Failed to load templates");

        } finally {

            setTemplatesLoading(false);

        }

    }, [projectId]);

    // ─── INITIAL LOAD ──────────────────────────────

    useEffect(() => {

        if (!projectId) return;

        _settingsId = null;

        initialLoadDone.current = false;

        const load = async () => {

            try {

                const data = await getProjectSettingsById(projectId);

                if (!data) {

                    setSettingsExist(false);

                    return;

                }

                _settingsId = String(data.id ?? data._id ?? "");

                setSettingsExist(true);

                const timeR = data.projectTimeRestrictionEnabled ? "yes" : "no";

                const templateR = data.templateLevelRestrictionEnabled

                    ? "yes"

                    : "no";

                const issueC = data.allowIssueWithoutMandatoryFields

                    ? "yes"

                    : "no";

                setTimeRestriction(timeR);

                setMaxHours(data.maximumHours ?? "00:00");

                setTemplateRestriction(templateR);

                setPeriodDuration(data.periodDuration ?? "Sprint");

                setIssueCreation(issueC);

                if (templateR === "yes") fetchTemplates();

                if (issueC === "yes") fetchRoles();

            } catch {

               toast.error("Failed to load settings");

            } finally {

                initialLoadDone.current = true;

            }

        };

        load();

    }, [projectId]);

    // ─── EFFECTS ───────────────────────────────────

    useEffect(() => {

        if (!initialLoadDone.current) return;

        if (issueCreation === "yes") fetchRoles();

    }, [issueCreation]);

    useEffect(() => {

        if (!initialLoadDone.current) return;

        if (templateRestriction === "yes") fetchTemplates();

    }, [templateRestriction]);

    // ─── VALIDATION ────────────────────────────────

    const validate = (): FormErrors => {

        const e: FormErrors = {};

        if (timeRestriction === "yes" && maxHours === "00:00") {

            e.maxHours = "Maximum hours required";

        }

        if (templateRestriction === "yes" && templates.length === 0) {

            e.templates = "Select at least one template";

        }

        if (issueCreation === "yes" && roles.length === 0) {

            e.roles = "Select at least one role";

        }

        return e;

    };

    // ─── SAVE ──────────────────────────────────────

    const handleSave = async () => {

        const e = validate();

        setErrors(e);

        if (Object.keys(e).length) {

            toast.error("Fix errors before saving");

            return;

        }

        setIsSaving(true);

        try {

            const payload = {

                timeRestriction: timeRestriction === "yes",

                maxHours,

                templateRestriction: templateRestriction === "yes",

                templateIds: templates.map((t) => t.id),

                periodDuration,

                issueCreation: issueCreation === "yes",

                roleIds: roles.map((r) => r.id),

            };

            if (_settingsId) {

                await updateProjectSettings(_settingsId, payload);

            } else {

                await saveProjectSettings(projectId, payload);

            }

            toast.success("Saved successfully");

        } catch {

            toast.error("Save failed");

        } finally {

            setIsSaving(false);

        }

    };

    const handleCancel = () => {

       toast.info("Changes discarded");

    };

    const clearError = (key: keyof FormErrors) => {

        setErrors((prev) => {

            const n = { ...prev };

            delete n[key];

            return n;

        });

    };

    // ─── RETURN ────────────────────────────────────

    return (
        <ProjectSettingsUI

            {...{

                timeRestriction,

                maxHours,

                templateRestriction,

                templates,

                periodDuration,

                issueCreation,

                roles,

                roleOptions,

                templateOptions,

                rolesLoading,

                templatesLoading,

                errors,

                isSaving,

                showTimePicker,

                setTimeRestriction,

                setMaxHours,

                setTemplateRestriction,

                setTemplates,

                setPeriodDuration,

                setIssueCreation,

                setRoles,

                setShowTimePicker,

                clearError,

                handleSave,

                handleCancel,

            }}

        />

    );

}
