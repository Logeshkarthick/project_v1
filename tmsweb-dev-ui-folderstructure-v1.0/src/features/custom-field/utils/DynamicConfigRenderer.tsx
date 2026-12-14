"use client";

import React, { useEffect, useState } from "react";
import { showToast } from "@/shared/Toast/toast";
import { customFieldService } from "@/features/custom-field/services/customFieldService";

type ConfigField = {
  key: string;
  label: string;
  uiType: string;
  required?: boolean;
  options?: string[];
  dependsOn?: string;
};

interface Props {
  schema: ConfigField[];
  value: Record<string, any>;
  onChange: (updated: Record<string, any>) => void;
  onValidityChange?: (isValid: boolean) => void;
}

const DynamicConfigRenderer: React.FC<Props> = ({
  schema,
  value,
  onChange,
  onValidityChange
}) => {

  const [availableCustomFields, setAvailableCustomFields] = useState<any[]>([]);
  const [lastAction, setLastAction] = useState<"field" | "operator" | null>(null);

  useEffect(() => {
    const loadCustomFields = async () => {
      try {
        const response = await customFieldService.getAll();
        const fields = await response.json();
        setAvailableCustomFields(fields);
      } catch (err) {
        console.error("Failed to load custom fields", err);
      }
    };

    loadCustomFields();
  }, []);

  const updateValue = (key: string, fieldValue: any) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const shouldRenderField = (field: ConfigField) => {
    if (!field.dependsOn) return true;
    const parentValue = value[field.dependsOn];
    return parentValue !== undefined && parentValue !== null && parentValue !== "";
  };

  const isFieldValid = (field: ConfigField, fieldValue: any) => {
    if (!field.required) return true;

    switch (field.uiType) {
      case "text":
      case "email":
      case "url":
      case "textarea":
      case "para":
      case "select":
      case "date":
      case "datetime":
        return typeof fieldValue === "string" && fieldValue.trim() !== "";
      case "number":
      case "integer":
      case "decimal":
        return fieldValue !== "" && fieldValue !== null && fieldValue !== undefined;
      case "boolean":
        return fieldValue === true || fieldValue === false;
      case "multi-select":
      case "checkbox":
        return Array.isArray(fieldValue) && fieldValue.length > 0;
      case "list":
        return Array.isArray(fieldValue) && fieldValue.length > 0 && fieldValue.every(v => v.trim() !== "");
      default:
        return true;
    }
  };

  useEffect(() => {
    if (!onValidityChange) return;
    const valid = schema.every(f => isFieldValid(f, value[f.key]));
    onValidityChange(valid);
  }, [schema, value]);

  const [lookupSources, setLookupSources] = useState<any[]>([]);
  const [lookupFields, setLookupFields] = useState<any[]>([]);

  useEffect(() => {
    const loadSources = async () => {
      try {
        const response = await customFieldService.getLookupSources();
        const sources = await response.json();
        setLookupSources(sources);
      } catch (err) {
        console.error("Failed to load lookup sources", err);
      }
    };
    loadSources();
  }, []);

  useEffect(() => {
    if (!value.lookupSource) return;
    const loadFields = async () => {
      try {
        const response = await customFieldService.getLookupFields(value.lookupSource);
        const fields = await response.json();
        setLookupFields(fields);
      } catch (err) {
        console.error("Failed to load lookup fields", err);
      }
    };
    loadFields();
  }, [value.lookupSource]);

  const ListInput = React.memo(
    ({
      value,
      onChange,
    }: {
      value: string[];
      onChange: (vals: string[]) => void;
    }) => {
      // Each row has a stable id so DOM nodes don't get replaced.
      type Row = { id: string; val: string };

      // Simple id generator (no crypto to avoid SSR issues)
      const idSeq = React.useRef(0);
      const genId = () => `li-${idSeq.current++}`;

      // Initialize rows from value (fallback to one empty row for UX)
      const [rows, setRows] = useState<Row[]>(
        (value.length ? value : [""]).map((v) => ({ id: genId(), val: v }))
      );

      // Keep rows in sync if parent updates value externally
      useEffect(() => {
        setRows((prev) => {
          // If values are the same, keep previous to preserve ids/caret
          const same =
            prev.length === (value.length || 1) &&
            prev.map((r) => r.val).join("\u0001") ===
            (value.length ? value : [""]).join("\u0001");
          if (same) return prev;

          // Rebuild but reuse existing ids where possible
          const base = value.length ? value : [""];
          const next: Row[] = base.map((v, i) => ({
            id: prev[i]?.id ?? genId(),
            val: v,
          }));
          return next;
        });
      }, [value]);

      const commit = (nextRows: Row[]) => {
        setRows(nextRows);
        onChange(nextRows.map((r) => r.val));
      };

      const addValue = () => {
        const trimmedLast = rows[rows.length - 1].val.trim();
        if (!trimmedLast) {
          showToast("warning", "Enter a value first");
          return;
        }
        const prevVals = rows.slice(0, -1).map((r) => r.val.trim());
        if (prevVals.includes(trimmedLast)) {
          showToast("error", "Duplicate values not allowed");
          return;
        }
        const next = [...rows, { id: genId(), val: "" }];
        commit(next);

        requestAnimationFrame(() => {
          const el = document.getElementById(`list-input-${next[next.length - 1].id}`) as HTMLInputElement | null;
          el?.focus();
        });
      };

      return (
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={row.id} className="flex gap-2">
              <input
                id={`list-input-${row.id}`}
                value={row.val}
                onChange={(e) => {
                  const next = [...rows];
                  next[i] = { ...next[i], val: e.target.value };
                  setRows(next);
                }}
                onBlur={() => onChange(rows.map(r => r.val))}
                className="flex-1 border border-black rounded px-3 py-2 text-sm bg-white text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => commit(rows.filter((_, idx) => idx !== i))}
                  className="text-red-500 hover:cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addValue}
            className="text-blue-600 text-sm font-medium hover:cursor-pointer"
          >
            + Add value
          </button>
        </div>
      );
    }
  );

  const renderField = (field: ConfigField) => {
    const fieldValue = value[field.key];

    switch (field.uiType) {

      case "text":
      case "email":
      case "url":
        return (
          <input
            type="text"
            value={fieldValue ?? ""}
            onChange={(e) => updateValue(field.key, e.target.value)}
            placeholder={`Enter ${field.label}`}
            className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                     focus:outline-none focus:ring-2 focus:ring-black"
          />
        );

      case "textarea":
      case "para":
        return (
          <textarea
            value={fieldValue ?? ""}
            onChange={(e) => updateValue(field.key, e.target.value)}
            placeholder={`Enter ${field.label}`}
            className="w-full border border-black rounded px-3 py-2 text-sm min-h-[100px] bg-white text-black 
                     focus:outline-none focus:ring-2 focus:ring-black"
          />
        );

      case "number":
      case "integer":
      case "decimal":
        return (
          <input
            type="number"
            value={fieldValue ?? ""}
            placeholder={`Enter ${field.label}`}
            onChange={(e) =>
              updateValue(
                field.key,
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
            className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                     focus:outline-none focus:ring-2 focus:ring-black"
          />
        );

      case "boolean":
        return (
          <div className="flex gap-4 text-black">
            <label>
              <input
                type="radio"
                checked={fieldValue === true}
                onChange={() => updateValue(field.key, true)}
              />{" "}
              Yes
            </label>
            <label>
              <input
                type="radio"
                checked={fieldValue === false}
                onChange={() => updateValue(field.key, false)}
              />{" "}
              No
            </label>
          </div>
        );

      case "select": {
        let options: any[] = [];

        if (field.key === "lookupSource") {
          options = lookupSources.map((s) => ({ value: s.id, label: s.label }));
        } else if (field.key === "lookupField") {
          options = lookupFields.map((f) => ({
            value: f.fieldKey,
            label: f.label,
          }));
        } else if (field.dependsOn && Array.isArray(value[field.dependsOn])) {
          options = value[field.dependsOn];
        } else if (Array.isArray(value.options)) {
          options = value.options;
        } else {
          options = field.options || [];
        }

        return (
          <select
            value={fieldValue ?? ""}
            onChange={(e) => updateValue(field.key, e.target.value)}
            className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                     focus:outline-none focus:ring-2 focus:ring-black"
          >
            <option value="">Select</option>
            {options.map((opt: any) => (
              <option key={opt.value ?? opt} value={opt.value ?? opt}>
                {opt.label ?? opt}
              </option>
            ))}
          </select>
        );
      }

      case "multi-select":
        return (
          <div className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                    max-h-40 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {(field.options || []).map((opt) => {
                const checked = (fieldValue || []).includes(opt);
                return (
                  <div
                    key={opt}
                    onClick={() => {
                      let updated;
                      if (checked) {
                        updated = (fieldValue || []).filter((v: string) => v !== opt);
                      } else {
                        updated = [...(fieldValue || []), opt];
                      }
                      updateValue(field.key, updated);
                    }}
                    className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer 
                ${checked ? "bg-[#0077b6] text-white" : "bg-white text-black border border-black"}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      readOnly
                      className="cursor-pointer"
                    />
                    {opt}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case "lookupField": {
        const options = lookupFields.map((f) => ({
          value: f.fieldKey,
          label: f.label,
        }));
        const selected = fieldValue || [];

        return (
          <div className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black max-h-40 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {options.map((opt) => {
                const checked = selected.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={() => {
                      let updated;
                      if (checked) {
                        updated = selected.filter((v: string) => v !== opt.value);
                      } else {
                        updated = [...selected, opt.value];
                      }
                      updateValue(field.key, updated);
                    }}
                    className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer ${checked
                      ? "bg-[#0077b6] text-white"
                      : "bg-white text-black border border-black"
                      }`}
                  >
                    <input type="checkbox" checked={checked} readOnly />
                    {opt.label}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "formula-multi-select": {

        const options = availableCustomFields.map(cf => cf.customFieldName);
        const selectedFields = fieldValue || [];
        const formulaValue = value["formula"] ?? "";

        return (
          <div className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black max-h-40 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {options.map((opt) => {
                const checked = selectedFields.includes(opt);
                return (
                  <div
                    key={opt}
                    onClick={() => {
                      if (checked) {
                        const updated = selectedFields.filter((v: string) => v !== opt);
                        const updatedFormula = formulaValue
                          .replace(new RegExp(`\\b${opt}\\b`, "g"), "")
                          .replace(/\s+/g, " ")
                          .trim();
                        onChange({
                          ...value,
                          [field.key]: updated,
                          formula: updatedFormula
                        });
                        return;
                      }
                      if (lastAction === "operator" || lastAction === null) {
                        const updated = [...selectedFields, opt];
                        const newFormula =
                          formulaValue +
                          (formulaValue ? " " : "") +
                          opt;
                        onChange({
                          ...value,
                          [field.key]: updated,
                          formula: newFormula
                        });
                        setLastAction("field");
                      } else {
                        showToast("warning", "Select an operator before adding another field");
                      }
                    }}
                    className={`flex items-center gap-2 px-2 py-1 rounded cursor-pointer ${checked ? "bg-[#0077b6] text-white" : "bg-white text-black border border-black"
                      }`}
                  >
                    <input type="checkbox" checked={checked} readOnly />
                    {opt}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "date":
        return (
          <input
            type="date"
            value={fieldValue ?? ""}
            onChange={(e) => updateValue(field.key, e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm bg-white text-black 
                   focus:outline-none focus:ring-1 focus:ring-black"
          />
        );

      case "datetime":
        return (
          <input
            type="datetime-local"
            value={fieldValue ?? ""}
            onChange={(e) => updateValue(field.key, e.target.value)}
            className="w-full border rounded px-3 py-2 text-sm 
                 bg-white text-black focus:outline-none 
                 focus:ring-2 focus:ring-[#0077b6] 
                 accent-[#0077b6]"
          />
        );

      case "list":
        return (
          <ListInput
            value={fieldValue || []}
            onChange={(vals) => updateValue(field.key, vals)}
          />
        );

      case "formula-builder": {
        // Local UI state for the operator select
        const [selectedOperator, setSelectedOperator] = useState<string>("");

        // Simple undo stack stored in component state
        const [history, setHistory] = useState<string[]>([]);

        // Reset the operator dropdown when component mounts/rerenders fresh
        useEffect(() => {
          setSelectedOperator("");
        }, []);

        const formulaValue: string = value["formula"] ?? "";
        const operators: string[] = field.options || [];

        const isOperator = (tok: string) => operators.includes(tok);

        const pushHistory = (prev: string) =>
          setHistory((h) => (h.length > 50 ? [...h.slice(-50), prev] : [...h, prev]));

        const replaceLastOperator = (formula: string, nextOp: string) => {
          // Split by whitespace while preserving clean tokens
          const tokens = formula.trim().split(/\s+/);
          if (tokens.length === 0) return nextOp; // unlikely, but fallback

          if (isOperator(tokens[tokens.length - 1])) {
            tokens[tokens.length - 1] = nextOp;
          } else {
            // If somehow last token isn't an operator, append (safety)
            tokens.push(nextOp);
          }
          return tokens.join(" ");
        };

        // Helper: clear all formula-related selections
        const clearFormulaAndSelections = () => {
          const prev = value["formula"] ?? "";
          if (prev) pushHistory(prev); // optional: keep undo history

          // Reset formula
          const next: Record<string, any> = { ...value, formula: "" };

          // Reset all fields with uiType 'formula-multi-select'
          schema.forEach((f) => {
            if (f.uiType === "formula-multi-select") {
              next[f.key] = []; // de-select all chosen fields
            }
          });

          onChange(next);
          setLastAction(null);
          setSelectedOperator("");
        };

        const handleOperatorChange = (op: string) => {
          if (!op) return;

          // If the last thing added was a field, append operator (normal path)
          if (lastAction === "field") {
            pushHistory(formulaValue);
            const next = (formulaValue ? formulaValue + " " : "") + op;
            updateValue("formula", next);
            setLastAction("operator");
            setSelectedOperator(""); // reset dropdown
            return;
          }

          // If last action was operator (user clicked wrong one earlier) => replace it
          if (lastAction === "operator") {
            if (!formulaValue.trim()) {
              // no formula to replace; just ignore & reset select
              setSelectedOperator("");
              return;
            }
            pushHistory(formulaValue);
            const replaced = replaceLastOperator(formulaValue, op);
            updateValue("formula", replaced);
            // lastAction remains 'operator'
            setSelectedOperator("");
            return;
          }

          // Otherwise (e.g., null / no field selected)
          showToast("warning", "Select a field before choosing an operator");
          setSelectedOperator("");
        };

        const handleUndo = () => {
          if (!history.length) return;
          const prev = history[history.length - 1];
          setHistory((h) => h.slice(0, -1));
          updateValue("formula", prev);

          // Update lastAction based on the last token of the restored formula
          const lastTok = prev.trim().split(/\s+/).pop();
          if (!lastTok) {
            setLastAction(null);
          } else if (isOperator(lastTok)) {
            setLastAction("operator");
          } else {
            setLastAction("field");
          }
        };

        const handleClear = () => {
          clearFormulaAndSelections();
        };

        return (
          <div className="space-y-2">
            <div className="flex gap-2">
              <select
                value={selectedOperator}
                onChange={(e) => handleOperatorChange(e.target.value)}
                className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black"
              >
                <option value="">Select operator</option>
                {operators.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>

              {/* Actions */}
              <button
                type="button"
                onClick={handleUndo}
                disabled={!history.length}
                className={`px-3 py-2 text-sm rounded border ${history.length
                  ? "border-black text-black hover:bg-black hover:text-white"
                  : "border-gray-300 text-gray-400 cursor-not-allowed"
                  }`}
                title="Undo last change"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!formulaValue}
                className={`px-3 py-2 text-sm rounded border ${formulaValue
                  ? "border-black text-black hover:bg-black hover:text-white"
                  : "border-gray-300 text-gray-400 cursor-not-allowed"
                  }`}
                title="Clear formula"
              >
                Clear
              </button>
            </div>

            <textarea
              value={formulaValue}
              readOnly
              className="w-full border border-black rounded px-3 py-2 text-sm min-h-[120px] bg-white text-black"
              placeholder="Build your formula here..."
            />
          </div>
        );
      }


      case "daterange":
      case "period":
        return (
          <div className="flex gap-2">
            <span className="self-center text-black">From</span>
            <input
              type="date"
              value={fieldValue?.from ?? ""}
              onChange={(e) =>
                updateValue(field.key, {
                  ...fieldValue,
                  from: e.target.value,
                })
              }
              className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                   focus:outline-none focus:ring-2 focus:ring-black"
            />
            <span className="self-center text-black">to</span>
            <input
              type="date"
              value={fieldValue?.to ?? ""}
              onChange={(e) =>
                updateValue(field.key, {
                  ...fieldValue,
                  to: e.target.value,
                })
              }
              className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                   focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        );

      case "time":
        return (
          <input
            type="time"
            value={fieldValue ?? ""}
            onChange={(e) => updateValue(field.key, e.target.value)}
            placeholder="HH:MM"
            className="w-full border border-black rounded px-3 py-2 text-sm bg-white text-black 
                 focus:outline-none focus:ring-2 focus:ring-black"
          />
        );

      default:
        return null;
    }
  };

  return (
    <>
      {schema.map(field => {
        if (!shouldRenderField(field)) return null;

        return (
          <div key={field.key} className="mb-4">
            <label className="block text-sm text-black font-bold mb-1">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>
            {renderField(field)}
          </div>
        );
      })}
    </>
  );
};

export default DynamicConfigRenderer; 