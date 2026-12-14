"use client";

import React from "react";
import { formatUsingServiceConfig } from "./general_config/settingtime";


export function FormattedDateCell({ value }: { value: any }) {
  const [text, setText] = React.useState("-");

  React.useEffect(() => {
    if (!value) {
      setText("-");
      return;
    }

    (async () => {
      try {
        // Always normalize to a valid Date
        const dateObj = new Date(value);
        if (isNaN(dateObj.getTime())) {
          setText("-");
          return;
        }

        // Call the service
        const output = await formatUsingServiceConfig(dateObj, false);

        // Handle null, undefined, empty, or invalid return values
        if (!output || typeof output !== "string") {
          setText("-");
          return;
        }

        setText(output);
      } catch (err) {
        console.error("FormattedDateCell failed:", err);
        setText("-");
      }
    })();
  }, [value]);

  return <span>{text}</span>;
}
