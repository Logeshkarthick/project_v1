"use client";

import { ChevronLeft } from "lucide-react";
import { ViewAllFieldTypesComponentProps } from "../types/viewAllFieldTypes.types";
import { FieldTypeDataGridContainer } from "..";

const ViewAllFieldTypesComponent = ({ loading, count, onBack }: ViewAllFieldTypesComponentProps) => {
  
  return (
    <div className="max-w-8xl mx-auto">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6] transition"
            onClick={onBack}
          />
          Custom Field Type Configuration
        </h1>
      </div>

      <div className="flex items-center justify-between mb-6">
        <span className="text-lg font-semibold text-black">
          Custom Field Types ({loading ? "..." : count})
        </span>
      </div>

      <FieldTypeDataGridContainer />
    </div>
  );
};

export default ViewAllFieldTypesComponent;