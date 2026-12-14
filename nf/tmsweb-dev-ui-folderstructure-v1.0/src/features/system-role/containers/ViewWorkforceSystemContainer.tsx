"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ViewWorkforceSystemDataGrid from "../containers/ViewWorkforceDataGrid";

const ViewWorkforceSystemContainer = () => {
  const { systemRoleId } = useParams<{ systemRoleId: string }>();
  const searchParams = useSearchParams();

  const [displayName, setDisplayName] = useState("System Role");
  const [liveCount, setLiveCount] = useState(
    searchParams.get("count") ?? "0"
  );

  useEffect(() => {
    const nameFromUrl = searchParams.get("roleName");
    if (nameFromUrl) {
      setDisplayName(decodeURIComponent(nameFromUrl));
    }
  }, [searchParams]);

  return (
    <div className="max-w-8xl mx-auto">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h1 className="text-2xl font-bold text-black">
          {displayName} ({liveCount})
        </h1>
      </div>

      <ViewWorkforceSystemDataGrid
        systemRoleId={systemRoleId}
      />
    </div>
  );
};

export default ViewWorkforceSystemContainer;