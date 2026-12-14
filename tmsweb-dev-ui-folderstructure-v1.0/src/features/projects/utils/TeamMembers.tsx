"use client";

import { useRouter } from "next/navigation";

const TeamMembers = ({
  members,
  loading,
}: {
  members: any[];
  loading: boolean;
}) => {
  const router = useRouter();

  const nonAdminRoles = members.filter(
    (role) => role.systemRoleName?.toLowerCase() !== "admin"
  );

  const totalEmployees = nonAdminRoles.reduce(
    (sum, role) => sum + (role.employees?.length || 0),
    0
  );

  const TeamMembersSkeleton = () => {
    return (
      <div className="border border-gray-300 rounded-[2rem] p-4 bg-white h-full flex flex-col justify-between animate-pulse">
        <div>
          {/* Title placeholder */}
          <div className="h-6 w-48 bg-gray-200 rounded mb-4"></div>

          <div className="max-h-122 pr-2 space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="mb-4">
                {/* Role name placeholder */}
                <div className="h-5 w-40 bg-gray-200 rounded mb-2"></div>

                {/* Employee list placeholders */}
                <div className="space-y-2">
                  <div className="h-4 w-56 bg-gray-200 rounded"></div>
                  <div className="h-4 w-48 bg-gray-200 rounded"></div>
                  <div className="h-4 w-52 bg-gray-200 rounded"></div>
                </div>

                {index < 2 && <hr className="mt-2 border-gray-200" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };


  if (loading) {
    return <TeamMembersSkeleton />;
  }

  const getInitial = (name?: string) =>
    name ? name.charAt(0).toUpperCase() : "?";

  return (
    <div className="border border-gray-300 rounded-[2rem] p-4 bg-[#F5F7FB] h-full flex flex-col justify-between">
      <div>
        <h2 className="text-lg font-bold mb-4 text-black">
          Team Members ({totalEmployees})
        </h2>

        <div className="max-h-122 overflow-hidden hover:overflow-y-auto pr-2">
          {members
            .filter(
              (role) =>
                role.systemRoleName?.toLowerCase() !== "admin"
            )
            .map((role, index) => (
              <div key={role.systemRoleId} className="mb-4">
                <h3 className="font-semibold text-[#0077b6] mb-2">
                  {role.systemRoleName} ({role.employees.length})
                </h3>

                
{role.employees.map((emp: any, index: number) => (
  <div
    key={`${role.id}-${emp._id}-${index}`}
    className="py-1"
  >

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => router.push(`/view-employee/${emp.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(`/view-employee/${emp.id}`);
                        }
                      }}
                      className="
                        inline-flex items-center gap-2
                        cursor-pointer text-sm text-gray-700
                        rounded-full px-3 py-1
                        transition-colors duration-150
                        hover:bg-[#e6f2fb] hover:text-[#0077b6]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0077b6]/40
                      "
                    >
                      <div
                        className="
                          w-7 h-7
                          flex items-center justify-center
                          rounded-full
                          bg-[#0077b6]
                          text-white
                          text-xs font-semibold
                          uppercase
                          shrink-0
                        "
                      >
                        {getInitial(emp.employeeName)}
                      </div>
                      <span>
                        {emp.employeeNumber} - {emp.employeeName}
                      </span>
                    </div>
                  </div>
                ))}

                {index < members.length - 1 && (
                  <hr className="mt-2 border-gray-300" />
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default TeamMembers;