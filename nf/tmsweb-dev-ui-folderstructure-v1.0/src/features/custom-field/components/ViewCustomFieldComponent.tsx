"use client";

import { ChevronLeft } from "lucide-react";
import DynamicConfigRenderer from "@/features/custom-field/utils/DynamicConfigRenderer";
import { ViewCustomFieldComponentProps } from "../types/viewCustomField.types";
import { CenteredLoader } from "../utils/CenteredLoader";

const ViewCustomFieldComponent = ({
  isLoading,
  loadingText,
  fieldName,
  description,
  selectedTypeId,
  selectedFieldType,
  config,
  mappedTemplateIds,
  createdAtFormatted,
  modifiedAtFormatted,
  isNew,
  sidebarOpen,
  mappedTemplateNames,
  onBack,
  onOpenSidebar,
  onCloseSidebar,
}: ViewCustomFieldComponentProps) => {

  if (isLoading) {
    return (
      <div className="max-w-8xl mx-auto">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <h1 className="flex items-center text-2xl font-bold text-black">
            <ChevronLeft
              className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6]"
              onClick={onBack}
            />
            View Custom Field
          </h1>
        </div>
        <CenteredLoader text={loadingText || "Loading..."} />
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto">

      <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6]"
            onClick={onBack}
          />
          View Custom Field
        </h1>
      </div>

      <div className="bg-white shadow-xl rounded-lg relative overflow-visible">

        {isNew && (
          <div className="absolute top-2 left-4 z-50">
            <span
              className="bg-[#0077b6] text-white text-xs font-bold px-4 py-1 
                transform -rotate-45 origin-top-left rounded-lg
                animate-pulse shadow-lg"
              style={{ top: "1rem", left: "-2rem", position: "absolute" }}
            >
              NEW
            </span>
          </div>
        )}

        <div className="px-6 py-4 bg-[#ebedf5] border-b rounded-t-xl">
          <h2 className="text-xl font-bold text-[#0077b6]">{fieldName}</h2>
          <p className="text-sm text-gray-600 mt-1">
            {description || "No description provided"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <div>
            <h3 className="text-sm font-bold text-black">Field Type</h3>
            <p className="mt-1 text-gray-700">{selectedTypeId}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-black">
              Total Associated Templates
            </h3>
            <p
              className="mt-1 text-[#2d71a2] cursor-pointer underline underline-offset-2"
              onClick={onOpenSidebar}
            >
              {mappedTemplateIds.length} Templates
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-black">Created On</h3>
            <p className="mt-1 text-gray-700">{createdAtFormatted}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-black">Last Modified On</h3>
            <p className="mt-1 text-gray-700">{modifiedAtFormatted}</p>
          </div>
        </div>

        {selectedFieldType && (
          <div className="p-6 border-t bg-[#ebedf5]">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <DynamicConfigRenderer
                schema={selectedFieldType.configSchema}
                value={config}
                onChange={() => { }}
              />
            </div>
          </div>
        )}

        <div
          className={`fixed inset-0 z-40 transition-opacity duration-500
            ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={onCloseSidebar}
        />

        <div
          className={`fixed inset-y-0 right-0 w-96 bg-white shadow-2xl border-l z-50
            transform transition-transform duration-500
            ${sidebarOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex justify-between items-center px-4 py-3 border-b">
            <h2 className="text-lg font-bold text-[#0077b6]">
              Associated Templates
            </h2>
            <button
              onClick={onCloseSidebar}
              className="text-gray-600 hover:text-[#EE4B2B] font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="p-4 space-y-3">
            {mappedTemplateNames.length > 0 ? (
              mappedTemplateNames.map((name, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-[#0077b6]
                    text-[#0077b6] hover:bg-blue-50 transition"
                >
                  {name}
                </div>
              ))
            ) : (
              <p className="text-gray-500">No templates mapped</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewCustomFieldComponent;