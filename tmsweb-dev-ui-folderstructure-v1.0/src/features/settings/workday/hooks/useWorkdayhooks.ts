import { useState, useEffect } from "react";
import { workdayService } from "@/features/settings/workday/services/workdayService";
import { showToast } from "@/shared/Toast/toast";
import { SaveWorkdayRequestDTO } from "../../workday/types/workdayConfiguration.types";

export function useWorkday() {
  const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set());
  const [initialDays, setInitialDays] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const fetchWorkdays = async () => {
      try {
        setLoading(true);
        const data = await workdayService.get();
        const savedDays = data?.mandatoryWorkdays || [];
        const formatted = savedDays.map(
          (day: string) => day.charAt(0) + day.slice(1).toLowerCase()
        );
        const daySet = new Set<string>(formatted);
        setSelectedDays(daySet);
        setInitialDays(daySet);
      } catch (err) {
        console.error(err);
        setError("Failed to load workday configuration");
        showToast("error", "Failed to load workday configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkdays();
  }, []);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      const updated = new Set(prev);
      updated.has(day) ? updated.delete(day) : updated.add(day);
      return updated;
    });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");

      const mandatoryWorkdays = Array.from(selectedDays).map((day) =>
        day.toUpperCase()
      );

      if (mandatoryWorkdays.length < 5) {
        showToast("error", "Please select at least 5 workdays");
        setLoading(false);
        return;
      }

      const weekStartDay = mandatoryWorkdays[0];
      const weekEndDay = mandatoryWorkdays[mandatoryWorkdays.length - 1];

      if (weekStartDay === weekEndDay) {
        showToast("error", "Week start and end day cannot be the same");
        setLoading(false);
        return;
      }

      const payload: SaveWorkdayRequestDTO = {
        employeeNumber: sessionStorage.getItem("employeeNumber"),
        config: {
          mandatoryWorkdays,
          weekStartDay,
          weekEndDay,
        },
      };

      await workdayService.create(payload);

      setInitialDays(new Set(selectedDays));
      showToast("success", "Workdays configured successfully");
    } catch (err: any) {
      console.error(err);
      const backendMessage =
        err.response?.data?.message || err.message || "Save failed";
      setError(backendMessage);
      showToast("error", backendMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClick = () => {
    setConfirmOpen(true);
  };

  const handleConfirmYes = () => {
    setSelectedDays(new Set(initialDays));
    setConfirmOpen(false);
    showToast("success", "Changes discarded");
  };

  const handleConfirmNo = () => {
    setConfirmOpen(false);
  };

  return {
    selectedDays,
    loading,
    error,
    confirmOpen,
    toggleDay,
    handleSave,
    handleCancelClick,
    handleConfirmYes,
    handleConfirmNo,
  };
}