"use client";

import CreateButton from "@/shared/components/Buttons/CreateButton";
import AuditLogPanel from "@/shared/components/Common/AuditLogPanel";
import TemplatesDatagridWrapper from "@/features/templates/containers/TemplatesDatagridContainer";
import { ViewAllTemplateProps } from "@/features/templates/types/viewAllTemplate.types";

const SERVICE_NAME = "TEMPLATE-SERVICE";

const ViewAllTemplateComponent = ({
  loading,
  count,
  canCreate,
  canEdit,
  canToggle,
}: ViewAllTemplateProps) => {
  return (
    <div className="max-w-8xl mx-auto">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h1 className="text-2xl font-bold text-black">
          Template Configuration
        </h1>
      </div>

      <div className="flex items-center justify-between mb-6">
        <span className="text-lg font-semibold text-black">
          Templates (
          {loading ? (
            <span className="w-6 h-6 animate-spin rounded-full border-t-2 border-b-2 border-gray-500 mx-auto" />
          ) : (
            count
          )}
          )
        </span>

        {canCreate && (
          <CreateButton path="/templates/createTemplate" />
        )}
      </div>

      <TemplatesDatagridWrapper
        canCreate={canCreate}
        canEdit={canEdit}
        canToggle={canToggle}
      />

      <div className="mt-6">
        <AuditLogPanel serviceName={SERVICE_NAME} />
      </div>
    </div>
  );
};

export default ViewAllTemplateComponent;
