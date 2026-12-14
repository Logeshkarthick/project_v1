"use client";

import SearchInput from "@/shared/components/Inputs/SearchInput";
import { ArrowUpRight, LayoutGrid, Table } from "lucide-react";
import { useMemo } from "react";
import type {
  ViewProjectsByEmployeeProps,
  GroupedProjects,
} from "../types/viewProjectsByEmployee.types";
import ProjectDataGridContainer from "../containers/ProjectDataGridContainer";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const ViewProjectsByEmployeeIdComponent = ({
  loading,
  viewMode,
  projects,
  search,
  employeeId,
  statusMap,
  onSearchChange,
  onViewModeChange,
  onProjectClick,
  onAlphabetClick,
}: ViewProjectsByEmployeeProps) => {
  const filteredProjects = useMemo(
    () =>
      projects.filter((p) =>
        (p.projectName || "").toLowerCase().includes(search.toLowerCase())
      ),
    [projects, search]
  );

  const groupedProjects: GroupedProjects[] = useMemo(
    () =>
      alphabet.map((letter) => ({
        letter,
        projects: filteredProjects.filter((p) =>
          (p.projectName || "").toUpperCase().startsWith(letter)
        ),
      })),
    [filteredProjects]
  );

  return (
    <div className="max-w-8xl mx-auto relative overflow-x-hidden px-0 -mt-4">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="text-2xl font-bold text-black mt-2">Projects</h1>

        <div className="flex items-center gap-3 mt-2">
          {viewMode === "card" && (
            <div className="w-64">
              <SearchInput
                value={search}
                onChange={onSearchChange}
                placeholder="Search projects..."
              />
            </div>
          )}

          <div className="inline-flex rounded-[2rem] border border-gray-300 overflow-hidden">
            <button
              onClick={() => onViewModeChange("card")}
              className={`px-3 py-2 transition-colors duration-200 ${viewMode === "card"
                  ? "bg-[#0077b6] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              aria-label="Card view"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>

            <button
              onClick={() => onViewModeChange("table")}
              className={`px-3 py-2 transition-colors duration-200 ${viewMode === "table"
                  ? "bg-[#0077b6] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              aria-label="Table view"
            >
              <Table className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {loading && viewMode === "card" ? (
        <div className="text-center text-gray-600 py-10">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-gray-500 mx-auto mb-3" />
          <p>Loading projects, please wait...</p>
        </div>
      ) : viewMode === "card" ? (
        filteredProjects.length === 0 ? (
          <div className="text-center text-gray-600 py-10">
            No projects found matching your search.
          </div>
        ) : (
          <>
            {filteredProjects.length > 100 ? (
              <div className="flex">
                <div className="flex-1 pr-6">
                  {groupedProjects.map(({ letter, projects }) => (
                    <div key={letter} id={`section-${letter}`} className="mb-8">
                      <h2 className="text-xl font-bold mb-4 text-[#0077b6]">
                        {letter}
                      </h2>

                      {projects.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {projects.map((project) => {
                            const status = project.status?.trim().toLowerCase();
                            const isActive = status === "active";
                            const isInactive = status === "inactive";

                            return (
                              <div
                                key={project.id}
                                onClick={() => onProjectClick(project.id)}
                                className="group relative bg-gray-100 border border-gray-300 rounded-[1.5rem] p-3 hover:shadow-md transition cursor-pointer"
                              >
                                <div
                                  className={`absolute top-2.5 right-3 rounded-full p-2 ${isActive
                                      ? "bg-green-500"
                                      : isInactive
                                        ? "bg-red-500"
                                        : "bg-gray-300"
                                    }`}
                                >
                                  <ArrowUpRight
                                    className={`w-4 h-4 ${isActive || isInactive
                                        ? "text-white"
                                        : "text-black"
                                      }`}
                                  />
                                </div>

                                <h2
                                  className={`ml-2 group-hover:underline text-gray-800 ${(project.projectName || "").length > 25
                                      ? "text-sm"
                                      : "text-lg"
                                    } font-normal`}
                                >
                                  {project.projectName}
                                </h2>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-gray-400 italic">
                          No projects for {letter}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="w-10 ml-4 fixed right-0 top-24 flex flex-col items-center space-y-0">
                  {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => (
                    <button
                      key={letter}
                      onClick={() => onAlphabetClick(letter)}
                      className="text-gray-600 hover:text-[#0077b6] cursor-pointer font-semibold"
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => {
                  const status = project.status?.trim().toLowerCase();
                  const isActive = status === "active";
                  const isInactive = status === "inactive";

                  return (
                    <div
                      key={project.id}
                      onClick={() => onProjectClick(project.id)}
                      className="group relative bg-gray-100 border border-gray-300 rounded-[1.5rem] p-3 hover:shadow-md transition cursor-pointer"
                    >
                      <div
                        className={`absolute top-2.5 right-3 rounded-full p-2 ${isActive
                            ? "bg-green-500"
                            : isInactive
                              ? "bg-red-500"
                              : "bg-gray-300"
                          }`}
                      >
                        <ArrowUpRight
                          className={`w-4 h-4 ${isActive || isInactive ? "text-white" : "text-black"
                            }`}
                        />
                      </div>

                      <h2
                        className={`ml-2 group-hover:underline text-gray-800 ${(project.projectName || "").length > 25
                            ? "text-sm"
                            : "text-lg"
                          } font-normal`}
                      >
                        {project.projectName}
                      </h2>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )
      ) : (
        <div className="w-full">
          {!employeeId ? (
            <div className="text-center text-gray-600 py-10">
              Employee not found in session.
            </div>
          ) : (
            <ProjectDataGridContainer statusMap={statusMap} />
          )}
        </div>
      )}
    </div>
  );
};

export default ViewProjectsByEmployeeIdComponent;