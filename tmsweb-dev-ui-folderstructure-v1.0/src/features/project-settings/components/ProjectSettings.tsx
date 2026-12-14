"use client";

import React, { useState } from "react";

import {

    Tag,

    YesNo,

    DurationOption,

    FormErrors,

} from "@/features/project-settings/types/ProjectSettings";

type Option = { id: string; label: string };

type Props = {

    timeRestriction: YesNo;

    maxHours: string;

    templateRestriction: YesNo;

    templates: Tag[];

    periodDuration: DurationOption;

    issueCreation: YesNo;

    roles: Tag[];

    roleOptions: Option[];

    templateOptions: Option[];

    rolesLoading: boolean;

    templatesLoading: boolean;

    errors: FormErrors;

    isSaving: boolean;

    showTimePicker: boolean;

    setTimeRestriction: (v: YesNo) => void;

    setMaxHours: (v: string) => void;

    setTemplateRestriction: (v: YesNo) => void;

    setTemplates: (v: Tag[]) => void;

    setPeriodDuration: (v: DurationOption) => void;

    setIssueCreation: (v: YesNo) => void;

    setRoles: (v: Tag[]) => void;

    setShowTimePicker: (v: boolean) => void;

    clearError: (key: keyof FormErrors) => void;

    handleSave: () => void;

    handleCancel: () => void;

};

export default function ProjectSettingsUI(props: Props) {

    const {

        templateOptions,

        roleOptions,

        templates,

        roles,

        setTemplates,

        setRoles,

        templatesLoading,

        rolesLoading,

        handleSave,

        handleCancel,

        isSaving,

    } = props;

    return (
        <div style={{ padding: 20 }}>
            <h2>Project Settings</h2>

            {/* Templates */}
            <div style={{ marginBottom: 20 }}>
                <label>Templates</label>
                <MultiSelect

                    options={templateOptions}

                    selected={templates}

                    setSelected={setTemplates}

                    loading={templatesLoading}

                    placeholder="Select templates"

                />
            </div>

            {/* Roles */}
            <div style={{ marginBottom: 20 }}>
                <label>Roles</label>
                <MultiSelect

                    options={roleOptions}

                    selected={roles}

                    setSelected={setRoles}

                    loading={rolesLoading}

                    placeholder="Select roles"

                />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 10 }}>
                <button onClick={handleSave} disabled={isSaving}>

                    {isSaving ? "Saving..." : "Save"}
                </button>
                <button onClick={handleCancel}>Cancel</button>
            </div>
        </div>

    );

}

/* ================= MULTI SELECT ================= */

function MultiSelect({

    options,

    selected,

    setSelected,

    loading,

    placeholder,

}: {

    options: Option[];

    selected: Tag[];

    setSelected: (v: Tag[]) => void;

    loading: boolean;

    placeholder: string;

}) {

    const [open, setOpen] = useState(false);

    const available = options.filter(

        (opt) => !selected.find((s) => s.id === opt.id)

    );

    const onAdd = (opt: Option) => {

        setSelected([...selected, opt]);

    };

    const onRemove = (id: string | number) => {

        setSelected(selected.filter((t) => t.id !== id));

    };


    return (
        <div style={{ position: "relative" }}>

            {/* Input box */}
            <div

                onClick={() => setOpen(!open)}

                style={{

                    border: "1px solid #ccc",

                    padding: 10,

                    minHeight: 40,

                    cursor: "pointer",

                }}
            >

                {selected.length === 0 && (
                    <span style={{ color: "#999" }}>{placeholder}</span>

                )}

                {selected.map((t) => (
                    <span

                        key={t.id}

                        style={{

                            marginRight: 8,

                            background: "#eee",

                            padding: "3px 6px",

                            borderRadius: 4,

                        }}
                    >

                        {t.label}
                        <button

                            onClick={(e) => {

                                e.stopPropagation();

                                onRemove(t.id);

                            }}

                            style={{ marginLeft: 5 }}
                        >

                            ×
                        </button>
                    </span>

                ))}
            </div>

            {/* Dropdown */}

            {open && (
                <div

                    style={{

                        position: "absolute",

                        background: "#fff",

                        border: "1px solid #ccc",

                        width: "100%",

                        zIndex: 10,

                    }}
                >

                    {loading ? (
                        <div style={{ padding: 10 }}>Loading...</div>

                    ) : available.length === 0 ? (
                        <div style={{ padding: 10 }}>No options</div>

                    ) : (

                        available.map((opt) => (
                            <div

                                key={opt.id}

                                onMouseDown={(e) => {

                                    e.preventDefault();

                                    onAdd(opt);

                                }}

                                style={{ padding: 10, cursor: "pointer" }}
                            >

                                {opt.label}
                            </div>

                        ))

                    )}
                    <div

                        onMouseDown={(e) => {

                            e.preventDefault();

                            setOpen(false);

                        }}

                        style={{

                            padding: 10,

                            textAlign: "center",

                            fontWeight: "bold",

                            cursor: "pointer",

                        }}
                    >

                        ✓ Done
                    </div>
                </div>

            )}
        </div>

    );

}
