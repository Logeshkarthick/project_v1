"use client";

import React from "react";
import { useWorkday } from "../../workday/hooks/useWorkdayhooks";
import { WorkdayComponent } from "../../workday/components/WorkdayComponents";

export default function WorkdayConfigurationContainer() {
  const hookValues = useWorkday();
  return <WorkdayComponent {...hookValues} />;
}