"use client";

import { ChevronLeft } from "lucide-react";
import CustomFieldDatagridContainer from "../containers/CustomFieldDatagridContainer";
import { ViewAllCustomFieldsProps } from "@/features/custom-field/types/viewAllCustomField.types";
import Filter from "@/shared/components/DataGrid/advance_filter/Filter";
import CreateButton from "@/shared/components/Buttons/CreateButton";
import AuditLogPanel from "@/shared/components/Common/AuditLogPanel";
import { SERVICE_NAME } from "../constants/constants";

const ViewAllCustomFieldsComponent = ({
  loading,
  count,
  canCreate,
  canEdit,
  canToggle,
  canViewAudit,
  gridConfig,
  filterCategories,
  onBack,
  onConfigReady,
}: ViewAllCustomFieldsProps) => {
  
  return (
    <div className="max-w-8xl mx-auto">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6] transition"
            onClick={onBack}
          />
          Custom Field Configuration
        </h1>
      </div>

      <div className="flex items-center justify-between mb-6">
        <span className="text-lg font-semibold text-black">
          Custom Fields (
          {loading ? (
            <span className="w-6 h-6 animate-spin rounded-full border-t-2 border-b-2 border-gray-500 mx-auto" />
          ) : (
            count
          )}
          )
        </span>

        <div className="flex items-center gap-4">
          {gridConfig?.columns?.length ? (
            <Filter
              filterCategories={filterCategories}
              initialSelectedCategory="customFieldName"
              entity="custom-field-service"
              context={gridConfig.context}
            />
          ) : null}

          {canCreate && (
            <CreateButton path="/custom-field/createCustomField" />
          )}
        </div>
      </div>

      <CustomFieldDatagridContainer
        canEdit={canEdit}
        canToggle={canToggle}
        canCreate={canCreate}
        onConfigReady={onConfigReady}
      />

      {canViewAudit && (
        <div className="mt-6">
          <AuditLogPanel serviceName={SERVICE_NAME} />
        </div>
      )}
    </div>
  );
};

export default ViewAllCustomFieldsComponent;