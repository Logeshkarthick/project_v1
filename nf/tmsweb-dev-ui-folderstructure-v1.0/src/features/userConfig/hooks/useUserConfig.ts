"use client";
// src/features/userConfig/hooks/useUserConfig.ts

import { useState, useEffect, useRef } from "react";
import { userSpecificConfigService, type UserSpecificConfigDTO } from "../services/userConfigService";

export function useUserConfig() {
  const [days, setDays] = useState<number>(0);
  const [savedDays, setSavedDays] = useState<number>(0);
  const [isDirty, setIsDirty] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load on mount
  useEffect(() => {
    (async () => {
      try {
        const config: UserSpecificConfigDTO = await userSpecificConfigService.getConfig();
        const val = config.projectVisibilityDays ?? 0;
        setDays(val);
        setSavedDays(val);
      } catch {
        setToast({ message: "Failed to load configuration.", type: "error" });
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // Dirty tracking
  useEffect(() => {
    setIsDirty(days !== savedDays);
  }, [days, savedDays]);

  const handleDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "") { setDays(0); return; }
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed) && parsed >= 0) setDays(parsed);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await userSpecificConfigService.saveConfig({ projectVisibilityDays: days });
      const saved = result.projectVisibilityDays ?? days;
      setSavedDays(saved);
      setDays(saved);
      setIsDirty(false);
      setToast({ message: "Configuration saved successfully.", type: "success" });
    } catch {
      setToast({ message: "Failed to save configuration. Please try again.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelClick = () => {
    if (isDirty) setShowUnsavedModal(true);
  };

  const handleUnsavedYes = () => {
    setDays(savedDays);
    setIsDirty(false);
    setShowUnsavedModal(false);
  };

  const handleUnsavedNo = () => setShowUnsavedModal(false);

  return {
    days, isDirty, isLoading, isSaving,
    showUnsavedModal, toast, inputRef,
    handleDaysChange, handleSave,
    handleCancelClick, handleUnsavedYes, handleUnsavedNo,
    dismissToast: () => setToast(null),
  };
}
