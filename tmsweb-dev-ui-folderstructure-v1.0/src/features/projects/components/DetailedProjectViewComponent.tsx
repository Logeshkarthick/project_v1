"use client";

import { ChevronLeft } from "lucide-react";
import TabsBar from "@/features/project-module-setting/components/Tabsbar";
import type { DetailedProjectViewProps } from "../types/detailedProjectView.types";

const DetailedProjectViewComponent = ({
  id,
  project,
  onBack,
}: DetailedProjectViewProps) => {
  return (
    <div className="max-w-8xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer text-gray-700 hover:text-[#0077b6] transition"
            onClick={onBack}
          />
          {project ? project.projectName : "Loading..."}
        </h1>
      </div>

      {/* Tabs */}
      <div>
        {id && project && (
          <div className="w-full -mt-8 border-gray-200">
            <TabsBar projectId={id} projectName={project.projectName} />
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailedProjectViewComponent;